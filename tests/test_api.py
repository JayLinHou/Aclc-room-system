"""End-to-end API tests. Run:  python3 -m unittest discover -s tests -v"""
import http.cookiejar
import json
import os
import sys
import tempfile
import threading
import unittest
import urllib.error
import urllib.request
from datetime import timedelta
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
TMP = tempfile.mkdtemp()
os.environ.update(DB_PATH=os.path.join(TMP, "t.db"), ADMIN_PASSWORD="Admin@12345", QUIET="1",
                  DEV_SHOW_RESET_LINK="1", ADMIN_EMAIL="admin@test.local")
import server  # noqa: E402


class Client:
    def __init__(self, base):
        self.base = base
        self.jar = http.cookiejar.CookieJar()
        self.op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(self.jar))

    def call(self, method, path, body=None):
        data = json.dumps(body).encode() if body is not None else None
        req = urllib.request.Request(self.base + path, data=data, method=method,
                                     headers={"Content-Type": "application/json"} if data else {})
        try:
            with self.op.open(req) as r:
                return r.status, json.loads(r.read() or b"{}")
        except urllib.error.HTTPError as e:
            return e.code, json.loads(e.read() or b"{}")


class ApiTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        server.init_db(demo=True)
        server.STARTED_AT = server.iso_now()
        cls.srv = server.make_server("127.0.0.1", 0)
        cls.base = f"http://127.0.0.1:{cls.srv.server_address[1]}"
        threading.Thread(target=cls.srv.serve_forever, daemon=True).start()

    @classmethod
    def tearDownClass(cls):
        cls.srv.shutdown()

    def admin(self):
        c = Client(self.base)
        self.assertEqual(c.call("POST", "/api/auth/login", {"identifier": "admin@test.local", "password": "Admin@12345"})[0], 200)
        return c

    def test_requires_auth(self):
        self.assertEqual(Client(self.base).call("GET", "/api/rooms")[0], 401)

    def test_login_and_wrong_password(self):
        c = Client(self.base)
        self.assertEqual(c.call("POST", "/api/auth/login", {"identifier": "admin", "password": "nope"})[0], 401)
        self.assertEqual(c.call("POST", "/api/auth/login", {"identifier": "admin", "password": "Admin@12345"})[0], 200)
        st, me = c.call("GET", "/api/auth/me")
        self.assertEqual(me["user"]["role"], "admin")

    def test_rooms_and_summary(self):
        c = self.admin()
        st, s = c.call("GET", "/api/summary")
        self.assertEqual(s["total"], s["available"] + s["occupied"] + s["reserved"] + s["maintenance"])
        self.assertGreaterEqual(s["maintenance"], 1)
        st, r = c.call("GET", "/api/rooms?floor=3")
        self.assertTrue(all(x["floor"] == 3 for x in r["rooms"]))

    def test_reservation_conflict_and_rules(self):
        c = self.admin()
        rooms = c.call("GET", "/api/rooms?floor=2")[1]["rooms"]
        room = next(r for r in rooms if r["name"] == "Room 209")
        day = (server.now().date() + timedelta(days=3)).isoformat()
        body = {"room_id": room["id"], "date": day, "start": "09:00", "end": "11:00", "purpose": "Laboratory"}
        self.assertEqual(c.call("POST", "/api/reservations", body)[0], 201)
        st, err = c.call("POST", "/api/reservations", {**body, "start": "10:00", "end": "12:00"})
        self.assertEqual(st, 409, err)
        self.assertEqual(c.call("POST", "/api/reservations", {**body, "start": "11:00", "end": "12:00"})[0], 201)  # back-to-back ok
        self.assertEqual(c.call("POST", "/api/reservations", {**body, "start": "12:00", "end": "11:00"})[0], 400)
        far = (server.now().date() + timedelta(days=40)).isoformat()
        self.assertEqual(c.call("POST", "/api/reservations", {**body, "date": far})[0], 400)
        past = (server.now().date() - timedelta(days=1)).isoformat()
        self.assertEqual(c.call("POST", "/api/reservations", {**body, "date": past})[0], 400)
        self.assertEqual(c.call("POST", "/api/reservations", {**body, "start": "05:00", "end": "06:00"})[0], 400)

    def test_student_request_requires_staff_approval(self):
        student = Client(self.base)
        st, _ = student.call("POST", "/api/auth/register", {"name": "Test Student", "email": "stud@test.local", "role": "student",
                                                             "password": "Passw0rd1", "confirm": "Passw0rd1"})
        self.assertEqual(st, 201)
        day = (server.now().date() + timedelta(days=3)).isoformat()
        body = {"room_id": 1, "date": day, "start": "09:00", "end": "11:00", "purpose": "Study group"}
        st, created = student.call("POST", "/api/reservations", body)
        self.assertEqual(st, 201)
        self.assertEqual(created["approval_status"], "pending")
        self.assertEqual(student.call("GET", "/api/reservations?mine=1")[1]["reservations"][0]["approval_status"], "pending")
        self.assertEqual(student.call("GET", "/api/users")[0], 403)
        self.assertEqual(student.call("PATCH", "/api/rooms/1/status", {"status": "occupied"})[0], 403)
        admin = self.admin()
        self.assertEqual(admin.call("PATCH", f"/api/reservations/{created['id']}/review", {"decision": "approved"})[0], 200)
        self.assertEqual(student.call("GET", "/api/reservations?mine=1")[1]["reservations"][0]["approval_status"], "approved")
        self.assertEqual(student.call("POST", "/api/auth/register", {"name": "Evil", "email": "e@test.local", "role": "admin",
                                                                      "password": "Passw0rd1", "confirm": "Passw0rd1"})[0], 400)

    def test_manual_status(self):
        c = self.admin()
        room = c.call("GET", "/api/rooms?floor=1")[1]["rooms"][2]
        c.call("PATCH", f"/api/rooms/{room['id']}/status", {"status": "occupied"})
        self.assertEqual(c.call("GET", f"/api/rooms/{room['id']}")[1]["status"], "occupied")
        c.call("PATCH", f"/api/rooms/{room['id']}/status", {"status": "auto"})
        self.assertEqual(c.call("GET", f"/api/rooms/{room['id']}")[1]["status"], "available")

    def test_user_crud_and_last_admin(self):
        c = self.admin()
        st, r = c.call("POST", "/api/users", {"name": "New Person", "email": "np@test.local", "role": "faculty",
                                              "department": "BSIT", "password": "Passw0rd1"})
        self.assertEqual(st, 201)
        uid = r["id"]
        self.assertEqual(c.call("PATCH", f"/api/users/{uid}", {"status": "inactive"})[0], 200)
        self.assertEqual(Client(self.base).call("POST", "/api/auth/login", {"identifier": "np@test.local", "password": "Passw0rd1"})[0], 403)
        self.assertEqual(c.call("DELETE", f"/api/users/{uid}")[0], 200)
        me = c.call("GET", "/api/auth/me")[1]["user"]["id"]
        self.assertEqual(c.call("DELETE", f"/api/users/{me}")[0], 400)
        self.assertEqual(c.call("PATCH", f"/api/users/{me}", {"role": "staff"})[0], 400)
        st, lst = c.call("GET", "/api/users?role=faculty&search=maria")
        self.assertEqual(lst["total"], 1)

    def test_password_reset_flow(self):
        c = Client(self.base)
        c.call("POST", "/api/auth/register", {"name": "Reset Me", "email": "rm@test.local", "role": "staff",
                                              "password": "Passw0rd1", "confirm": "Passw0rd1"})
        st, r = Client(self.base).call("POST", "/api/auth/forgot", {"email": "rm@test.local"})
        self.assertEqual(st, 200)
        token = r["dev_link"].split("token=")[1]
        anon = Client(self.base)
        self.assertTrue(anon.call("GET", f"/api/auth/reset/check?token={token}")[1]["valid"])
        self.assertEqual(anon.call("POST", "/api/auth/reset", {"token": token, "password": "weak", "confirm": "weak"})[0], 400)
        self.assertEqual(anon.call("POST", "/api/auth/reset", {"token": token, "password": "NewPassw0rd", "confirm": "NewPassw0rd"})[0], 200)
        self.assertEqual(anon.call("POST", "/api/auth/reset", {"token": token, "password": "NewPassw0rd", "confirm": "NewPassw0rd"})[0], 400)  # single use
        self.assertEqual(Client(self.base).call("POST", "/api/auth/login", {"identifier": "rm@test.local", "password": "NewPassw0rd"})[0], 200)
        # unknown email gives the same generic answer (no account enumeration)
        st, r2 = Client(self.base).call("POST", "/api/auth/forgot", {"email": "nobody@test.local"})
        self.assertEqual((st, "dev_link" in r2), (200, False))

    def test_alerts_settings_backup(self):
        c = self.admin()
        self.assertEqual(c.call("POST", "/api/alerts/trigger", {})[0], 201)
        self.assertGreaterEqual(c.call("GET", "/api/summary")[1]["alerts"], 1)
        self.assertEqual(c.call("PUT", "/api/settings", {"time_format": "24", "refresh_seconds": 30})[0], 200)
        self.assertEqual(c.call("PUT", "/api/settings", {"time_format": "99"})[0], 400)
        self.assertEqual(c.call("GET", "/api/settings")[1]["settings"]["time_format"], "24")
        with c.op.open(self.base + "/api/admin/backup") as r:
            data = json.loads(r.read())
        self.assertIn("users", data["tables"])

    def test_static_and_traversal(self):
        with urllib.request.urlopen(self.base + "/") as r:
            self.assertIn(b"<html", r.read().lower())
        with urllib.request.urlopen(self.base + "/..%2f..%2fserver.py") as r:  # falls back to index.html
            self.assertNotIn(b"def hash_password", r.read())


if __name__ == "__main__":
    unittest.main()
