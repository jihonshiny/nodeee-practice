const express = require("express");

const app = express();
const PORT = 3000;

app.use(express.json());

let students = [
  { id: 1, name: "송재빈", grade: 2 },
  { id: 2, name: "홍염기", grade: 3 },
  { id: 3, name: "혼연기", grade: 1 },
  { id: 4, name: "홍현기", grade: 2 },
];

app.post("/students", (req, res) => {
  const { name, grade } = req.body;
  if (!name || !grade) {
    return res.status(400).json({ error: "데이터 불량량." });
  }
  const newStudent = {
    id: students.length ? students[students.length - 1].id + 1 : 1,
    name,
    grade,
  };
  students.push(newStudent);
  res.status(201).json(newStudent);
});

app.get("/students/search", (req, res) => {
  const grade = parseInt(req.query.grade);
  if (!grade) {
    return res.status(400).json({ error: "필요함함." });
  }
  const filtered = students.filter((s) => s.grade === grade);
  res.json(filtered);
});

app.get("/students", (req, res) => {
  const keyword = req.query.keyword;
  const page = req.query.page || 1;

  res.json({
    keyword,
    page,
    message: `${keyword} 에 대한 검색 결과 페이지 입니다.`,
  });
});

app.delete("/students/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const index = students.findIndex((m) => m.id === id);

  const deleted = students.splice(index, 1)[0];
  res.json({
    message: `${deleted.name} 메뉴가 삭제되었습니다.`,
    menu: deleted,
  });
});

//DB Stucture 파일에
//라우터 - 컨트롤러 - 서비스로 3단 분리완료
//DB배열을 버리고 mysql 연결완료
//Async:비동기 DB처리를 위한 async/awit패턴숙달 
// //mysql> CREATE TABLE students (
//     -> id int auto_increment primary key,
//     -> name varchar(100) not null,
//     -> grade varchar(50) not null,
//     -> major varchar(255) not null,
//     -> created_at DATETIME DEFAULT NOW());
// Query OK, 0 rows affected (0.07 sec)

//학생등록/전체조회/학생삭제로 


app.listen(PORT, () => {
  console.log(`http://localhost:${PORT}`);
});
