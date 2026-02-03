require("dotenv").config();
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
const cors = require("cors");
const jwt = require("jsonwebtoken");
const pool = require("./src/config/database");

server.on("error", (err) => {
  if (err && err.code === "EADDRINUSE") {
    console.error(
      `Port already in use: ${PORT}. Stop the other process or run with PORT=<otherPort>.`
    );
    process.exit(1);
  }
  throw err;
});

app.use(express.json());
app.use(cors());
app.use("/uploads", express.static("uploads"));
app.use(express.static("public"));

const PORT = Number(process.env.PORT) || 3000;
const path = require("path");
const YAML = require("yamljs");
const swaggerUI = require("swagger-ui-express");
const swaggerDocument = YAML.load(path.join(__dirname, "./swagger.yaml"));

const userRouter = require("./src/routes/userRoute");
const postRouter = require("./src/routes/postRoute");
const authRouter = require("./src/routes/authRoute");
const aiRouter = require("./src/routes/aiRoute");

app.use("/api-docs", swaggerUI.serve, swaggerUI.setup(swaggerDocument));
app.use("/users", userRouter);
app.use("/posts", postRouter);
app.use("/auth", authRouter);
app.use("/ai", aiRouter);

// Invalid JSON handler (e.g. malformed request body)
app.use((err, req, res, next) => {
  const isJsonParseError =
    err instanceof SyntaxError && err.status === 400 && "body" in err;

  if (isJsonParseError) {
    return res.status(400).json({
      message: "Invalid JSON in request body",
      error: err.message,
    });
  }
  next(err);
});

// Generic error handler (keep last)
app.use((err, req, res, next) => {
  console.error(err.stack);
  logger.error(err.stack);

  res.status(500).json({
    message: "겨우 이따위 에러도 못 잡은거야? 허접~",
    error: err.message,
  });
});

io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) {
    return next(new Error("토큰이 없습니다. 로그인 해주세요"));
  }
  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return next(new Error("인증 실패 (유효하지 않은 토큰)"));
    }
    socket.user = decoded;
    next();
  });
});

io.on("connection", async (socket) => {
  console.log("사용자 연결됨:", socket.user.id);

  try {
    const [userRows] = await pool.query(
      `SELECT nickname FROM users WHERE id = ?`,
      [socket.user.id]
    );
    if (userRows[0]) {
      socket.user.nickname = userRows[0].nickname;
      socket.emit("my_nickname", userRows[0].nickname);
    }
  } catch (err) {
    console.log("닉네임 조회 에러: ", err);
  }

  try {
    const [rows] = await pool.query(
      `SELECT * FROM chats ORDER BY created_at ASC LIMIT 50`
    );
    socket.emit("load_history", rows);
  } catch (err) {
    console.log("히스토리 로드 에러: ", err);
  }

  socket.on("chat_msg", async (msg) => {
    const nickname = socket.user.nickname;

    try {
      const sql = `INSERT INTO chats (nickname, message) VALUES (?, ?)`;
      await pool.query(sql, [nickname, msg]);

      io.emit("chat_msg", { nickname, msg });
    } catch (err) {
      console.log("DB 에러: ", err);
    }
  });

  socket.on("typing", () => {
    socket.broadcast.emit("typing", socket.user.nickname);
  });

  socket.on("stop_typing", () => {
    socket.broadcast.emit("stop_typing");
  });

  socket.on("disconnect", () => {
    console.log("사용자 연결 해제됨:", socket.user.id);
  });
});

// const startCronJobs = require("./src/jobs/cronJob");
// startCronJobs();

const logger = require("./src/utils/logger");

app.use((req, res, next) => {
  logger.info(`${(req.method)} ${req.url}`);
  next();
});

const diaryRouter = require("./src/routes/diaryRoute");
app.use("/diaries",diaryRouter)


const albumRoute = require('./src/routes/albumRoute');
app.use('/api/album', albumRoute);

server.listen(PORT, () => {
  console.log(`server is running on http://localhost:${PORT}`);
  console.log(`Swagger UI: http://localhost:${PORT}/api-docs`);
});

// if(require.main == module) {
//   const PORT = process.env.PORT || 3000;
//   server.listen(PORT, () => {
//     logger.info(`server is running on http://localhost:${PORT}`);
//   });
// }



module.exports ={app,server};