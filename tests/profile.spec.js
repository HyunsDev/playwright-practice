const { test, expect } = require("@playwright/test");

const { createTestUser, signUp } = require("./helpers/auth");

test.describe("내 정보", () => {
  test("로그인하지 않은 상태로 내 정보 페이지에 들어가면 로그인 페이지로 이동한다", async ({
    page,
  }) => {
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

    await signUp(page, user);
    await expect(page).toHaveURL("/me");

    // 실제 화면에는 `${user.name}님, 안녕하세요`가 보입니다.
    // 하지만 아래에서는 일부러 다른 문구를 기대해서 테스트가 실패하게 만듭니다.
    await expect(
      page.getByRole("heading", { name: `${user.name}님, 환영합니다` }),
    ).toBeVisible();
  });
});
