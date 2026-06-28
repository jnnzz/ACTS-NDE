# Universal CRUD Management System Guide

This guide can be used to adapt the current project to different management
systems, such as:

- Hotel management
- Library management
- Enrollment management
- Inventory management
- Clinic management
- Restaurant management
- Rental management

The important idea is to reuse the **CRUD process**, not the names from an old
problem.

## 1. The Reusable Process

Every module follows this process:

```text
HTML form
-> JavaScript object
-> fetch request
-> Express endpoint
-> SQL query
-> MySQL result
-> JSON response
-> HTML table
```

CRUD means:

| Letter | Operation | HTTP Method | SQL |
|---|---|---|---|
| C | Create | `POST` | `INSERT` |
| R | Read | `GET` | `SELECT` |
| U | Update | `PUT` | `UPDATE` |
| D | Delete | `DELETE` | `DELETE` |

## 2. Identify the Entities

Most skills-test problems have:

1. A first main entity
2. A second main entity
3. A transaction connecting the two entities
4. Inquiry or report queries

Use these temporary names while planning:

```text
ENTITY_A
ENTITY_B
TRANSACTION
```

Examples:

| System | ENTITY_A | ENTITY_B | TRANSACTION |
|---|---|---|---|
| Clinic | Doctor | Patient | Consultation |
| Hotel | Room | Guest | Booking |
| Library | Book | Member | Borrowing |
| Enrollment | Subject | Student | Enrollment |
| Inventory | Product | Supplier | Stock Transaction |
| Restaurant | Product/Menu Item | Customer | Order |
| Rental | Item/Vehicle | Customer | Rental |

The transaction usually contains foreign keys from the two main entities:

```text
TRANSACTION.entityAID -> ENTITY_A.entityAID
TRANSACTION.entityBID -> ENTITY_B.entityBID
```

## 3. Make a Planning Table

Before writing code, copy and complete this table:

| Item | Your Answer |
|---|---|
| Required database name | |
| First entity name | |
| First entity primary key | |
| First entity fields | |
| Second entity name | |
| Second entity primary key | |
| Second entity fields | |
| Transaction name | |
| Transaction primary key | |
| Transaction fields | |
| First foreign key | |
| Second foreign key | |
| Required inquiry 1 | |
| Required inquiry 2 | |
| Required inquiry 3 | |
| Required inquiry 4 | |
| Required inquiry 5 | |
| Is `COUNT` required? | |

Do not start renaming files until this table is complete.

## 4. Universal Placeholders

This guide uses the following placeholders:

| Placeholder | Meaning |
|---|---|
| `DATABASE_NAME` | Required MySQL database |
| `entityA` | First main table |
| `entityAID` | First table's primary key |
| `entityB` | Second main table |
| `entityBID` | Second table's primary key |
| `transaction` | Table connecting the entities |
| `transactionID` | Transaction primary key |
| `field1`, `field2` | Replace with actual columns |

Replace every placeholder with the exact name from the problem.

## 5. Universal Database Template

```sql
CREATE DATABASE IF NOT EXISTS DATABASE_NAME;
USE DATABASE_NAME;

CREATE TABLE entityA (
  entityAID INT AUTO_INCREMENT PRIMARY KEY,
  field1 VARCHAR(100) NOT NULL,
  field2 VARCHAR(100) NOT NULL,
  field3 VARCHAR(255) NOT NULL
);

CREATE TABLE entityB (
  entityBID INT AUTO_INCREMENT PRIMARY KEY,
  field1 VARCHAR(100) NOT NULL,
  field2 VARCHAR(100) NOT NULL,
  field3 VARCHAR(255) NOT NULL
);

CREATE TABLE transaction (
  transactionID INT AUTO_INCREMENT PRIMARY KEY,
  entityAID INT NOT NULL,
  entityBID INT NOT NULL,
  transactionDate DATETIME NOT NULL,
  details TEXT NOT NULL,
  FOREIGN KEY (entityAID) REFERENCES entityA(entityAID),
  FOREIGN KEY (entityBID) REFERENCES entityB(entityBID)
);
```

Change the data types based on the data dictionary:

