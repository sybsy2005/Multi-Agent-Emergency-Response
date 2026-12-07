import hashlib
import hmac
import json
import os
import re
import secrets
import sqlite3
import time
from contextlib import contextmanager
from utils.model_profiles import home
from webconsole.admin import captcha

TTL=8*3600

PERMISSIONS={
    "map.view":"综合态势 · 查看地图", "activity.run":"综合态势 · 创建、补报与结束活动",
    "archive.view":"事件档案 · 查看演练、推演与依据",
    "knowledge.view":"知识库 · 浏览与查询", "knowledge.edit":"知识库 · 导入、编辑与停用",
    "knowledge.delete":"知识库 · 删除资料", "settings.models":"系统设置 · 模型配置",
    "settings.knowledge":"系统设置 · 知识库配置与索引", "settings.agents":"系统设置 · Agent 配置",
    "accounts.admin":"账号管理 · 账号、角色与操作记录",
}
READ=["map.view","archive.view","knowledge.view"]
BUILTINS={"operator":("值班员",READ+["activity.run"]),
          "maintainer":("资料维护员",READ+["knowledge.edit"]),
          "viewer":("只读人员",READ)}
REQUIRES={"activity.run":"map.view","knowledge.edit":"knowledge.view","knowledge.delete":"knowledge.view"}

def digest(s):
    return hashlib.sha256(s.encode()).hexdigest()

def password(p,salt):
    return hashlib.scrypt(p.encode(),salt=salt,n=2**15,r=8,p=1,maxmem=64*1024**2)

def valid_user(name):
    if not isinstance(name,str) or not re.fullmatch(r"[\w.-]{2,32}",name):
        raise ValueError("账号需为 2–32 个字母、汉字、数字或 . _ -")
    return name

def check_pw(p):
    if not isinstance(p,str) or not 10<=len(p)<=128:
        raise ValueError("密码长度须为 10–128 个字符")

@contextmanager
def database():
    db=sqlite3.connect(home()/"accounts.sqlite3",timeout=10)
    db.row_factory=sqlite3.Row
    try:
        db.execute("PRAGMA foreign_keys=ON")
        db.execute("BEGIN IMMEDIATE")
        with db: yield db
    finally:db.close()

def initialize():
    directory=home();directory.mkdir(parents=True,exist_ok=True)
    with database() as db:
        db.executescript("""
        CREATE TABLE IF NOT EXISTS users(name TEXT PRIMARY KEY,role TEXT NOT NULL,enabled INTEGER NOT NULL,
          salt BLOB NOT NULL,hash BLOB NOT NULL);
        CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY, name TEXT NOT NULL REFERENCES users(name),
          csrf TEXT NOT NULL,expires REAL NOT NULL);
        CREATE TABLE IF NOT EXISTS failures(bucket TEXT PRIMARY KEY, count INTEGER NOT NULL, since REAL NOT NULL);
        CREATE TABLE IF NOT EXISTS captchas(id TEXT PRIMARY KEY,client TEXT NOT NULL,expected TEXT NOT NULL,expires REAL NOT NULL);
        CREATE TABLE IF NOT EXISTS roles(id TEXT PRIMARY KEY,label TEXT UNIQUE NOT NULL,grants TEXT NOT NULL,version INTEGER NOT NULL DEFAULT 1);
        CREATE TABLE IF NOT EXISTS account_log(seq INTEGER PRIMARY KEY,at INTEGER NOT NULL,actor TEXT NOT NULL,
          target TEXT NOT NULL,action TEXT NOT NULL,detail TEXT NOT NULL);
        """)
        db.execute("BEGIN IMMEDIATE")
        cols={r["name"] for r in db.execute("PRAGMA table_info(users)")}
        for key,definition in {"must_change":"INTEGER NOT NULL DEFAULT 0","last_login":"INTEGER",
                               "version":"INTEGER NOT NULL DEFAULT 1","freeze_reason":"TEXT NOT NULL DEFAULT ''"}.items():
            if key not in cols:db.execute(f"ALTER TABLE users ADD COLUMN {key} {definition}")
        for key,(label,grants) in BUILTINS.items():
            db.execute("INSERT OR IGNORE INTO roles(id,label,grants) VALUES(?,?,?)",(key,label,json.dumps(grants)))
    (directory/"首次登录码.txt").unlink(missing_ok=True)


