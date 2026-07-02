function logout() {
  localStorage.removeItem("token");
  window.location.href = "login.html";
}

function exigirAutenticacao() {
  if (!localStorage.getItem("token")) {
    window.location.href = "login.html";
  }
}

exigirAutenticacao();

document.addEventListener("DOMContentLoaded", function () {
  const btn = document.querySelector("#btn-logout");
  if (btn) btn.addEventListener("click", logout);
});
