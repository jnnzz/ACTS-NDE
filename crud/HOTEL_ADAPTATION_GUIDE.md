# Reusing the Clinic Project for a Hotel Management Skills Test

## Can You Reuse This Code?

Yes. You can reuse the **project structure and CRUD pattern**, but you should
not submit the clinic names, fields, or SQL queries for a hotel problem.

The reusable process is:

```text
HTML form
-> frontend JavaScript
-> Express endpoint
-> SQL query
-> MySQL result
-> HTML table
```

The exact tables, columns, relationships, and inquiries must come from the
hotel problem given during the test.

## Possible Clinic-to-Hotel Mapping

A simple hotel system may use this mapping:

| Clinic Project | Hotel Project |
|---|---|
| Doctor | Room |
| Patient | Guest |
| Consultation | Booking |
| `docID` | `roomID` |
| `patID` | `guestID` |
| `consultID` | `bookingID` |
| Consultation date | Check-in/check-out dates |
| Diagnosis | Booking status or purpose |
| Prescription | Payment or booking notes |

This is only an example. Follow the actual data dictionary in the test.

If the test requires `Staff`, `Payment`, `RoomType`, or other tables, add only
the tables and modules requested by the problem.

## Example Hotel Tables

### Room

```text
roomID
roomNumber
roomType
roomRate
roomStatus
```

### Guest

```text
guestID
guestFName
guestLName
guestAddress
guestTelNo
```

### Booking

```text
bookingID
guestID
roomID
checkInDate
checkOutDate
bookingStatus
```

The relationships would be:

```text
booking.guestID -> guest.guestID
booking.roomID  -> room.roomID
```

## Files You Must Change

## 1. `crud_api.sql`

Change:

- The database name if the test gives a different required name.
- The clinic tables to hotel tables.
- Every clinic column to the required hotel columns.
- The foreign keys.
- The sample records.

Example:

```sql
CREATE DATABASE IF NOT EXISTS hotel_db;
USE hotel_db;

CREATE TABLE room (
  roomID INT AUTO_INCREMENT PRIMARY KEY,
  roomNumber VARCHAR(20) NOT NULL,
  roomType VARCHAR(50) NOT NULL,
  roomRate DECIMAL(10, 2) NOT NULL,
  roomStatus VARCHAR(30) NOT NULL
);

CREATE TABLE guest (
  guestID INT AUTO_INCREMENT PRIMARY KEY,
  guestFName VARCHAR(100) NOT NULL,
  guestLName VARCHAR(100) NOT NULL,
  guestAddress VARCHAR(255) NOT NULL,
  guestTelNo VARCHAR(30) NOT NULL
);

CREATE TABLE booking (
  bookingID INT AUTO_INCREMENT PRIMARY KEY,
  guestID INT NOT NULL,
  roomID INT NOT NULL,
  checkInDate DATE NOT NULL,
  checkOutDate DATE NOT NULL,
  bookingStatus VARCHAR(30) NOT NULL,
  FOREIGN KEY (guestID) REFERENCES guest(guestID),
  FOREIGN KEY (roomID) REFERENCES room(roomID)
);
```

Do not use this example if the test provides different table or column names.
Use the names from the test exactly.

## 2. `db.js`

Change only the database connection details required by the test:

```js
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'hotel_db',
  dateStrings: true
});
```

If the test tells you to use a specific database name, use that exact name.

## 3. Rename the Backend Route Files

Possible changes:

```text
routes/doctors.js       -> routes/rooms.js
routes/patients.js      -> routes/guests.js
routes/consultations.js -> routes/bookings.js
routes/inquiries.js     -> routes/inquiries.js
```

## 4. Change `app.js`

Replace the clinic routes:

```js
app.use('/api/doctors', require('./routes/doctors'));
app.use('/api/patients', require('./routes/patients'));
app.use('/api/consultations', require('./routes/consultations'));
```

With hotel routes:

```js
app.use('/api/rooms', require('./routes/rooms'));
app.use('/api/guests', require('./routes/guests'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/inquiries', require('./routes/inquiries'));
```

The Express setup and static-file setup can remain unchanged.

## 5. Change Every SQL Query in the Route Files

