const pool = require("../config/database");

const updateNicknameService = {
  updateNickname: async (userId, newNickname) => {
    const sql = "UPDATE users SET nickname = ? WHERE id = ?";
    const [result] = await pool.query(sql, [newNickname, userId]);
    return result;
  },
};

module.exports = updateNicknameService;
