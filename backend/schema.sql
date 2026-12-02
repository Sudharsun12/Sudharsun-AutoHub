-- Sudharsun AutoHub — MySQL 8+ / 9+ Database Schema
-- Run this in MySQL Workbench or via `npm run db:init`

CREATE DATABASE IF NOT EXISTS autohub_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE autohub_db;

CREATE TABLE IF NOT EXISTS cars (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  brand VARCHAR(80) NOT NULL,
  model VARCHAR(100) NOT NULL,
  body_type ENUM('SUV', 'MPV', 'Hatchback', 'Sedan') NOT NULL,
  fuel_type ENUM('Petrol', 'Diesel') NOT NULL,
  transmission ENUM('Automatic', 'Manual') NOT NULL,
  year SMALLINT UNSIGNED NOT NULL,
  price_lakhs DECIMAL(10, 2) NOT NULL,
  price_display VARCHAR(60) NOT NULL,
  km_driven INT UNSIGNED NOT NULL DEFAULT 0,
  engine VARCHAR(120) DEFAULT '1498 cc',
  power VARCHAR(100) DEFAULT '115 bhp',
  torque VARCHAR(100) DEFAULT '210 Nm',
  mileage VARCHAR(60) DEFAULT '17.5 km/l',
  seats TINYINT UNSIGNED NOT NULL DEFAULT 5,
  ownership VARCHAR(40) NOT NULL DEFAULT '1st Owner',
  city VARCHAR(80) NOT NULL,
  color VARCHAR(80) DEFAULT 'Metallic Silver',
  seller_name VARCHAR(100) NOT NULL,
  seller_phone VARCHAR(30) DEFAULT '',
  seller_type VARCHAR(50) NOT NULL DEFAULT 'Certified Dealer',
  is_user_listing BOOLEAN NOT NULL DEFAULT FALSE,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_body_type (body_type),
  INDEX idx_fuel_type (fuel_type),
  INDEX idx_transmission (transmission),
  INDEX idx_price (price_lakhs),
  INDEX idx_year (year)
);

CREATE TABLE IF NOT EXISTS car_images (
  id INT AUTO_INCREMENT PRIMARY KEY,
  car_id VARCHAR(64) NOT NULL,
  image_url TEXT NOT NULL,
  caption VARCHAR(120) DEFAULT 'Exterior View',
  sort_order TINYINT UNSIGNED NOT NULL DEFAULT 0,
  FOREIGN KEY (car_id) REFERENCES cars(id) ON DELETE CASCADE,
  INDEX idx_car_images_car_id (car_id)
);

CREATE TABLE IF NOT EXISTS car_features (
  id INT AUTO_INCREMENT PRIMARY KEY,
  car_id VARCHAR(64) NOT NULL,
  feature_name VARCHAR(120) NOT NULL,
  FOREIGN KEY (car_id) REFERENCES cars(id) ON DELETE CASCADE,
  INDEX idx_car_features_car_id (car_id)
);

CREATE TABLE IF NOT EXISTS test_drive_bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  car_id VARCHAR(64) NOT NULL,
  car_name VARCHAR(160) NOT NULL,
  buyer_name VARCHAR(120) NOT NULL,
  buyer_phone VARCHAR(30) NOT NULL,
  buyer_email VARCHAR(160) DEFAULT '',
  preferred_date DATE NOT NULL,
  notes TEXT,
  status ENUM('Pending', 'Confirmed', 'Completed', 'Cancelled') NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (car_id) REFERENCES cars(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS contact_inquiries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  phone VARCHAR(30) DEFAULT '',
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
