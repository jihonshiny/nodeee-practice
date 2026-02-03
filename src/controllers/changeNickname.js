const updateNicknameService = require("../services/updateNickname");

const changeNicknameController = {
  changeNickname: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const { newNickname } = req.body;

      if (!newNickname) {
        return res
          .status(400)
          .json({ message: "새로운 닉네임을 입력해주세요." });
      }

      await updateNicknameService.updateNickname(userId, newNickname);
      res.json({ message: "닉네임이 변경되었습니다.", nickname: newNickname });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = changeNicknameController;
