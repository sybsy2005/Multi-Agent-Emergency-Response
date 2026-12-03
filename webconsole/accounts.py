import hashlib
import hmac
import os
import re
import secrets
import sqlite3
import time
from contextlib import contextmanager
from utils.model_profiles import home
from webconsole import captcha

TTL=8*3600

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
        """)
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
    if role not in ("admin","operator"):raise ValueError("无效角色")
    salt=os.urandom(16)
    try: db.execute("INSERT INTO users VALUES(?,?,1,?,?)",(name,role,salt,password(pw,salt)))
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
            db.execute("DELETE FROM sessions WHERE expires<=?",(now,))
            db.execute("INSERT INTO sessions VALUES(?,?,?,?)",(digest(tok),name,csrf,now+TTL))
    if not good:raise PermissionError("账号或密码不正确")
    return tok

def identity(tok):
    if not tok:return None
    with database() as db:
        r=db.execute("""SELECT u.name,u.role,s.csrf FROM sessions s JOIN users u ON s.name=u.name
              WHERE s.id=? AND u.enabled=1 AND s.expires>?""",(digest(tok),time.time())).fetchone()
        return dict(r) if r else None

def logout(tok):
    with database() as db:db.execute("DELETE FROM sessions WHERE id=?",(digest(tok),))

def change_password(name,old,new):
    check_pw(new)
    with database() as db:
        u=db.execute("SELECT * FROM users WHERE name=?",(name,)).fetchone()
        if not hmac.compare_digest(u["hash"],password(old,u["salt"])):raise ValueError("当前密码错误")
        salt=os.urandom(16)
        db.execute("UPDATE users SET salt=?,hash=? WHERE name=?",(salt,password(new,salt),name))
        db.execute("DELETE FROM sessions WHERE name=?",(name,))

def manage(action,data,who):
    with database() as db:
        if action=="list":return [dict(u) for u in db.execute("SELECT name,role,enabled FROM users ORDER BY name")]
        name=valid_user(data.get("name"))
        if action=="create":create(db,name,data["password"],data["role"])
        else:
            if name==who:raise ValueError("请勿停用自己的账号")
            if type(data.get("enabled")) is not bool:raise ValueError("无效账号状态")
            if not db.execute("UPDATE users SET enabled=? WHERE name=?",(data["enabled"],name)).rowcount:
                raise ValueError("账号不存在")
            db.execute("DELETE FROM sessions WHERE name=?",(name,))
    return {"ok":True}
