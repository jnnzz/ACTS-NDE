const mysql = require('mysql2');

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'crud_api',
  dateStrings: true
});

db.connect(error => {
  if (error) {
    console.log('MySQL connection failed:', error.message);
  } else {
    console.log('MySQL connected.');
  }
});

module.exports = db;
