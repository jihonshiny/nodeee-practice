const express = require("express");
const router = express.Router();
const studentsController = require("../controoller1/studentsController");

router.get("/", studentsController.getAll);
router.post("/", studentsController.signup);
router.delete("/:id", studentsController.delete);

module.exports = router;