def issue_captcha(client,previous=None):
    answer=captcha.make_answer()
    key=secrets.token_urlsafe(24)
    image=captcha.render(answer)
    now=time.time()
    with database() as db:
        db.execute("DELETE FROM captchas WHERE expires<=?",(now,))
        if isinstance(previous,str):
            db.execute("DELETE FROM captchas WHERE id=? AND client=?",(previous,client))
        db.execute("INSERT INTO captchas VALUES(?,?,?,?)",(key,client,digest(key+answer),now+captcha.TTL))
    return key,image


def consume_captcha(client,key,answer):
    if not (client and isinstance(key,str)):
        raise ValueError("请填写图形验证码")
    # Commit consumption independently of any following credential failure.
    with database() as db:
        row=db.execute("DELETE FROM captchas WHERE id=? AND client=? RETURNING expected,expires",
                       (key,client)).fetchone()
    value=answer.strip().upper() if isinstance(answer,str) else ""
    if (not row or row["expires"]<=time.time() or len(value)!=captcha.LENGTH or not value.isascii()
            or not hmac.compare_digest(row["expected"],digest(key+value))):
        raise ValueError("图形验证码错误或已过期，请输入新图中的字符")

def first_run():
    with database() as db:return not bool(db.execute("SELECT 1 FROM users LIMIT 1").fetchone())

def create(db,name,pw,role):
    valid_user(name);check_pw(pw)
    role_info(db,role)
    salt=os.urandom(16)
    try: db.execute("INSERT INTO users(name,role,enabled,salt,hash) VALUES(?,?,1,?,?)",(name,role,salt,password(pw,salt)))
    except sqlite3.IntegrityError:raise ValueError("账号已存在") from None

def login(name,pw,*,client,captcha_id,answer,setup=False):
    consume_captcha(client,captcha_id,answer)
    valid_user(name)
    if not isinstance(pw,str) or len(pw)>128:raise ValueError("无效密码")
    now=time.time()
    with database() as db:
        db.execute("DELETE FROM failures WHERE since<?",(now-300,))
        if db.execute("SELECT 1 FROM failures WHERE bucket IN (?, 'all:') AND count>=CASE WHEN bucket='all:' THEN 40 ELSE 8 END",(name,)).fetchone():
            raise ValueError("尝试过于频繁，请稍后再试")
        if setup:
            if db.execute("SELECT 1 FROM users").fetchone():raise ValueError("管理员已经初始化")
            create(db,name,pw,"admin")
            log(db,name,name,"初始化管理员","系统管理员")
            good=True
        else:
            user=db.execute("SELECT * FROM users WHERE name=?",(name,)).fetchone()
            computed=password(pw,user["salt"] if user else bytes(16))
            good=user and user["enabled"] and hmac.compare_digest(user["hash"],computed)
        if not good:
            for k in (name,"all:"):
                db.execute("INSERT INTO failures VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET count=count+1",(k,now))
        else:
            tok,csrf=secrets.token_urlsafe(32),secrets.token_urlsafe(24)
            db.execute("DELETE FROM failures WHERE bucket=?",(name,))
            db.execute("UPDATE users SET last_login=? WHERE name=?",(int(now),name))
            db.execute("DELETE FROM sessions WHERE expires<=?",(now,))
            db.execute("INSERT INTO sessions VALUES(?,?,?,?)",(digest(tok),name,csrf,now+TTL))
    if not good:raise PermissionError("账号或密码不正确")
    return tok

def identity(tok):
    if not tok:return None
    with database() as db:
        r=db.execute("""SELECT u.name,u.role,u.must_change,s.csrf FROM sessions s JOIN users u ON s.name=u.name
              WHERE s.id=? AND u.enabled=1 AND s.expires>?""",(digest(tok),time.time())).fetchone()
        if not r:return None
        label,grants=role_info(db,r["role"])
        return dict(r)|dict(role_label=label,permissions=grants)

