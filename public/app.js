// 화면에 에러 메시지를 보여주는 함수입니다.
// HTML 안에 있는 .alert 요소를 찾아서 메시지를 넣고 숨김 상태를 해제합니다.
function showAlert(form, message) {
  const panel = form.closest("section"); // form을 감싸고 있는 가장 가까운 section 요소를 찾습니다.
  const alert = panel.querySelector(".alert"); // 그 section 안에서 .alert 클래스를 가진 요소를 찾습니다.

  alert.textContent = message; // 요소 안에 표시할 에러 메시지 글자를 넣습니다.
  alert.hidden = false; // hidden 속성을 해제해서 화면에 보이게 만듭니다.
}

// form 안에 입력된 값을 평범한 객체로 바꿉니다.
// 예: { email: "test@example.com", password: "123456" }
function getFormValues(form) {
  // new FormData(form)는 form 안의 input name과 값을 모아줍니다.
  // .entries()는 그 값을 [이름, 값] 쌍으로 꺼내고, Object.fromEntries()는 그 쌍들을 객체로 바꿉니다.
  return Object.fromEntries(new FormData(form).entries());
}

// axios 요청이 실패했을 때 서버가 보내준 에러 메시지를 꺼냅니다.
// 서버 메시지가 없으면 기본 메시지를 보여줍니다.
function getErrorMessage(error) {
  // ?.는 옵셔널 체이닝입니다. 중간 값이 null 또는 undefined이면 에러를 내지 않고 undefined를 반환합니다.
  // ||는 왼쪽 값이 없거나 falsy(조건문에서 false처럼 취급되는 값)이면 오른쪽 값을 대신 사용하는 문법입니다.
  return error.response?.data?.message || "요청을 처리하지 못했습니다.";
}

// 내 정보 페이지에서 프로필 조회 실패 메시지를 보여줍니다.
function showProfileError(message) {
  // [data-profile-error]는 HTML에서 data-profile-error 속성이 붙은 요소를 찾는 CSS 선택자입니다.
  // data-* 속성은 JavaScript가 특정 HTML 요소를 쉽게 찾기 위한 표시로 사용할 수 있습니다.
  // HTML에서는 <div data-profile-error>처럼 원하는 태그에 data-profile-error 속성을 추가하면 됩니다.
  const profileError = document.querySelector("[data-profile-error]");

  // data-profile-error 요소가 없는 페이지에서는 메시지를 표시할 곳이 없으므로 함수를 끝냅니다.
  // 이렇게 하면 같은 app.js를 여러 페이지에서 사용해도 에러가 나지 않습니다.
  if (!profileError) {
    return;
  }

  profileError.textContent = message;
  profileError.hidden = false;
}

// 로그인/회원가입 form 제출에서 공통으로 필요한 준비 작업입니다.
function prepareFormSubmit(event) {
  // form의 기본 제출 동작은 페이지를 새로고침합니다.
  // 여기서는 axios로 직접 요청을 보낼 것이므로 기본 동작을 막습니다.
  event.preventDefault();

  // currentTarget은 이벤트 리스너가 직접 연결된 요소를 뜻합니다.
  // 이 경우 submit 이벤트를 form에 연결했기 때문에 event.currentTarget은 form 요소입니다.
  const form = event.currentTarget;
  const values = getFormValues(form);

  return { form, values };
}

// 로그인 form이 제출될 때 실행되는 함수입니다.
async function handleLoginSubmit(event) {
  const { form, values } = prepareFormSubmit(event);

  try {
    await axios.post("/api/auth/login", values);
    window.location.assign("/me");
  } catch (error) {
    showAlert(form, getErrorMessage(error));
  }
}

// 회원가입 form이 제출될 때 실행되는 함수입니다.
async function handleSignupSubmit(event) {
  const { form, values } = prepareFormSubmit(event);

  // 회원가입 화면에서는 서버에 보내기 전에 비밀번호 확인을 먼저 검사합니다.
  if (values.password !== values.confirmPassword) {
    showAlert(form, "비밀번호가 일치하지 않습니다.");
    return;
  }

  // 서버에 보내기 전에 비밀번호 길이를 먼저 확인해 사용자에게 빠르게 알려줍니다.
  if (values.password.length < 6) {
    showAlert(form, "비밀번호는 6자 이상이어야 합니다.");
    return;
  }

  try {
    await axios.post("/api/auth/signup", values);
    window.location.assign("/me");
  } catch (error) {
    showAlert(form, getErrorMessage(error));
  }
}