Each module still needs:

- `POST` to add
- `GET` to view and search
- `GET /:id` to view one record
- `PUT /:id` to update
- `DELETE /:id` to delete

### Room Endpoints

```text
POST   /api/rooms
GET    /api/rooms
GET    /api/rooms/:id
PUT    /api/rooms/:id
DELETE /api/rooms/:id
```

Example room insert:

```sql
INSERT INTO room
(roomNumber, roomType, roomRate, roomStatus)
VALUES (?, ?, ?, ?)
```

Example room update:

```sql
UPDATE room
SET roomNumber = ?, roomType = ?,
    roomRate = ?, roomStatus = ?
WHERE roomID = ?
```

### Guest Endpoints

```text
POST   /api/guests
GET    /api/guests
GET    /api/guests/:id
PUT    /api/guests/:id
DELETE /api/guests/:id
```

Example guest insert:

```sql
INSERT INTO guest
(guestFName, guestLName, guestAddress, guestTelNo)
VALUES (?, ?, ?, ?)
```

### Booking Endpoints

```text
POST   /api/bookings
GET    /api/bookings
GET    /api/bookings/:id
PUT    /api/bookings/:id
DELETE /api/bookings/:id
```

Example booking insert:

```sql
INSERT INTO booking
(guestID, roomID, checkInDate, checkOutDate, bookingStatus)
VALUES (?, ?, ?, ?, ?)
```

Example booking list with names and room information:

```sql
SELECT b.*,
       CONCAT(g.guestFName, ' ', g.guestLName) AS guestName,
       r.roomNumber,
       r.roomType
FROM booking b
JOIN guest g ON b.guestID = g.guestID
JOIN room r ON b.roomID = r.roomID
ORDER BY b.checkInDate DESC
```

## 6. Change the Inquiry Queries

Do not reuse the clinic inquiries unless the hotel problem asks for the same
kind of result.

Possible hotel inquiries include:

1. Rooms by room type
2. Available or occupied rooms
3. Bookings for a specified guest
4. Bookings for a specified room
5. Bookings between two dates

If the problem requires `COUNT`, every required inquiry must include it.

Example rooms by type:

```sql
SELECT r.roomID, r.roomNumber, r.roomType, r.roomRate,
       COUNT(b.bookingID) AS bookingCount
FROM room r
LEFT JOIN booking b ON r.roomID = b.roomID
WHERE r.roomType LIKE ?
GROUP BY r.roomID, r.roomNumber, r.roomType, r.roomRate
```

Example bookings for a guest:

```sql
SELECT b.*, r.roomNumber,
       CONCAT(g.guestFName, ' ', g.guestLName) AS guestName,
       (SELECT COUNT(*)
        FROM booking x
        WHERE x.guestID = b.guestID) AS totalBookings
FROM booking b
JOIN guest g ON b.guestID = g.guestID
JOIN room r ON b.roomID = r.roomID
WHERE b.guestID = ?
```

Example bookings between dates:

```sql
SELECT b.*, r.roomNumber,
       CONCAT(g.guestFName, ' ', g.guestLName) AS guestName,
       (SELECT COUNT(*)
        FROM booking x
        WHERE x.checkInDate BETWEEN ? AND ?) AS totalBookings
FROM booking b
JOIN guest g ON b.guestID = g.guestID
JOIN room r ON b.roomID = r.roomID
WHERE b.checkInDate BETWEEN ? AND ?
```

## 7. Rename the Frontend Files

Possible changes:

```text
public/doctors.html       -> public/rooms.html
public/patients.html      -> public/guests.html
public/consultations.html -> public/bookings.html

public/js/doctors.js       -> public/js/rooms.js
public/js/patients.js      -> public/js/guests.js
public/js/consultations.js -> public/js/bookings.js
```

`public/index.html`, `public/inquiries.html`, `public/js/common.js`, and
`public/styles.css` can be reused after changing their clinic text and links.

## 8. Change the Navigation

Replace:

```html
<a href="doctors.html">Doctors</a>
<a href="patients.html">Patients</a>
<a href="consultations.html">Consultations</a>
```

With:

