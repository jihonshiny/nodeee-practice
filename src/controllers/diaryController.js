const diaryService = require("../services/diaryService");

const diaryController = {
  createDiary: async (req, res, next) => {
    try {
      const { content } = req.body;
      const userId = req.user.id;

      if (!content) {
        throw new Error(("일기 내용이 없습니다."))
      }

      console.log(`일기 작성 요청 - User: ${userId}`);

      const diary = await diaryService.createDiary(userId, content);

      res.status(201).json({
        message: "일기 작성 완료",
        emotion: diary.emotionTag,
        comment: diary.aiComment,
        diary: diary,
      });
    } catch (err) {
      next(err);
    }
  },

  getMyDiaries: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const diaries = await diaryService.getDiariesByUserId(userId);

      res.json(diaries);
    } catch (err) {
      next(err);
    }
  },

  getAllDiaries: async (req, res, next) => {
    try {
      const diaries = await diaryService.getAllDiaries();
      res.json(diaries);
    } catch (err) {
      next(err);
    }
  },
};

module.exports = diaryController;