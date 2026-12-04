"""Checks the SQLite->MySQL SQL translation (no MySQL server or PyMySQL needed)."""
import re
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import mysql_backend as mb  # noqa: E402


class TranslateTests(unittest.TestCase):
    def test_placeholders_and_percent(self):
        self.assertEqual(mb.translate("SELECT * FROM t WHERE a=? AND d LIKE ?"), "SELECT * FROM t WHERE a=%s AND d LIKE %s")
        self.assertEqual(mb.translate("SELECT '100%' , ?"), "SELECT '100%%' , %s")

    def test_settings_key_is_quoted(self):
        self.assertEqual(mb.translate("SELECT key,value FROM settings"), "SELECT `key`,value FROM settings")
        self.assertIn("settings(`key`,value)", mb.translate("INSERT INTO settings(key,value) VALUES(?,?)"))
        self.assertIn("settings(`key`,value)", mb.translate("INSERT INTO settings(key,value) VALUES(?,?)"))
        self.assertEqual(mb.translate("INSERT INTO t(a,b) VALUES(?,?)"), "INSERT INTO t(a,b) VALUES(%s,%s)")

    def test_upsert_and_ignore(self):
        self.assertEqual(mb.translate("INSERT OR IGNORE INTO settings(key,value) VALUES(?,?)"),
                         "INSERT IGNORE INTO settings(`key`,value) VALUES(%s,%s)")
        self.assertEqual(mb.translate("INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value"),
                         "INSERT INTO settings(`key`,value) VALUES(%s,%s) ON DUPLICATE KEY UPDATE value=VALUES(value)")

    def test_transaction_pragmas(self):
        self.assertEqual(mb.translate("BEGIN IMMEDIATE"), "START TRANSACTION")
        self.assertEqual(mb.translate("PRAGMA defer_foreign_keys=ON"), "SET FOREIGN_KEY_CHECKS=0")

    def test_row_name_and_index(self):
        r = mb.Row({"id": 7, "name": "x"})
        self.assertEqual((r["id"], r[0], r[1], dict(r)), (7, 7, "x", {"id": 7, "name": "x"}))

    def test_schema_file_covers_every_table(self):
        sql = mb.SCHEMA_FILE.read_text(encoding="utf-8")
        for t in ("users", "rooms", "reservations", "sessions", "reset_tokens", "activities", "alerts", "contacts", "settings"):
            self.assertRegex(sql, r"CREATE TABLE IF NOT EXISTS `%s`" % t)
        self.assertEqual(sql.count("("), sql.count(")"))


if __name__ == "__main__":
    unittest.main()
