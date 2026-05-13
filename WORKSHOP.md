# Playwright 워크숍

이 문서는 발표 후 직접 Playwright 테스트 코드를 작성해 보는 짧은 실습입니다.
목표는 Playwright가 브라우저를 어떻게 조작하고, 화면 결과를 어떻게 검증하는지 익히는 것입니다.

## 실습 목표

회원가입 화면에서 **비밀번호**와 **비밀번호 확인** 값이 다를 때, 에러 메시지가 보이는지 테스트합니다.

검증할 메시지:

```text
비밀번호가 일치하지 않습니다.
```

## 시작 전 준비

의존성을 설치합니다.

```bash
npm install
```

Playwright 브라우저가 설치되어 있지 않다면 최초 1회 실행합니다.

```bash
npx playwright install chromium
```

현재 테스트가 통과하는지 확인합니다.

```bash
npm test
```

## 실습 문제

[tests/signup.spec.js](./tests/signup.spec.js)의 `회원가입` describe 안에 새 테스트를 추가하세요.

테스트 이름은 다음처럼 작성합니다.

```js
test("비밀번호 확인이 다르면 에러 메시지를 보여준다", async ({ page }) => {
  // 여기에 테스트 코드를 작성합니다.
});
```

해야 할 일:

1. `/signup` 페이지로 이동합니다.
2. 이름을 입력합니다.
3. 이메일을 입력합니다.
4. 비밀번호를 입력합니다.
5. 비밀번호 확인에는 다른 값을 입력합니다.
6. `회원가입` 버튼을 클릭합니다.
7. `.alert` 영역에 `비밀번호가 일치하지 않습니다.`가 보이는지 검증합니다.

힌트:

```js
await page.goto("/signup");
await page.getByLabel("이름").fill("홍길동");
await page.getByRole("button", { name: "회원가입" }).click();
await expect(page.locator(".alert")).toHaveText("비밀번호가 일치하지 않습니다.");
```

테스트를 작성한 뒤 실행합니다.

```bash
npm test
```

## 예시 답안

아래 코드를 [tests/signup.spec.js](./tests/signup.spec.js)의 `test.describe("회원가입", () => { ... })` 안에 추가하면 됩니다.

```js
test("비밀번호 확인이 다르면 에러 메시지를 보여준다", async ({ page }) => {
  // 회원가입 페이지로 이동합니다.
  await page.goto("/signup");

  // label 텍스트를 기준으로 입력칸을 찾아 값을 입력합니다.
  await page.getByLabel("이름").fill("홍길동");
  await page.getByLabel("이메일").fill("hong@example.com");

  // "비밀번호"와 "비밀번호 확인"이 서로 다르게 입력되도록 만듭니다.
  await page.getByLabel("비밀번호", { exact: true }).fill("password123");
  await page.getByLabel("비밀번호 확인").fill("different123");

  // 회원가입 버튼을 클릭합니다.
  await page.getByRole("button", { name: "회원가입" }).click();

  // 화면의 .alert 영역에 원하는 에러 메시지가 표시되는지 확인합니다.
  await expect(page.locator(".alert")).toHaveText("비밀번호가 일치하지 않습니다.");
});
```

## 더 해보기

시간이 남는다면 다음 테스트도 직접 작성해 보세요.

- 비밀번호가 6자보다 짧으면 에러 메시지를 보여준다.
- 이메일 형식이 올바르지 않으면 가입되지 않는다.
- 로그인하지 않은 상태로 `/me`에 접근하면 `/login`으로 이동한다.
