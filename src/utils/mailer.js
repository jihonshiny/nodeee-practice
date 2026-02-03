const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendWelcomeMail = async (toEmail, userName) => {
  const mailOptions = {
    from: 'My Service <noreply@myservice.com>',
    to: toEmail,
    subject: `환영합니다, ${userName}님`,
    html: `
      <h1 style="color: red;">가입을 축하합니다.</h1>
      <p>${userName}님, 지금 바로 유흥서비스를 이용해보세요.</p>
    `,
  };
  await transporter.sendMail(mailOptions);
};

const sendMail = async(to, subject,text)=>{
  try{
    await transporter.sendMail({
      from:'AI 서비스 <my-service@no-reply.com>',
      to,
      subject,
      text,
    });
    console.log(`메일발송성공: ${to}`);
  }catch(error){
    console.error(`메일 발송 실페: ${error.message}`);
  }
}
module.exports = { sendWelcomeMail, sendMail };
