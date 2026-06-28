const express = require('express');
const db = require('../db');
const router = express.Router();

// Add doctor
router.post('/', (req, res) => {
  const { docFName, docLName, docAddress, docSpecial } = req.body;
  const sql = `
    INSERT INTO doctor (docFName, docLName, docAddress, docSpecial)
    VALUES (?, ?, ?, ?)
  `;

  db.query(sql, [docFName, docLName, docAddress, docSpecial], (error, result) => {
    if (error) return res.status(500).json({ error: error.message });
    res.status(201).json({ docID: result.insertId });
  });
});

// View and search doctors
router.get('/', (req, res) => {
  const search = req.query.search || '';
  const key = `%${search}%`;
  const sql = `
    SELECT * FROM doctor
    WHERE docID LIKE ? OR docFName LIKE ?
       OR docLName LIKE ? OR docSpecial LIKE ?
    ORDER BY docID DESC
  `;

  db.query(sql, [key, key, key, key], (error, rows) => {
    if (error) return res.status(500).json({ error: error.message });
    res.json(rows);
  });
});

// View one doctor
router.get('/:id', (req, res) => {
  db.query(
    'SELECT * FROM doctor WHERE docID = ?',
    [req.params.id],
    (error, rows) => {
      if (error) return res.status(500).json({ error: error.message });
      if (!rows.length) return res.status(404).json({ error: 'Doctor not found.' });
      res.json(rows[0]);
    }
  );
});

// Update doctor
router.put('/:id', (req, res) => {
  const { docFName, docLName, docAddress, docSpecial } = req.body;
  const sql = `
    UPDATE doctor
    SET docFName = ?, docLName = ?, docAddress = ?, docSpecial = ?
    WHERE docID = ?
  `;

  db.query(
    sql,
    [docFName, docLName, docAddress, docSpecial, req.params.id],
    error => {
      if (error) return res.status(500).json({ error: error.message });
      res.json({ message: 'Doctor updated.' });
    }
  );
});

// Delete doctor
router.delete('/:id', (req, res) => {
  db.query('DELETE FROM doctor WHERE docID = ?', [req.params.id], error => {
    if (error) return res.status(500).json({ error: error.message });
    res.json({ message: 'Doctor deleted.' });
  });
});

module.exports = router;
