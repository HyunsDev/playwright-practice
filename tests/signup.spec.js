const { test, expect } = require("@playwright/test");

// 여러 테스트에서 반복되는 회원가입/로그아웃 준비 코드를 helper 파일에서 가져옵니다.
const {
  createTestUser,
  logOut,
  resetDatabase,
  signUp,
} = require("./helpers/auth");

// test.describe()는 관련 있는 테스트를 하나의 그룹으로 묶어 줍니다.
// Playwright 리포트에서도 이 이름이 그룹 제목처럼 보여서 테스트 의도를 파악하기 쉽습니다.
test.describe("회원가입", () => {
  // beforeEach()는 이 describe 안의 각 테스트가 실행되기 전에 매번 실행됩니다.
  // 테스트끼리 사용자 데이터가 섞이지 않도록 서버의 mock DB를 먼저 비웁니다.
  test.beforeEach(async ({ request }) => {
    await resetDatabase(request);
  });

  // test() 하나가 하나의 테스트 케이스입니다.
  // async ({ page }) => { ... }에서 page는 Playwright가 열어 준 브라우저 페이지입니다.
  test("새 사용자가 회원가입하면 내 정보 페이지에서 사용자 정보를 볼 수 있다", async ({
    page,
  }) => {
    // 이 테스트에서 사용할 새 사용자 정보를 만듭니다.
    // 이메일이 매번 달라야 이전 테스트 데이터와 충돌하지 않습니다.
    const user = createTestUser();

    // 실제 사용자가 회원가입 form을 작성하고 제출하는 흐름을 실행합니다.
    await signUp(page, user);

    // 회원가입에 성공하면 브라우저가 /me 페이지로 이동해야 합니다.
    // expect()는 "이렇게 되어야 한다"는 기대 결과를 적는 함수입니다.
    await expect(page).toHaveURL("/me");

    // 내 정보 페이지가 API에서 사용자 정보를 불러온 뒤 화면에 보여주는지 확인합니다.
    // getByRole("heading")은 h1 같은 제목 요소를 사용자에게 보이는 이름으로 찾습니다.
    await expect(
      page.getByRole("heading", { name: `${user.name}님, 안녕하세요` }),
    ).toBeVisible();

    // getByText()는 화면에 보이는 텍스트를 기준으로 요소를 찾습니다.
    await expect(page.getByText(user.email)).toBeVisible();
    await expect(page.getByText("회원 ID")).toBeVisible();
  });

  test("이미 가입된 이메일로 다시 회원가입하면 에러 메시지를 보여준다", async ({
    page,
  }) => {
    const user = createTestUser();

    // 먼저 정상 회원가입을 해서 같은 이메일을 이미 사용 중인 상태로 만듭니다.
    await signUp(page, user);
    await expect(page).toHaveURL("/me");

    // 같은 브라우저에서 이미 로그인된 상태이므로 로그아웃한 뒤 다시 회원가입을 시도합니다.
    await logOut(page);
    await expect(page).toHaveURL("/login");

    // 같은 이메일로 다시 회원가입을 시도합니다.
    await page.goto("/signup");
    await page.getByLabel("이름").fill("다른 사용자");
    await page.getByLabel("이메일").fill(user.email);
    await page.getByLabel("비밀번호", { exact: true }).fill(user.password);
    await page.getByLabel("비밀번호 확인").fill(user.password);
    await page.getByRole("button", { name: "회원가입" }).click();

    // .alert는 서버 요청 실패 메시지를 보여주는 영역입니다.
    // locator(".alert")는 CSS 선택자로 요소를 찾는 방법입니다.
    await expect(page.locator(".alert")).toHaveText(
      "이미 가입된 이메일입니다.",
    );
  });
});