```html
<a href="rooms.html">Rooms</a>
<a href="guests.html">Guests</a>
<a href="bookings.html">Bookings</a>
```

Change this navigation in every HTML page.

## 9. Change the HTML Forms

### Room Form

Replace doctor fields with:

```text
Room Number
Room Type
Room Rate
Room Status
```

### Guest Form

Replace patient fields with:

```text
First Name
Last Name
Address
Telephone Number
```

### Booking Form

Replace consultation fields with:

```text
Guest
Room
Check-in Date
Check-out Date
Booking Status
```

Also change:

- Input IDs
- Form IDs
- Table headings
- Table body IDs
- Page titles
- Button text if necessary

## 10. Change the Frontend JavaScript

In every JavaScript file, change:

- Endpoint URLs
- Variable names
- Form field IDs
- Object property names
- Table column values
- Edit functions
- Delete functions
- Search functions
- Confirmation messages

Example clinic object:

```js
const doctor = {
  docFName: $('docFName').value,
  docLName: $('docLName').value,
  docAddress: $('docAddress').value,
  docSpecial: $('docSpecial').value
};
```

Example hotel object:

```js
const room = {
  roomNumber: $('roomNumber').value,
  roomType: $('roomType').value,
  roomRate: $('roomRate').value,
  roomStatus: $('roomStatus').value
};
```

Change the endpoint:

```js
request('/api/doctors');
```

To:

```js
request('/api/rooms');
```

## 11. Change `index.html`

Change:

- System title
- Main menu headings
- Menu descriptions
- Links

Example:

```html
<h1>Hotel Management System</h1>
```

The basic menu layout can remain the same.

## 12. CSS

`public/styles.css` can usually remain unchanged because it only handles:

- Alignment
- Spacing
- Grids
- Table width
- Responsive layout

It does not depend on clinic database fields.

## 13. Files That Usually Do Not Need Major Changes

These can usually be reused:

- `package.json`
- Installed `node_modules`
- Express middleware in `app.js`
- `public/styles.css`
- Basic `request()` function in `public/js/common.js`
- General add, edit, delete, and search flow

## 14. Do Not Use Blind Find-and-Replace

Changing the word `doctor` to `room` everywhere is not enough.

You must check:

- Does the field name match the test?
- Does the data type match?
- Is the relationship correct?
- Does the search use the correct columns?
- Does the inquiry answer the requested question?
- Does the `COUNT` count the correct records?
- Do the HTML input IDs match the JavaScript?
- Do frontend URLs match the Express routes?
- Do SQL column names match the database?

One wrong name can break the complete request flow.

## 15. Recommended Skills-Test Order

Use this order during the test:

1. Read the complete problem.
2. Write down all tables and columns.
3. Mark primary keys and foreign keys.
4. Create and import the SQL database.
5. Test the database connection.
6. Create CRUD routes for the first table.
7. Create its HTML and JavaScript.
8. Repeat for the other tables.
9. Create the transaction or booking module.
10. Create each inquiry one at a time.
11. Test add, view, search, update, and delete.
12. Test every inquiry with actual records.

Do not spend too much time styling before the functionality works.

## 16. Final Testing Checklist

### Database

- [ ] Correct required database name
- [ ] Correct table names
- [ ] Correct column names and data types
- [ ] Primary keys work
- [ ] Foreign keys work
- [ ] Sample records were inserted

### Backend

- [ ] Server starts without errors
- [ ] Room CRUD works
- [ ] Guest CRUD works
- [ ] Booking CRUD works
- [ ] Search works for each module
- [ ] All required inquiry endpoints work
- [ ] Required queries use `COUNT`

### Frontend

- [ ] All navigation links work
- [ ] Forms send the correct fields
- [ ] Records display in tables
- [ ] Edit fills the form
- [ ] Update saves changes
- [ ] Delete removes records
- [ ] Booking dropdowns show guests and rooms
- [ ] Inquiry results display

## Important Rule

Reuse the **pattern**, not the clinic answer.

```text
Reusable:
HTML -> JavaScript -> endpoint -> SQL -> JSON -> table

Must change:
Database name, tables, fields, routes, forms, searches, and inquiries
```