// 로그아웃 버튼을 누르면 서버에 세션 삭제를 요청하고 로그인 페이지로 이동합니다.
async function handleLogout() {
  // axios.post()는 서버에 POST 요청을 보내는 함수입니다.
  // /api/auth/logout API는 현재 브라우저의 sid 쿠키를 보고 서버에 저장된 세션을 삭제합니다.
  // await를 붙였기 때문에 로그아웃 요청이 끝난 뒤 다음 줄로 넘어갑니다.
  await axios.post("/api/auth/logout");
  window.location.assign("/login"); // 로그아웃 후 로그인 페이지로 이동합니다.
}

// 내 정보 페이지에서 현재 로그인한 사용자 정보를 불러옵니다.
// 이 함수는 [data-profile] 요소가 있는 페이지에서만 실제로 동작합니다.
async function loadProfile() {
  const profile = document.querySelector("[data-profile]");

  // 로그인/회원가입 페이지에는 data-profile 요소가 없으므로 여기서 함수를 끝냅니다.
  // 이렇게 하면 같은 app.js 파일을 여러 페이지에서 안전하게 함께 사용할 수 있습니다.
  if (!profile) {
    return;
  }

  try {
    // 현재 로그인한 사용자 정보를 가져오기 위해 서버의 내 정보 API를 호출합니다.
    const response = await axios.get("/api/auth/me");

    // response.data에는 서버가 보낸 JSON 응답이 들어 있고, 그중 user 값만 꺼냅니다.
    const { user } = response.data;

    // textContent를 사용하면 사용자 입력값이 HTML로 실행되지 않고 글자로만 표시됩니다.
    // innerHTML은 문자열 안의 HTML 태그를 실제 HTML로 해석하므로 XSS 위험이 생길 수 있습니다.
    // innerText는 화면에 보이는 텍스트 기준으로 동작해 스타일/레이아웃 영향을 받을 수 있어, 단순 값 표시에는 textContent가 적합합니다.
    // forEach는 여러 요소를 하나씩 꺼내서 같은 작업을 반복할 때 사용하는 메서드입니다.
    document.querySelectorAll("[data-user-name]").forEach((element) => {
      element.textContent = user.name;
    });
    document.querySelector("[data-user-id]").textContent = user.id;
    document.querySelector("[data-user-email]").textContent = user.email;
    profile.hidden = false;
  } catch (error) {
    // axios 에러에서 서버가 응답한 HTTP 상태 코드를 꺼냅니다.
    // ?.를 사용하면 서버 응답이 없는 네트워크 오류에서도 에러 없이 undefined가 됩니다.
    // 만약 error.response.status처럼 ?. 없이 접근하면, response가 없을 때 TypeError가 발생합니다.
    const status = error.response?.status;

    // 401은 "로그인이 필요하다"는 뜻이므로 로그인 페이지로 보냅니다.
    // replace()는 현재 방문 기록을 /login으로 바꿉니다.
    // 그래서 뒤로 가기를 눌렀을 때 다시 /me로 돌아와 또 튕기는 흐름을 줄일 수 있습니다.
    if (status === 401) {
      window.location.replace("/login");
      return;
    }

    // 서버가 500번대 응답을 보냈다면 서버 내부에서 문제가 난 상황으로 볼 수 있습니다.
    if (status && status >= 500) {
      showProfileError(
        "서버에 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.",
      );
      return;
    }

    // error.response가 없으면 서버가 아예 응답하지 않았거나 네트워크가 끊긴 상황입니다.
    if (!error.response) {
      showProfileError(
        "서버에 연결할 수 없습니다. 서버가 실행 중인지 확인해 주세요.",
      );
      return;
    }

    // 그 밖의 예상하지 못한 실패는 서버 메시지가 있으면 보여주고, 없으면 기본 메시지를 보여줍니다.
    showProfileError(getErrorMessage(error));
  }
}

// 로그인/회원가입 form을 찾아 submit 이벤트를 연결합니다.
document.querySelectorAll("[data-auth-form]").forEach((form) => {
  const type = form.dataset.authForm; // HTML의 data-auth-form 값을 읽습니다. 예: "login", "signup"

  if (type === "login") {
    form.addEventListener("submit", handleLoginSubmit);
    return;
  }

  if (type === "signup") {
    form.addEventListener("submit", handleSignupSubmit);
  }
});

// 로그아웃 버튼이 있는 페이지에서만 click 이벤트를 연결합니다.
// ?.는 앞의 값이 null이면 에러를 내지 않고 그대로 멈추는 선택적 체이닝 문법입니다.
// https://developer.mozilla.org/ko/docs/Web/JavaScript/Reference/Operators/Optional_chaining
document
  .querySelector("[data-logout-button]")
  ?.addEventListener("click", handleLogout);

// 페이지가 열리면 내 정보 페이지인지 확인하고, 맞다면 사용자 정보를 불러옵니다.
loadProfile();
