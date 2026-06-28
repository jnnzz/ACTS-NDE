const express = require('express');
const db = require('../db');
const router = express.Router();

// Add patient
router.post('/', (req, res) => {
  const { patFName, patLName, patBDate, patTelNo } = req.body;
  const sql = `
    INSERT INTO patient (patFName, patLName, patBDate, patTelNo)
    VALUES (?, ?, ?, ?)
  `;

  db.query(sql, [patFName, patLName, patBDate, patTelNo], (error, result) => {
    if (error) return res.status(500).json({ error: error.message });
    res.status(201).json({ patID: result.insertId });
  });
});

// View and search patients
router.get('/', (req, res) => {
  const search = req.query.search || '';
  const key = `%${search}%`;
  const sql = `
    SELECT patient.*,
           TIMESTAMPDIFF(YEAR, patBDate, CURDATE()) AS age
    FROM patient
    WHERE patID LIKE ? OR patFName LIKE ?
       OR patLName LIKE ? OR patTelNo LIKE ?
    ORDER BY patID DESC
  `;

  db.query(sql, [key, key, key, key], (error, rows) => {
    if (error) return res.status(500).json({ error: error.message });
    res.json(rows);
  });
});

// View one patient
router.get('/:id', (req, res) => {
  db.query(
    'SELECT * FROM patient WHERE patID = ?',
    [req.params.id],
    (error, rows) => {
      if (error) return res.status(500).json({ error: error.message });
      if (!rows.length) return res.status(404).json({ error: 'Patient not found.' });
      res.json(rows[0]);
    }
  );
});

// Update patient
router.put('/:id', (req, res) => {
  const { patFName, patLName, patBDate, patTelNo } = req.body;
  const sql = `
    UPDATE patient
    SET patFName = ?, patLName = ?, patBDate = ?, patTelNo = ?
    WHERE patID = ?
  `;

  db.query(
    sql,
    [patFName, patLName, patBDate, patTelNo, req.params.id],
    error => {
      if (error) return res.status(500).json({ error: error.message });
      res.json({ message: 'Patient updated.' });
    }
  );
});

// Delete patient
router.delete('/:id', (req, res) => {
  db.query('DELETE FROM patient WHERE patID = ?', [req.params.id], error => {
    if (error) return res.status(500).json({ error: error.message });
    res.json({ message: 'Patient deleted.' });
  });
});

module.exports = router;
