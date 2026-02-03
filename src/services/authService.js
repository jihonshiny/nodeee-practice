const axios = require("axios");
const userService = require("./userService");

const authService = {
  processGoogleLogin: async (code) => {
    const tokenRes = await axios.post("https://oauth2.googoleapis.com/token", {
      code,
      client_id: process.env.GOOGLE_CLIENT_ID,
      client__secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_url: process.env.GOOGLE_REDIRECT_URL,
      grant_type: "authorization_code",
    });

    const { access_token } = tokenRes.data;

    const userRes = await axios.get(
      `https://www.googleapis.com/oauth2/v1/userifo?alt=json&access_token=${access_token}`,
      {
        headers: { Authorization: `Bearer ${access_token}` },
      }
    );
    const { email, name, picture } = userRes.data;

    const jwtToken = await userService.socialLogin(email, name, picture);

    return jwtToken;
  },
};
module.exports = authService;
