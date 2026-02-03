const express = require("express");
const router = express.Router();
const controller = require("../controllers/postController");

const { verifyToken } = require("../middlewares/auth");
router.get('/:id',controller.getPostsDetail);
router.get("/", controller.getPosts);

router.post("/", verifyToken, controller.createPost);

module.exports = router;