def logout(tok):
    with database() as db:db.execute("DELETE FROM sessions WHERE id=?",(digest(tok),))

def change_password(name,old,new):
    check_pw(new)
    with database() as db:
        u=db.execute("SELECT * FROM users WHERE name=? AND enabled=1",(name,)).fetchone()
        if not u:raise PermissionError("账号不可用")
        if not hmac.compare_digest(u["hash"],password(old,u["salt"])):raise ValueError("当前密码错误")
        salt=os.urandom(16)
        if new==old:raise ValueError("新密码须与当前密码不同")
        db.execute("UPDATE users SET salt=?,hash=?,must_change=0,version=version+1 WHERE name=?",(salt,password(new,salt),name))
        db.execute("DELETE FROM sessions WHERE name=?",(name,))
        log(db,name,name,"修改密码","本人修改")


def role_info(db,key):
    if key=="admin":return "系统管理员",list(PERMISSIONS)
    if not isinstance(key,str):raise ValueError("无效角色")
    r=db.execute("SELECT label,grants FROM roles WHERE id=?",(key,)).fetchone()
    if not r:raise ValueError("角色不存在，请刷新")
    return r["label"],json.loads(r["grants"])


def log(db,actor,target,action,detail):
    db.execute("INSERT INTO account_log(at,actor,target,action,detail) VALUES(?,?,?,?,?)",
               (int(time.time()),actor,target,action,detail))


def edit_role(db,data,who):
    key=data.get("id")
    if key=="admin":raise PermissionError("系统管理员拥有全部权限")
    prior=None
    if key:
        prior=db.execute("SELECT * FROM roles WHERE id=?",(key,)).fetchone()
        if not prior or prior["version"]!=data.get("version"):raise ValueError("角色已更新，请刷新后重试")
    label=data.get("label","")
    if not isinstance(label,str) or not 1<=len(label.strip())<=32:raise ValueError("角色名称须为 1–32 字")
    label=label.strip()
    if label=="系统管理员":raise ValueError("此名称由系统管理员角色使用")
    grants=data.get("permissions")
    if not isinstance(grants,list) or not all(isinstance(g,str) and g in PERMISSIONS and g!="accounts.admin" for g in grants):
        raise ValueError("权限选择无效")
    selected=set(grants)
    selected.update(REQUIRES[g] for g in grants if g in REQUIRES)
    grants=[g for g in PERMISSIONS if g in selected]
    if prior and prior["label"]==label and set(json.loads(prior["grants"]))==selected:
        return {"ok":True,"id":key}
    try:
        if prior:
            db.execute("UPDATE roles SET label=?,grants=?,version=version+1 WHERE id=?",(label,json.dumps(grants),key))
            db.execute("DELETE FROM sessions WHERE name IN (SELECT name FROM users WHERE role=?)",(key,))
        else:
            key=secrets.token_hex(12)
            db.execute("INSERT INTO roles(id,label,grants) VALUES(?,?,?)",(key,label,json.dumps(grants)))
    except sqlite3.IntegrityError:raise ValueError("角色名称已存在") from None
    previous=set(json.loads(prior["grants"])) if prior else set()
    details=[]
    if prior and prior["label"]!=label:details.append(prior["label"]+" → "+label)
    for title,keys in (("授予",selected-previous),("收回",previous-selected)):
        if keys:details.append(title+" "+ "、".join(PERMISSIONS[g] for g in PERMISSIONS if g in keys))
    log(db,who,label,"修改角色" if prior else "新建角色","；".join(details) or "保存角色")
    return {"ok":True,"id":key}