| Data | Common SQL Type |
|---|---|
| Names and short text | `VARCHAR(100)` |
| Addresses | `VARCHAR(255)` |
| Long descriptions | `TEXT` |
| Whole numbers | `INT` |
| Prices and money | `DECIMAL(10,2)` |
| Date only | `DATE` |
| Date and time | `DATETIME` |

## 6. Database Connection

Change the database name in `db.js`:

```js
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'DATABASE_NAME',
  dateStrings: true
});
```

Use the exact database name required by the test.

## 7. Recommended File Structure

```text
project/
|-- app.js
|-- db.js
|-- database.sql
|-- package.json
|
|-- routes/
|   |-- entityA.js
|   |-- entityB.js
|   |-- transactions.js
|   `-- inquiries.js
|
`-- public/
    |-- index.html
    |-- entityA.html
    |-- entityB.html
    |-- transactions.html
    |-- inquiries.html
    |-- styles.css
    |
    `-- js/
        |-- common.js
        |-- entityA.js
        |-- entityB.js
        |-- transactions.js
        `-- inquiries.js
```

Rename the files using the actual entity names.

## 8. Connect Routes in `app.js`

```js
app.use('/api/entityA', require('./routes/entityA'));
app.use('/api/entityB', require('./routes/entityB'));
app.use('/api/transactions', require('./routes/transactions'));
app.use('/api/inquiries', require('./routes/inquiries'));
```

Example for a library:

```js
app.use('/api/books', require('./routes/books'));
app.use('/api/members', require('./routes/members'));
app.use('/api/borrowings', require('./routes/borrowings'));
app.use('/api/inquiries', require('./routes/inquiries'));
```

## 9. Universal CRUD Endpoints

Each main entity should normally have:

```text
POST   /api/entityA
GET    /api/entityA
GET    /api/entityA/:id
PUT    /api/entityA/:id
DELETE /api/entityA/:id
```

The transaction should normally have:

```text
POST   /api/transactions
GET    /api/transactions
GET    /api/transactions/:id
PUT    /api/transactions/:id
DELETE /api/transactions/:id
```

## 10. Universal Entity Route Template

```js
const express = require('express');
const db = require('../db');
const router = express.Router();

// Add
router.post('/', (req, res) => {
  const { field1, field2, field3 } = req.body;
  const sql = `
    INSERT INTO entityA (field1, field2, field3)
    VALUES (?, ?, ?)
  `;

  db.query(sql, [field1, field2, field3], (error, result) => {
    if (error) return res.status(500).json({ error: error.message });
    res.status(201).json({ id: result.insertId });
  });
});

// View and search
router.get('/', (req, res) => {
  const search = req.query.search || '';
  const key = `%${search}%`;
  const sql = `
    SELECT * FROM entityA
    WHERE entityAID LIKE ?
       OR field1 LIKE ?
       OR field2 LIKE ?
    ORDER BY entityAID DESC
  `;

  db.query(sql, [key, key, key], (error, rows) => {
    if (error) return res.status(500).json({ error: error.message });
    res.json(rows);
  });
});

// View one
router.get('/:id', (req, res) => {
  db.query(
    'SELECT * FROM entityA WHERE entityAID = ?',
    [req.params.id],
    (error, rows) => {
      if (error) return res.status(500).json({ error: error.message });
      res.json(rows[0]);
    }
  );
});

// Update
router.put('/:id', (req, res) => {
  const { field1, field2, field3 } = req.body;
  const sql = `
    UPDATE entityA
    SET field1 = ?, field2 = ?, field3 = ?
    WHERE entityAID = ?
  `;

  db.query(
    sql,
    [field1, field2, field3, req.params.id],
    error => {
      if (error) return res.status(500).json({ error: error.message });
      res.json({ message: 'Record updated.' });
    }
  );
});

// Delete
router.delete('/:id', (req, res) => {
  db.query(
    'DELETE FROM entityA WHERE entityAID = ?',
    [req.params.id],
    error => {
      if (error) return res.status(500).json({ error: error.message });
      res.json({ message: 'Record deleted.' });
    }
  );
});

module.exports = router;
```

Change:

- `entityA`
- `entityAID`
- `field1`, `field2`, and `field3`
- Number of SQL placeholders
- Number of values in the arrays
- Searchable columns

The number of `?` placeholders must match the number of values.

## 11. Universal Transaction Query

The transaction normally uses `JOIN` to display readable information:

