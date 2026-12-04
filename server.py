#!/usr/bin/env python3
"""ACLC College Mandaue - Campus Room Availability and Monitoring System.

Backend: Python standard library + SQLite (default, zero dependencies) or MySQL/MariaDB from XAMPP
(DB_ENGINE=mysql, needs `pip install pymysql` - see README).
Run:  python3 server.py            (add --demo to load sample users/bookings)
"""
import argparse
import hashlib
import hmac
import json
import os
import re
import secrets
import smtplib
import sqlite3
import sys
import threading
import time
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlparse

try:
    from zoneinfo import ZoneInfo
    TZ = ZoneInfo(os.environ.get("APP_TZ", "Asia/Manila"))
except Exception:  # tzdata missing
    TZ = timezone(timedelta(hours=8))

ROOT = Path(__file__).resolve().parent
STATIC = ROOT / "static"
DB_PATH = os.environ.get("DB_PATH", str(ROOT / "data" / "campus.db"))
DB_ENGINE = os.environ.get("DB_ENGINE", "sqlite").strip().lower()   # "sqlite" (default) or "mysql" (XAMPP)
if DB_ENGINE not in ("sqlite", "mysql"):
    raise SystemExit("DB_ENGINE must be 'sqlite' or 'mysql'")
if DB_ENGINE == "mysql":
    import mysql_backend
    INTEGRITY_ERRORS = (sqlite3.IntegrityError,) + mysql_backend.integrity_errors()
else:
    INTEGRITY_ERRORS = (sqlite3.IntegrityError,)
VERSION = "1.0.0"
STARTED_AT = None
PBKDF2_ITERS = 200_000
ROLES = ("admin", "faculty", "staff", "student")
RESERVE_ROLES = {"admin", "faculty", "staff", "student"}
MONITOR_ROLES = {"admin","faculty", "staff"}

DEFAULT_SETTINGS = {
    "system_name": "ACLC College Mandaue - Room Monitoring System",
    "academic_year": "SY 2026 - 2027",
    "default_view": "dashboard",
    "time_format": "12",
    "language": "en",
    "refresh_seconds": 60,
    "notify_email": True,
    "notify_push": True,
    "notify_emergency": True,
    "notify_reservation": False,
    "campus_lat": 10.3236,
    "campus_lng": 123.9406,
    "open_time": "07:00",
    "close_time": "21:00",
    "advance_days": 14,
}
SETTING_TYPES = {
    "system_name": str, "academic_year": str, "default_view": str, "time_format": str,
    "language": str, "refresh_seconds": int, "notify_email": bool, "notify_push": bool,
    "notify_emergency": bool, "notify_reservation": bool, "campus_lat": float,
    "campus_lng": float, "open_time": str, "close_time": str, "advance_days": int,
}

SCHEMA = """
CREATE TABLE IF NOT EXISTS users(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  username TEXT UNIQUE,
  role TEXT NOT NULL CHECK(role IN ('admin','faculty','staff','student')),
  department TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','inactive')),
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS rooms(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  floor INTEGER NOT NULL,
  sort INTEGER NOT NULL DEFAULT 0,
  capacity INTEGER NOT NULL DEFAULT 40,
  type TEXT NOT NULL DEFAULT 'Classroom',
  location TEXT NOT NULL DEFAULT 'Main Building',
  override TEXT NOT NULL DEFAULT 'auto' CHECK(override IN ('auto','occupied','maintenance')),
  force_available INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS reservations(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  room_id INTEGER NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  date TEXT NOT NULL,
  start TEXT NOT NULL,
  end TEXT NOT NULL,
  purpose TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','cancelled')),
  approval_status TEXT NOT NULL DEFAULT 'approved' CHECK(approval_status IN ('pending','approved','rejected')),
  reviewed_by INTEGER REFERENCES users(id),
  reviewed_at TEXT,
  review_note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_res_room_date ON reservations(room_id, date);
CREATE TABLE IF NOT EXISTS sessions(
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS reset_tokens(
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at REAL NOT NULL,
  used INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS activities(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS alerts(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  level TEXT NOT NULL DEFAULT 'info',
  title TEXT NOT NULL,
  message TEXT NOT NULL DEFAULT '',
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS contacts(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'security',
  sort INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT NOT NULL);
"""
BACKUP_TABLES = ["users", "rooms", "reservations", "activities", "alerts", "contacts", "settings"]


# --------------------------------------------------------------------------- utils
def now():
    return datetime.now(TZ)


def iso_now():
    return now().isoformat(timespec="seconds")


def get_db():
    if DB_ENGINE == "mysql":
        return mysql_backend.connect()
    Path(DB_PATH).parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH, timeout=15)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys=ON")
    conn.execute("PRAGMA journal_mode=WAL")
    return conn


def hash_password(pw):
    salt = secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac("sha256", pw.encode(), salt.encode(), PBKDF2_ITERS).hex()
    return f"pbkdf2${PBKDF2_ITERS}${salt}${dk}"


def verify_password(pw, stored):
    try:
        _, iters, salt, dk = stored.split("$")
        cand = hashlib.pbkdf2_hmac("sha256", pw.encode(), salt.encode(), int(iters)).hex()
        return hmac.compare_digest(cand, dk)
    except Exception:
        return False


def sha(s):
    return hashlib.sha256(s.encode()).hexdigest()


class ApiError(Exception):
    def __init__(self, status, message):
        super().__init__(message)
        self.status = status
        self.message = message


EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def check_password_policy(pw):
    if not isinstance(pw, str) or len(pw) < 8 or len(pw) > 128:
        raise ApiError(400, "Password must be 8-128 characters.")
    if not re.search(r"[A-Za-z]", pw) or not re.search(r"\d", pw):
        raise ApiError(400, "Password must contain at least one letter and one number.")


def clean_str(v, field, minlen=1, maxlen=120):
    if not isinstance(v, str):
        raise ApiError(400, f"{field} is required.")
    v = v.strip()
    if len(v) < minlen or len(v) > maxlen:
        raise ApiError(400, f"{field} must be {minlen}-{maxlen} characters.")
    return v


def log_activity(db, kind, message):
    db.execute("INSERT INTO activities(kind,message,created_at) VALUES(?,?,?)", (kind, message, iso_now()))


def get_settings(db):
    out = dict(DEFAULT_SETTINGS)
    for r in db.execute("SELECT key,value FROM settings"):
        if r["key"] in SETTING_TYPES:
            try:
                out[r["key"]] = json.loads(r["value"])
            except Exception:
                pass
    return out


def hm_to_min(s):
    h, m = s.split(":")
    return int(h) * 60 + int(m)


