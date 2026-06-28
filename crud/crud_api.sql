CREATE DATABASE IF NOT EXISTS crud_api;
USE crud_api;

CREATE TABLE IF NOT EXISTS doctor (
  docID INT AUTO_INCREMENT PRIMARY KEY,
  docFName VARCHAR(100) NOT NULL,
  docLName VARCHAR(100) NOT NULL,
  docAddress VARCHAR(255) NOT NULL,
  docSpecial VARCHAR(150) NOT NULL
);

CREATE TABLE IF NOT EXISTS patient (
  patID INT AUTO_INCREMENT PRIMARY KEY,
  patFName VARCHAR(100) NOT NULL,
  patLName VARCHAR(100) NOT NULL,
  patBDate DATE NOT NULL,
  patTelNo VARCHAR(30) NOT NULL
);

CREATE TABLE IF NOT EXISTS consultation (
  consultID INT AUTO_INCREMENT PRIMARY KEY,
  patID INT NOT NULL,
  docID INT NOT NULL,
  consultDate DATETIME NOT NULL,
  diagnosis TEXT NOT NULL,
  prescription TEXT NOT NULL,
  FOREIGN KEY (patID) REFERENCES patient(patID),
  FOREIGN KEY (docID) REFERENCES doctor(docID)
);

INSERT IGNORE INTO doctor VALUES
(1, 'Maria', 'Santos', 'Cebu City', 'Cardiology'),
(2, 'Jose', 'Reyes', 'Mandaue City', 'Pediatrics'),
(3, 'Angela', 'Lim', 'Lapu-Lapu City', 'Dermatology'),
(4, 'Ramon', 'Cruz', 'Talisay City', 'General Medicine');

INSERT IGNORE INTO patient VALUES
(1, 'Carlo', 'Dela Cruz', '1998-04-12', '09171234567'),
(2, 'Bea', 'Garcia', '2005-09-25', '09181234567'),
(3, 'Miguel', 'Torres', '1987-01-08', '09191234567'),
(4, 'Liza', 'Mendoza', '1975-11-19', '09201234567'),
(5, 'Nico', 'Flores', '2016-06-03', '09211234567');

INSERT IGNORE INTO consultation VALUES
(1, 1, 4, '2024-10-01 09:00:00', 'Common cold', 'Rest and paracetamol'),
(2, 2, 3, '2024-10-03 10:30:00', 'Skin allergy', 'Cetirizine once daily'),
(3, 3, 1, '2024-10-05 13:15:00', 'Hypertension', 'Amlodipine 5 mg'),
(4, 4, 1, '2024-10-08 08:45:00', 'Chest discomfort', 'ECG and follow-up'),
(5, 5, 2, '2024-10-10 14:00:00', 'Seasonal flu', 'Rest and fluids'),
(6, 1, 4, '2024-10-15 11:20:00', 'Follow-up check', 'Continue hydration');
