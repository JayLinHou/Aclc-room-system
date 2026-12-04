"""MySQL / MariaDB (XAMPP) backend for the Campus Room System.

server.py talks to the database through a small sqlite3-style API (``db.execute(sql, args)`` with ``?``
placeholders, rows readable by name or index, ``lastrowid``, ``commit``/``rollback``/``close``).  This module
provides the same API on top of PyMySQL so the rest of the app does not change.

Setup:  pip install pymysql        (pure Python - works with XAMPP's MariaDB, no compiler needed)
Config (environment variables, XAMPP defaults shown):
    DB_ENGINE=mysql
    MYSQL_HOST=127.0.0.1  MYSQL_PORT=3306  MYSQL_USER=root  MYSQL_PASSWORD=  MYSQL_DATABASE=aclc_room_system
"""
import os
import re
from pathlib import Path

SCHEMA_FILE = Path(__file__).resolve().parent / "database" / "aclc_room_system.sql"


def config():
    return {
        "host": os.environ.get("MYSQL_HOST", "127.0.0.1"),
        "port": int(os.environ.get("MYSQL_PORT", "3306")),
        "user": os.environ.get("MYSQL_USER", "root"),
        "password": os.environ.get("MYSQL_PASSWORD", ""),
        "database": os.environ.get("MYSQL_DATABASE", "aclc_room_system"),
    }


def _pymysql():
    try:
        import pymysql
        return pymysql
    except ImportError:
        raise SystemExit("MySQL mode needs PyMySQL.  Run:  pip install pymysql")


def integrity_errors():
    try:
        import pymysql
        return (pymysql.err.IntegrityError,)
    except ImportError:
        return ()


class Row(dict):
    """Row readable by column name (row["id"]) and by position (row[0])."""
    def __getitem__(self, k):
        if isinstance(k, int):
            return list(self.values())[k]
        return dict.__getitem__(self, k)


class _Cur:
    def __init__(self, cur=None, rows=None):
        self._c, self._rows = cur, rows
        self.lastrowid = getattr(cur, "lastrowid", None)
        self.rowcount = getattr(cur, "rowcount", -1)

    def fetchone(self):
        if self._rows is not None:
            return self._rows.pop(0) if self._rows else None
        r = self._c.fetchone()
        return Row(r) if r is not None else None

    def fetchall(self):
        if self._rows is not None:
            out, self._rows = self._rows, []
            return out
        return [Row(r) for r in self._c.fetchall()]

    def __iter__(self):
        return iter(self.fetchall())


_KEY_COL = re.compile(r"(?<![\w`.'\"])key(?=\s*,\s*value\b)", re.I)


def translate(sql):
    """Turn the app's SQLite-flavoured SQL into MySQL. Pure function (unit-tested without a server)."""
    s = sql.strip().rstrip(";")
    if re.fullmatch(r"BEGIN(\s+IMMEDIATE)?", s, re.I):
        return "START TRANSACTION"
    if re.fullmatch(r"PRAGMA\s+defer_foreign_keys\s*=\s*ON", s, re.I):
        return "SET FOREIGN_KEY_CHECKS=0"
    s = re.sub(r"INSERT\s+OR\s+IGNORE", "INSERT IGNORE", s, flags=re.I)
    s = re.sub(r"ON\s+CONFLICT\s*\(\s*key\s*\)\s*DO\s+UPDATE\s+SET\s+value\s*=\s*excluded\.value",
               "ON DUPLICATE KEY UPDATE value=VALUES(value)", s, flags=re.I)
    s = _KEY_COL.sub("`key`", s)               # `key` is a reserved word in MySQL
    return s.replace("%", "%%").replace("?", "%s")


class Conn:
    def __init__(self, raw):
        self.raw = raw

    def _cursor(self):
        return self.raw.cursor()

    def execute(self, sql, args=()):
        m = re.fullmatch(r"\s*PRAGMA\s+table_info\((\w+)\)\s*", sql, re.I)
        if m:                                   # column names, shaped like SQLite's table_info
            c = self._cursor()
            c.execute(f"SHOW COLUMNS FROM `{m.group(1)}`")
            return _Cur(rows=[Row({"name": r["Field"]}) for r in c.fetchall()])
        c = self._cursor()
        c.execute(translate(sql), tuple(args) if args else None)
        return _Cur(cur=c)

    def executemany(self, sql, seq):
        c = self._cursor()
        c.executemany(translate(sql), [tuple(a) for a in seq])
        return _Cur(cur=c)

    def commit(self):
        self.raw.commit()

    def rollback(self):
        self.raw.rollback()

    def close(self):
        try:
            self.raw.close()
        except Exception:
            pass


def _connect(database=True):
    pymysql = _pymysql()
    cfg = config()
    return pymysql.connect(host=cfg["host"], port=cfg["port"], user=cfg["user"], password=cfg["password"],
                           database=cfg["database"] if database else None, charset="utf8mb4",
                           cursorclass=pymysql.cursors.DictCursor, autocommit=False, connect_timeout=10)


def connect():
    return Conn(_connect())


def ensure_database():
    """Create the database and tables from database/aclc_room_system.sql if they are missing (idempotent)."""
    cfg = config()
    raw = _connect(database=False)
    try:
        with raw.cursor() as c:
            c.execute(f"CREATE DATABASE IF NOT EXISTS `{cfg['database']}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci")
            c.execute(f"USE `{cfg['database']}`")
            text = SCHEMA_FILE.read_text(encoding="utf-8")
            text = re.sub(r"(?m)^\s*--.*$", "", text)           # drop comment lines
            for stmt in re.split(r";\s*(?:\n|$)", text):
                st = stmt.strip()
                if st and not re.match(r"(CREATE\s+DATABASE|USE)\b", st, re.I):
                    c.execute(st)
        raw.commit()
    finally:
        raw.close()
