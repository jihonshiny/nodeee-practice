const express = require("express");
const router = express.Router();
const aiController = require("../controllers/aiController");
const { aiChatSchema } = require("../middlewares/validation");

const validateAiChat = (req, res, next) => {
  const { error } = aiChatSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }
  next();
};

const aiLimiter = require("../middlewares/rateLimiter");

router.post("/chat", aiLimiter, aiController.chat);

router.post("/chat", validateAiChat, aiController.chat);

module.exports = router;
