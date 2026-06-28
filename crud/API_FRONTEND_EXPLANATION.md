# How the API Routes, Frontend JavaScript, and HTML Connect

The HTML does not connect directly to the API route. JavaScript acts as the
bridge:

```text
HTML -> Frontend JavaScript -> API route -> MySQL
HTML <- Frontend JavaScript <- JSON      <- MySQL
```

## 1. How the Files Connect

At the bottom of `public/doctors.html`, these scripts are loaded:

```html
<script src="js/common.js"></script>
<script src="js/doctors.js"></script>
```

They must be in this order:

1. `common.js` provides shared functions such as `request()`.
2. `doctors.js` uses those functions.

The HTML provides elements with IDs:

```html
<input id="docFName">
<input id="docLName">
<tbody id="doctorRows"></tbody>
```

JavaScript finds them using:

```js
$('docFName');
$('docLName');
$('doctorRows');
```

The `$()` function comes from `public/js/common.js`:

```js
function $(id) {
  return document.getElementById(id);
}
```

Therefore:

```js
$('docFName');
```

is a shorter version of:

```js
document.getElementById('docFName');
```

## 2. How `request()` Calls the API

The most important frontend function is:

```js
async function request(url, method = 'GET', data = null) {
```

It accepts:

- `url`: endpoint to call
- `method`: `GET`, `POST`, `PUT`, or `DELETE`
- `data`: information sent to the backend

For example:

```js
request('/api/doctors', 'POST', doctor);
```

The request options are created here:

```js
const options = {
  method: method,
  headers: { 'Content-Type': 'application/json' }
};
```

If information must be sent, it is converted to JSON:

```js
if (data) {
  options.body = JSON.stringify(data);
}
```

Then `fetch()` contacts Express:

```js
const response = await fetch(url, options);
```

Express returns JSON, which is converted back into JavaScript:

```js
const result = await response.json();
```

## 3. How `app.js` Chooses a Route File

`app.js` contains:

```js
app.use('/api/doctors', require('./routes/doctors'));
```

This means:

> Every request beginning with `/api/doctors` should use
> `routes/doctors.js`.

The final endpoint combines the `app.use()` prefix and router path:

| `app.js` prefix | Route path | Complete endpoint |
|---|---|---|
| `/api/doctors` | `/` | `/api/doctors` |
| `/api/doctors` | `/:id` | `/api/doctors/5` |

For example:

```js
router.get('/', ...);
```

becomes:

```text
GET /api/doctors
```

And:

```js
router.delete('/:id', ...);
```

becomes:

```text
DELETE /api/doctors/5
```

## 4. Viewing Doctor Records

When the page opens, the final line in `public/js/doctors.js` runs:

```js
loadDoctors();
```

That function calls:

```js
const data = await request('/api/doctors?search=');
```

The backend receives:

```text
GET /api/doctors?search=
```

The matching route is:

```js
router.get('/', (req, res) => {
```

The route gets the search value:

```js
const search = req.query.search || '';
```

`req.query` reads values after `?` in the URL:

```text
/api/doctors?search=Maria
                       └── req.query.search
```

The route runs SQL:

```sql
SELECT * FROM doctor
WHERE docID LIKE ?
   OR docFName LIKE ?
   OR docLName LIKE ?
   OR docSpecial LIKE ?
ORDER BY docID DESC
```

MySQL returns the records through `rows`:

```js
db.query(sql, [key, key, key, key], (error, rows) => {
  res.json(rows);
});
```

The frontend receives those rows:

```js
doctorList = data;
showDoctors();
```

`showDoctors()` creates HTML table rows:

```js
rows += `
  <tr>
    <td>${doctor.docID}</td>
    <td>${safe(doctor.docFName)}</td>
    <td>${safe(doctor.docLName)}</td>
  </tr>
`;
```

They are inserted into:

```html
<tbody id="doctorRows"></tbody>
```

Using:

```js
$('doctorRows').innerHTML = rows;
```

The complete Read flow is:

```text
Page opens
-> loadDoctors()
-> GET /api/doctors
-> router.get('/')
-> SELECT query
-> res.json(rows)
-> doctorList = data
-> showDoctors()
-> HTML table
```

## 5. Adding a Doctor

The HTML form is:

```html
<form id="doctorForm">
```

JavaScript detects its submission:

```js
$('doctorForm').onsubmit = async event => {
```

This prevents the browser from refreshing:

```js
event.preventDefault();
```

JavaScript collects the input values:

```js
const doctor = {
  docFName: $('docFName').value,
  docLName: $('docLName').value,
  docAddress: $('docAddress').value,
  docSpecial: $('docSpecial').value
};
```

It sends:

```js
request('/api/doctors', 'POST', doctor);
```

Express parses the JSON because `app.js` has:

```js
app.use(express.json());
```

The route reads it using `req.body`:

```js
const {
  docFName,
  docLName,
  docAddress,
  docSpecial
} = req.body;
```

It runs:

```sql
INSERT INTO doctor
(docFName, docLName, docAddress, docSpecial)
VALUES (?, ?, ?, ?)
```

The values replace the `?` placeholders:

```js
[
  docFName,
  docLName,
  docAddress,
  docSpecial
]
```

After inserting, Express returns the new ID:

```js
res.status(201).json({
  docID: result.insertId
});
```

The frontend clears the form and reloads the table:

```js
clearForm();
loadDoctors();
```

## 6. Updating a Doctor

Clicking Edit runs:

```html
<button onclick="editDoctor(5)">Edit</button>
```

`editDoctor()` finds doctor 5:

```js
const doctor = doctorList.find(item => item.docID === id);
```

It puts the existing values into the form:

```js
$('doctorId').value = doctor.docID;
$('docFName').value = doctor.docFName;
$('docLName').value = doctor.docLName;
```

`doctorId` is a hidden input:

```html
<input type="hidden" id="doctorId">
```

When Save is clicked again, JavaScript checks that hidden ID:

```js
const id = $('doctorId').value;
```

If an ID exists, it uses `PUT`:

```js
id ? '/api/doctors/' + id : '/api/doctors';
id ? 'PUT' : 'POST';
```

Therefore:

```text
No ID  -> POST /api/doctors   -> Add
Has ID -> PUT /api/doctors/5  -> Update
```

The backend gets `5` using:

```js
req.params.id
```

The SQL is:

```sql
UPDATE doctor
SET docFName = ?,
    docLName = ?,
    docAddress = ?,
    docSpecial = ?
WHERE docID = ?
```

## 7. Deleting a Doctor

The Delete button runs:

```js
deleteDoctor(doctor.docID);
```

The frontend asks for confirmation:

```js
if (!confirm('Delete this doctor?')) return;
```

Then it sends:

```js
request('/api/doctors/' + id, 'DELETE');
```

For doctor 5:

```text
DELETE /api/doctors/5
```

The backend route is:

```js
router.delete('/:id', (req, res) => {
```

It runs:

```sql
DELETE FROM doctor WHERE docID = ?
```

With:

```js
[req.params.id]
```

## 8. The Three Ways the Backend Receives Values

### `req.body`

Used for submitted JSON:

```js
const { docFName } = req.body;
```

Example:

```text
POST /api/doctors
Body: { "docFName": "Maria" }
```

### `req.params`

Used for values inside the URL path:

```js
req.params.id
```

Example:

```text
/api/doctors/5
             └── req.params.id
```

### `req.query`

Used for values after `?`:

```js
req.query.search
```

Example:

```text
/api/doctors?search=Maria
                       └── req.query.search
```

## 9. What `req` and `res` Mean

In:

```js
router.get('/', (req, res) => {
```

- `req` means the request from the frontend.
- `res` means the response sent back to the frontend.

Examples:

```js
res.json(rows);
```

This sends records as JSON.

```js
res.status(500).json({ error: error.message });
```

This sends an error with HTTP status `500`.

```js
res.status(201).json({ docID: result.insertId });
```

This sends a successful creation response with status `201`.

## 10. Patients and Consultations

Patients use exactly the same process:

```text
patients.html
-> js/patients.js
-> /api/patients
-> routes/patients.js
-> patient table
```

Consultations use:

```text
consultations.html
-> js/consultations.js
-> /api/consultations
-> routes/consultations.js
-> consultation table
```

Consultations first request doctors and patients:

```js
request('/api/patients');
request('/api/doctors');
```

Those records are placed into dropdowns.

When consultations are displayed, SQL joins the tables:

```sql
FROM consultation c
JOIN patient p ON c.patID = p.patID
JOIN doctor d ON c.docID = d.docID
```

This allows the table to show names instead of only IDs.

## 11. Inquiry Flow

Example URL:

```text
/api/inquiries/patients-by-age?minAge=18&maxAge=30
```

The backend reads:

```js
req.query.minAge;
req.query.maxAge;
```

It runs the inquiry SQL and sends the rows as JSON.

The inquiry JavaScript does not know the column names beforehand, so it reads
them dynamically:

```js
const columns = Object.keys(data[0]);
```

It then creates table headings and cells from those columns.

## 12. The Complete Connection

The HTML only provides the visual elements.

```text
HTML IDs
   ↓
Frontend JavaScript reads values
   ↓
fetch() calls an API URL
   ↓
app.js chooses the route file
   ↓
The route reads body, params, or query
   ↓
MySQL query runs
   ↓
res.json() sends the result
   ↓
Frontend JavaScript updates the HTML
```

If you understand this one chain, you understand the complete project.
