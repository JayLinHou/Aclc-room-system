@echo off
REM Starts the Campus Room System on XAMPP's MySQL (MariaDB).
REM 1) Open the XAMPP Control Panel and click Start next to MySQL (Apache is optional - only needed for phpMyAdmin).
REM 2) Double-click this file.
REM Change the values below if you set a MySQL root password or use another port.
set DB_ENGINE=mysql
set MYSQL_HOST=127.0.0.1
set MYSQL_PORT=3306
set MYSQL_USER=root
set MYSQL_PASSWORD=
set MYSQL_DATABASE=aclc_room_system
REM First-run admin login (only used if no admin exists yet). Change this!
set ADMIN_EMAIL=admin@aclcmandaue.edu.ph
set ADMIN_PASSWORD=Admin@12345

python -m pip install -q -r requirements-mysql.txt
python server.py
pause
