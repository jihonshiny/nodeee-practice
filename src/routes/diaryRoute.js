const express = require("express");
const router = express.Router();
const controller = require("../controllers/diaryController");
const { verifyToken } = require("../middlewares/auth");
const { diarySchema } = require("../middlewares/validation");

const validateDiary = (req, res, next) => {
  const { error } = diarySchema.validate(req.body);
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }
  next();
};

router.get("/", controller.getAllDiaries);

router.get("/my", verifyToken, controller.getMyDiaries);

router.post("/", verifyToken, validateDiary, controller.createDiary);

module.exports = router;