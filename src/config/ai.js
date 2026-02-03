const OpenAI = require("openai");

const aiClient = new OpenAI({
  apiKey: "not-needed",
  baseURL: "http://10.26.139.167:1234/v1",
});

module.exports = aiClient;