# --------------------------------------------------------------------------- seeding
def init_db(demo=False):
    if DB_ENGINE == "mysql":
        mysql_backend.ensure_database()          # creates the database + tables (database/aclc_room_system.sql)
    db = get_db()
    if DB_ENGINE != "mysql":
        db.executescript(SCHEMA)
    # Upgrade existing databases without losing reservations.
    cols = {r["name"] for r in db.execute("PRAGMA table_info(reservations)")}
    if "approval_status" not in cols:
        db.execute("ALTER TABLE reservations ADD COLUMN approval_status TEXT NOT NULL DEFAULT 'approved'")
    if "reviewed_by" not in cols:
        db.execute("ALTER TABLE reservations ADD COLUMN reviewed_by INTEGER REFERENCES users(id)")
    if "reviewed_at" not in cols:
        db.execute("ALTER TABLE reservations ADD COLUMN reviewed_at TEXT")
    if "review_note" not in cols:
        db.execute("ALTER TABLE reservations ADD COLUMN review_note TEXT NOT NULL DEFAULT ''")
    room_cols = {r["name"] for r in db.execute("PRAGMA table_info(rooms)")}
    if "force_available" not in room_cols:
        db.execute("ALTER TABLE rooms ADD COLUMN force_available INTEGER NOT NULL DEFAULT 0")
    # Requested campus room relocations apply to both fresh and existing installations.
    db.execute("UPDATE rooms SET floor=2 WHERE name='Library'")
    db.execute("UPDATE rooms SET floor=3 WHERE name='Main Auditorium'")
    if not db.execute("SELECT 1 FROM rooms").fetchone():
        rooms = []
        for i in range(1, 11):
            rooms.append((f"Room 10{i}" if i < 10 else "Room 110", 1, i, 40, "Classroom", "East Wing" if i > 5 else "West Wing"))
        rooms.append(("Library", 2, 11, 80, "Library", "East Wing"))
        for i in range(1, 11):
            rooms.append((f"Room 20{i}" if i < 10 else "Room 210", 2, i, 40, "Classroom", "Main Building"))
        rooms.append(("Main Auditorium", 3, 11, 300, "Auditorium", "Main Building"))
        third = [("Network Laboratory", 30, "Laboratory"), ("Room 301", 40, "Classroom"),
                 ("Software Laboratory 2", 35, "Laboratory"), ("Software Laboratory 1", 35, "Laboratory"),
                 ("Room 302", 40, "Classroom"), ("Mock Hotel", 25, "Laboratory"),
                 ("Final Laboratory", 30, "Laboratory"), ("Room 303", 40, "Classroom")]
        for i, (n, cap, t) in enumerate(third, 1):
            rooms.append((n, 3, i, cap, t, "Main Building"))
        db.executemany("INSERT INTO rooms(name,floor,sort,capacity,type,location) VALUES(?,?,?,?,?,?)", rooms)
    # Rooms that appear on the real floor-plan pictures (added to new and existing installations if missing).
    for n, fl, cap, t in [("Room 212", 2, 40, "Classroom"), ("Room 213", 2, 40, "Classroom"), ("Room 214", 2, 40, "Classroom"),
                          ("Room 215", 2, 40, "Classroom"), ("Software Laboratory 3", 3, 35, "Laboratory"),
                          ("HERM Laboratory", 3, 30, "Laboratory")]:
        if not db.execute("SELECT 1 FROM rooms WHERE name=?", (n,)).fetchone():
            nxt = db.execute("SELECT COALESCE(MAX(sort),0)+1 FROM rooms WHERE floor=?", (fl,)).fetchone()[0]
            db.execute("INSERT INTO rooms(name,floor,sort,capacity,type,location) VALUES(?,?,?,?,?,?)", (n, fl, nxt, cap, t, "Main Building"))
    if not db.execute("SELECT 1 FROM contacts").fetchone():
        db.executemany("INSERT INTO contacts(name,phone,kind,sort) VALUES(?,?,?,?)", [
            ("Campus Security", "(032) 888-1234", "security", 1),
            ("Fire Department", "911 / (032) 266-2012", "fire", 2),
            ("Medical Assistance", "(032) 888-5678", "medical", 3)])
    for k, v in DEFAULT_SETTINGS.items():
        db.execute("INSERT OR IGNORE INTO settings(key,value) VALUES(?,?)", (k, json.dumps(v)))
    if not db.execute("SELECT 1 FROM users WHERE role='admin'").fetchone():
        pw = os.environ.get("ADMIN_PASSWORD")
        generated = False
        if not pw:
            pw, generated = secrets.token_urlsafe(9) + "7a", True
        email = os.environ.get("ADMIN_EMAIL", "admin@aclcmandaue.edu.ph").lower()
        db.execute("INSERT INTO users(name,email,username,role,department,status,password_hash,created_at) VALUES(?,?,?,?,?,?,?,?)",
                   (os.environ.get("ADMIN_NAME", "System Administrator"), email, "admin", "admin", "IT Department", "active",
                    hash_password(pw), iso_now()))
        print("=" * 60)
        print(f" First run: admin account created\n   login:    {email}  (or username 'admin')")
        print(f"   password: {pw}" + ("   <- generated, save it now" if generated else ""))
        print("=" * 60)
    if demo and not db.execute("SELECT 1 FROM users WHERE role!='admin'").fetchone():
        seed_demo(db)
    db.commit()
    db.close()