def manage(action,data,who,token=None):
    with database() as db:
        admin=db.execute("SELECT role,enabled,must_change FROM users WHERE name=?",(who,)).fetchone()
        if not admin or admin["role"]!="admin" or not admin["enabled"] or admin["must_change"]:
            raise PermissionError("仅系统管理员可管理账号")
        if token is not None and not db.execute("SELECT 1 FROM sessions WHERE id=? AND name=? AND expires>?",
                                               (digest(token),who,time.time())).fetchone():
            raise PermissionError("会话已失效，请重新登录")
        if action=="list":
            return [dict(u) for u in db.execute("SELECT name,role,enabled,last_login,must_change,freeze_reason,version FROM users ORDER BY name")]
        if action=="roles":
            roles=[dict(id="admin",label="系统管理员",permissions=list(PERMISSIONS),version=0)]
            roles.extend(dict(id=r["id"],label=r["label"],permissions=json.loads(r["grants"]),version=r["version"])
                         for r in db.execute("SELECT * FROM roles ORDER BY rowid"))
            return dict(roles=roles,permissions=PERMISSIONS,requires=REQUIRES)
        if action=="save-role":return edit_role(db,data,who)
        if action=="delete-role":
            key=data.get("id")
            if key=="admin" or key in BUILTINS:raise ValueError("内置角色不能删除")
            if db.execute("SELECT 1 FROM users WHERE role=?",(key,)).fetchone():
                raise ValueError("仍有账号使用此角色，请先重新分配角色")
            row=db.execute("DELETE FROM roles WHERE id=? AND version=? RETURNING label",(key,data.get("version"))).fetchone()
            if not row:raise ValueError("角色已变化，请刷新后再操作")
            log(db,who,row["label"],"删除角色","未分配账号的自定义角色")
            return {"ok":True}
        if action=="audit":
            before=int(data.get("before") or 9223372036854775807)
            return [dict(r) for r in db.execute("SELECT * FROM account_log WHERE seq<? ORDER BY seq DESC LIMIT 50",(before,))]
        name=valid_user(data.get("name"))
        if action=="create":
            role=data["role"];create(db,name,data["password"],role)
            db.execute("UPDATE users SET must_change=1 WHERE name=?",(name,))
            log(db,who,name,"创建账号",role_info(db,role)[0])
            return {"ok":True}
        u=db.execute("SELECT role,enabled,version FROM users WHERE name=?",(name,)).fetchone()
        if not u:raise ValueError("账号不存在")
        if data.get("version",u["version"])!=u["version"]:raise ValueError("账号已变化，请刷新后再操作")
        if action=="role":
            role=data.get("role");label=role_info(db,role)[0]
            if role==u["role"]:return {"ok":True}
            description=role_info(db,u["role"])[0]+" → "+label
            db.execute("UPDATE users SET role=? WHERE name=?",(role,name))
            log(db,who,name,"变更账号角色",description)
        elif action=="status":
            enabled=data.get("enabled")
            if type(enabled) is not bool:raise ValueError("无效账号状态")
            if name==who and not enabled:raise ValueError("不能冻结当前登录账号")
            if enabled==bool(u["enabled"]):return {"ok":True}
            reason=data.get("reason","")
            if not enabled and (not isinstance(reason,str) or not 1<=len(reason.strip())<=300):
                raise ValueError("请填写冻结原因，最多 300 字")
            reason="" if enabled else reason.strip()
            db.execute("UPDATE users SET enabled=?,freeze_reason=? WHERE name=?",(enabled,reason,name))
            log(db,who,name,"解冻账号" if enabled else "冻结账号",reason)
        elif action=="reset":
            if name==who:raise ValueError("请在个人菜单修改自己的密码")
            pw=data.get("password");check_pw(pw);salt=os.urandom(16)
            db.execute("UPDATE users SET salt=?,hash=?,must_change=1 WHERE name=?",(salt,password(pw,salt),name))
            db.execute("DELETE FROM failures WHERE bucket=?",(name,))
            log(db,who,name,"重置密码","下次登录须修改密码")
        else:raise ValueError("未知账号操作")
        if not db.execute("SELECT 1 FROM users WHERE role='admin' AND enabled=1").fetchone():
            raise ValueError("必须保留至少一个启用的系统管理员")
        db.execute("UPDATE users SET version=version+1 WHERE name=?",(name,))
        db.execute("DELETE FROM sessions WHERE name=?",(name,))
    return {"ok":True}

