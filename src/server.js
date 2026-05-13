const path = require("node:path");

// dotenv는 .env 파일에 적은 환경변수를 process.env로 읽을 수 있게 해줍니다.
// 예: .env의 PORT=3000 값은 process.env.PORT로 사용할 수 있습니다.
// .env는 개인 설정이나 비밀 값을 담을 수 있으므로 .gitignore에 추가해 git에 포함하지 않습니다.
// 대신 필요한 환경변수 이름은 .env.example에 적어 다른 사람이 참고할 수 있게 합니다.
require("dotenv").config();

const cookieParser = require("cookie-parser");
const express = require("express");

// 테스트 전용 API에서 mock DB를 초기화하기 위해 가져옵니다.
// 실제 서비스에서는 이런 초기화 API를 절대 외부에 열어두면 안 됩니다.
const { db } = require("./database-mock");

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

// Playwright 테스트가 각 테스트 시작 전에 mock DB를 깨끗하게 비울 때 사용하는 내부 API입니다.
// NODE_ENV가 development일 때만 동작하게 해서 production 환경에서는 사용할 수 없게 막습니다.
app.post("/internal/test/reset-db", (req, res) => {
  if (process.env.NODE_ENV !== "development") {
    res.status(403).json({
      message: "테스트 전용 API는 development 환경에서만 사용할 수 있습니다.",
    });
    return;
  }

  db.reset();
  res.status(204).send();
});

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

// 위 라우트나 API 안에서 예상하지 못한 에러가 발생하면 여기로 모입니다.
// Express 에러 미들웨어는 매개변수가 (err, req, res, next) 네 개여야 동작합니다.
app.use((err, req, res, next) => {
  console.error(err);

  // 이미 응답이 시작된 뒤라면 Express의 기본 에러 처리로 넘깁니다.
  if (res.headersSent) {
    next(err);
    return;
  }

  // 사용자에게는 내부 에러 내용을 그대로 보여주지 않고 안전한 메시지만 보냅니다.
  res.status(500).json({ message: "서버에 문제가 발생했습니다." });
});

// 서버를 시작합니다. PORT 환경변수가 없으면 3000번 포트를 사용합니다.
app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
