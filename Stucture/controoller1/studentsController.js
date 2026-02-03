const studentsService = require("../Service/studentsService");

const studentsController = {
  getAll: async (req, res, next) => {
    try {
      const students = await studentsService.getAllStudents();
      res.json(students);
    } catch (err) {
      next(err);
    }
  },
  signup: async (req, res, next) => {
    try {
      const { id, name, grade, major } = req.body;
      if (!name || !grade) return res.status(400).json({ message: "틀림 다시 쓰삼." });
      const newStudentId = await studentsService.createStudent(id, name, grade, major);
      res.status(201).json({ message: "등록 완료", studentId: newStudentId });
    } catch (err) {
      next(err);
    }
  },
  delete: async (req, res, next) => {
    try {
      const { id } = req.params;
      const deleted = await studentsService.deleteStudent(id);
      if (deleted) {
        res.json({ message: "삭제함" });
      } else {
        res.status(404).json({ message: "오류남남" });
      }
    } catch (err) {
      next(err);
    }
  }
};

module.exports = studentsController;