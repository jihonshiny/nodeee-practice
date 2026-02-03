const express = require("express");

const app = express();
const PORT = 3000;
const cors = require("cors");
app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  const now = new Date().toLocaleString("ko-KR", {
    timeZone: "Asia/Seoul",
  });
  console.log(`[${now}] ${req.method} ${req.url}`);
  next();
});

app.use((req, res, next) => {
  console.log("첫 번째 미들웨어 통과");
  next();
});
app.use((req, res, next) => {
  console.log("두 번째 미들웨어 통과");
  next();
});

app.get("/", (req, res) => {
  res.send("Hello world! 반갑습니다.");
});

app.get("/profile", (req, res) => {
  res.json({ name: "홍길동", skill: "node.js" });
});

app.get("/profile/:id", (req, res) => {
  const userId = req.params.id;

  const users = {
    1: { name: "홍길동", skill: "node.js" },
    2: { name: "홍길순", skill: "node.js" },
    3: { name: "홍길", skill: "node.js" },
  };

  const user = users[userId];
  if (user) {
    res.json(user);
  } else {
    res.status(404).send("사용자를 찾을 수 없습니다.");
  }
});

app.get("/search", (req, res) => {
  const keyword = req.query.keyword;
  const page = req.query.page || 1;

  res.json({
    keyword,
    page,
    message: `${keyword} 에 대한 검색 결과 페이지 입니다.`,
  });
});

app.post("/test", (req, res) => {
  console.log(req.body);
  res.json({ message: "데이터를 정상적으로 받았습니다.", data: req.body });
});

app.get("/call/:name", (req, res) => {
  const name = req.params.name;
  res.send(`${name}야 밥 먹자!`);
});

app.post("/call", (req, res) => {
  const name = req.body.name;
  res.send(`${name}야 밥 먹자!`);
});

let menus = [
  { id: 1, name: "치즈버거", kcal: 800 },
  { id: 2, name: "먹고싶엉", kcal: 500 },
];

app.get("/menus", (req, res) => {
  res.json(menus);
});

app.post("/menus", (req, res) => {
  const { name, kcal } = req.body;

  if (!name || !kcal) {
    return res.status(400).json({ error: "이름과 칼로리를 입력해주세요." });
  }

  const newMenu = {
    id: menus.length ? menus[menus.length - 1].id + 1 : 1,
    name,
    kcal,
  };

  menus.push(newMenu);
  res.status(201).json(newMenu);
});

app.put("/menus/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const { name, kcal } = req.body;

  const index = menus.findIndex((m) => m.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "그런 메뉴 없는데요?" });
  }

  const oldName = menus[index].name;
  menus[index] = { id, name, kcal };

  res.json({
    message: `${oldName}가 ${name}로 바뀌었습니다.`,
    menu: menus[index],
  });
});

app.delete("/menus/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const index = menus.findIndex((m) => m.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "그런 메뉴 없는데요?" });
  }

  const deleted = menus.splice(index, 1)[0];
  res.json({
    message: `${deleted.name} 메뉴가 삭제되었습니다.`,
    menu: deleted,
  });
});

app.listen(PORT, () => {
  console.log(`http://localhost:${PORT}`);
});
