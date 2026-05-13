const { test, expect } = require("@playwright/test");

// 로그인 테스트를 위해 사용자 생성, 회원가입, 로그인, 로그아웃 helper를 가져옵니다.
const {
  createTestUser,
  logIn,
  logOut,
  resetDatabase,
  signUp,
} = require("./helpers/auth");

// 로그인과 관련된 테스트를 하나의 그룹으로 묶습니다.
test.describe("로그인", () => {
  // 각 로그인 테스트는 깨끗한 DB 상태에서 시작합니다.
  // 그래야 이전 테스트에서 만든 계정이나 세션 때문에 결과가 달라지지 않습니다.
  test.beforeEach(async ({ request }) => {
    await resetDatabase(request);
  });

  test("로그아웃한 뒤 같은 계정으로 다시 로그인할 수 있다", async ({ page }) => {
    const user = createTestUser();

    // 로그인 테스트를 하려면 먼저 가입된 계정이 필요합니다.
    // 그래서 테스트 안에서 직접 새 계정을 만들고 로그인 상태까지 만듭니다.
    await signUp(page, user);
    await expect(page).toHaveURL("/me");

    // 로그아웃 후에는 로그인 페이지로 이동해야 합니다.
    await logOut(page);
    await expect(page).toHaveURL("/login");

    // 방금 만든 계정으로 다시 로그인합니다.
    await logIn(page, user);

    // 로그인 성공 시 내 정보 페이지로 이동하고, 사용자 이름이 보여야 합니다.
    await expect(page).toHaveURL("/me");
    await expect(
      page.getByRole("heading", { name: `${user.name}님, 안녕하세요` }),
    ).toBeVisible();
  });

  test("잘못된 비밀번호로 로그인하면 에러 메시지를 보여준다", async ({
    page,
  }) => {
    const user = createTestUser();

    // 먼저 정상 계정을 하나 만든 뒤 로그아웃합니다.
    // 그래야 "존재하는 이메일 + 틀린 비밀번호" 상황을 만들 수 있습니다.
    await signUp(page, user);
    await expect(page).toHaveURL("/me");

    await logOut(page);
    await expect(page).toHaveURL("/login");

    // 이메일은 맞게 입력하고, 비밀번호만 일부러 틀리게 입력합니다.
    await page.getByLabel("이메일").fill(user.email);
    await page.getByLabel("비밀번호").fill("wrong-password");
    await page.getByRole("button", { name: "로그인" }).click();

    // 서버는 보안을 위해 이메일이 틀린 경우와 비밀번호가 틀린 경우에 같은 메시지를 보여줍니다.
    await expect(page.locator(".alert")).toHaveText(
      "이메일 또는 비밀번호가 올바르지 않습니다.",
    );
  });
});
