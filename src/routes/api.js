// crypto는 Node.js에 기본으로 들어있는 보안/암호화 관련 모듈입니다.
// 여기서는 예측하기 어려운 세션 ID를 만들기 위해 randomUUID()를 사용합니다.
// UUID는 전 세계적으로 거의 겹치지 않도록 만들어지는 고유 ID 형식입니다.
// 그래서 로그인 세션처럼 "다른 값과 충돌하면 안 되는 식별자"에 자주 사용합니다.
const crypto = require("node:crypto");

// bcrypt는 비밀번호를 안전하게 저장하기 위해 사용하는 해시 라이브러리입니다.
// 원본 비밀번호를 그대로 저장하지 않고, 복원할 수 없는 문자열로 바꿔 저장합니다.
const bcrypt = require("bcrypt");
const express = require("express");

// database-mock.js에서 내보낸 객체 중 db만 꺼내옵니다.
// 이 db는 실제 MongoDB 대신 사용하는 가짜 데이터베이스입니다.
const { db } = require("../database-mock");

// server.js에서 app.use("/api", router)로 연결할 라우터입니다.
// 이 파일 안의 "/auth/signup"은 실제로는 "/api/auth/signup"이 됩니다.
const router = express.Router();

// Express 4에서는 async 함수 안에서 에러가 발생해도 자동으로 에러 미들웨어까지 전달되지 않습니다.
// 그래서 asyncHandler로 감싸서 에러가 나면 next(error)를 호출하도록 만듭니다.
function asyncHandler(routeHandler) {
  return (req, res, next) => {
    Promise.resolve(routeHandler(req, res, next)).catch(next);
  };
}

// saltRounds는 bcrypt가 비밀번호를 해싱할 때 얼마나 많은 계산을 할지 정하는 값입니다.
// 숫자가 커질수록 공격자가 비밀번호를 추측하기 어려워지지만, 로그인/회원가입 처리도 느려집니다.
// 실무에서는 서버 성능에 맞춰 조정하지만, 12는 일반적인 웹 서비스에서 자주 쓰는 기준입니다.
const saltRounds = 12;

// MongoDB를 사용할 때처럼 컬렉션을 가져옵니다.
// 지금은 database-mock.js가 메모리 안에서 MongoDB 비슷하게 동작해 줍니다.
const usersCollection = db.collection("users");
const sessionsCollection = db.collection("sessions");

// 실제 MongoDB를 사용한다면 대략 아래처럼 연결해서 컬렉션을 가져올 수 있습니다.
// const { MongoClient } = require("mongodb");
// const client = new MongoClient(process.env.MONGODB_URI);
// await client.connect();
// const db = client.db("playwrightPractice");
// const usersCollection = db.collection("users");
// const sessionsCollection = db.collection("sessions");

// 이메일 형식인지 확인하는 정규식입니다.
// 실제 서비스에서도 입력값 1차 검증에 사용할 수 있도록 로컬 파트와 도메인 라벨 규칙을 함께 검사합니다.
// 단, 정규식은 "형식"만 확인하므로 실제 서비스에서는 이메일 인증 메일을 보내 소유 여부까지 확인해야 합니다.
const emailRegex =
  /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;

// 현재 요청을 보낸 사용자가 누구인지 찾습니다.
// req.cookies.sid -> sessions 컬렉션 -> users 컬렉션 순서로 확인합니다.
// async function은 내부에서 await를 사용할 수 있는 함수입니다.
// 데이터베이스 조회처럼 시간이 걸리는 작업이 끝날 때까지 기다릴 때 사용합니다.
async function getCurrentUser(req) {
  const sessionId = req.cookies.sid;
  const session = await sessionsCollection.findOne({ sessionId });

  if (!session) {
    return null;
  }

  return usersCollection.findOne({ _id: session.userId });
}

// 세션은 "이 브라우저가 로그인한 사용자임"을 서버가 기억하기 위한 방식입니다.
// 브라우저에는 사용자 전체 정보를 저장하지 않고, sid라는 세션 ID만 쿠키로 저장합니다.
// 서버는 sessions 컬렉션에 { sessionId, userId }를 저장해 두고,
// 이후 요청에서 sid 쿠키가 오면 어떤 사용자인지 다시 찾아냅니다.
// 로그인 성공 시 새 세션 ID를 만들고 브라우저 쿠키로 내려줍니다.
async function createSession(res, userId) {
  // randomUUID()는 "550e8400-e29b-41d4-a716-446655440000" 같은 고유한 문자열을 만듭니다.
  // 세션 ID는 다른 사용자가 맞히기 어려워야 하므로, 직접 숫자를 증가시키지 않고 UUID를 사용합니다.
  const sessionId = crypto.randomUUID();
  await sessionsCollection.insertOne({ sessionId, userId });

  // res.setHeader()는 브라우저로 보내는 HTTP 응답 헤더를 직접 설정하는 메서드입니다.
  // 여기서는 Set-Cookie 헤더를 내려서 브라우저가 sid 쿠키를 저장하게 만듭니다.
  res.setHeader(
    "Set-Cookie",
    // HttpOnly는 JavaScript에서 쿠키를 직접 읽지 못하게 하는 옵션입니다.
    // SameSite=Lax는 기본적인 CSRF 위험을 줄이는 데 도움이 됩니다.
    `sid=${encodeURIComponent(sessionId)}; HttpOnly; Path=/; SameSite=Lax`,
  );
}

