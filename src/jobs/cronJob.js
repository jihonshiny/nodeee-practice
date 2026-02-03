const cron = require("node-cron");
const aiService = require("../services/aiService");
const mailer = require("../utils/mailer");
const userService = require("../services/userService");

const startCronJobs = () => {
  console.log("📮 스케줄러가 시작되었습니다.");

  cron.schedule("* * * * *", async () => {
    console.log("📮 아침 브리핑 작업 시작...");

    try {
      const quote = await aiService.generateResponse();
      console.log(`📮 생성된 명언: ${quote}`);

      const users = await userService.getUsersByPage();

      for (const user of users) {
        await mailer.sendMail(user.email, "재빈따잇!", quote);
      }
    } catch (error) {
      console.error("📮스케줄러 에러:", error);
    }
  });
};

module.exports = startCronJobs;
