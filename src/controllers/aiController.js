const aiService = require("../services/aiService");

const aiController = {
  chat: async (req, res, next) => {
    try {
      const { message } = req.body;

      if (!message) {
        return res.status(400).json({ message: "메시지 내용이 없습니다." });
      }

      const replyText = await aiService.generateResponse(message);

      res.json({ reply: replyText });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = aiController;