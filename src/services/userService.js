const pool = require("../config/database");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { sendWelcomeMail } = require("../utils/mailer");

const userService = {
  getUsersByPage: async (page = 1, limit = 10, nameKeyword = "") => {
    const offset = (page - 1) * limit;

    const sql = `SELECT id, name, email FROM users WHERE name LIKE ? 
      LIMIT ? OFFSET ?`;

    const [rows] = await pool.query(sql, [
      `%${nameKeyword}%`,
      Number(limit),
      Number(offset),
    ]);
    return rows;
  },

  createUser: async (name, email, password, nickname) => {
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const sql =
      "INSERT INTO users (name, email, password, nickname) VALUES (?, ?, ?, ?)";
    const [result] = await pool.query(sql, [
      name,
      email,
      hashedPassword,
      nickname,
    ]);

    await pool.query(
      "INSERT INTO points (user_id, amount, reason) VALUES (?, ?, ?)",
      [result.insertId, 50, "회원가입축하"]
    );

    try {
      await sendWelcomeMail(email, name);
    } catch (e) {
      console.error("메일 발송 실패:", e);
      // 메일 발송 실패해도 회원가입은 성공
    }

    return result.insertId;
  },

  getUsersByEmail: async (email) => {
    const sql = "SELECT * FROM users WHERE email = ?";
    const [rows] = await pool.query(sql, [email]);
    return rows[0];
  },

  getMyPoints: async (userId) => {
    const [totalRows] = await pool.query(
      "SELECT SUM(amount) AS total FROM points WHERE user_id = ?",
      [userId]
    );
    const totalPoint = totalRows[0].total || 0;

    const [history] = await pool.query(
      "SELECT reason, amount, created_at FROM points WHERE user_id = ? ORDER BY created_at DESC",
      [userId]
    );

    return { totalPoint, history };
  },

  updateProfile: async (userId, profileUrl) => {
    const sql = "UPDATE users SET profile_url = ? WHERE id = ?";
    const [result] = await pool.query(sql, [profileUrl, userId]);
    return result;
  },

  getUserById: async (userId) => {
    const sql =
      "SELECT id, email, name, nickname, profile_url, created_at FROM users WHERE id = ?";
    const [rows] = await pool.query(sql, [userId]);
    return rows[0];
  },

  getUserPasswordById: async (userId) => {
    const sql = "SELECT password FROM users WHERE id = ?";
    const [rows] = await pool.query(sql, [userId]);
    return rows[0]?.password;
  },

  updatePassword: async (userId, newPassword) => {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const sql = "UPDATE users SET password = ? WHERE id = ?";
    const [result] = await pool.query(sql, [hashedPassword, userId]);
    return result;
  },

  socialLogin: async (email, name, picture) => {
    const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [
      email,
    ]);
    let user = rows[0];

    if (!user) {
      const sql =
        "INSERT INTO users (email, name, nickname, provider, profile_url) VALUES (?, ?, ?, ?, ?)";
      const [result] = await pool.query(sql, [
        email,
        name,
        name,
        "google",
        picture,
      ]);
      user = { id: result.insertId, email, name, nickname: name };
    } else {
      await pool.query("UPDATE users SET profile_url = ? WHERE id = ?", [
        picture,
        user.id,
      ]);
    }

    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET
    );
    return token;
  },
};

module.exports = userService;