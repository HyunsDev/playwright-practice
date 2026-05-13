// 여러 테스트 파일에서 함께 사용할 회원 인증 관련 도우미 함수들입니다.
// 테스트 본문에서는 "무엇을 검증하는지"가 잘 보이도록, 반복되는 입력 과정은 이 파일에 모아 둡니다.
// helper 파일은 직접 테스트를 실행하는 파일이 아니라, 테스트에서 반복해서 쓰는 함수를 제공하는 파일입니다.

// 테스트에서 반복해서 사용할 비밀번호입니다.
// 실제 서비스라면 더 복잡한 비밀번호 정책을 둘 수 있지만, 이 예제에서는 6자 이상이면 됩니다.
const password = "password123";

// 각 테스트가 시작하기 전에 서버의 mock DB를 비우는 함수입니다.
// request는 Playwright가 제공하는 API 요청 도구이고, 브라우저 화면 없이 서버 API를 직접 호출할 수 있습니다.
async function resetDatabase(request) {
  const response = await request.post("/internal/test/reset-db");

  // reset API가 실패하면 이후 테스트도 믿기 어려우므로 바로 에러를 던집니다.
  // throw는 현재 테스트를 실패로 만들고, 실패 이유를 리포트에 보여줍니다.
  if (!response.ok()) {
    throw new Error("테스트 DB 초기화에 실패했습니다.");
  }
}

// 테스트마다 고유한 이메일을 만들어 주는 함수입니다.
// 서버가 메모리 안에 사용자를 저장하므로, 같은 이메일을 여러 번 쓰면 중복 가입 에러가 날 수 있습니다.
function createTestUser() {
  // Date.now()는 현재 시간을 숫자로 만들고, Math.random()은 임의의 숫자를 만듭니다.
  // 둘을 함께 쓰면 테스트가 빠르게 여러 번 실행되어도 이메일이 겹칠 가능성이 낮아집니다.
  const uniqueId = `${Date.now()}-${Math.floor(Math.random() * 100000)}`;

  // 테스트에서 사용할 사용자 정보를 객체로 반환합니다.
  // 실제 회원가입은 아직 하지 않고, 입력에 사용할 값만 준비하는 단계입니다.
  return {
    name: `테스트 사용자 ${uniqueId}`,
    email: `user-${uniqueId}@example.com`,
    password,
  };
}

// 회원가입 화면에서 사용자를 만드는 과정을 함수로 묶어 둡니다.
// 여러 테스트에서 같은 준비 과정이 필요할 때 이렇게 함수로 빼면 테스트가 더 읽기 쉬워집니다.
async function signUp(page, user) {
  // page는 Playwright가 조작하는 브라우저 탭이라고 생각하면 됩니다.
  // page.goto()은 브라우저 주소창에 주소를 입력해 이동하는 것과 같습니다.
  await page.goto("/signup");

  // getByLabel()은 label 텍스트를 기준으로 input을 찾습니다.
  // 실제 사용자가 화면에서 "이름" 입력칸을 찾는 방식과 비슷해서 테스트가 읽기 쉽습니다.
  // fill()은 찾은 입력칸에 값을 입력합니다.
  await page.getByLabel("이름").fill(user.name);
  await page.getByLabel("이메일").fill(user.email);

  // "비밀번호"라는 글자는 "비밀번호 확인"에도 포함되어 있습니다.
  // exact: true를 주면 정확히 "비밀번호" label만 찾습니다.
  await page.getByLabel("비밀번호", { exact: true }).fill(user.password);
  await page.getByLabel("비밀번호 확인").fill(user.password);

  // getByRole()은 버튼, 링크, 제목 같은 접근성 역할을 기준으로 요소를 찾습니다.
  // click()은 사용자가 마우스로 버튼을 누르는 동작과 같습니다.
  await page.getByRole("button", { name: "회원가입" }).click();
}

// 로그인 화면에서 이메일과 비밀번호를 입력해 로그인하는 함수입니다.
async function logIn(page, user) {
  // 로그인 테스트마다 이 과정을 반복하지 않도록 함수로 분리했습니다.
  await page.goto("/login");
  await page.getByLabel("이메일").fill(user.email);
  await page.getByLabel("비밀번호").fill(user.password);
  await page.getByRole("button", { name: "로그인" }).click();
}

// 내 정보 페이지에서 로그아웃 버튼을 누르는 함수입니다.
async function logOut(page) {
  // 로그아웃 버튼을 누르면 서버 세션이 삭제되고 로그인 페이지로 이동합니다.
  await page.getByRole("button", { name: "로그아웃" }).click();
}

// 다른 테스트 파일에서 require("./helpers/auth")로 가져다 쓸 수 있게 내보냅니다.
module.exports = {
  createTestUser,
  logIn,
  logOut,
  resetDatabase,
  signUp,
};
