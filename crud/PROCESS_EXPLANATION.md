# How the Clinic Consultations System Works

Think of the project as three connected parts:

```text
HTML page -> JavaScript -> Express endpoint -> MySQL
                                      <- JSON result
```

## 1. Database

First, import `crud_api.sql` into phpMyAdmin.

It creates the `crud_api` database and three tables:

- `doctor`
- `patient`
- `consultation`

A consultation connects a doctor and patient using:

```text
consultation.docID -> doctor.docID
consultation.patID -> patient.patID
```

## 2. Starting the Server

Run:

```powershell
cd D:\skillstest2\crud
npm start
```

`npm start` runs:

```powershell
node app.js
```

`app.js` starts Express on port `3000`, serves the frontend, and loads the
route files:

```js
app.use('/api/doctors', require('./routes/doctors'));
app.use('/api/patients', require('./routes/patients'));
app.use('/api/consultations', require('./routes/consultations'));
app.use('/api/inquiries', require('./routes/inquiries'));
```

Now open:

```text
http://localhost:3000
```

Do not open the HTML by double-clicking it. It must run through the Express
server.

## 3. Database Connection

`db.js` connects Node.js to MySQL:

```js
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'crud_api'
});
```

If your MySQL account has a password, enter it here:

```js
password: 'your_password'
```

Do not change:

```js
database: 'crud_api'
```

## 4. Frontend Pages

Each module has its own HTML, JavaScript, and backend file:

| Module | HTML | JavaScript | Backend |
|---|---|---|---|
| Doctors | `doctors.html` | `doctors.js` | `routes/doctors.js` |
| Patients | `patients.html` | `patients.js` | `routes/patients.js` |
| Consultations | `consultations.html` | `consultations.js` | `routes/consultations.js` |
| Inquiries | `inquiries.html` | `inquiries.js` | `routes/inquiries.js` |

The HTML creates the forms and tables. The JavaScript reads the forms, calls
endpoints, and displays the results.

## 5. Example: Adding a Doctor

The user enters:

```text
First name: Maria
Last name: Santos
Address: Cebu City
Specialization: Cardiology
```

When **Save** is clicked, `doctors.js` creates an object:

```js
const doctor = {
  docFName: $('docFName').value,
  docLName: $('docLName').value,
  docAddress: $('docAddress').value,
  docSpecial: $('docSpecial').value
};
```

It sends the data to the backend:

```js
request('/api/doctors', 'POST', doctor);
```

The request means:

```text
POST /api/doctors
```

`app.js` sends that request to `routes/doctors.js`.

The route runs:

```sql
INSERT INTO doctor
(docFName, docLName, docAddress, docSpecial)
VALUES (?, ?, ?, ?)
```

MySQL saves the doctor and returns the new ID. The frontend then reloads and
displays the records.

## 6. Viewing and Searching

To view doctors:

```text
GET /api/doctors
```

To search:

```text
GET /api/doctors?search=Cardiology
```

The part after `?` is called a query parameter:

```text
search=Cardiology
```

The backend reads it using:

```js
req.query.search
```

## 7. Updating

When **Edit** is clicked, the existing data is placed back into the form.

After changing it, the frontend sends:

```text
PUT /api/doctors/1
```

The `1` is the doctor ID.

The backend reads it using:

```js
req.params.id
```

Then it runs:

```sql
UPDATE doctor
SET docFName = ?, docLName = ?,
    docAddress = ?, docSpecial = ?
WHERE docID = ?
```

## 8. Deleting

Delete sends:

```text
DELETE /api/doctors/1
```

The backend runs:

```sql
DELETE FROM doctor WHERE docID = ?
```

Doctors or patients connected to a consultation cannot be deleted until the
consultation is deleted because of the foreign keys.

## 9. HTTP Methods

Your project uses four methods:

| Method | Purpose |
|---|---|
| `POST` | Add a record |
| `GET` | View or search |
| `PUT` | Update a record |
| `DELETE` | Delete a record |

Doctors, patients, and consultations all follow this same process.

## 10. Consultations

A consultation request contains:

```js
{
  patID: 1,
  docID: 2,
  consultDate: '2026-06-27T10:30',
  diagnosis: 'Common cold',
  prescription: 'Rest and paracetamol'
}
```

The backend inserts it into the consultation table:

```sql
INSERT INTO consultation
(patID, docID, consultDate, diagnosis, prescription)
VALUES (?, ?, ?, ?, ?)
```

When consultations are displayed, SQL uses `JOIN` to get the patient and
doctor names:

```sql
FROM consultation c
JOIN patient p ON c.patID = p.patID
JOIN doctor d ON c.docID = d.docID
```

## 11. Inquiry Queries

The inquiry page has five searches:

1. Doctors by specialization
2. Patients by age range
3. Consultations by patient
4. Consultations by doctor
5. Consultations by date range

They are located in `routes/inquiries.js`.

`COUNT()` calculates totals:

```sql
COUNT(c.consultID) AS consultationCount
```

For example, it can show how many consultations each doctor has.

## 12. Complete Process

```text
1. User enters information in HTML
2. User clicks Save, Search, Edit, or Delete
3. JavaScript reads the form
4. fetch() sends an HTTP request
5. app.js chooses the route file
6. The route runs an SQL query
7. MySQL returns the result
8. Express sends the result as JSON
9. JavaScript receives the JSON
10. JavaScript displays it in the HTML table
```

This same process powers the entire application.