def seed_demo(db):
    pw = hash_password("Demo@12345")
    people = [
        ("Maria Santos", "maria.santos@aclcmandaue.edu.ph", "faculty", "BSIT", "active"),
        ("John Carlo Dela Cruz", "johncarlo@aclcmandaue.edu.ph", "faculty", "BSBA", "active"),
        ("Angelica Reyes", "angelica.reyes@aclcmandaue.edu.ph", "staff", "Registrar", "active"),
        ("Rafael Kim Tan", "rafael.tan@aclcmandaue.edu.ph", "student", "BSIT 1-D", "active"),
        ("Clarisse Mae Flores", "clarisse.flores@aclcmandaue.edu.ph", "student", "BSIT 1-D", "active"),
        ("Daniel Paragas", "daniel.paragas@aclcmandaue.edu.ph", "student", "BSBA 1-A", "inactive"),
        ("Jessa Marie Villanueva", "jessa.v@aclcmandaue.edu.ph", "student", "BSIT 2-A", "active"),
        ("Mark Anthony Lim", "mark.lim@aclcmandaue.edu.ph", "faculty", "IT Department", "active"),
        ("Christine Joy Naparan", "christine.n@aclcmandaue.edu.ph", "staff", "Library", "active"),
    ]
    for name, email, role, dept, status in people:
        db.execute("INSERT INTO users(name,email,username,role,department,status,password_hash,created_at) VALUES(?,?,?,?,?,?,?,?)",
                   (name, email, email.split("@")[0], role, dept, status, pw, iso_now()))
    uid = {r["email"]: r["id"] for r in db.execute("SELECT id,email FROM users")}
    rid = {r["name"]: r["id"] for r in db.execute("SELECT id,name FROM rooms")}
    today = now().date()
    tomorrow = today + timedelta(days=1)
    demo = [
        ("Room 208", "maria.santos@aclcmandaue.edu.ph", today, "08:00", "10:00", "Class (IT101)"),
        ("Room 201", "johncarlo@aclcmandaue.edu.ph", today, "10:00", "12:00", "Laboratory"),
        ("Room 207", "mark.lim@aclcmandaue.edu.ph", today, "13:00", "15:00", "Meeting"),
        ("Main Auditorium", "angelica.reyes@aclcmandaue.edu.ph", today, "15:00", "17:00", "Event"),
        ("Mock Hotel", "maria.santos@aclcmandaue.edu.ph", tomorrow, "09:00", "11:00", "Event"),
        ("Room 303", "mark.lim@aclcmandaue.edu.ph", tomorrow, "13:00", "16:00", "Class (IT121)"),
    ]
    for room, email, d, s, e, p in demo:
        db.execute("INSERT INTO reservations(room_id,user_id,date,start,end,purpose,created_at) VALUES(?,?,?,?,?,?,?)",
                   (rid[room], uid[email], d.isoformat(), s, e, p, iso_now()))
    db.execute("UPDATE rooms SET override='maintenance' WHERE name='Room 108'")
    log_activity(db, "user_added", "New user Maria Santos added")
    log_activity(db, "user_updated", "User John Carlo Dela Cruz updated")
    log_activity(db, "reserved", "Room 208 has been Reserved")
    db.execute("INSERT INTO alerts(level,title,message,active,created_at) VALUES('info','Routine maintenance on Room 108','Scheduled maintenance window',1,?)", (iso_now(),))


# --------------------------------------------------------------------------- domain logic
def compute_rooms(db, floor=None):
    t = now()
    today, hm = t.date().isoformat(), t.strftime("%H:%M")
    res = db.execute("""SELECT r.*, u.name AS user_name FROM reservations r JOIN users u ON u.id=r.user_id
                        WHERE r.date=? AND r.status='active' AND r.approval_status='approved' ORDER BY r.start""", (today,)).fetchall()
    by_room = {}
    for r in res:
        by_room.setdefault(r["room_id"], []).append(r)
    q = "SELECT * FROM rooms" + (" WHERE floor=?" if floor else "") + " ORDER BY floor, sort, id"
    out = []
    for room in db.execute(q, (floor,) if floor else ()):
        rs = by_room.get(room["id"], [])
        cur = next((r for r in rs if r["start"] <= hm < r["end"]), None)
        nxt = next((r for r in rs if r["start"] > hm), None)
        if room["override"] == "maintenance":
            status = "maintenance"
        elif room["force_available"] and room["override"] == "auto":
            status = "available"      # manual "Available" override ignores bookings
        elif room["override"] == "occupied" or cur:
            status = "occupied"
        elif nxt:
            status = "reserved"
        else:
            status = "available"
        brief = lambda r: None if not r else {"purpose": r["purpose"], "user": r["user_name"], "start": r["start"], "end": r["end"]}
        out.append({"id": room["id"], "name": room["name"], "floor": room["floor"], "capacity": room["capacity"],
                    "type": room["type"], "location": room["location"],
                    "override": "available" if room["force_available"] and room["override"] == "auto" else room["override"],
                    "status": status, "current": brief(cur), "next": brief(nxt)})
    return out


def summary(db):
    rooms = compute_rooms(db)
    c = {"total": len(rooms), "available": 0, "occupied": 0, "reserved": 0, "maintenance": 0}
    floors = {}
    for r in rooms:
        c[r["status"]] += 1
        f = floors.setdefault(str(r["floor"]), {"total": 0, "available": 0, "occupied": 0, "reserved": 0, "maintenance": 0})
        f["total"] += 1
        f[r["status"]] += 1
    usable = c["total"] - c["maintenance"]
    c["occupancy"] = round(100 * (c["occupied"] + c["reserved"]) / usable) if usable else 0
    c["floors"] = floors
    c["alerts"] = db.execute("SELECT COUNT(*) FROM alerts WHERE active=1").fetchone()[0]
    return c


def reservation_rows(db, where, args):
    rows = db.execute(f"""SELECT r.id,r.room_id,r.user_id,r.date,r.start,r.end,r.purpose,r.status,r.approval_status,r.review_note,
                          rm.name AS room_name, rm.floor AS floor, u.name AS user_name
                          FROM reservations r JOIN rooms rm ON rm.id=r.room_id JOIN users u ON u.id=r.user_id
                          WHERE {where} ORDER BY r.date, r.start""", args).fetchall()
    return [dict(r) for r in rows]


def public_user(u):
    return {"id": u["id"], "name": u["name"], "email": u["email"], "username": u["username"], "role": u["role"],
            "department": u["department"], "status": u["status"], "created_at": u["created_at"]}


# --------------------------------------------------------------------------- email (optional SMTP)
def send_email(to, subject, body):
    host = os.environ.get("SMTP_HOST")
    print(f"[mail] to={to} subject={subject}\n{body}\n")
    if not host:
        return

    def _send():
        try:
            msg = EmailMessage()
            msg["From"] = os.environ.get("SMTP_FROM", "no-reply@aclcmandaue.edu.ph")
            msg["To"], msg["Subject"] = to, subject
            msg.set_content(body)
            with smtplib.SMTP(host, int(os.environ.get("SMTP_PORT", "587")), timeout=15) as s:
                if os.environ.get("SMTP_STARTTLS", "1") == "1":
                    s.starttls()
                if os.environ.get("SMTP_USER"):
                    s.login(os.environ["SMTP_USER"], os.environ.get("SMTP_PASSWORD", ""))
                s.send_message(msg)
        except Exception as e:
            print("[mail] send failed:", e)
    threading.Thread(target=_send, daemon=True).start()


# --------------------------------------------------------------------------- rate limiting
_rl, _rl_lock = {}, threading.Lock()


def rate_limited(key, limit, window):
    t = time.time()
    with _rl_lock:
        hits = [x for x in _rl.get(key, []) if t - x < window]
        _rl[key] = hits
        return len(hits) >= limit


def rate_hit(key):
    with _rl_lock:
        _rl.setdefault(key, []).append(time.time())


# --------------------------------------------------------------------------- routing
ROUTES = []


