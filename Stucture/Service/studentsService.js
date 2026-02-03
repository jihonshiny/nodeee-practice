const pool = require("../config/database");

const studentsService = {
  getAllStudents: async () => {
    const [rows] = await pool.query("SELECT * FROM students");
    return rows;
  },
  createStudent: async (id, name, grade, major) => {
    const sql =
      "INSERT INTO students (id, name, grade, major, created_at) VALUES (?, ?, ?, ?, NOW())";
    const [result] = await pool.query(sql, [id, name, grade, major]);
    return result.insertId;
  },
  deleteStudent: async (id) => {
    const sql = "DELETE FROM students WHERE id = ?";
    const [result] = await pool.query(sql, [id]);
    console.log(result);
    return result.affectedRows;
  },
};

module.exports = studentsService;
