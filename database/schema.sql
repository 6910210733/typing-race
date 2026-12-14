-- TYPING DRAG RACING - MySQL Database Schema
-- Supports UTF-8 (utf8mb4) for full Thai and English Unicode grapheme support

USE sixtysix_frequently;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS race_results;
DROP TABLE IF EXISTS races;
DROP TABLE IF EXISTS room_players;
DROP TABLE IF EXISTS rooms;
DROP TABLE IF EXISTS typing_texts;
DROP TABLE IF EXISTS guests;
DROP TABLE IF EXISTS cars;

SET FOREIGN_KEY_CHECKS = 1;

-- 1. Cars Table
CREATE TABLE cars (
  car_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  car_slug VARCHAR(40) NOT NULL,
  car_name VARCHAR(60) NOT NULL,
  car_name_th VARCHAR(80) NOT NULL,
  category VARCHAR(40) NOT NULL DEFAULT 'Arcade',
  sprite_path VARCHAR(255) NOT NULL,
  default_color VARCHAR(16) NOT NULL DEFAULT '#5B8CFF',
  top_speed_stat TINYINT UNSIGNED NOT NULL DEFAULT 85,
  accel_stat TINYINT UNSIGNED NOT NULL DEFAULT 85,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (car_id),
  UNIQUE KEY uq_cars_slug (car_slug),
  KEY idx_cars_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Guests Table (Device-based identity without registration)
CREATE TABLE guests (
  guest_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  guest_token_hash CHAR(64) NOT NULL,
  nickname VARCHAR(32) NOT NULL DEFAULT 'Racer',
  selected_car_id INT UNSIGNED NOT NULL DEFAULT 1,
  selected_color VARCHAR(16) NOT NULL DEFAULT '#5B8CFF',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (guest_id),
  UNIQUE KEY uq_guests_token_hash (guest_token_hash),
  KEY idx_guests_car (selected_car_id),
  CONSTRAINT fk_guests_car FOREIGN KEY (selected_car_id) REFERENCES cars (car_id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Typing Texts Table
CREATE TABLE typing_texts (
  typing_text_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  content TEXT NOT NULL,
  language ENUM('en', 'th') NOT NULL DEFAULT 'en',
  difficulty ENUM('easy', 'normal', 'hard') NOT NULL DEFAULT 'normal',
  distance_category ENUM('short', 'medium', 'long') NOT NULL DEFAULT 'medium',
  grapheme_count INT UNSIGNED NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (typing_text_id),
  KEY idx_texts_filter (language, difficulty, distance_category, is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Rooms Table
CREATE TABLE rooms (
  room_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  room_code VARCHAR(8) NOT NULL,
  room_name VARCHAR(60) NOT NULL DEFAULT 'Drag Strip Room',
  host_guest_id INT UNSIGNED NOT NULL,
  max_players TINYINT UNSIGNED NOT NULL DEFAULT 4,
  language ENUM('en', 'th') NOT NULL DEFAULT 'en',
  difficulty ENUM('easy', 'normal', 'hard') NOT NULL DEFAULT 'normal',
  race_distance ENUM('short', 'medium', 'long') NOT NULL DEFAULT 'medium',
  text_source ENUM('random', 'custom') NOT NULL DEFAULT 'random',
  custom_text TEXT NULL,
  visibility ENUM('public', 'private') NOT NULL DEFAULT 'public',
  room_status ENUM('WAITING', 'COUNTDOWN', 'RACING', 'FINISHED', 'CLOSED') NOT NULL DEFAULT 'WAITING',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME NOT NULL,
  PRIMARY KEY (room_id),
  UNIQUE KEY uq_rooms_code (room_code),
  KEY idx_rooms_status_vis (room_status, visibility, expires_at),
  KEY idx_rooms_host (host_guest_id),
  CONSTRAINT fk_rooms_host FOREIGN KEY (host_guest_id) REFERENCES guests (guest_id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Room Players Table
CREATE TABLE room_players (
  room_player_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  room_id INT UNSIGNED NOT NULL,
  guest_id INT UNSIGNED NOT NULL,
  car_id INT UNSIGNED NOT NULL DEFAULT 1,
  car_color VARCHAR(16) NOT NULL DEFAULT '#5B8CFF',
  lane_number TINYINT UNSIGNED NOT NULL,
  is_ready TINYINT(1) NOT NULL DEFAULT 0,
  is_connected TINYINT(1) NOT NULL DEFAULT 1,
  joined_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (room_player_id),
  UNIQUE KEY uq_room_player (room_id, guest_id),
  UNIQUE KEY uq_room_lane (room_id, lane_number),
  KEY idx_rp_guest (guest_id),
  CONSTRAINT fk_rp_room FOREIGN KEY (room_id) REFERENCES rooms (room_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_rp_guest FOREIGN KEY (guest_id) REFERENCES guests (guest_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_rp_car FOREIGN KEY (car_id) REFERENCES cars (car_id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Races Table (Supports both Solo and Multiplayer races)
CREATE TABLE races (
  race_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  room_id INT UNSIGNED NULL,
  typing_text_id INT UNSIGNED NULL,
  race_text TEXT NOT NULL,
  language ENUM('en', 'th') NOT NULL DEFAULT 'en',
  difficulty ENUM('easy', 'normal', 'hard') NOT NULL DEFAULT 'normal',
  race_distance ENUM('short', 'medium', 'long') NOT NULL DEFAULT 'medium',
  race_mode ENUM('solo', 'multiplayer') NOT NULL DEFAULT 'solo',
  race_status ENUM('COUNTDOWN', 'RACING', 'FINISHED', 'CANCELLED') NOT NULL DEFAULT 'RACING',
  started_at DATETIME(3) NULL,
  finished_at DATETIME(3) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (race_id),
  KEY idx_races_room (room_id),
  KEY idx_races_mode_lang (race_mode, language, race_status),
  CONSTRAINT fk_races_room FOREIGN KEY (room_id) REFERENCES rooms (room_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT fk_races_text FOREIGN KEY (typing_text_id) REFERENCES typing_texts (typing_text_id)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Race Results Table
CREATE TABLE race_results (
  result_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  race_id INT UNSIGNED NOT NULL,
  guest_id INT UNSIGNED NOT NULL,
  car_id INT UNSIGNED NOT NULL DEFAULT 1,
  car_color VARCHAR(16) NOT NULL DEFAULT '#5B8CFF',
  finish_position TINYINT UNSIGNED NOT NULL DEFAULT 1,
  average_wpm DECIMAL(6,2) NOT NULL DEFAULT 0.00,
  max_wpm DECIMAL(6,2) NOT NULL DEFAULT 0.00,
  cpm DECIMAL(7,2) NOT NULL DEFAULT 0.00,
  accuracy DECIMAL(5,2) NOT NULL DEFAULT 100.00,
  correct_chars INT UNSIGNED NOT NULL DEFAULT 0,
  total_keystrokes INT UNSIGNED NOT NULL DEFAULT 0,
  finish_time_ms INT UNSIGNED NOT NULL DEFAULT 0,
  is_personal_best TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (result_id),
  UNIQUE KEY uq_race_guest_result (race_id, guest_id),
  KEY idx_results_guest (guest_id, created_at),
  KEY idx_results_leaderboard (average_wpm, accuracy, finish_time_ms),
  CONSTRAINT fk_results_race FOREIGN KEY (race_id) REFERENCES races (race_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_results_guest FOREIGN KEY (guest_id) REFERENCES guests (guest_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_results_car FOREIGN KEY (car_id) REFERENCES cars (car_id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