def route(method, pattern, roles=None, auth=True, max_body=64 * 1024):
    def deco(fn):
        ROUTES.append((method, re.compile("^" + pattern + "$"), fn, roles, auth, max_body))
        return fn
    return deco


class Raw:
    def __init__(self, data, ctype, headers=None):
        self.data, self.ctype, self.headers = data, ctype, headers or {}


class Ctx:
    def __init__(self, db, user, body, query, params, ip):
        self.db, self.user, self.body, self.query, self.params, self.ip = db, user, body, query, params, ip
        self.cookies = []  # Set-Cookie headers to emit


# ---- auth
def start_session(ctx, user_id, remember):
    token = secrets.token_urlsafe(32)
    ttl = 30 * 86400 if remember else 12 * 3600
    ctx.db.execute("INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)", (sha(token), user_id, time.time() + ttl))
    secure = "; Secure" if os.environ.get("COOKIE_SECURE") == "1" else ""
    maxage = f"; Max-Age={ttl}" if remember else ""
    ctx.cookies.append(f"sid={token}; Path=/; HttpOnly; SameSite=Lax{maxage}{secure}")


@route("POST", "/api/auth/login", auth=False)
def login(ctx):
    ident = clean_str(ctx.body.get("identifier"), "Email or username", 1, 160).lower()
    pw = ctx.body.get("password")
    if not isinstance(pw, str) or not pw:
        raise ApiError(400, "Password is required.")
    key = f"login:{ctx.ip}:{ident}"
    if rate_limited(key, 5, 600):
        raise ApiError(429, "Too many failed attempts. Try again in a few minutes.")
    u = ctx.db.execute("SELECT * FROM users WHERE lower(email)=? OR lower(username)=?", (ident, ident)).fetchone()
    ok = u and verify_password(pw, u["password_hash"])
    if not u:
        verify_password(pw, "pbkdf2$1$00$00")  # keep timing roughly constant
    if not ok:
        rate_hit(key)
        raise ApiError(401, "Invalid email/username or password.")
    if u["status"] != "active":
        raise ApiError(403, "This account is inactive. Contact the administrator.")
    start_session(ctx, u["id"], bool(ctx.body.get("remember")))
    return {"user": public_user(u)}


@route("POST", "/api/auth/register", auth=False)
def register(ctx):
    b = ctx.body
    name = clean_str(b.get("name"), "Full name", 2, 80)
    email = clean_str(b.get("email"), "Email", 5, 120).lower()
    if not EMAIL_RE.match(email):
        raise ApiError(400, "Enter a valid email address.")
    role = b.get("role")
    if role not in ("faculty", "staff", "student"):
        raise ApiError(400, "Select a role.")
    check_password_policy(b.get("password"))
    if b.get("password") != b.get("confirm"):
        raise ApiError(400, "Passwords do not match.")
    if rate_limited(f"reg:{ctx.ip}", 10, 3600):
        raise ApiError(429, "Too many registrations from this address.")
    rate_hit(f"reg:{ctx.ip}")
    if ctx.db.execute("SELECT 1 FROM users WHERE lower(email)=?", (email,)).fetchone():
        raise ApiError(409, "An account with this email already exists.")
    uname = unique_username(ctx.db, email.split("@")[0])
    cur = ctx.db.execute("INSERT INTO users(name,email,username,role,department,status,password_hash,created_at) VALUES(?,?,?,?,?,?,?,?)",
                         (name, email, uname, role, clean_str(b.get("department") or "", "Department", 0, 80), "active",
                          hash_password(b["password"]), iso_now()))
    log_activity(ctx.db, "user_added", f"New user {name} registered")
    start_session(ctx, cur.lastrowid, False)
    u = ctx.db.execute("SELECT * FROM users WHERE id=?", (cur.lastrowid,)).fetchone()
    return 201, {"user": public_user(u)}


def unique_username(db, base):
    base = re.sub(r"[^a-z0-9._-]", "", base.lower())[:30] or "user"
    cand, n = base, 1
    while db.execute("SELECT 1 FROM users WHERE username=?", (cand,)).fetchone():
        n += 1
        cand = f"{base}{n}"
    return cand


@route("POST", "/api/auth/logout", auth=False)
def logout(ctx):
    tok = ctx.body.get("_sid")
    if tok:
        ctx.db.execute("DELETE FROM sessions WHERE token_hash=?", (sha(tok),))
    ctx.cookies.append("sid=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0")
    return {"ok": True}


@route("GET", "/api/auth/me")
def me(ctx):
    return {"user": public_user(ctx.user)}


@route("POST", "/api/auth/forgot", auth=False)
def forgot(ctx):
    email = clean_str(ctx.body.get("email"), "Email", 3, 120).lower()
    if not EMAIL_RE.match(email):
        raise ApiError(400, "Enter a valid email address.")
    if rate_limited(f"forgot:{ctx.ip}", 5, 3600):
        raise ApiError(429, "Too many requests. Try again later.")
    rate_hit(f"forgot:{ctx.ip}")
    u = ctx.db.execute("SELECT * FROM users WHERE lower(email)=? AND status='active'", (email,)).fetchone()
    out = {"ok": True, "message": "If that email is registered, a reset link has been sent."}
    if u:
        token = secrets.token_urlsafe(32)
        ctx.db.execute("INSERT INTO reset_tokens(token_hash,user_id,expires_at) VALUES(?,?,?)", (sha(token), u["id"], time.time() + 1800))
        base = os.environ.get("BASE_URL", "http://localhost:8000").rstrip("/")
        link = f"{base}/#/reset?token={token}"
        send_email(u["email"], "Reset your ACLC Room System password",
                   f"Hi {u['name']},\n\nUse this link within 30 minutes to reset your password:\n{link}\n\nIf you did not request this, ignore this email.")
        if os.environ.get("DEV_SHOW_RESET_LINK") == "1":
            out["dev_link"] = link
    return out


def valid_reset(db, token):
    if not isinstance(token, str):
        return None
    return db.execute("SELECT * FROM reset_tokens WHERE token_hash=? AND used=0 AND expires_at>?", (sha(token), time.time())).fetchone()


@route("GET", "/api/auth/reset/check", auth=False)
def reset_check(ctx):
    return {"valid": bool(valid_reset(ctx.db, (ctx.query.get("token") or [""])[0]))}


@route("POST", "/api/auth/reset", auth=False)
def reset(ctx):
    row = valid_reset(ctx.db, ctx.body.get("token"))
    if not row:
        raise ApiError(400, "This reset link is invalid or has expired.")
    check_password_policy(ctx.body.get("password"))
    if ctx.body.get("password") != ctx.body.get("confirm"):
        raise ApiError(400, "Passwords do not match.")
    ctx.db.execute("UPDATE users SET password_hash=? WHERE id=?", (hash_password(ctx.body["password"]), row["user_id"]))
    ctx.db.execute("UPDATE reset_tokens SET used=1 WHERE token_hash=?", (row["token_hash"],))
    ctx.db.execute("DELETE FROM sessions WHERE user_id=?", (row["user_id"],))
    return {"ok": True}


