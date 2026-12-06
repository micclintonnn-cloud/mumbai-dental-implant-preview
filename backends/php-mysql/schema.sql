CREATE DATABASE IF NOT EXISTS mumbai_dental_clinic;
USE mumbai_dental_clinic;

CREATE TABLE IF NOT EXISTS appointments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  treatment VARCHAR(120) NOT NULL DEFAULT 'Dental Implants',
  preferred_date DATE NOT NULL,
  time_slot VARCHAR(30) NOT NULL,
  notes TEXT,
  status ENUM('Pending', 'Confirmed', 'Completed', 'Cancelled') NOT NULL DEFAULT 'Pending',
  source VARCHAR(60) NOT NULL DEFAULT 'Website Form',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
