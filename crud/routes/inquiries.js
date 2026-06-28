const express = require('express');
const db = require('../db');
const router = express.Router();

// 1. Doctors by specialization
router.get('/doctors-by-specialization', (req, res) => {
  const sql = `
    SELECT d.docID, d.docFName, d.docLName,
           d.docAddress, d.docSpecial,
           COUNT(c.consultID) AS consultationCount
    FROM doctor d
    LEFT JOIN consultation c ON d.docID = c.docID
    WHERE d.docSpecial LIKE ?
    GROUP BY d.docID, d.docFName, d.docLName,
             d.docAddress, d.docSpecial
  `;

  db.query(sql, [`%${req.query.specialization}%`], (error, rows) => {
    if (error) return res.status(500).json({ error: error.message });
    res.json(rows);
  });
});

// 2. Patients by age range
router.get('/patients-by-age', (req, res) => {
  const sql = `
    SELECT p.patID, p.patFName, p.patLName,
           p.patBDate, p.patTelNo,
           TIMESTAMPDIFF(YEAR, p.patBDate, CURDATE()) AS age,
           COUNT(c.consultID) AS consultationCount
    FROM patient p
    LEFT JOIN consultation c ON p.patID = c.patID
    WHERE TIMESTAMPDIFF(YEAR, p.patBDate, CURDATE())
          BETWEEN ? AND ?
    GROUP BY p.patID, p.patFName, p.patLName,
             p.patBDate, p.patTelNo
  `;

  db.query(sql, [req.query.minAge, req.query.maxAge], (error, rows) => {
    if (error) return res.status(500).json({ error: error.message });
    res.json(rows);
  });
});

// 3. Consultations by patient
router.get('/consultations-by-patient', (req, res) => {
  const sql = `
    SELECT c.*,
           CONCAT(p.patFName, ' ', p.patLName) AS patientName,
           CONCAT(d.docFName, ' ', d.docLName) AS doctorName,
           (SELECT COUNT(*) FROM consultation x
            WHERE x.patID = c.patID) AS totalConsultations
    FROM consultation c
    JOIN patient p ON c.patID = p.patID
    JOIN doctor d ON c.docID = d.docID
    WHERE c.patID = ?
    ORDER BY c.consultDate DESC
  `;

  db.query(sql, [req.query.patientId], (error, rows) => {
    if (error) return res.status(500).json({ error: error.message });
    res.json(rows);
  });
});

// 4. Consultations by doctor
router.get('/consultations-by-doctor', (req, res) => {
  const sql = `
    SELECT c.*,
           CONCAT(p.patFName, ' ', p.patLName) AS patientName,
           CONCAT(d.docFName, ' ', d.docLName) AS doctorName,
           (SELECT COUNT(*) FROM consultation x
            WHERE x.docID = c.docID) AS totalConsultations
    FROM consultation c
    JOIN patient p ON c.patID = p.patID
    JOIN doctor d ON c.docID = d.docID
    WHERE c.docID = ?
    ORDER BY c.consultDate DESC
  `;

  db.query(sql, [req.query.doctorId], (error, rows) => {
    if (error) return res.status(500).json({ error: error.message });
    res.json(rows);
  });
});

// 5. Consultations by date range
router.get('/consultations-by-date', (req, res) => {
  const { startDate, endDate } = req.query;
  const sql = `
    SELECT c.*,
           CONCAT(p.patFName, ' ', p.patLName) AS patientName,
           CONCAT(d.docFName, ' ', d.docLName) AS doctorName,
           (SELECT COUNT(*) FROM consultation x
            WHERE DATE(x.consultDate) BETWEEN ? AND ?)
            AS totalConsultations
    FROM consultation c
    JOIN patient p ON c.patID = p.patID
    JOIN doctor d ON c.docID = d.docID
    WHERE DATE(c.consultDate) BETWEEN ? AND ?
    ORDER BY c.consultDate DESC
  `;

  db.query(sql, [startDate, endDate, startDate, endDate], (error, rows) => {
    if (error) return res.status(500).json({ error: error.message });
    res.json(rows);
  });
});

module.exports = router;
