const { test, expect } = require("@playwright/test");

const { createTestUser, logIn, logOut, signUp } = require("./helpers/auth");

test.describe("로그인", () => {
  test("로그아웃한 뒤 같은 계정으로 다시 로그인할 수 있다", async ({ page }) => {
    const user = createTestUser();

    await signUp(page, user);
    await expect(page).toHaveURL("/me");

    await logOut(page);
    await expect(page).toHaveURL("/login");

    await logIn(page, user);
    await expect(page).toHaveURL("/me");
    await expect(
      page.getByRole("heading", { name: `${user.name}님, 안녕하세요` }),
    ).toBeVisible();
  });

  test("잘못된 비밀번호로 로그인하면 에러 메시지를 보여준다", async ({
    page,
  }) => {
    const user = createTestUser();

    await signUp(page, user);
    await expect(page).toHaveURL("/me");

    await logOut(page);
    await expect(page).toHaveURL("/login");

    await page.getByLabel("이메일").fill(user.email);
    await page.getByLabel("비밀번호").fill("wrong-password");
    await page.getByRole("button", { name: "로그인" }).click();

    await expect(page.locator(".alert")).toHaveText(
      "이메일 또는 비밀번호가 올바르지 않습니다.",
    );
  });
});
