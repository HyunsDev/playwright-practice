// Playwright 설정 파일입니다.
// 테스트를 실행할 때 어떤 서버를 띄울지, 어떤 브라우저를 쓸지 같은 기본값을 정합니다.
const { defineConfig, devices } = require("@playwright/test");

// 앱 서버와 같은 .env 파일을 읽습니다.
// 이렇게 하면 PORT 값을 바꿔도 Express 서버와 Playwright 테스트가 같은 포트를 바라봅니다.
require("dotenv").config();

const port = process.env.PORT || 3000;
const baseURL = `http://localhost:${port}`;

module.exports = defineConfig({
  // 테스트 파일이 들어 있는 폴더입니다.
  testDir: "./tests",

  // 테스트가 너무 오래 멈춰 있으면 실패로 처리합니다.
  // 초보자 예제에서는 원인을 빨리 발견할 수 있도록 30초로 둡니다.
  timeout: 30 * 1000,

  // bcrypt 해싱은 CPU를 사용하는 작업이라 여러 테스트가 동시에 회원가입/로그인을 하면 느려질 수 있습니다.
  // 발표/워크숍에서는 결과가 안정적인 것이 더 중요하므로 테스트를 한 번에 하나씩 실행합니다.
  workers: 1,

  // expect(...).toBeVisible() 같은 검증이 최대 몇 초까지 기다릴지 정합니다.
  expect: {
    timeout: 5 * 1000,
  },

  // 테스트 결과를 HTML 리포트로 볼 수 있게 합니다.
  // 실패한 테스트를 발표 중에 확인하기 쉽습니다.
  reporter: "html",

  use: {
    // page.goto("/signup")처럼 상대 경로만 써도 이 주소를 기준으로 이동합니다.
    baseURL,

    // 테스트가 실패했을 때 어떤 화면이었는지 확인할 수 있도록 스크린샷을 남깁니다.
    screenshot: "only-on-failure",

    // 테스트가 실패했을 때 실행 과정을 다시 볼 수 있는 trace 파일을 남깁니다.
    trace: "retain-on-failure",
  },

  // 발표용 예제라서 우선 Chromium 하나만 실행합니다.
  // 필요하면 나중에 Firefox, WebKit 프로젝트를 추가할 수 있습니다.
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],

  // 테스트를 실행하기 전에 Express 서버를 자동으로 켭니다.
  webServer: {
    command: "npm start",
    // 테스트 전용 reset API는 NODE_ENV가 development일 때만 열립니다.
    // Playwright가 띄우는 서버는 테스트 준비를 위해 development 환경으로 실행합니다.
    env: {
      NODE_ENV: "development",
    },
    url: baseURL,
    // 기존에 떠 있는 서버가 production 환경일 수도 있으므로 테스트용 서버를 새로 띄웁니다.
    // 그래야 /internal/test/reset-db API를 안정적으로 사용할 수 있습니다.
    reuseExistingServer: false,
  },
});