@route("POST", "/api/auth/change-password")
def change_password(ctx):
    if not verify_password(str(ctx.body.get("current") or ""), ctx.user["password_hash"]):
        raise ApiError(400, "Current password is incorrect.")
    check_password_policy(ctx.body.get("new"))
    ctx.db.execute("UPDATE users SET password_hash=? WHERE id=?", (hash_password(ctx.body["new"]), ctx.user["id"]))
    return {"ok": True}


# ---- rooms / summary
@route("GET", "/api/summary")
def get_summary(ctx):
    return summary(ctx.db)


@route("GET", "/api/rooms")
def list_rooms(ctx):
    fl = (ctx.query.get("floor") or [""])[0]
    return {"rooms": compute_rooms(ctx.db, int(fl) if fl.isdigit() else None)}


@route("GET", r"/api/rooms/(\d+)")
def get_room(ctx):
    rid = int(ctx.params[0])
    room = next((r for r in compute_rooms(ctx.db) if r["id"] == rid), None)
    if not room:
        raise ApiError(404, "Room not found.")
    return room


@route("PATCH", r"/api/rooms/(\d+)/status", roles=MONITOR_ROLES)
def set_room_status(ctx):
    rid = int(ctx.params[0])
    status = ctx.body.get("status")
    if status not in ("auto", "available", "occupied", "maintenance"):
        raise ApiError(400, "Status must be auto, available, occupied or maintenance.")
    room = ctx.db.execute("SELECT * FROM rooms WHERE id=?", (rid,)).fetchone()
    if not room:
        raise ApiError(404, "Room not found.")
    ctx.db.execute("UPDATE rooms SET override=?, force_available=? WHERE id=?",
                   ("auto" if status == "available" else status, 1 if status == "available" else 0, rid))
    label = {"auto": "set to automatic status", "available": "set to Available (Manual Update)", "occupied": "reported as occupied (Manual Update)", "maintenance": "set to Under Maintenance"}[status]
    log_activity(ctx.db, "maintenance" if status == "maintenance" else status if status == "occupied" else "available", f"{room['name']} {label}")
    if status in ("occupied", "maintenance"):
        ctx.db.execute("INSERT INTO alerts(level,title,message,active,created_at) VALUES(?,?,?,?,?)",
                       ("info", f"{room['name']} {label}", f"Updated by {ctx.user['name']}", 1, iso_now()))
    return {"ok": True}


# ---- reservations
@route("GET", "/api/reservations")
def list_reservations(ctx):
    q = ctx.query
    where, args = ["r.status='active'"], []
    if q.get("room_id", [""])[0].isdigit():
        where.append("r.room_id=?"); args.append(int(q["room_id"][0]))
    if q.get("date"):
        where.append("r.date=?"); args.append(q["date"][0])
    if q.get("month"):
        where.append("r.date LIKE ?"); args.append(q["month"][0][:7] + "-%")
    if q.get("mine"):
        where.append("r.user_id=?"); args.append(ctx.user["id"])
    if q.get("approval_status") and q["approval_status"][0] in {"pending", "approved", "rejected"}:
        where.append("r.approval_status=?"); args.append(q["approval_status"][0])
    if q.get("upcoming"):
        where.append("r.date>=?"); args.append(now().date().isoformat())
    return {"reservations": reservation_rows(ctx.db, " AND ".join(where), args)}


@route("GET", "/api/schedule/today")
def schedule_today(ctx):
    t = now()
    rows = reservation_rows(ctx.db, "r.status='active' AND r.date=?", [t.date().isoformat()])
    hm = t.strftime("%H:%M")
    for r in rows:
        r["state"] = "ongoing" if r["start"] <= hm < r["end"] else "upcoming" if r["start"] > hm else "done"
    return {"schedule": rows}


@route("POST", "/api/reservations", roles=RESERVE_ROLES)
def create_reservation(ctx):
    b = ctx.body
    room = ctx.db.execute("SELECT * FROM rooms WHERE id=?", (b.get("room_id"),)).fetchone()
    if not room:
        raise ApiError(404, "Room not found.")
    if room["override"] == "maintenance":
        raise ApiError(409, "This room is under maintenance.")
    d, s, e = b.get("date"), b.get("start"), b.get("end")
    try:
        day = datetime.strptime(d, "%Y-%m-%d").date()
        if not re.fullmatch(r"\d{2}:\d{2}", s or "") or not re.fullmatch(r"\d{2}:\d{2}", e or ""):
            raise ValueError
        hm_to_min(s); hm_to_min(e)
    except Exception:
        raise ApiError(400, "Invalid date or time.")
    purpose = clean_str(b.get("purpose"), "Purpose", 2, 200)
    st = get_settings(ctx.db)
    if hm_to_min(e) <= hm_to_min(s):
        raise ApiError(400, "End time must be after start time.")
    if s < st["open_time"] or e > st["close_time"]:
        raise ApiError(400, f"Rooms can be reserved between {st['open_time']} and {st['close_time']}.")
    t = now()
    if day < t.date() or (day == t.date() and e <= t.strftime("%H:%M")):
        raise ApiError(400, "You cannot reserve a time that has already passed.")
    if day > t.date() + timedelta(days=int(st["advance_days"])):
        raise ApiError(400, f"Rooms can only be reserved up to {st['advance_days']} days in advance.")
    ctx.db.execute("BEGIN IMMEDIATE")
    clash = ctx.db.execute("""SELECT start,end,purpose FROM reservations WHERE room_id=? AND date=? AND status='active'
                              AND start<? AND end>?""", (room["id"], d, e, s)).fetchone()
    if clash:
        raise ApiError(409, f"{room['name']} is already booked {clash['start']}-{clash['end']} ({clash['purpose']}).")
    approval = "pending" if ctx.user["role"] == "student" else "approved"
    cur = ctx.db.execute("""INSERT INTO reservations(room_id,user_id,date,start,end,purpose,approval_status,created_at)
                            VALUES(?,?,?,?,?,?,?,?)""",
                         (room["id"], ctx.user["id"], d, s, e, purpose, approval, iso_now()))
    label = "requested and awaiting faculty/staff approval" if approval == "pending" else "reserved"
    log_activity(ctx.db, "reservation_request" if approval == "pending" else "reserved",
                 f"{room['name']} was {label} by {ctx.user['name']}")
    if approval == "pending":
        ctx.db.execute("INSERT INTO alerts(level,title,message,active,created_at) VALUES('info',?,?,1,?)",
                       ("Room reservation approval needed", f"{ctx.user['name']} requested {room['name']} on {d} ({s}-{e}).", iso_now()))
    return 201, {"id": cur.lastrowid, "approval_status": approval}


