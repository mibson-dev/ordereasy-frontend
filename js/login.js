const erro = document.querySelector("#erro-login");

document.querySelector("#btn-login").addEventListener("click", function () {
  const email = document.querySelector("#email").value;
  const senha = document.querySelector("#senha").value;
  erro.textContent = "";

  fetch("http://localhost:8080/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, senha }),
  })
    .then(function (response) {
      if (!response.ok) throw new Error("Credenciais inválidas");
      return response.text();
    })
    .then(function (token) {
      localStorage.setItem("token", token);
      window.location.href = "admin.html";
    })
    .catch(function () {
      erro.textContent = "E-mail ou senha incorretos.";
    });
});
