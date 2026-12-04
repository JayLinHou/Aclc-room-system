-- ============================================================================
--  ACLC College Mandaue - Campus Room Availability and Monitoring System
--  MySQL / MariaDB schema + starting data (XAMPP).
--
--  Import with phpMyAdmin:  http://localhost/phpmyadmin  ->  Import  ->  choose this file  ->  Go
--  (or:  C:\xampp\mysql\bin\mysql.exe -u root < database\aclc_room_system.sql)
--
--  User accounts are NOT in this file: the app creates the first administrator the first time it runs
--  (see README), so no password is ever stored in plain text here.
--  Dates/times are kept as text (YYYY-MM-DD, HH:MM, ISO-8601) exactly like the app writes them.
-- ============================================================================
CREATE DATABASE IF NOT EXISTS `aclc_room_system` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `aclc_room_system`;

CREATE TABLE IF NOT EXISTS `users` (
  `id`            INT NOT NULL AUTO_INCREMENT,
  `name`          VARCHAR(120) NOT NULL,
  `email`         VARCHAR(160) NOT NULL,
  `username`      VARCHAR(60) NULL,
  `role`          ENUM('admin','faculty','staff','student') NOT NULL,
  `department`    VARCHAR(120) NOT NULL DEFAULT '',
  `status`        ENUM('active','inactive') NOT NULL DEFAULT 'active',
  `password_hash` VARCHAR(255) NOT NULL,
  `created_at`    VARCHAR(32) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`),
  UNIQUE KEY `uq_users_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `rooms` (
  `id`       INT NOT NULL AUTO_INCREMENT,
  `name`     VARCHAR(100) NOT NULL,
  `floor`    INT NOT NULL,
  `sort`     INT NOT NULL DEFAULT 0,
  `capacity` INT NOT NULL DEFAULT 40,
  `type`     VARCHAR(40) NOT NULL DEFAULT 'Classroom',
  `location` VARCHAR(80) NOT NULL DEFAULT 'Main Building',
  `override` ENUM('auto','occupied','maintenance') NOT NULL DEFAULT 'auto',
  `force_available` TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_rooms_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `reservations` (
  `id`              INT NOT NULL AUTO_INCREMENT,
  `room_id`         INT NOT NULL,
  `user_id`         INT NOT NULL,
  `date`            VARCHAR(10) NOT NULL,
  `start`           VARCHAR(5)  NOT NULL,
  `end`             VARCHAR(5)  NOT NULL,
  `purpose`         VARCHAR(255) NOT NULL,
  `status`          ENUM('active','cancelled') NOT NULL DEFAULT 'active',
  `approval_status` ENUM('pending','approved','rejected') NOT NULL DEFAULT 'approved',
  `reviewed_by`     INT NULL,
  `reviewed_at`     VARCHAR(32) NULL,
  `review_note`     VARCHAR(255) NOT NULL DEFAULT '',
  `created_at`      VARCHAR(32) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_res_room_date` (`room_id`, `date`),
  CONSTRAINT `fk_res_room`     FOREIGN KEY (`room_id`)     REFERENCES `rooms` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_res_user`     FOREIGN KEY (`user_id`)     REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_res_reviewer` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `sessions` (
  `token_hash` VARCHAR(64) NOT NULL,
  `user_id`    INT NOT NULL,
  `expires_at` DOUBLE NOT NULL,
  PRIMARY KEY (`token_hash`),
  CONSTRAINT `fk_sess_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `reset_tokens` (
  `token_hash` VARCHAR(64) NOT NULL,
  `user_id`    INT NOT NULL,
  `expires_at` DOUBLE NOT NULL,
  `used`       TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (`token_hash`),
  CONSTRAINT `fk_reset_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `activities` (
  `id`         INT NOT NULL AUTO_INCREMENT,
  `kind`       VARCHAR(40) NOT NULL,
  `message`    VARCHAR(500) NOT NULL,
  `created_at` VARCHAR(32) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `alerts` (
  `id`         INT NOT NULL AUTO_INCREMENT,
  `level`      VARCHAR(20) NOT NULL DEFAULT 'info',
  `title`      VARCHAR(200) NOT NULL,
  `message`    VARCHAR(500) NOT NULL DEFAULT '',
  `active`     TINYINT NOT NULL DEFAULT 1,
  `created_at` VARCHAR(32) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `contacts` (
  `id`    INT NOT NULL AUTO_INCREMENT,
  `name`  VARCHAR(120) NOT NULL,
  `phone` VARCHAR(60)  NOT NULL,
  `kind`  VARCHAR(20)  NOT NULL DEFAULT 'security',
  `sort`  INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `settings` (
  `key`   VARCHAR(64)  NOT NULL,
  `value` VARCHAR(500) NOT NULL,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------- starting data
INSERT IGNORE INTO `rooms` (`name`, `floor`, `sort`, `capacity`, `type`, `location`, `override`) VALUES
  ('Room 101', 1, 1, 40, 'Classroom', 'West Wing', 'auto'),
  ('Room 102', 1, 2, 40, 'Classroom', 'West Wing', 'auto'),
  ('Room 103', 1, 3, 40, 'Classroom', 'West Wing', 'auto'),
  ('Room 104', 1, 4, 40, 'Classroom', 'West Wing', 'auto'),
  ('Room 105', 1, 5, 40, 'Classroom', 'West Wing', 'auto'),
  ('Room 106', 1, 6, 40, 'Classroom', 'East Wing', 'auto'),
  ('Room 107', 1, 7, 40, 'Classroom', 'East Wing', 'auto'),
  ('Room 108', 1, 8, 40, 'Classroom', 'East Wing', 'auto'),
  ('Room 109', 1, 9, 40, 'Classroom', 'East Wing', 'auto'),
  ('Room 110', 1, 10, 40, 'Classroom', 'East Wing', 'auto'),
  ('Room 201', 2, 1, 40, 'Classroom', 'Main Building', 'auto'),
  ('Room 202', 2, 2, 40, 'Classroom', 'Main Building', 'auto'),
  ('Room 203', 2, 3, 40, 'Classroom', 'Main Building', 'auto'),
  ('Room 204', 2, 4, 40, 'Classroom', 'Main Building', 'auto'),
  ('Room 205', 2, 5, 40, 'Classroom', 'Main Building', 'auto'),
  ('Room 206', 2, 6, 40, 'Classroom', 'Main Building', 'auto'),
  ('Room 207', 2, 7, 40, 'Classroom', 'Main Building', 'auto'),
  ('Room 208', 2, 8, 40, 'Classroom', 'Main Building', 'auto'),
  ('Room 209', 2, 9, 40, 'Classroom', 'Main Building', 'auto'),
  ('Room 210', 2, 10, 40, 'Classroom', 'Main Building', 'auto'),
  ('Library', 2, 11, 80, 'Library', 'East Wing', 'auto'),
  ('Room 212', 2, 12, 40, 'Classroom', 'Main Building', 'auto'),
  ('Room 213', 2, 13, 40, 'Classroom', 'Main Building', 'auto'),
  ('Room 214', 2, 14, 40, 'Classroom', 'Main Building', 'auto'),
  ('Room 215', 2, 15, 40, 'Classroom', 'Main Building', 'auto'),
  ('Network Laboratory', 3, 1, 30, 'Laboratory', 'Main Building', 'auto'),
  ('Room 301', 3, 2, 40, 'Classroom', 'Main Building', 'auto'),
  ('Software Laboratory 2', 3, 3, 35, 'Laboratory', 'Main Building', 'auto'),
  ('Software Laboratory 1', 3, 4, 35, 'Laboratory', 'Main Building', 'auto'),
  ('Room 302', 3, 5, 40, 'Classroom', 'Main Building', 'auto'),
  ('Mock Hotel', 3, 6, 25, 'Laboratory', 'Main Building', 'auto'),
  ('Final Laboratory', 3, 7, 30, 'Laboratory', 'Main Building', 'auto'),
  ('Room 303', 3, 8, 40, 'Classroom', 'Main Building', 'auto'),
  ('Main Auditorium', 3, 11, 300, 'Auditorium', 'Main Building', 'auto'),
  ('Software Laboratory 3', 3, 12, 35, 'Laboratory', 'Main Building', 'auto'),
  ('HERM Laboratory', 3, 13, 30, 'Laboratory', 'Main Building', 'auto');

INSERT INTO `contacts` (`name`, `phone`, `kind`, `sort`)
SELECT * FROM (
  SELECT 'Campus Security' AS n, '(032) 888-1234' AS p, 'security' AS k, 1 AS s
  UNION ALL
  SELECT 'Fire Department' AS n, '911 / (032) 266-2012' AS p, 'fire' AS k, 2 AS s
  UNION ALL
  SELECT 'Medical Assistance' AS n, '(032) 888-5678' AS p, 'medical' AS k, 3 AS s
) AS seed
WHERE NOT EXISTS (SELECT 1 FROM `contacts`);

INSERT IGNORE INTO `settings` (`key`, `value`) VALUES
  ('system_name', '"ACLC College Mandaue - Room Monitoring System"'),
  ('academic_year', '"SY 2026 - 2027"'),
  ('default_view', '"dashboard"'),
  ('time_format', '"12"'),
  ('language', '"en"'),
  ('refresh_seconds', '60'),
  ('notify_email', 'true'),
  ('notify_push', 'true'),
  ('notify_emergency', 'true'),
  ('notify_reservation', 'false'),
  ('campus_lat', '10.3236'),
  ('campus_lng', '123.9406'),
  ('open_time', '"07:00"'),
  ('close_time', '"21:00"'),
  ('advance_days', '14');
