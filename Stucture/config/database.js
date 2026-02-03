const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "my_app",
  waitForConnections: true,
  connectAttributes: 10,
});

module.exports = pool;
