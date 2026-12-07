import argparse
import base64
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
import json
import mimetypes
import secrets
from urllib.parse import urlsplit,parse_qs
from uuid import UUID

from incidents import store
from webconsole.admin import accounts,settings
from utils.knowledge_options import options as knowledge_options
from webconsole.assets import ASSETS, STATIC

class Unauthorized(Exception):pass


def authorize(user,path,post):
    if path in ("/api/logout","/api/password"):return
    if user["must_change"]:raise PermissionError("请先修改临时密码")
    if user["role"]=="admin":return
    grants=user["permissions"]
    if path=="/api/models" and not post and any(p.startswith("settings.") for p in grants):return
    if path.startswith("/api/knowledge/"):
        action=path.removeprefix("/api/knowledge/")
        if action=="reindex":required="settings.knowledge"
        elif action=="delete":required="knowledge.delete"
        elif post or action in ("source","export"):required="knowledge.edit"
        else:required="knowledge.view"
    elif path.startswith("/api/models/"):required="settings.models"
    elif path=="/api/settings/agent":required="settings.agents"
    elif path=="/api/settings/knowledge":required="settings.knowledge"
    elif path=="/api/assessments/quake":required="accounts.admin"
    elif path=="/api/activities/archive" or path.startswith(("/api/assessment","/api/signoff/")):required="archive.view"
    elif path.startswith("/api/activities/"):required="activity.run" if post else "map.view"
    elif path in ("/api/map-assessment","/api/map-decision-review") and post:required="activity.run"
    elif path.startswith(("/api/map-","/_AMapService/")) or path in ("/api/overview","/api/event"):required="map.view"
    else:raise PermissionError("此操作仅系统管理员可用")
    if required not in grants:raise PermissionError("当前角色没有此操作权限")

def overview():
    with store.connect() as db:
        db.execute("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY")
        items=db.execute("""SELECT i.id,i.title,i.hazard,i.created_at,
          (SELECT count(*) FROM incident_ops.report r WHERE r.incident_id=i.id) reports,
          (SELECT count(*) FROM incident_ops.work_order w WHERE w.incident_id=i.id) orders,
          (SELECT string_agg(a.name,' / ' ORDER BY a.name) FROM incident_ops.area a WHERE a.incident_id=i.id) areas
          FROM incident_ops.incident i WHERE i.exercise ORDER BY i.created_at DESC""").fetchall()
        pending=db.execute("""SELECT count(*) AS n FROM incident_ops.delivery d JOIN incident_ops.work_order w ON
          w.id=d.order_id JOIN incident_ops.incident i ON i.id=w.incident_id WHERE i.exercise AND d.ack_at IS NULL
          AND d.version=(SELECT max(version) FROM incident_ops.directive WHERE order_id=w.id)""").fetchone()["n"]
        alerts=db.execute("""SELECT u.road,u.area,u.created_at,i.title,i.id FROM incident_ops.urgent u
          JOIN incident_ops.incident i ON i.id=u.incident_id WHERE i.exercise AND u.active ORDER BY u.created_at DESC LIMIT 5""").fetchall()
        alerts_n=db.execute("""SELECT count(*) n FROM incident_ops.urgent u JOIN incident_ops.incident i
            ON i.id=u.incident_id WHERE i.exercise AND u.active""").fetchone()["n"]
    return dict(items=items,pending=pending,alerts=alerts,alerts_n=alerts_n)

def detail(key):
    with store.connect() as db:
        if not db.execute("SELECT 1 FROM incident_ops.incident WHERE exercise AND id=%s",(key,)).fetchone():
            raise PermissionError("仅可查看演练事件")
        orders=db.execute("""SELECT w.id,w.vehicle_code,d.body FROM incident_ops.work_order w
                    LEFT JOIN incident_ops.directive d ON d.order_id=w.id AND d.version=1
                    WHERE w.incident_id=%s ORDER BY w.id""",(key,)).fetchall()
    snap=store.view(key)
    return dict(incident=snap["incident"],areas=snap["areas"],count=snap["report_count"],orders=orders,facts=[
        {k:f[k] for k in ("area","subject","value","version","status")} for f in snap["facts"]],
        timeline=[{k:r[k] for k in ("seq","subject","area","kind","received_at","changed","fact_version")}
                  for r in snap["timeline"][-12:][::-1]])