@route("PATCH", r"/api/reservations/(\d+)/review", roles={"admin", "faculty", "staff"})
def review_reservation(ctx):
    rid = int(ctx.params[0])
    decision = ctx.body.get("decision")
    if decision not in {"approved", "rejected"}:
        raise ApiError(400, "Decision must be approved or rejected.")
    r = ctx.db.execute("""SELECT r.*,rm.name AS room_name FROM reservations r
                          JOIN rooms rm ON rm.id=r.room_id WHERE r.id=?""", (rid,)).fetchone()
    if not r or r["status"] != "active" or r["approval_status"] != "pending":
        raise ApiError(404, "Pending reservation request not found.")
    if decision == "approved":
        room_state = ctx.db.execute("SELECT override FROM rooms WHERE id=?", (r["room_id"],)).fetchone()
        if room_state and room_state["override"] == "maintenance":
            raise ApiError(409, "This room is currently under maintenance and cannot be approved.")
        clash = ctx.db.execute("""SELECT start,end FROM reservations
            WHERE room_id=? AND date=? AND status='active' AND approval_status='approved'
            AND start<? AND end>?""", (r["room_id"], r["date"], r["end"], r["start"])).fetchone()
        if clash:
            raise ApiError(409, f"This request conflicts with an approved booking ({clash['start']}-{clash['end']}).")
    note = clean_str(ctx.body.get("note") or "", "Review note", 0, 200) if ctx.body.get("note") else ""
    ctx.db.execute("""UPDATE reservations SET approval_status=?,reviewed_by=?,reviewed_at=?,review_note=? WHERE id=?""",
                   (decision, ctx.user["id"], iso_now(), note, rid))
    log_activity(ctx.db, "reserved" if decision == "approved" else "reservation_rejected",
                 f"{r['room_name']} reservation request was {decision} by {ctx.user['name']}")
    return {"ok": True, "approval_status": decision}


@route("DELETE", r"/api/reservations/(\d+)")
def cancel_reservation(ctx):
    r = ctx.db.execute("SELECT r.*, rm.name AS room_name FROM reservations r JOIN rooms rm ON rm.id=r.room_id WHERE r.id=?", (int(ctx.params[0]),)).fetchone()
    if not r or r["status"] != "active":
        raise ApiError(404, "Reservation not found.")
    if r["user_id"] != ctx.user["id"] and ctx.user["role"] not in MONITOR_ROLES:
        raise ApiError(403, "You can only cancel your own reservations.")
    ctx.db.execute("UPDATE reservations SET status='cancelled' WHERE id=?", (r["id"],))
    log_activity(ctx.db, "available", f"Reservation for {r['room_name']} was cancelled")
    return {"ok": True}


# ---- activity / alerts / contacts
@route("GET", "/api/activities")
def activities(ctx):
    lim = min(int((ctx.query.get("limit") or ["10"])[0] or 10), 50)
    kinds = (ctx.query.get("kinds") or [""])[0]
    where, args = "", []
    if kinds:
        ks = [k for k in kinds.split(",") if re.fullmatch(r"[a-z_]+", k)]
        where, args = f"WHERE kind IN ({','.join('?' * len(ks))})", ks
    rows = ctx.db.execute(f"SELECT kind,message,created_at FROM activities {where} ORDER BY id DESC LIMIT ?", (*args, lim)).fetchall()
    return {"activities": [dict(r) for r in rows]}


@route("GET", "/api/alerts")
def alerts(ctx):
    rows = ctx.db.execute("SELECT * FROM alerts ORDER BY active DESC, id DESC LIMIT 20").fetchall()
    return {"alerts": [dict(r) for r in rows]}


@route("POST", "/api/alerts/trigger", roles=MONITOR_ROLES)
def trigger_alert(ctx):
    title = clean_str(ctx.body.get("title") or "Fire Alarm Drill in Progress", "Title", 3, 100)
    msg = clean_str(ctx.body.get("message") or "Please follow the evacuation route.", "Message", 3, 300)
    cur = ctx.db.execute("INSERT INTO alerts(level,title,message,active,created_at) VALUES('emergency',?,?,1,?)", (title, msg, iso_now()))
    log_activity(ctx.db, "alert", f"Emergency alert triggered by {ctx.user['name']}: {title}")
    return 201, {"id": cur.lastrowid}


@route("POST", r"/api/alerts/(\d+)/resolve", roles=MONITOR_ROLES)
def resolve_alert(ctx):
    ctx.db.execute("UPDATE alerts SET active=0 WHERE id=?", (int(ctx.params[0]),))
    return {"ok": True}


@route("GET", "/api/contacts")
def contacts(ctx):
    return {"contacts": [dict(r) for r in ctx.db.execute("SELECT name,phone,kind FROM contacts ORDER BY sort,id")]}


