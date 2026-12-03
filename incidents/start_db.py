"""Install/start the isolated Windows PostgreSQL/PostGIS instance for this project."""
import hashlib
import json
import os
from pathlib import Path
import secrets
import shutil
import subprocess
from urllib.request import urlopen
from zipfile import ZipFile

import psycopg
from psycopg import sql

HOME = Path(os.environ["LOCALAPPDATA"]) / "EmergencyCommandPG17"
BIN = HOME / "pgsql/bin"
PORT = 55438
PACKAGES = [
    ("postgres.zip", "https://get.enterprisedb.com/postgresql/postgresql-17.12-2-windows-x64-binaries.zip",
     "520c8c6f19abb3b31fa83ec5e486e2f769eedd7593d94e60a7cda8a5bfb4df91"),
    ("postgis.zip", "https://download.osgeo.org/postgis/windows/pg17/postgis-bundle-pg17-3.7.0x64.zip",
     "eceb7ed45276db6c9f8757e65ccf8d0ceedaebdcd0c401d442371ce8def61450"),
]


def install():
    if (HOME / "installed-17.12-3.7.0").exists():
        return
    for name, url, expected in PACKAGES:
        archive = HOME / name
        if not archive.exists():
            partial = archive.with_suffix(".download")
            with urlopen(url, timeout=120) as src, partial.open("wb") as dst:
                shutil.copyfileobj(src, dst)
            partial.replace(archive)
        with archive.open("rb") as f:
            if hashlib.file_digest(f, "sha256").hexdigest() != expected:
                raise ValueError(f"校验失败：{archive}")
        with ZipFile(archive) as z:
            for member in z.infolist():
                parts = Path(member.filename).parts[1:]
                if not parts or parts[0] not in {"bin", "lib", "share", "gdal-data", "server_license.txt", "LICENSE"}:
                    continue
                target = (HOME / "pgsql").joinpath(*parts)
                if member.is_dir():
                    continue
                if name == "postgis.zip" and parts == ("bin", "libcurl.dll"):
                    continue  # Keep EDB's matching libcurl and runtime dependencies.
                if not target.resolve().is_relative_to((HOME / "pgsql").resolve()):
                    raise ValueError("非法包路径")
                target.parent.mkdir(parents=True, exist_ok=True)
                with z.open(member) as src, target.open("wb") as dst:
                    shutil.copyfileobj(src, dst)
    (HOME / "installed-17.12-3.7.0").touch()


def start():
    HOME.mkdir(parents=True, exist_ok=True)
    install()
    os.environ["PATH"] = str(BIN) + os.pathsep + os.environ["PATH"]
    data = HOME / "data"
    pwfile = HOME / "admin.secret"
    if not (data / "PG_VERSION").exists():
        if not pwfile.exists():
            pwfile.write_text(secrets.token_hex(32), encoding="ascii")
        subprocess.run([BIN/"initdb.exe","-D",data,"-U","postgres","--auth=scram-sha-256",
                        "--locale=C","--encoding=UTF8",f"--pwfile={pwfile}"], check=True)
    ctl = [str(BIN/"pg_ctl.exe"), "-D", str(data)]
    if subprocess.run(ctl + ["status"], stdout=subprocess.DEVNULL).returncode:
        subprocess.run(ctl + ["-l",str(HOME/"server.log"),"-o",f"-h 127.0.0.1 -p {PORT}","-w","start"],
                       check=True, creationflags=subprocess.CREATE_NO_WINDOW)
    admin = dict(host="127.0.0.1",port=PORT,user="postgres",password=pwfile.read_text().strip())
    appfile = HOME / "connection.json"
    if not appfile.exists():
        appfile.write_text(json.dumps(dict(host=admin["host"],port=PORT,user="rescue_app",
                                          dbname="rescuedesk",password=secrets.token_hex(32))),encoding="utf-8")
    app = json.loads(appfile.read_text(encoding="utf-8"))
    with psycopg.connect(**admin, dbname="postgres", autocommit=True) as conn:
        if not conn.execute("SELECT 1 FROM pg_roles WHERE rolname='rescue_app'").fetchone():
            conn.execute(sql.SQL("CREATE ROLE rescue_app LOGIN PASSWORD {}").format(sql.Literal(app["password"])))
        if not conn.execute("SELECT 1 FROM pg_database WHERE datname='rescuedesk'").fetchone():
            conn.execute("CREATE DATABASE rescuedesk OWNER rescue_app")
    with psycopg.connect(**admin, dbname="rescuedesk") as conn:
        conn.execute("CREATE EXTENSION IF NOT EXISTS postgis")
        print("数据库就绪 · 127.0.0.1:%s · PostgreSQL %s · PostGIS %s" % (
            PORT, conn.info.server_version,conn.execute("SELECT postgis_lib_version()").fetchone()[0]))


if __name__ == "__main__":
    start()
