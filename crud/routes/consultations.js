const express = require('express');
const db = require('../db');
const router = express.Router();

// Add consultation
router.post('/', (req, res) => {
  const { patID, docID, consultDate, diagnosis, prescription } = req.body;
  const sql = `
    INSERT INTO consultation
      (patID, docID, consultDate, diagnosis, prescription)
    VALUES (?, ?, ?, ?, ?)
  `;
  const date = consultDate.replace('T', ' ');

  db.query(sql, [patID, docID, date, diagnosis, prescription], (error, result) => {
    if (error) return res.status(500).json({ error: error.message });
    res.status(201).json({ consultID: result.insertId });
  });
});

// View and search consultations
router.get('/', (req, res) => {
  const search = req.query.search || '';
  const key = `%${search}%`;
  const sql = `
    SELECT c.*,
           CONCAT(p.patFName, ' ', p.patLName) AS patientName,
           CONCAT(d.docFName, ' ', d.docLName) AS doctorName,
           d.docSpecial
    FROM consultation c
    JOIN patient p ON c.patID = p.patID
    JOIN doctor d ON c.docID = d.docID
    WHERE c.consultID LIKE ?
       OR p.patFName LIKE ? OR p.patLName LIKE ?
       OR d.docFName LIKE ? OR d.docLName LIKE ?
       OR c.diagnosis LIKE ?
    ORDER BY c.consultDate DESC
  `;

  db.query(sql, [key, key, key, key, key, key], (error, rows) => {
    if (error) return res.status(500).json({ error: error.message });
    res.json(rows);
  });
});

// View one consultation
router.get('/:id', (req, res) => {
  db.query(
    'SELECT * FROM consultation WHERE consultID = ?',
    [req.params.id],
    (error, rows) => {
      if (error) return res.status(500).json({ error: error.message });
      if (!rows.length) {
        return res.status(404).json({ error: 'Consultation not found.' });
      }
      res.json(rows[0]);
    }
  );
});

// Update consultation
router.put('/:id', (req, res) => {
  const { patID, docID, consultDate, diagnosis, prescription } = req.body;
  const sql = `
    UPDATE consultation
    SET patID = ?, docID = ?, consultDate = ?,
        diagnosis = ?, prescription = ?
    WHERE consultID = ?
  `;
  const date = consultDate.replace('T', ' ');

  db.query(
    sql,
    [patID, docID, date, diagnosis, prescription, req.params.id],
    error => {
      if (error) return res.status(500).json({ error: error.message });
      res.json({ message: 'Consultation updated.' });
    }
  );
});

// Delete consultation
router.delete('/:id', (req, res) => {
  db.query(
    'DELETE FROM consultation WHERE consultID = ?',
    [req.params.id],
    error => {
      if (error) return res.status(500).json({ error: error.message });
      res.json({ message: 'Consultation deleted.' });
    }
  );
});

module.exports = router;
