SET NAMES utf8mb4;
-- Schema for the climbing & fitness centre platform (CHMOD777)
-- Import into an EXISTING empty database:
--   mysql -u <user> -p <database> < database/schema.sql
-- (no CREATE DATABASE / USE here on purpose, so the name always comes from the command line)

CREATE TABLE IF NOT EXISTS locations (
  id                INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name              VARCHAR(100) NOT NULL,
  address           VARCHAR(200) NOT NULL DEFAULT '',
  description_fi    TEXT NULL,
  description_en    TEXT NULL,
  opening_hours     VARCHAR(200) NOT NULL DEFAULT '',
  hsl_stop_id       VARCHAR(40) NULL,
  occupancy_percent TINYINT UNSIGNED NOT NULL DEFAULT 0,
  is_active         TINYINT(1) NOT NULL DEFAULT 1,
  created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL,
  password_hash VARCHAR(100) NOT NULL,
  role          ENUM('customer','admin') NOT NULL DEFAULT 'customer',
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS classes (
  id                       INT UNSIGNED NOT NULL AUTO_INCREMENT,
  location_id              INT UNSIGNED NOT NULL,
  title_fi                 VARCHAR(150) NOT NULL,
  title_en                 VARCHAR(150) NOT NULL,
  description_fi           TEXT NULL,
  description_en           TEXT NULL,
  instructor               VARCHAR(100) NOT NULL DEFAULT '',
  weekday                  ENUM('monday','tuesday','wednesday','thursday','friday','saturday','sunday') NOT NULL,
  start_time               TIME NOT NULL,
  duration_minutes         SMALLINT UNSIGNED NOT NULL,
  category                 ENUM('boulder','rope','yoga','gym','spinning') NOT NULL,
  level                    ENUM('beginner','intermediate','pro','all') NOT NULL DEFAULT 'all',
  price                    DECIMAL(8,2) NOT NULL DEFAULT 0,
  capacity                 SMALLINT UNSIGNED NOT NULL,
  is_beginner_friendly     TINYINT(1) NOT NULL DEFAULT 0,
  is_equipment_included    TINYINT(1) NOT NULL DEFAULT 0,
  is_wheelchair_accessible TINYINT(1) NOT NULL DEFAULT 0,
  created_at               TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_classes_schedule (location_id, weekday, start_time),
  CONSTRAINT fk_classes_location FOREIGN KEY (location_id) REFERENCES locations (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS products (
  id                      INT UNSIGNED NOT NULL AUTO_INCREMENT,
  location_id             INT UNSIGNED NULL,            -- NULL = sold at every location
  title_fi                VARCHAR(150) NOT NULL,
  title_en                VARCHAR(150) NOT NULL,
  category                ENUM('gear_rental','pass','coaching') NOT NULL,
  price                   DECIMAL(8,2) NOT NULL DEFAULT 0,
  requires_size_selection TINYINT(1) NOT NULL DEFAULT 0,
  available               TINYINT(1) NOT NULL DEFAULT 1,
  created_at              TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_products_category (category),
  CONSTRAINT fk_products_location FOREIGN KEY (location_id) REFERENCES locations (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS bookings (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id     INT UNSIGNED NOT NULL,
  location_id INT UNSIGNED NOT NULL,
  class_id    INT UNSIGNED NOT NULL,
  event_date  DATE NOT NULL,                             -- the actual date of the class
  pickup_code VARCHAR(20) NULL,
  status      ENUM('received','prepared','completed','cancelled') NOT NULL DEFAULT 'received',
  total_price DECIMAL(8,2) NOT NULL DEFAULT 0,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_bookings_pickup_code (pickup_code),
  KEY idx_bookings_capacity (class_id, event_date, status),
  KEY idx_bookings_user (user_id),
  KEY idx_bookings_queue (location_id, event_date, status),
  CONSTRAINT fk_bookings_user     FOREIGN KEY (user_id)     REFERENCES users (id),
  CONSTRAINT fk_bookings_location FOREIGN KEY (location_id) REFERENCES locations (id),
  CONSTRAINT fk_bookings_class    FOREIGN KEY (class_id)    REFERENCES classes (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS booking_items (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  booking_id INT UNSIGNED NOT NULL,
  product_id INT UNSIGNED NOT NULL,
  quantity   SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  unit_price DECIMAL(8,2) NOT NULL,                      -- price at booking time
  notes      VARCHAR(200) NOT NULL DEFAULT '',           -- e.g. shoe size
  PRIMARY KEY (id),
  KEY idx_items_booking (booking_id),
  CONSTRAINT fk_items_booking FOREIGN KEY (booking_id) REFERENCES bookings (id) ON DELETE CASCADE,
  CONSTRAINT fk_items_product FOREIGN KEY (product_id) REFERENCES products (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS announcements (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  location_id   INT UNSIGNED NULL,                       -- NULL = all locations
  title_fi      VARCHAR(200) NOT NULL,
  title_en      VARCHAR(200) NOT NULL,
  message_fi    TEXT NULL,
  message_en    TEXT NULL,
  starts_at     DATETIME NULL,                           -- UTC
  ends_at       DATETIME NULL,                           -- UTC
  show_on_kiosk TINYINT(1) NOT NULL DEFAULT 1,
  is_active     TINYINT(1) NOT NULL DEFAULT 1,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_announcements_active (is_active, starts_at, ends_at),
  CONSTRAINT fk_announcements_location FOREIGN KEY (location_id) REFERENCES locations (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