// 로그아웃할 때 서버의 세션 정보를 지우고 브라우저 쿠키도 만료시킵니다.
async function clearSession(req, res) {
  const sessionId = req.cookies.sid;

  if (sessionId) {
    await sessionsCollection.deleteOne({ sessionId });
  }

  res.setHeader(
    "Set-Cookie",
    "sid=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0",
  );
}

// API 응답에 비밀번호 해시가 포함되지 않도록 사용자 정보를 골라서 반환합니다.
// 비밀번호 해시는 원본 비밀번호는 아니지만 여전히 민감한 정보입니다.
// 응답에 포함하면 브라우저, 로그, 네트워크 도구 등에 노출될 수 있어서 제외합니다.
function serializeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
  };
}

// 이메일 앞뒤 공백을 없애고 소문자로 맞춥니다.
// 같은 이메일을 대소문자만 다르게 가입하는 일을 막기 위한 처리입니다.
function normalizeEmail(email) {
  return String(email || "")
    .trim() // 앞뒤 공백을 제거합니다.
    .toLowerCase(); // 대문자를 소문자로 바꿉니다.
}

// 회원가입 API입니다.
// 사용자를 만들고, 비밀번호는 bcrypt로 해싱한 뒤, 바로 로그인 세션을 발급합니다.
router.post("/auth/signup", asyncHandler(async (req, res) => {
  const name = String(req.body.name || "").trim();
  const email = normalizeEmail(req.body.email);
  const password = String(req.body.password || "");
  const confirmPassword = String(req.body.confirmPassword || "");

  // 필수 값이 하나라도 비어 있으면 400 Bad Request로 알려줍니다.
  if (!name || !email || !password || !confirmPassword) {
    res.status(400).json({ message: "모든 항목을 입력해 주세요." });
    return;
  }

  // 이메일이 기본적인 형식에 맞지 않으면 가입을 막습니다.
  if (!emailRegex.test(email)) {
    res.status(400).json({ message: "올바른 이메일 형식이 아닙니다." });
    return;
  }

  // 예제에서도 최소한의 비밀번호 길이 검사는 해둡니다.
  if (password.length < 6) {
    res.status(400).json({ message: "비밀번호는 6자 이상이어야 합니다." });
    return;
  }

  // 비밀번호와 비밀번호 확인 값이 같은지 검사합니다.
  if (password !== confirmPassword) {
    res.status(400).json({ message: "비밀번호가 일치하지 않습니다." });
    return;
  }

  const existingUser = await usersCollection.findOne({ email });

  // 이미 같은 이메일로 가입한 사용자가 있으면 가입을 막습니다.
  if (existingUser) {
    res.status(400).json({ message: "이미 가입된 이메일입니다." });
    return;
  }

  // bcrypt.hash()는 사용자가 입력한 원본 비밀번호를 안전한 해시 문자열로 바꿉니다.
  // 이때 saltRounds 값을 사용해 계산을 일부러 느리게 만들어, 공격자가 많은 비밀번호를 빠르게 대입하기 어렵게 합니다.
  // 데이터베이스에는 password가 아니라 passwordHash만 저장합니다.
  const passwordHash = await bcrypt.hash(password, saltRounds);
  const result = await usersCollection.insertOne({
    name,
    email,
    passwordHash,
  });

  const user = await usersCollection.findOne({ _id: result.insertedId });
  await createSession(res, user._id);

  // 새 리소스가 만들어졌다는 의미로 201 Created를 응답합니다.
  res.status(201).json({ user: serializeUser(user) });
}));

// 로그인 API입니다.
// 이메일로 사용자를 찾고, bcrypt.compare로 비밀번호가 맞는지 확인합니다.
router.post("/auth/login", asyncHandler(async (req, res) => {
  const email = normalizeEmail(req.body.email);
  const password = String(req.body.password || "");
  const user = await usersCollection.findOne({ email });

  // 이메일이 없어도, 비밀번호가 틀려도 같은 메시지를 줍니다.
  // 어느 쪽이 틀렸는지 알려주지 않는 편이 더 안전합니다.
  if (!user) {
    res
      .status(401)
      .json({ message: "이메일 또는 비밀번호가 올바르지 않습니다." });
    return;
  }

  // bcrypt.compare()는 로그인할 때 입력한 비밀번호와 저장된 passwordHash를 비교합니다.
  // 해시에서 원본 비밀번호를 꺼내는 것이 아니라, 같은 방식으로 검증해서 일치 여부만 true/false로 알려줍니다.
  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

  if (!isPasswordValid) {
    res
      .status(401)
      .json({ message: "이메일 또는 비밀번호가 올바르지 않습니다." });
    return;
  }

  await createSession(res, user._id);

  // 로그인 성공 시 사용자 정보와 함께 200 OK를 응답합니다.
  res.status(200).json({ user: serializeUser(user) });
}));

// 로그아웃 API입니다.
// 세션을 지우고, 응답 본문 없이 204 No Content를 보냅니다.
router.post("/auth/logout", asyncHandler(async (req, res) => {
  await clearSession(req, res);
  res.status(204).send();
}));

// 현재 로그인한 사용자 정보를 반환하는 API입니다.
// 프론트엔드의 내 정보 페이지가 이 API를 호출합니다.
router.get("/auth/me", asyncHandler(async (req, res) => {
  const user = await getCurrentUser(req);

  // sid 쿠키가 없거나, 세션이 유효하지 않으면 401 Unauthorized를 응답합니다.
  if (!user) {
    res.status(401).json({ message: "로그인이 필요합니다." });
    return;
  }

  res.status(200).json({ user: serializeUser(user) });
}));

// server.js에서 require("./routes/api")로 가져다 쓸 수 있게 내보냅니다.
module.exports = router;
