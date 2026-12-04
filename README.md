# ACLC College Mandaue – Campus Room Availability and Monitoring System

A working web app for booking and monitoring campus rooms: login/registration, password reset,
dashboard, reservations with conflict checking, live room monitoring, emergency map and alerts,
user management, settings and backup/restore.

**No dependencies.** Python 3.9+ standard library + SQLite on the back end, plain HTML/CSS/JS on the front end. No `pip install`, no `npm`, no build step.

## Run it

```bash
python3 server.py --demo      # --demo loads sample users and bookings (first run only)
# open http://127.0.0.1:8000
```

On the first run an admin account is created and its password is printed in the terminal
(login: `admin@aclcmandaue.edu.ph` or `admin`). To choose your own:

```bash
ADMIN_EMAIL=you@aclcmandaue.edu.ph ADMIN_PASSWORD='Str0ng-pass1' python3 server.py
```

With `--demo`, the sample accounts all use the password `Demo@12345`. **Don't use `--demo` in production.**

Tests: `python3 -m unittest discover -s tests -v`

## Use XAMPP's MySQL (phpMyAdmin) instead of SQLite

SQLite stays the default. To store everything in XAMPP's MySQL/MariaDB:

1. Open the **XAMPP Control Panel** and **Start MySQL** (start Apache too if you want phpMyAdmin).
2. *(Optional - the app does this by itself)* import the schema: `http://localhost/phpmyadmin` -> **Import** ->
   choose `database/aclc_room_system.sql` -> **Go**. This creates the `aclc_room_system` database, all tables and the room list.
3. Run `run_xampp.bat` (Windows). It installs PyMySQL (`pip install pymysql`) and starts the server with:

```bat
set DB_ENGINE=mysql
set MYSQL_HOST=127.0.0.1
set MYSQL_PORT=3306
set MYSQL_USER=root
set MYSQL_PASSWORD=
set MYSQL_DATABASE=aclc_room_system
python server.py
```

4. Open http://127.0.0.1:8000. The first run creates the admin account (see "Run it" above). Browse the data in phpMyAdmin
   under `aclc_room_system`.

Notes: XAMPP's default `root` user has an empty password - set one for anything beyond your own PC and put it in `MYSQL_PASSWORD`.
To move existing SQLite data over, use **Settings -> Backup Database** while on SQLite, switch `DB_ENGINE=mysql`, then **Restore Database**.

## Latest UI upgrade

- Rebuilt the visual system with a cleaner campus-admin dashboard style, consistent spacing, typography, cards, buttons, tables, forms, and status surfaces.
- Improved responsive layouts for desktop, tablet, and mobile, including reduced-motion and visible keyboard-focus states.
- Separated authentication into dedicated **Sign in** (`#/login`) and **Create account** (`#/signup`) screens instead of showing both forms side by side.
- Simplified sign-in and registration copy and added clearer account-navigation links.

## Pages → what works

| Page | Features |
|---|---|
| Sign in / Create account | Sessions (HttpOnly cookie), "Remember me", login throttling, self-registration as Faculty/Staff/Student |
| Forgot / Reset password | 30-minute single-use token, success page with 10 s redirect |
| Dashboard | Live counts, clickable floor map, room details, today's schedule, usage donut, recent activity |
| Campus Map | Google Maps embed (map/satellite), room search, directions link |
| Reservations | Calendar, per-date availability, double-booking prevention (server-side), booking window and hours, cancel your own bookings |
| Monitoring | Occupancy, per-floor live status, admin/staff manual status (Auto / Occupied / Maintenance), alerts, auto-refresh |
| Emergency Map | Evacuation routes, extinguishers, exits, trigger/resolve alarm (admin/staff), contacts |
| User Management (admin) | Search, role filter, pagination, add / view / edit / deactivate / delete, last-admin protection |
| Settings | General, notifications, change password, theme, JSON backup & restore |

**Roles:** *Admin* – full system access. *Staff* – reserve rooms, review student requests, update room status, and manage alarms. *Faculty* – reserve rooms and review student requests. *Student* – browse room availability and submit reservation requests. Student requests remain pending until approved by faculty or staff.

**Room status** is computed live: *Occupied* = a booking is in progress (or manually set), *Reserved* = a booking later today,
*Maintenance* = manually set, otherwise *Available*.

## Configuration (environment variables)

| Variable | Purpose |
|---|---|
| `HOST` / `PORT` | Default `127.0.0.1` / `8000` (use `HOST=0.0.0.0` to expose on your network) |
| `DB_PATH` | SQLite file, default `data/campus.db` |
| `APP_TZ` | Time zone, default `Asia/Manila` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | First-run admin account |
| `BASE_URL` | Used in reset-password links, e.g. `https://rooms.school.edu.ph` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | Send real reset emails. Without `SMTP_HOST`, the reset link is **printed in the server console** |
| `DEV_SHOW_RESET_LINK=1` | Return the reset link in the API response (development only) |
| `COOKIE_SECURE=1` | Set when serving over HTTPS |

## Things you must set up yourself

- **Google / Microsoft sign-in** – the buttons are in the UI but need OAuth client credentials from your Google Cloud / Microsoft Entra tenant; they currently show a notice.
- **Real email** – set the `SMTP_*` variables above, otherwise password resets are only logged to the console.
- **Placeholders from the mockups** – emergency phone numbers (seeded in the `contacts` table), the support email/phone in `static/app.js`, and the campus coordinates (Settings → General → *Campus Lat/Lng*) are sample values. Replace them with real ones.
- **Floor plans** – they are generated from the room list (rooms along a corridor with stairs and an exit), not a copy of your drawn plans. Edit rooms in the `rooms` table, or tweak `floorMap()` in `static/app.js` for custom geometry.
- **HTTPS** – put it behind a reverse proxy (nginx/Caddy) with TLS for production, and set `COOKIE_SECURE=1`.

## Push to GitHub

```bash
cd aclc-room-system
git remote add origin https://github.com/<you>/<repo>.git
git branch -M main
git push -u origin main
```

(`data/` and the database are git-ignored so no accounts or passwords get published.)

## Project layout

```
server.py          HTTP server, REST API, SQLite schema + seeding
static/            index.html, styles.css, app.js (single-page app, hash routing)
tests/test_api.py  End-to-end API tests
```


## Room reservation approval workflow

Students can submit room reservation requests from the Reservations page. A student request is saved as **Pending** and does not block the room or appear as a confirmed booking until approved. Faculty, staff, and administrators see a pending-requests queue and can approve or reject each request. Approval rechecks the room/time for conflicts before confirming it. Students can see the current approval state under My Upcoming Reservations and cancel their own requests.

Existing reservations are migrated as approved so current bookings remain intact. The Library is assigned to the 2nd Floor and the Main Auditorium to the 3rd Floor on startup, including existing databases.