# ---- users (admin)
@route("GET", "/api/users", roles={"admin"})
def list_users(ctx):
    q = ctx.query
    where, args = [], []
    s = (q.get("search") or [""])[0].strip().lower()
    if s:
        where.append("(lower(name) LIKE ? OR lower(email) LIKE ? OR lower(department) LIKE ?)")
        args += [f"%{s}%"] * 3
    role = (q.get("role") or [""])[0]
    if role in ROLES:
        where.append("role=?"); args.append(role)
    w = "WHERE " + " AND ".join(where) if where else ""
    total = ctx.db.execute(f"SELECT COUNT(*) FROM users {w}", args).fetchone()[0]
    per = 10
    page = max(1, int((q.get("page") or ["1"])[0] or 1))
    rows = ctx.db.execute(f"SELECT * FROM users {w} ORDER BY id LIMIT ? OFFSET ?", (*args, per, (page - 1) * per)).fetchall()
    return {"items": [public_user(r) for r in rows], "total": total, "page": page, "pages": max(1, -(-total // per)), "per_page": per}


@route("GET", "/api/users/stats", roles={"admin"})
def user_stats(ctx):
    out = {r: 0 for r in ROLES}
    for r in ctx.db.execute("SELECT role, COUNT(*) c FROM users GROUP BY role"):
        out[r["role"]] = r["c"]
    return {"roles": out, "total": sum(out.values())}


def admin_count(db, exclude=None):
    q, a = "SELECT COUNT(*) FROM users WHERE role='admin' AND status='active'", []
    if exclude:
        q += " AND id!=?"; a.append(exclude)
    return db.execute(q, a).fetchone()[0]


@route("POST", "/api/users", roles={"admin"})
def add_user(ctx):
    b = ctx.body
    name = clean_str(b.get("name"), "Full name", 2, 80)
    email = clean_str(b.get("email"), "Email", 5, 120).lower()
    if not EMAIL_RE.match(email):
        raise ApiError(400, "Enter a valid email address.")
    if b.get("role") not in ROLES:
        raise ApiError(400, "Select a role.")
    check_password_policy(b.get("password"))
    if ctx.db.execute("SELECT 1 FROM users WHERE lower(email)=?", (email,)).fetchone():
        raise ApiError(409, "An account with this email already exists.")
    cur = ctx.db.execute("INSERT INTO users(name,email,username,role,department,status,password_hash,created_at) VALUES(?,?,?,?,?,?,?,?)",
                         (name, email, unique_username(ctx.db, email.split("@")[0]), b["role"],
                          clean_str(b.get("department") or "", "Department", 0, 80), "active", hash_password(b["password"]), iso_now()))
    log_activity(ctx.db, "user_added", f"New user {name} added")
    return 201, {"id": cur.lastrowid}


@route("PATCH", r"/api/users/(\d+)", roles={"admin"})
def edit_user(ctx):
    uid, b = int(ctx.params[0]), ctx.body
    u = ctx.db.execute("SELECT * FROM users WHERE id=?", (uid,)).fetchone()
    if not u:
        raise ApiError(404, "User not found.")
    name = clean_str(b["name"], "Full name", 2, 80) if "name" in b else u["name"]
    email = clean_str(b["email"], "Email", 5, 120).lower() if "email" in b else u["email"]
    if not EMAIL_RE.match(email):
        raise ApiError(400, "Enter a valid email address.")
    if email != u["email"] and ctx.db.execute("SELECT 1 FROM users WHERE lower(email)=? AND id!=?", (email, uid)).fetchone():
        raise ApiError(409, "An account with this email already exists.")
    role = b.get("role", u["role"])
    status = b.get("status", u["status"])
    if role not in ROLES or status not in ("active", "inactive"):
        raise ApiError(400, "Invalid role or status.")
    dept = clean_str(b["department"], "Department", 0, 80) if "department" in b else u["department"]
    if u["role"] == "admin" and u["status"] == "active" and (role != "admin" or status != "active") and admin_count(ctx.db, uid) == 0:
        raise ApiError(400, "At least one active administrator is required.")
    if uid == ctx.user["id"] and status != "active":
        raise ApiError(400, "You cannot deactivate your own account.")
    pw_hash = u["password_hash"]
    if b.get("password"):
        check_password_policy(b["password"])
        pw_hash = hash_password(b["password"])
    ctx.db.execute("UPDATE users SET name=?,email=?,role=?,status=?,department=?,password_hash=? WHERE id=?",
                   (name, email, role, status, dept, pw_hash, uid))
    if status != "active" or b.get("password"):
        ctx.db.execute("DELETE FROM sessions WHERE user_id=?", (uid,))
    log_activity(ctx.db, "user_updated", f"User {name} updated")
    return {"ok": True}


@route("DELETE", r"/api/users/(\d+)", roles={"admin"})
def delete_user(ctx):
    uid = int(ctx.params[0])
    u = ctx.db.execute("SELECT * FROM users WHERE id=?", (uid,)).fetchone()
    if not u:
        raise ApiError(404, "User not found.")
    if uid == ctx.user["id"]:
        raise ApiError(400, "You cannot delete your own account.")
    if u["role"] == "admin" and u["status"] == "active" and admin_count(ctx.db, uid) == 0:
        raise ApiError(400, "At least one active administrator is required.")
    ctx.db.execute("DELETE FROM users WHERE id=?", (uid,))
    log_activity(ctx.db, "user_removed", f"User {u['name']} removed")
    return {"ok": True}


# ---- settings / system / backup
@route("GET", "/api/settings")
def read_settings(ctx):
    return {"settings": get_settings(ctx.db)}


@route("PUT", "/api/settings", roles={"admin"})
def write_settings(ctx):
    cur = get_settings(ctx.db)
    for k, v in ctx.body.items():
        if k not in SETTING_TYPES:
            continue
        typ = SETTING_TYPES[k]
        if typ is bool:
            if not isinstance(v, bool):
                raise ApiError(400, f"{k} must be true/false.")
        elif typ is int:
            lo, hi = (5, 3600) if k == "refresh_seconds" else (1, 365)
            if not isinstance(v, int) or isinstance(v, bool) or not lo <= v <= hi:
                raise ApiError(400, f"{k} must be a whole number from {lo} to {hi}.")
        elif typ is float:
            if not isinstance(v, (int, float)) or isinstance(v, bool):
                raise ApiError(400, f"Invalid value for {k}.")
            v = float(v)
        else:
            v = clean_str(v, k, 1, 120)
        if k in ("open_time", "close_time") and not re.fullmatch(r"([01]\d|2[0-3]):[0-5]\d", v):
            raise ApiError(400, f"{k} must be HH:MM.")
        if k == "time_format" and v not in ("12", "24"):
            raise ApiError(400, "time_format must be 12 or 24.")
        if k == "default_view" and v not in ("dashboard", "map", "reservations", "monitoring"):
            raise ApiError(400, "Invalid default view.")
        cur[k] = v
    if cur["open_time"] >= cur["close_time"]:
        raise ApiError(400, "Opening time must be before closing time.")
    for k, v in cur.items():
        ctx.db.execute("INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", (k, json.dumps(v)))
    return {"settings": cur}


@route("GET", "/api/system")
def system_info(ctx):
    ctx.db.execute("SELECT 1")
    return {"version": VERSION, "database": "Connected", "server": "Online", "started_at": STARTED_AT,
            "server_time": iso_now(), "timezone": str(TZ)}


@route("GET", "/api/admin/backup", roles={"admin"})
def backup(ctx):
    data = {"version": VERSION, "created_at": iso_now(), "tables": {}}
    for t in BACKUP_TABLES:
        data["tables"][t] = [dict(r) for r in ctx.db.execute(f"SELECT * FROM {t}")]
    name = f"campus-backup-{now().strftime('%Y%m%d-%H%M%S')}.json"
    return Raw(json.dumps(data).encode(), "application/json", {"Content-Disposition": f'attachment; filename="{name}"'})


@route("POST", "/api/admin/restore", roles={"admin"}, max_body=25 * 1024 * 1024)
def restore(ctx):
    tables = ctx.body.get("tables")
    if not isinstance(tables, dict) or not all(t in tables and isinstance(tables[t], list) for t in BACKUP_TABLES):
        raise ApiError(400, "This is not a valid backup file.")
    if not any(u.get("role") == "admin" and u.get("status") == "active" for u in tables["users"]):
        raise ApiError(400, "Backup must contain at least one active administrator.")
    db = ctx.db
    db.execute("BEGIN IMMEDIATE")
    db.execute("PRAGMA defer_foreign_keys=ON")
    for t in ("reservations", "sessions", "reset_tokens", "activities", "alerts", "contacts", "settings", "rooms", "users"):
        db.execute(f"DELETE FROM {t}")
    for t in ("users", "rooms", "reservations", "activities", "alerts", "contacts", "settings"):
        cols = [r["name"] for r in db.execute(f"PRAGMA table_info({t})")]
        for row in tables[t]:
            use = [c for c in cols if c in row]
            db.execute(f"INSERT INTO {t}({','.join(use)}) VALUES({','.join('?' * len(use))})", [row[c] for c in use])
    ctx.cookies.append("sid=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0")
    return {"ok": True, "relogin": True}


# --------------------------------------------------------------------------- HTTP layer
SEC_HEADERS = {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "same-origin",
    "Content-Security-Policy": "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; "
                               "script-src 'self'; frame-src https://www.google.com https://maps.google.com; "
                               "frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
}
MIME = {".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
        ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".json": "application/json"}


class Handler(BaseHTTPRequestHandler):
    server_version = "CampusRooms/" + VERSION
    protocol_version = "HTTP/1.1"

    def log_message(self, fmt, *args):
        if os.environ.get("QUIET") != "1":
            sys.stderr.write("%s %s\n" % (self.address_string(), fmt % args))

    def _send(self, status, body, ctype, extra=None, cookies=None):
        self.send_response(status)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store" if ctype.startswith("application/json") else "no-cache")
        for k, v in SEC_HEADERS.items():
            self.send_header(k, v)
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        for c in cookies or []:
            self.send_header("Set-Cookie", c)
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def _json(self, status, obj, cookies=None):
        self._send(status, json.dumps(obj).encode(), "application/json; charset=utf-8", cookies=cookies)

    def do_GET(self): self.handle_any()
    def do_HEAD(self): self.handle_any()
    def do_POST(self): self.handle_any()
    def do_PUT(self): self.handle_any()
    def do_PATCH(self): self.handle_any()
    def do_DELETE(self): self.handle_any()

    def handle_any(self):
        url = urlparse(self.path)
        if url.path.startswith("/api/"):
            return self.handle_api(url)
        if self.command not in ("GET", "HEAD"):
            return self._json(405, {"error": "Method not allowed"})
        self.handle_static(url.path)

    def handle_static(self, path):
        rel = unquote(path).lstrip("/") or "index.html"
        f = (STATIC / rel).resolve()
        if not str(f).startswith(str(STATIC.resolve())) or not f.is_file():
            f = STATIC / "index.html"
        self._send(200, f.read_bytes(), MIME.get(f.suffix, "application/octet-stream"))

    def cookie_sid(self):
        for part in (self.headers.get("Cookie") or "").split(";"):
            k, _, v = part.strip().partition("=")
            if k == "sid":
                return v
        return None

    def handle_api(self, url):
        method = "GET" if self.command == "HEAD" else self.command
        match = None
        path_exists = False
        for m, rx, fn, roles, auth, max_body in ROUTES:
            mt = rx.match(url.path)
            if mt:
                path_exists = True
                if m == method:
                    match = (fn, roles, auth, max_body, mt.groups())
                    break
        if not match:
            return self._json(405 if path_exists else 404, {"error": "Not found"})
        fn, roles, auth, max_body, groups = match
        db = None
        try:
            body = {}
            if method in ("POST", "PUT", "PATCH", "DELETE"):
                origin = self.headers.get("Origin")
                if origin and urlparse(origin).netloc != self.headers.get("Host"):
                    raise ApiError(403, "Cross-origin request blocked.")
                n = int(self.headers.get("Content-Length") or 0)
                if n > max_body:
                    raise ApiError(413, "Request too large.")
                if n:
                    if "application/json" not in (self.headers.get("Content-Type") or ""):
                        raise ApiError(415, "Content-Type must be application/json.")
                    try:
                        body = json.loads(self.rfile.read(n) or b"{}")
                    except ValueError:
                        raise ApiError(400, "Invalid JSON.")
                    if not isinstance(body, dict):
                        raise ApiError(400, "JSON object expected.")
            db = get_db()
            sid = self.cookie_sid()
            user = None
            if sid:
                user = db.execute("""SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id
                                     WHERE s.token_hash=? AND s.expires_at>? AND u.status='active'""", (sha(sid), time.time())).fetchone()
            if auth and not user:
                raise ApiError(401, "Please sign in.")
            if roles and (not user or user["role"] not in roles):
                raise ApiError(403, "You do not have permission to do that.")
            if url.path == "/api/auth/logout":
                body["_sid"] = sid
            ctx = Ctx(db, user, body, parse_qs(url.query), groups, self.client_address[0])
            result = fn(ctx)
            db.commit()
            if isinstance(result, Raw):
                return self._send(200, result.data, result.ctype, result.headers, ctx.cookies)
            status, payload = result if isinstance(result, tuple) else (200, result)
            self._json(status, payload, ctx.cookies)
        except ApiError as e:
            if db:
                db.rollback()
            self._json(e.status, {"error": e.message})
        except INTEGRITY_ERRORS as e:
            if db:
                db.rollback()
            self._json(409, {"error": "That conflicts with existing data."})
        except Exception as e:  # noqa
            if db:
                db.rollback()
            import traceback
            traceback.print_exc()
            self._json(500, {"error": "Internal server error."})
        finally:
            if db:
                db.close()


def purge_loop():
    while True:
        time.sleep(3600)
        try:
            db = get_db()
            db.execute("DELETE FROM sessions WHERE expires_at<?", (time.time(),))
            db.execute("DELETE FROM reset_tokens WHERE expires_at<?", (time.time(),))
            db.commit()
            db.close()
        except Exception:
            pass


def make_server(host, port):
    return ThreadingHTTPServer((host, port), Handler)


def main():
    global STARTED_AT
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--host", default=os.environ.get("HOST", "127.0.0.1"))
    ap.add_argument("--port", type=int, default=int(os.environ.get("PORT", "8000")))
    ap.add_argument("--demo", action="store_true", help="seed sample users and bookings (first run only)")
    a = ap.parse_args()
    init_db(demo=a.demo)
    STARTED_AT = iso_now()
    threading.Thread(target=purge_loop, daemon=True).start()
    srv = make_server(a.host, a.port)
    print(f"Campus Room System running at http://{a.host}:{a.port}  (Ctrl+C to stop)")
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print("\nbye")


if __name__ == "__main__":
    main()
