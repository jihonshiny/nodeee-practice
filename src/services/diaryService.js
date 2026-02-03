const pool = require("../config/database");
const aiService = require("./aiService");

const diaryService = {
  createDiary: async (userId, content) => {
    const { emotion, comment } = await aiService.analyzeDiary(content);

    const sql = `
      INSERT INTO diaries (user_id, content, ai_comment, emotion_tag) 
      VALUES (?, ?, ?, ?)
    `;
    const [result] = await pool.query(sql, [userId, content, comment, emotion]);

    return {
      id: result.insertId,
      userId,
      content,
      aiComment: comment,
      emotionTag: emotion,
    };
  },

  getDiariesByUserId: async (userId) => {
    const sql = `
      SELECT id, content, ai_comment, emotion_tag, created_at 
      FROM diaries 
      WHERE user_id = ? 
      ORDER BY created_at DESC
    `;
    const [rows] = await pool.query(sql, [userId]);
    return rows;
  },

  getAllDiaries: async () => {
    const sql = `
      SELECT d.id, d.content, d.ai_comment, d.emotion_tag, d.created_at, u.name AS author
      FROM diaries d
      JOIN users u ON d.user_id = u.id
      ORDER BY d.created_at DESC
    `;
    const [rows] = await pool.query(sql);
    return rows;
  },
};

module.exports = diaryService;
