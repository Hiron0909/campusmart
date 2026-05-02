-- =====================================================
--  CampusMart — database.sql
--  Run this in phpMyAdmin or MySQL CLI:
--    mysql -u root -p < database.sql
-- =====================================================

CREATE DATABASE IF NOT EXISTS campusmart CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE campusmart;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id VARCHAR(30) PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  category ENUM('books','electronics','furniture','gadgets','other') NOT NULL,
  `condition` ENUM('New','Like New','Good','Fair') DEFAULT 'Good',
  image TEXT,
  description TEXT NOT NULL,
  seller VARCHAR(100) NOT NULL,
  contact VARCHAR(100),
  created_at BIGINT NOT NULL
);

-- Wishlist table
CREATE TABLE IF NOT EXISTS wishlist (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL,
  product_id VARCHAR(30) NOT NULL,
  UNIQUE KEY uniq_wish (username, product_id)
);

-- Default admin user (password: admin123)
INSERT IGNORE INTO users (name, password) VALUES ('admin', 'admin123');

-- Default seed products
INSERT IGNORE INTO products (id, name, price, category, `condition`, image, description, seller, contact, created_at) VALUES
('p1','Engineering Mathematics (Vol. I & II)',380,'books','Like New','https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=600&q=80','Complete set of Engineering Math textbooks, 3rd edition. Covers Calculus, Linear Algebra, and Differential Equations. Lightly highlighted, excellent condition.','Arif Ahmed','+880 1711-000001', UNIX_TIMESTAMP(NOW()-INTERVAL 5 DAY)*1000),
('p2','Dell Inspiron 15 Laptop',28500,'electronics','Good','https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&q=80','Intel Core i5, 8GB RAM, 512GB SSD. Runs Windows 11 perfectly. Selling because I upgraded. Battery lasts 5-6 hours. Charger included.','Nadia Islam','+880 1722-000002', UNIX_TIMESTAMP(NOW()-INTERVAL 3 DAY)*1000),
('p3','Wooden Study Chair',1200,'furniture','Good','https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600&q=80','Comfortable wooden study chair with cushion. Used for one semester. No damage. Perfect for hostel room. Easy to carry.','Rafiq Hasan','+880 1733-000003', UNIX_TIMESTAMP(NOW()-INTERVAL 7 DAY)*1000),
('p4','Sony WH-1000XM4 Headphones',8500,'gadgets','Like New','https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80','Noise-cancelling over-ear headphones. Incredible sound quality. Used for 4 months, works perfectly. Comes with original box and cable.','Sumaiya Khatun','+880 1744-000004', UNIX_TIMESTAMP(NOW()-INTERVAL 1 DAY)*1000),
('p5','Single Bed + Mattress',4500,'furniture','Fair','https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&q=80','Standard single bed frame with a foam mattress. Used for one year. Sturdy and clean. Selling as I am leaving the hostel.','Torikul Islam','+880 1755-000005', UNIX_TIMESTAMP(NOW()-INTERVAL 10 DAY)*1000),
('p6','Anker 20000mAh Power Bank',1800,'gadgets','Like New','https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=600&q=80','Anker PowerCore 20000mAh. Dual USB-A output. Charges phones multiple times. Barely used, only 3 months old.','Riya Das','+880 1766-000006', UNIX_TIMESTAMP(NOW()-INTERVAL 2 DAY)*1000),
('p7','TP-Link Wi-Fi Router',1100,'electronics','Good','https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&q=80','TP-Link N300 wireless router. Works perfectly. Range is excellent for a hostel room. Selling as dorm provides internet now.','Mizan Rahman','+880 1777-000007', UNIX_TIMESTAMP(NOW()-INTERVAL 6 DAY)*1000),
('p8','Introduction to Algorithms (CLRS)',650,'books','Good','https://images.unsplash.com/photo-1532012197267-da84d127e765?w=600&q=80','Classic algorithm textbook (3rd edition). Some pencil marks on a few pages but all readable. Essential for CS students.','Farhan Kabir','+880 1788-000008', UNIX_TIMESTAMP(NOW()-INTERVAL 4 DAY)*1000),
('p9','Samsung Galaxy A54',14000,'electronics','Like New','https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80','6.4 inch AMOLED display, 128GB storage, 6GB RAM. Comes with original charger and back cover. Bought 6 months ago.','Shirin Akter','+880 1799-000009', UNIX_TIMESTAMP(NOW()-INTERVAL 8 DAY)*1000),
('p10','Study Table with Drawers',2800,'furniture','Good','https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600&q=80','Wooden study table with 3 drawers and a bookshelf on top. Perfect size for a student room. 2 years old, solid condition.','Mahmud Ali','+880 1800-000010', UNIX_TIMESTAMP(NOW()-INTERVAL 9 DAY)*1000),
('p11','USB-C Laptop Charger (65W)',550,'electronics','Good','https://images.unsplash.com/photo-1625591340249-3a7c49d74a9d?w=600&q=80','Universal 65W USB-C charger compatible with most modern laptops. Works great, cable is in good shape.','Priya Sen','+880 1811-000011', UNIX_TIMESTAMP(NOW()-INTERVAL 11 DAY)*1000),
('p12','Physics Lab Coat (Size M)',200,'other','Good','https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=600&q=80','Standard white lab coat, medium size. Used for 2 semesters. Washed and clean. Required for all lab courses.','Tanvir Hossain','+880 1822-000012', UNIX_TIMESTAMP(NOW()-INTERVAL 14 DAY)*1000);
