const path = require("node:path");

// dotenv는 .env 파일에 적은 환경변수를 process.env로 읽을 수 있게 해줍니다.
// 예: .env의 PORT=3000 값은 process.env.PORT로 사용할 수 있습니다.
// .env는 개인 설정이나 비밀 값을 담을 수 있으므로 .gitignore에 추가해 git에 포함하지 않습니다.
// 대신 필요한 환경변수 이름은 .env.example에 적어 다른 사람이 참고할 수 있게 합니다.
require("dotenv").config();

const cookieParser = require("cookie-parser");
const express = require("express");

// /api로 시작하는 요청은 별도 라우터 파일에서 처리합니다.
const apiRouter = require("./routes/api");

const app = express();
const port = process.env.PORT || 3000;

// JSON 요청 본문을 req.body로 읽을 수 있게 해줍니다.
// axios.post("/api/...", 객체)로 보낸 데이터가 여기에 해당합니다.
app.use(express.json());

// HTML form 방식으로 전송된 데이터도 req.body로 읽을 수 있게 해줍니다.
app.use(express.urlencoded({ extended: false }));

// Cookie 헤더를 직접 파싱하지 않아도 req.cookies로 읽을 수 있게 해줍니다.
// 예: sid 쿠키는 req.cookies.sid로 읽을 수 있습니다.
app.use(cookieParser());

// public 폴더의 HTML, CSS, JS 파일을 브라우저에서 직접 받을 수 있게 합니다.
// 예: /styles.css 요청은 public/styles.css 파일을 응답합니다.
// __dirname은 현재 파일(server.js)이 있는 src 폴더의 절대 경로입니다.
// ".."는 한 단계 위 폴더를 뜻하므로, src의 부모 폴더인 프로젝트 루트로 이동합니다.
// path.join()은 운영체제에 맞는 방식으로 경로 조각들을 안전하게 합쳐줍니다.
app.use(express.static(path.join(__dirname, "..", "public")));

// /api/auth/signup 같은 API 요청은 src/routes/api.js가 처리합니다.
app.use("/api", apiRouter);

// 아래 라우트들은 각각의 HTML 파일을 브라우저에 보내는 역할만 합니다.
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "index.html"));
});

app.get("/signup", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "signup.html"));
});

app.get("/login", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "login.html"));
});

app.get("/me", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "me.html"));
});

// 서버를 시작합니다. PORT 환경변수가 없으면 3000번 포트를 사용합니다.
app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