class Handler(BaseHTTPRequestHandler):
    server_version="ResponseDesk"
    def log_message(self,*args):pass
    def send(self,status,data,ctype="application/json; charset=utf-8",cookie=None):
        raw=data if isinstance(data,bytes) else json.dumps(data,ensure_ascii=False,default=str).encode()
        self.send_response(status);self.send_header("Content-Type",ctype);self.send_header("Content-Length",str(len(raw)))
        self.send_header("Cache-Control","no-store");self.send_header("X-Content-Type-Options","nosniff")
        self.send_header("Referrer-Policy","strict-origin-when-cross-origin" if urlsplit(self.path).path=="/city-map.html" else "no-referrer")
        map_frame = urlsplit(self.path).path == "/city-map.html"
        images = "'self' data: https://tile.openstreetmap.org" if map_frame else "'self' data:"
        galaxy_frame = urlsplit(self.path).path == "/galaxy-view.html"
        ancestors = "'self'" if map_frame or galaxy_frame else "'none'"
        policy=f"default-src 'self'; script-src 'self'; style-src 'self'; img-src {images}; frame-ancestors {ancestors}; base-uri 'none'; form-action 'self'"
        if map_frame:
            hosts="https://*.amap.com https://*.autonavi.com"
            policy=(f"default-src 'self'; script-src 'self' 'unsafe-eval' blob: {hosts}; style-src 'self' 'unsafe-inline' {hosts}; "
                    f"img-src {images} blob: {hosts}; connect-src 'self' blob: {hosts}; worker-src 'self' blob: {hosts}; "
                    f"font-src 'self' data: {hosts}; frame-ancestors 'self'; base-uri 'none'; form-action 'self'")
        self.send_header("Content-Security-Policy",policy)
        if cookie:self.send_header("Set-Cookie",cookie)
        self.end_headers();self.wfile.write(raw)
    def route(self):
        host=self.headers.get("Host","")
        if host not in {f"127.0.0.1:{self.server.server_port}",f"localhost:{self.server.server_port}"}:
            raise PermissionError("仅接受本机访问")
        post=self.command=="POST";url=urlsplit(self.path);path=url.path
        if path.startswith("/api/_AMapService/"):
            path=path.removeprefix("/api")
        if not post and path in ASSETS:
            f=STATIC/ASSETS[path]
            return self.send(200,f.read_bytes(),{".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".html":"text/html; charset=utf-8",".png":"image/png",".webp":"image/webp",".json":"application/json; charset=utf-8",".txt":"text/plain; charset=utf-8"}[f.suffix])
        jar=SimpleCookie();jar.load(self.headers.get("Cookie",""));tok=jar["desk_session"].value if "desk_session" in jar else ""
        browser=jar["desk_browser"].value if "desk_browser" in jar else ""
        user=accounts.identity(tok)
        if not post and path=="/api/session":return self.send(200,{"user":user,"setup":accounts.first_run()})
        if post:
            if self.headers.get("Origin")!=f"http://{host}":raise PermissionError("请求来源不匹配")
            if path.startswith("/api/knowledge/"):
                if not user:raise Unauthorized()
                if not secrets.compare_digest(self.headers.get("X-CSRF",""),user["csrf"]):
                    raise PermissionError("会话校验失败")
                authorize(user,path,post)
            size=int(self.headers.get("Content-Length","0"))
            cap=4*1024*1024+4096 if path in ("/api/knowledge/preview","/api/knowledge/commit") else 16384
            if not 0<size<=cap or self.headers.get_content_type()!="application/json":raise ValueError("请求格式无效")
            data=json.loads(self.rfile.read(size))
            if not isinstance(data,dict):raise ValueError("无效参数")
            if path=="/api/captcha":
                cookie=None
                if not browser:
                    browser=secrets.token_urlsafe(24)
                    cookie=f"desk_browser={browser}; Path=/api; HttpOnly; SameSite=Strict"
                key,picture=accounts.issue_captcha(browser,data.get("previous"))
                return self.send(200,{"id":key,"image":"data:image/png;base64,"+base64.b64encode(picture).decode("ascii")},cookie=cookie)
            if path in ("/api/login","/api/setup"):
                token=accounts.login(data.get("name"),data.get("password"),client=browser,
                    captcha_id=data.get("captcha_id"),answer=data.get("captcha"),setup=path=="/api/setup")
                return self.send(200,{"ok":True},cookie=f"desk_session={token}; Path=/; HttpOnly; SameSite=Strict; Max-Age={accounts.TTL}")
        if not user:raise Unauthorized()
        if post and not secrets.compare_digest(self.headers.get("X-CSRF",""),user["csrf"]):raise PermissionError("会话校验失败")
        authorize(user,path,post)
        if path.startswith("/_AMapService/") and not post:
            from webconsole.maps.map_services import sdk_proxy
            return self.send(*sdk_proxy(path.removeprefix("/_AMapService"),url.query,"http://"+host))
        if not post and path=="/api/map-config":
            from webconsole.maps.map_services import js_config
            cfg=js_config()
            return self.send(200,dict(key=cfg.get("js_key","") if cfg.get("security_js_code") else "",
                                      terrain=cfg.get("terrain") is True))
        if post and path=="/api/map-tools":
            from webconsole.maps.map_services import operation
            return self.send(200,operation(data))
        if not post and path=="/api/map-static":
            from webconsole.maps.map_services import static_map
            p=parse_qs(url.query)
            routes={}
            if p.get("run"):
                from exercises.quake_run import map_progress
                routes=map_progress(user["name"],p["run"][0],self.server.server_port)["routes"]
            return self.send(200,*static_map(p["location"][0],p.get("zoom",["14"])[0],routes))
        if post and path=="/api/logout":
            accounts.logout(tok);return self.send(200,{"ok":True},cookie="desk_session=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0")
        if post and path=="/api/password":
            accounts.change_password(user["name"],data["old"],data["password"]);return self.send(200,{"ok":True})
        if not post and path=="/api/overview":return self.send(200,overview())
        if not post and path=="/api/event":return self.send(200,detail(UUID(parse_qs(url.query)["id"][0])))
        if path.startswith("/api/activities/"):
            from exercises import activities
            action=path.rsplit("/",1)[-1]
            owner=user["name"]
            if post and action=="create":return self.send(200,activities.create(owner,data))
            if post and action=="finish":return self.send(200,activities.finish(owner,data["id"],data.get("last",""),self.server.server_port))
            if post and action=="verdict":return self.send(200,activities.save_verdict(owner,data))
            if not post and action=="state":return self.send(200,activities.state(owner))
            if not post and action=="archive":
                params=parse_qs(url.query)
                return self.send(200,activities.archive(owner,params.get("kind",["exercise"])[0],params.get("id",[None])[0]))
            raise ValueError("活动操作无效")
        if not post and path=="/api/map-districts":
            from webconsole.maps.map_services import districts
            return self.send(200,districts())
        if not post and path=="/api/map-markers":
            from exercises import quake_run
            return self.send(200,quake_run.map_markers(user["name"],parse_qs(url.query).get("id",[""])[0]))
        if post and path=="/api/map-evacuation":
            from exercises.quake_run import map_markers
            from webconsole.maps.evacuation import plan
            reports=map_markers(user["name"],data.get("id",""))
            return self.send(200,plan(reports,data.get("report"),data.get("origin")))
        if post and path=="/api/map-decision-review":
            from exercises.quake_run import review_decision
            return self.send(200,review_decision(user["name"],data["id"],data["decision"],data["disposition"]))
        if path=="/api/map-assessment":
            from exercises import quake_run
            if post:
                result=quake_run.launch_map(user["name"],data,self.server.server_port)
                return self.send(200 if result.get("needs_site") else 202,result)
            key=parse_qs(url.query).get("id",[""])[0]
            return self.send(200,quake_run.map_progress(user["name"],key,self.server.server_port))
        if not post and path in ("/api/signoff/orders","/api/signoff/check"):
            from incidents import signoff_review
            if path.endswith("/orders"):return self.send(200,signoff_review.orders())
            from Agent.supervisor import SupervisorAgent
            from datetime import date
            params=parse_qs(url.query)
            day=date.fromisoformat(params["policy_on"][0]) if "policy_on" in params else None
            return self.send(200,SupervisorAgent.review_signoff(UUID(params["order"][0]),policy_on=day).data["signoff"])
        if path in {"/api/assessments","/api/assessment","/api/assessment/proof","/api/assessments/quake"}:
            from exercises import quake_run
            params={k:v[0] for k,v in parse_qs(url.query).items()}
            if not post:
                if path=="/api/assessments":return self.send(200,quake_run.runs(user["name"]))
                if path=="/api/assessment":return self.send(200,quake_run.detail(params["id"]))
                if path=="/api/assessment/proof":return self.send(200,quake_run.evidence(params["run"],params["id"]))
            if post and path=="/api/assessments/quake":
                if user["role"]!="admin":raise PermissionError("启动演练需要管理员权限")
                return self.send(202,quake_run.launch())
            return self.send(405,{"error":"请求方法无效"})
        if path.startswith("/api/knowledge/"):
            from rag import knowledge_graph as kg
            from model.factory import refresh_models
            refresh_models()
            action=path.removeprefix("/api/knowledge/")
            params={k:v[0] for k,v in parse_qs(url.query).items()}
            if not post:
                if action=="overview":
                    from rag.editions import today
                    info=kg.overview();states=kg.edition_states(today())
                    for d in info["documents"]:
                        if d["name"] in states:d.update(states[d["name"]])
                    return self.send(200,info)
                if action=="galaxy":return self.send(200,kg.galaxy())
                if action=="changes":return self.send(200,kg.change_history())
                if action=="editions":return self.send(200,kg.edition_review(params.get("day"),params.get("document_id","")))
                if action=="graph":return self.send(200,kg.graph(params.get("doc",""),params.get("q",""),params.get("focus",""),
                    limit=None if params.get("view")=="galaxy" and params.get("focus") else 48,
                    professional_only=params.get("scope")=="professional"))
                if action=="proof":return self.send(200,kg.proof(params["id"]))
                if action=="edge-evidence":return self.send(200,kg.edge_evidence(params["src"],params["rel"],params["dst"]))
                if action=="search":return self.send(200,kg.search(params["q"],knowledge_options(kg.rag_conf)["query_top_k"],event=params.get("event",""),
                    relation=params.get("relation",""),cutoff=params.get("cutoff","")))
                if action=="policies":
                    with store.connect() as db:
                        rows=db.execute("""SELECT a.catalog,c.jurisdiction,c.hazard,c.title,c.edition,c.clause,c.quote,c.exercise,
                            c.valid_from,c.valid_to,c.source,c.line_no FROM incident_ops.policy_active a
                            JOIN incident_ops.policy_clause c ON a.generation=c.generation
                            ORDER BY a.catalog,c.edition DESC,c.clause""").fetchall()
                    return self.send(200,rows)
            if post and action in ("adjudicate","adjudication-replay"):
                from rag import adjudication
                if action=="adjudication-replay":return self.send(200,adjudication.replay(data["decision"],user["name"]))
                return self.send(200,adjudication.decide(data["day"],data["key"],data["choice"],data["reason"],
                                                         user["name"],data.get("previous")))
            if not post and action=="export":return self.send(200,kg.export_neo4j())
            if not post and action=="source":
                row=kg.document(params["name"],raw=True)
                if not row or row["deleted"]:raise ValueError("未找到资料")
                return self.send(200,{"file":base64.b64encode(row["raw"]).decode(),"version":row["version"],
                    "profile":kg.source_meta(params["name"]).get("source_profile",{})})
            if post and action in ("preview","commit"):
                raw=base64.b64decode(data["file"],validate=True)
                scope=dict(event=data.get("event"),as_of=data.get("as_of"),profile=data.get("profile"))
                return self.send(200,kg.preview(data["name"],raw,review=True,**scope) if action=="preview" else
                                 kg.commit(data["name"],raw,data["expected"],data["sha"],token=data.get("token"),
                                           selected=data.get("selected"),actor=user["name"],
                                           resolutions=data.get("resolutions"),review_day=data.get("review_day"),
                                           chunk_policy=data.get("chunk_policy"),**scope))
            if post and action=="toggle":
                return self.send(200,kg.toggle(data["name"],data["expected"],data["active"],actor=user["name"]))
            if post and action=="delete":
                return self.send(200,kg.toggle(data["name"],data["expected"],False,deleted=True,actor=user["name"]))
            if post and action=="reindex":return self.send(200,{"updated":kg.rebuild(force=True)})
        if not post and path=="/api/models":
            profile=settings.public()
            if user["role"]!="admin":
                groups={"settings.models":("chat","embedding","providers"),"settings.agents":("agents","agent_text_limit"),
                        "settings.knowledge":("knowledge",)}
                profile={k:profile[k] for k in ["revision",*(k for grant,keys in groups.items() if grant in user["permissions"] for k in keys)]}
            return self.send(200,profile)
        if post and path=="/api/settings/knowledge":return self.send(200,settings.apply_knowledge(data))
        if post and path=="/api/settings/agent":return self.send(200,settings.apply_agent(data))
        if path=="/api/accounts" or path.startswith("/api/accounts/"):
            routes={(False,"/api/accounts"):"list",(True,"/api/accounts"):"create",
                    (False,"/api/accounts/roles"):"roles",(True,"/api/accounts/roles"):"save-role",
                    (True,"/api/accounts/roles/delete"):"delete-role",
                    (False,"/api/accounts/audit"):"audit",(True,"/api/accounts/status"):"status",
                    (True,"/api/accounts/role"):"role",(True,"/api/accounts/reset"):"reset"}
            action=routes.get((post,path))
            if not action:return self.send(405,{"error":"账号操作无效"})
            payload=data if post else {k:v[0] for k,v in parse_qs(url.query).items()}
            return self.send(200,accounts.manage(action,payload,user["name"],tok))
        if post and path=="/api/models/list":return self.send(200,{"models":settings.installed(data["endpoint"])})
        if post and path in ("/api/models/test","/api/models/apply"):
            return self.send(200,settings.apply(data,path.endswith("/apply")))
        return self.send(404,{"error":"入口不存在"})
    def handle_request(self):
        try:self.route()
        except Unauthorized:self.send(401,{"error":"请先登录"})
        except PermissionError as e:self.send(403,{"error":str(e)})
        except (KeyError,TypeError):self.send(400,{"error":"请检查必填字段"})
        except ValueError as e:
            # Third-party validation errors may contain credentials; expose only our own messages.
            text=str(e);safe=type(e) is ValueError and len(text)<120 and "sk-" not in text and "http" not in text.lower()
            self.send(400,{"error":text if safe else "参数无效，请检查服务地址、模型名称和凭据"})
        except Exception as exc:
            self.send(503,{"error":f"服务未完成请求（{type(exc).__name__}），请检查数据库或模型服务状态"})
    do_GET=do_POST=handle_request

def main(argv=None):
    p=argparse.ArgumentParser();p.add_argument("--port",type=int,default=8780);a=p.parse_args(argv)
    accounts.initialize()
    with ThreadingHTTPServer(("127.0.0.1",a.port),Handler) as server:
        print(f"应急救援指挥系统 http://127.0.0.1:{server.server_port}/",flush=True)
        server.serve_forever()

if __name__=="__main__":main()
