const { test, expect } = require("@playwright/test");

const { createTestUser, logOut, signUp } = require("./helpers/auth");

// test.describe()는 관련 있는 테스트를 하나의 그룹으로 묶어 줍니다.
// Playwright 리포트에서도 이 이름이 그룹 제목처럼 보여서 테스트 의도를 파악하기 쉽습니다.
test.describe("회원가입", () => {
  test("새 사용자가 회원가입하면 내 정보 페이지에서 사용자 정보를 볼 수 있다", async ({
    page,
  }) => {
    const user = createTestUser();

    await signUp(page, user);

    // 회원가입에 성공하면 브라우저가 /me 페이지로 이동해야 합니다.
    await expect(page).toHaveURL("/me");

    // 내 정보 페이지가 API에서 사용자 정보를 불러온 뒤 화면에 보여주는지 확인합니다.
    await expect(
      page.getByRole("heading", { name: `${user.name}님, 안녕하세요` }),
    ).toBeVisible();
    await expect(page.getByText(user.email)).toBeVisible();
    await expect(page.getByText("회원 ID")).toBeVisible();
  });

  test("이미 가입된 이메일로 다시 회원가입하면 에러 메시지를 보여준다", async ({
    page,
  }) => {
    const user = createTestUser();

    await signUp(page, user);
    await expect(page).toHaveURL("/me");

    await logOut(page);
    await expect(page).toHaveURL("/login");

    await page.goto("/signup");
    await page.getByLabel("이름").fill("다른 사용자");
    await page.getByLabel("이메일").fill(user.email);
    await page.getByLabel("비밀번호", { exact: true }).fill(user.password);
    await page.getByLabel("비밀번호 확인").fill(user.password);
    await page.getByRole("button", { name: "회원가입" }).click();

    // .alert는 서버 요청 실패 메시지를 보여주는 영역입니다.
    await expect(page.locator(".alert")).toHaveText(
      "이미 가입된 이메일입니다.",
    );
  });
});
