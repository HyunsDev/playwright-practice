const { test, expect } = require("@playwright/test");

// 내 정보 페이지에서 로그인된 상태를 만들기 위해 회원가입 helper를 가져옵니다.
const { createTestUser, resetDatabase, signUp } = require("./helpers/auth");

// 내 정보 페이지와 관련된 테스트를 하나의 그룹으로 묶습니다.
test.describe("내 정보", () => {
  // 내 정보 테스트도 매번 DB를 초기화해 로그인 상태와 사용자 데이터를 새로 준비합니다.
  test.beforeEach(async ({ request }) => {
    await resetDatabase(request);
  });

  test("로그인하지 않은 상태로 내 정보 페이지에 들어가면 로그인 페이지로 이동한다", async ({
    page,
  }) => {
    // 아무 로그인도 하지 않은 새 브라우저 페이지에서 /me로 바로 이동합니다.
    await page.goto("/me");

    // app.js의 loadProfile() 함수가 /api/auth/me 요청을 보낸 뒤,
    // 401 응답을 받으면 /login으로 이동시킵니다.
    await expect(page).toHaveURL("/login");
    await expect(page.getByRole("heading", { name: "로그인" })).toBeVisible();
  });

  // 만약 테스트가 실패할 경우 실패 리포트, 스크린샷, trace를 보여주고 싶을 때 사용할 예제입니다.
  // 평소 npm test가 실패하지 않도록 test.skip()으로 건너뛰게 해두었습니다.
  // 실패하는 모습을 직접 보고 싶다면 아래 test.skip을 test로 바꾼 뒤 npm test를 실행하면 됩니다.
  test.skip("의도적으로 실패하는 예제: 내 정보 페이지에서 잘못된 환영 문구를 기대한다", async ({
    page,
  }) => {
    const user = createTestUser();

    // 실패 예제도 실제 로그인된 내 정보 화면까지 이동한 뒤 검증합니다.
    await signUp(page, user);
    await expect(page).toHaveURL("/me");

    // 실제 화면에는 `${user.name}님, 안녕하세요`가 보입니다.
    // 하지만 아래에서는 일부러 다른 문구를 기대해서 테스트가 실패하게 만듭니다.
    await expect(
      page.getByRole("heading", { name: `${user.name}님, 환영합니다` }),
    ).toBeVisible();
  });
});
