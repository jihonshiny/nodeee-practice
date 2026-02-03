const aiClient = require("../config/ai");

const aiService = {
  generateResponse: async () => {
    const completion = await aiClient.chat.completions.create({
      model: "local-model",
      messages: [
        {
          role: "system",
          content: "너는 세계 최고의 동기부여 전문가야",
        },
        {
          role: "user",
          content:
            "학생들에게 힘이 되는 짧고 강렬한 한글 명언을 하나만 만들어줘 설명없이 명언만 말해",
        },
      ],
      temperature: 0.8,
    });

    return completion.choices[0].message.content;
  },

  analyzeDiary: async (diaryContent, retryCount = 0) => {
    const MAX_RETRIES = 2;

    try {
      const completion = await aiClient.chat.completions.create({
        model: "local-model",
        messages: [
          {
            role: "system",
            content: "감정을 한 단어로, 코멘트는 15자 이내로 짧게 답해.",
          },
          {
            role: "user",
            content: `일기: "${diaryContent}"

JSON으로만 답해:
{"emotion": "기쁘당", "comment": "힘내지말고 힘내요요"}

감정 선택: 기쁨, 슬픔, 분노, 불안, 평화 중 하나
코멘트: 15자 이내로 짧게`,
          },
        ],
        temperature: 0.7,
      });

      const responseText = completion.choices[0].message.content;
      console.log(`AI 응답:`, responseText);

      const cleanedText = responseText
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .replace(/'/g, '"')
        .trim();

      const jsonMatch = cleanedText.match(/\{[^}]+\}/);
      if (!jsonMatch) throw new Error("JSON 없음");

      const parsed = JSON.parse(jsonMatch[0]);

      if (!parsed.emotion || !parsed.comment) {
        throw new Error("필드 누락");
      }

      let shortComment = parsed.comment;
      if (shortComment.length > 20) {
        shortComment = shortComment.substring(0, 20) + "...";
      }

      return {
        emotion: parsed.emotion,
        comment: shortComment,
      };
    } catch (error) {
      console.error(`파싱 실패:`, error.message);

      if (retryCount < MAX_RETRIES) {
        await new Promise((resolve) => setTimeout(resolve, 500));
        return aiService.analyzeDiary(diaryContent, retryCount + 1);
      }

      return {
        emotion: "평화",
        comment: "오늘도 수고했어요!",
      };
    }
  },
};

module.exports = aiService;
