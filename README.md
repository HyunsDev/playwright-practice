# Playwright Practice

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![Playwright](https://img.shields.io/badge/Playwright-E2E-2EAD33?logo=playwright&logoColor=white)](https://playwright.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

Express, HTML, CSS, JavaScript로 만든 간단한 회원 인증 예제 프로젝트입니다.
발표와 워크숍에서 Playwright를 이용한 웹 E2E 테스트를 쉽게 설명하기 위해 만들었습니다.

![웹사이트 화면 스크린샷](./assets/image-1.png)

![Playwright UI 스크린샷](./assets/image-2.png)

## 목적

이 프로젝트는 웹 개발과 테스트 자동화가 처음인 사람도 다음 흐름을 직접 보고 이해할 수 있도록 구성되어 있습니다.

- Express로 HTML 페이지와 API를 제공하는 방법
- HTML, CSS, JavaScript만으로 로그인/회원가입 화면을 만드는 방법
- axios로 브라우저에서 서버 API를 호출하는 방법
- bcrypt로 비밀번호를 해싱해서 저장하는 방법
- Playwright로 실제 브라우저처럼 입력, 클릭, 검증을 자동화하는 방법

## 주요 기능

- 회원가입
- 로그인
- 로그아웃
- 내 정보 조회
- 쿠키 기반 간단 세션
- MongoDB처럼 사용할 수 있는 인메모리 mock database
- Playwright E2E 테스트
- 의도적으로 실패하는 테스트 예제

## 기술 스택

- Node.js
- Express
- HTML
- CSS
- JavaScript
- axios
- bcrypt
- cookie-parser
- dotenv
- Playwright

## 설치

```bash
npm install
```

Playwright 브라우저가 아직 설치되어 있지 않다면 최초 1회 실행합니다.

```bash
npm run test:install
```

## 환경변수

`.env.example`을 참고해서 `.env` 파일을 만들 수 있습니다.

```bash
cp .env.example .env
```

기본 포트는 `3000`입니다.

```env
PORT=3000
NODE_ENV=development
```

`.env`는 개인 설정이나 비밀 값을 담을 수 있으므로 Git에 포함하지 않습니다.

`NODE_ENV=development`에서는 테스트를 돕기 위한 내부 API가 열립니다.
실제 배포 환경에서는 반드시 `NODE_ENV=production`처럼 development가 아닌 값으로 실행해야 합니다.

## 실행

```bash
npm start
```

개발 중에는 같은 서버를 아래 명령으로 실행할 수도 있습니다.

```bash
npm run dev
```

브라우저에서 다음 주소로 접속합니다.

```text
http://localhost:3000
```

## 테스트 실행

Playwright 테스트를 실행합니다.

```bash
npm test
```

Playwright UI 모드로 테스트를 살펴볼 수도 있습니다.

```bash
npm run test:ui
```

브라우저가 실제로 열리는 모습을 보고 싶다면 headed 모드로 실행합니다.

```bash
npm run test:headed
```

마지막 테스트 실행 결과의 HTML 리포트를 다시 열고 싶다면 아래 명령을 사용합니다.

```bash
npm run test:report
```

테스트는 다음 흐름을 검증합니다.

- 새 사용자 회원가입 성공
- 중복 이메일 회원가입 실패
- 로그아웃 후 다시 로그인 성공
- 잘못된 비밀번호 로그인 실패
- 비로그인 상태에서 내 정보 페이지 접근 시 로그인 페이지로 이동

테스트는 각 케이스가 시작되기 전에 `POST /internal/test/reset-db`를 호출해 mock DB를 초기화합니다.
이 API는 테스트 전용이며 `NODE_ENV=development`에서만 사용할 수 있습니다.
`NODE_ENV=production`에서는 403 응답을 반환하므로 실제 서비스 환경에서 DB가 초기화되는 일을 막습니다.

## 프로젝트 구조

```text
.
├── public/              # 브라우저에서 열리는 HTML, CSS, JS 파일
├── src/                 # Express 서버와 API 라우터
├── tests/               # Playwright 테스트 코드
├── assets/              # README에 사용하는 이미지
├── playwright.config.js # Playwright 설정
└── package.json
```

## 워크숍

발표 후 직접 테스트 코드를 작성해 보는 실습은 [WORKSHOP.md](./WORKSHOP.md)를 참고하세요.

## License

이 프로젝트는 [MIT License](./LICENSE)를 따릅니다.