```sql
SELECT t.*,
       a.field1 AS entityAName,
       b.field1 AS entityBName
FROM transaction t
JOIN entityA a ON t.entityAID = a.entityAID
JOIN entityB b ON t.entityBID = b.entityBID
ORDER BY t.transactionDate DESC
```

Examples:

```text
Booking -> guest name and room number
Borrowing -> member name and book title
Enrollment -> student name and subject name
Order -> customer name and product name
Consultation -> patient name and doctor name
```

## 12. Universal HTML Form

```html
<form id="entityForm">
  <input type="hidden" id="recordID">

  <label>
    Field 1
    <input id="field1" required>
  </label>

  <label>
    Field 2
    <input id="field2" required>
  </label>

  <label>
    Field 3
    <input id="field3" required>
  </label>

  <button type="submit">Save</button>
  <button type="button" id="cancelButton">Cancel</button>
</form>
```

Change:

- Form ID
- Hidden ID
- Labels
- Input IDs
- Input types
- Required fields

Use appropriate input types:

```html
<input type="date">
<input type="datetime-local">
<input type="number">
<input type="tel">
<select></select>
<textarea></textarea>
```

## 13. Universal Frontend Object

```js
const record = {
  field1: $('field1').value,
  field2: $('field2').value,
  field3: $('field3').value
};
```

The object property names must exactly match what the backend reads:

```js
const { field1, field2, field3 } = req.body;
```

This must also match the SQL columns:

```sql
INSERT INTO entityA (field1, field2, field3)
```

The full name chain must agree:

```text
HTML input ID
-> JavaScript object property
-> req.body property
-> SQL column
```

## 14. Universal Frontend Requests

```js
// Add
request('/api/entityA', 'POST', record);

// View or search
request('/api/entityA?search=' + search);

// Update
request('/api/entityA/' + id, 'PUT', record);

// Delete
request('/api/entityA/' + id, 'DELETE');
```

The frontend URL must match the URL registered in `app.js`.

## 15. Transaction Dropdowns

Transactions usually select records from the two main tables:

```html
<select id="entityAID"></select>
<select id="entityBID"></select>
```

Load the options:

```js
const entityARecords = await request('/api/entityA');
const entityBRecords = await request('/api/entityB');

entityARecords.forEach(record => {
  $('entityAID').innerHTML += `
    <option value="${record.entityAID}">
      ${record.field1}
    </option>
  `;
});
```

Examples:

```text
Booking form -> Guest dropdown + Room dropdown
Borrowing form -> Member dropdown + Book dropdown
Enrollment form -> Student dropdown + Subject dropdown
```

## 16. Common Inquiry Patterns

Your inquiry SQL must answer the exact questions from the test.

### Filter by Text

```sql
SELECT *
FROM entityA
WHERE field1 LIKE ?
```

JavaScript value:

```js
`%${req.query.search}%`
```

### Filter by ID

```sql
SELECT *
FROM transaction
WHERE entityAID = ?
```

### Filter by Number Range

```sql
SELECT *
FROM entityA
WHERE numericField BETWEEN ? AND ?
```

### Filter by Date Range

```sql
SELECT *
FROM transaction
WHERE transactionDate BETWEEN ? AND ?
```

### Filter by Calculated Age

```sql
SELECT *,
       TIMESTAMPDIFF(YEAR, birthDate, CURDATE()) AS age
FROM entityA
WHERE TIMESTAMPDIFF(YEAR, birthDate, CURDATE())
      BETWEEN ? AND ?
```

### Count Transactions for Each Record

```sql
SELECT a.entityAID, a.field1,
       COUNT(t.transactionID) AS transactionCount
FROM entityA a
LEFT JOIN transaction t ON a.entityAID = t.entityAID
GROUP BY a.entityAID, a.field1
```

### Count Matching Transaction Rows

```sql
SELECT t.*,
       (SELECT COUNT(*)
        FROM transaction x
        WHERE x.entityAID = t.entityAID) AS totalTransactions
FROM transaction t
WHERE t.entityAID = ?
```

## 17. How to Adapt the Current Project

Follow this exact order:

### Step 1: Read the Problem

Highlight:

- Database name
- Tables
- Columns
- Primary keys
- Foreign keys
- CRUD requirements
- Search requirements
- Inquiry requirements
- Required aggregate functions

