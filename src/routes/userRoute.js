const express = require("express");
const router = express.Router();
const controller = require("../controllers/userController");
const changeNicknameController = require("../controllers/changeNickname"); 

const { signupSchema } = require("../middlewares/validation");
const { verifyToken } = require("../middlewares/auth");
const upload = require("../middlewares/upload");



const validateSignup = (req, res, next) => {
  const { error } = signupSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }
  next();
};

router.post("/signup", validateSignup, controller.signup);
router.post("/login", controller.login);
router.get("/", controller.getUsers);
router.get("/mypoints", verifyToken, controller.getMyPoints);
router.get("/me", verifyToken, controller.getMyProfile);
router.put("/password", verifyToken, controller.changePassword);  

router.put("/nickname", verifyToken, changeNicknameController.changeNickname);

router.post(
  "/profile",
  verifyToken,
  upload.single("profile"),
  controller.updateProfile
);

module.exports = router;