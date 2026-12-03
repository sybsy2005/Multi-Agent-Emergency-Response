from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
import csv
import json
import logging
import re
from threading import Thread
from uuid import UUID

from incidents import transfers


class Gateway(BaseHTTPRequestHandler):
    def log_message(self,*args):
        pass

    def handle_call(self):
        try:
            header=self.headers.get("Authorization","")
            if not header.startswith("Bearer ") or not header[7:]:
                raise PermissionError("缺少岗位凭据")
            token=header[7:]
            match=re.fullmatch(r"/plans/([0-9a-fA-F-]{36})/(snapshot|receipts)",self.path)
            if self.command=="POST":
                size=int(self.headers.get("Content-Length","0"))
                if not 0<size<=2_000_000: raise ValueError("无效请求长度")
                data=self.rfile.read(size)
            if self.command=="POST" and self.path=="/department/arrivals":
                reply=transfers.import_csv(token,data)
            elif match and (self.command,match[2])==("GET","snapshot"):
                reply=transfers.download(token,UUID(match[1]))
            elif match and (self.command,match[2])==("POST","receipts"):
                reply=transfers.upload(token,UUID(match[1]),json.loads(data))
                if self.server.drop_ack and self.server.drop_ack.is_set():
                    # Fault injection is configured only in-process by the exercise runner.
                    self.server.drop_ack.clear()
                    self.close_connection=True
                    return
            else:
                self.respond(404,{"error":"未知入口"});return
            self.respond(200,reply)
        except PermissionError as exc:
            self.respond(403,{"error":str(exc)})
        except (ValueError,KeyError,TypeError,csv.Error) as exc:
            self.respond(400,{"error":str(exc)})
        except Exception:
            logging.exception("现场接入失败")
            self.respond(500,{"error":"服务暂不可用，保留回执再试。"})

    def respond(self,code,data):
        body=json.dumps(data,default=str,ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Content-Type","application/json; charset=utf-8")
        self.send_header("Content-Length",str(len(body)));self.end_headers();self.wfile.write(body)

    do_GET=do_POST=handle_call


@contextmanager
def gateway(port=0,drop_ack=None):
    with ThreadingHTTPServer(("127.0.0.1",port),Gateway) as server:
        server.drop_ack=drop_ack
        thread=Thread(target=server.serve_forever,daemon=True)
        thread.start()
        try: yield f"http://127.0.0.1:{server.server_port}"
        finally:
            server.shutdown();thread.join(3)