### Step 2: Write the SQL

Create the tables in this order:

1. First main table
2. Second main table
3. Transaction table

The referenced tables must exist before the foreign keys are created.

### Step 3: Change `db.js`

Set the required database name.

### Step 4: Rename Route Files

Rename the clinic files to the new entities.

### Step 5: Change `app.js`

Register the new endpoint names and route files.

### Step 6: Change Route SQL

Update:

- Table names
- Column names
- Object properties
- Search fields
- SQL placeholders
- Value arrays

### Step 7: Rename HTML and JavaScript Files

Use the new module names.

### Step 8: Change HTML

Update:

- Page title
- Navigation
- Form fields
- Input IDs
- Table headings
- Table body ID

### Step 9: Change Frontend JavaScript

Update:

- Variables
- Input IDs
- Object properties
- Endpoint URLs
- Table values
- Edit and delete functions

### Step 10: Rewrite the Inquiries

Do not copy inquiries that answer a different question.

### Step 11: Test One Module at a Time

For each module, test:

1. Add
2. View
3. Search
4. Edit
5. Delete

Test the transaction only after both main entities work.

## 18. Safe Rename Checklist

When changing one entity, search for all of these:

- [ ] Database table name
- [ ] Primary key name
- [ ] Route filename
- [ ] Route URL
- [ ] SQL statements
- [ ] `req.body` fields
- [ ] HTML filename
- [ ] JavaScript filename
- [ ] Navigation link
- [ ] Form ID
- [ ] Input IDs
- [ ] JavaScript variables
- [ ] Frontend object properties
- [ ] Table headings
- [ ] Table output values
- [ ] Inquiry dropdowns
- [ ] Inquiry SQL

## 19. Common Errors

### Unknown Database

```text
Unknown database 'DATABASE_NAME'
```

Fix:

- Import the SQL file.
- Check the database name in `db.js`.

### Unknown Column

```text
Unknown column 'fieldName'
```

Fix:

- Compare the SQL column with the actual table.
- Check spelling and capitalization.

### Endpoint Not Found

```text
Cannot POST /api/entityA
```

Fix:

- Check the frontend URL.
- Check `app.use()` in `app.js`.
- Check `router.post()` in the route file.

### Values Are Undefined

Fix the name chain:

```text
HTML ID -> JavaScript property -> req.body -> SQL column
```

### Foreign Key Error When Deleting

The record is used by a transaction.

Delete the related transaction first, or follow the deletion behavior required
by the test.

### Number of SQL Values Does Not Match

This is wrong:

```sql
VALUES (?, ?, ?)
```

```js
[field1, field2]
```

Three placeholders require three values.

## 20. Suggested Five-Hour Schedule

| Time | Work |
|---|---|
| 0:00-0:20 | Read problem and plan tables |
| 0:20-0:50 | Create and import database |
| 0:50-1:40 | First entity CRUD |
| 1:40-2:30 | Second entity CRUD |
| 2:30-3:30 | Transaction CRUD |
| 3:30-4:20 | Inquiry queries |
| 4:20-5:00 | Testing and corrections |

Make functionality work before spending time on CSS.

## 21. Final Test Checklist

### Setup

- [ ] SQL imports without errors
- [ ] Correct database name in `db.js`
- [ ] `npm start` runs
- [ ] `http://localhost:3000` opens

### First Entity

- [ ] Add
- [ ] View
- [ ] Search
- [ ] Edit
- [ ] Delete

### Second Entity

- [ ] Add
- [ ] View
- [ ] Search
- [ ] Edit
- [ ] Delete

### Transaction

- [ ] Dropdowns load both entities
- [ ] Add
- [ ] View joined information
- [ ] Search
- [ ] Edit
- [ ] Delete

### Inquiries

- [ ] Every required inquiry exists
- [ ] Every parameter reaches the backend
- [ ] Every query gives the expected result
- [ ] `COUNT` is used if required
- [ ] Results display in a table

## Main Rule to Remember

```text
Reuse the CRUD pattern.
Replace all problem-specific names and logic.
```

Always make these four layers agree:

```text
HTML
JavaScript
Express routes
MySQL database
```

If the same field and endpoint names match across those four layers, the
system will usually work.
