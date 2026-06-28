# Clinic Consultations Logging System

This is a simple Express, MySQL, HTML, and JavaScript project.

## Files

### Backend

- `app.js` - starts the server and loads the route files
- `db.js` - connects to the `crud_api` database
- `routes/doctors.js` - doctor CRUD and search
- `routes/patients.js` - patient CRUD and search
- `routes/consultations.js` - consultation CRUD and search
- `routes/inquiries.js` - five inquiry queries using `COUNT`
- `crud_api.sql` - database tables and sample data

### Frontend

- `public/index.html` - main menu
- `public/doctors.html` and `public/js/doctors.js`
- `public/patients.html` and `public/js/patients.js`
- `public/consultations.html` and `public/js/consultations.js`
- `public/inquiries.html` and `public/js/inquiries.js`
- `public/js/common.js` - small functions shared by all pages
- `public/styles.css` - alignment and spacing only

## Run the project

1. Start MySQL.
2. Import `crud_api.sql` in phpMyAdmin.
3. If MySQL has a password, put it in `db.js`.
4. Run:

```powershell
npm start
```

5. Open `http://localhost:3000`.

## How a page connects to an endpoint

For example, `doctors.html` loads `js/doctors.js`.

The JavaScript calls:

```js
request('/api/doctors');
```

`app.js` sends that URL to `routes/doctors.js`, and the route runs the
MySQL query.

```text
doctors.html
    -> js/doctors.js
    -> /api/doctors
    -> routes/doctors.js
    -> crud_api database
```
