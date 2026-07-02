const API = "http://localhost:8080";
const token = localStorage.getItem("token");
let editandoId = null;

// Abas
function mostrarAba(aba) {
  document.querySelector("#painel-pedidos").style.display =
    aba === "pedidos" ? "block" : "none";
  document.querySelector("#painel-produtos").style.display =
    aba === "produtos" ? "block" : "none";
  document.querySelector("#aba-pedidos").className =
    "aba" + (aba === "pedidos" ? " ativa" : "");
  document.querySelector("#aba-produtos").className =
    "aba" + (aba === "produtos" ? " ativa" : "");
  if (aba === "pedidos") carregarPedidos();
  if (aba === "produtos") carregarProdutos();
}

// ===== PEDIDOS =====
function carregarPedidos() {
  const status = document.querySelector("#filtro-status").value;
  const url = API + "/pedidos" + (status ? "?status=" + status : "");

  fetch(url, { headers: { Authorization: "Bearer " + token } })
    .then((r) => r.json())
    .then((pagina) => {
      const lista = document.querySelector("#lista-pedidos");
      lista.innerHTML = "";

      if (pagina.content.length === 0) {
        lista.innerHTML = "<p style='color:#999'>Nenhum pedido encontrado.</p>";
        return;
      }

      pagina.content.forEach((pedido) => {
        const itensTexto = pedido.itens
          .map((i) => i.nomeProduto + " (x" + i.quantidade + ")")
          .join(", ");
        const card = document.createElement("div");
        card.className = "card-pedido";
        card.innerHTML =
          "<div class='cabecalho'>" +
          "<span class='cliente'>" +
          pedido.nomeCliente +
          "</span>" +
          "<span class='status status-" +
          pedido.status.toLowerCase() +
          "'>" +
          pedido.status +
          "</span>" +
          "</div>" +
          "<div class='data'>Retirada: " +
          pedido.dataRetirada +
          " &nbsp;|&nbsp; " +
          pedido.telefone +
          "</div>" +
          "<div class='itens' style='margin-top:6px;'>" +
          itensTexto +
          "</div>" +
          (pedido.observacao
            ? "<div class='itens' style='color:#888'>" +
              pedido.observacao +
              "</div>"
            : "") +
          "<div class='rodape' style='margin-top:10px;'>" +
          "<span class='total'>R$ " +
          pedido.total.toFixed(2).replace(".", ",") +
          "</span>" +
          (pedido.status === "PENDENTE"
            ? "<div style='display:flex; gap:8px;'>" +
              "<button onclick='atualizarStatus(" +
              pedido.id +
              ", \"ENTREGUE\")' style='background:#27ae60;color:white;border:none;border-radius:4px;padding:6px 12px;cursor:pointer;font-size:13px;'>✓ Finalizar</button>" +
              "<button onclick='cancelarPedido(" +
              pedido.id +
              ")' style='background:#c0392b;color:white;border:none;border-radius:4px;padding:6px 12px;cursor:pointer;font-size:13px;'>✕ Cancelar</button>" +
              "</div>"
            : "") +
          "</div>";
        lista.appendChild(card);
      });
    });
}

function atualizarStatus(id, status) {
  fetch(API + "/pedidos/" + id, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + token,
    },
    body: JSON.stringify({ status }),
  }).then(() => carregarPedidos());
}

function cancelarPedido(id) {
  if (!confirm("Cancelar este pedido?")) return;
  atualizarStatus(id, "CANCELADO");
}

document
  .querySelector("#filtro-status")
  .addEventListener("change", carregarPedidos);

// ===== PRODUTOS =====
function carregarProdutos() {
  fetch(API + "/produtos?admin=true", {
    headers: { Authorization: "Bearer " + token },
  })
    .then((r) => r.json())
    .then((pagina) => {
      const lista = document.querySelector("#lista-produtos");
      lista.innerHTML = "";

      pagina.content.forEach((produto) => {
        const card = document.createElement("div");
        card.className = "card-pedido";
        card.innerHTML =
          "<div class='cabecalho'>" +
          "<span class='cliente'>" +
          produto.nome +
          "</span>" +
          "<span class='status " +
          (produto.disponivel ? "status-entregue" : "status-cancelado") +
          "'>" +
          (produto.disponivel ? "Disponível" : "Indisponível") +
          "</span>" +
          "</div>" +
          "<div class='data'>R$ " +
          produto.preco.toFixed(2).replace(".", ",") +
          "</div>" +
          "<div class='itens'>" +
          (produto.descricao || "") +
          "</div>" +
          "<div style='display:flex; gap:8px; margin-top:10px;'>" +
          "<button class='btn-secundario' onclick='abrirEdicao(" +
          JSON.stringify(produto).replace(/"/g, "&quot;") +
          ")'>Editar</button>" +
          "<button class='btn-secundario' onclick='alternarDisponibilidade(" +
          produto.id +
          ")'>Alternar Estado</button>" +
          "<button class='btn-secundario' style='color:#c0392b; border-color:#c0392b;' onclick='deletarProduto(" +
          produto.id +
          ")'>Excluir</button>" +
          "</div>";
        lista.appendChild(card);
      });
    });
}

document
  .querySelector("#btn-novo-produto")
  .addEventListener("click", function () {
    editandoId = null;
    document.querySelector("#titulo-form-produto").textContent = "Novo Produto";
    document.querySelector("#prod-nome").value = "";
    document.querySelector("#prod-descricao").value = "";
    document.querySelector("#prod-preco").value = "";
    document.querySelector("#prod-imagem").value = "";
    document.querySelector("#prod-disponivel").value = "true";
    document.querySelector("#form-produto").style.display = "block";
  });

function abrirEdicao(produto) {
  editandoId = produto.id;
  document.querySelector("#titulo-form-produto").textContent = "Editar Produto";
  document.querySelector("#prod-nome").value = produto.nome;
  document.querySelector("#prod-descricao").value = produto.descricao || "";
  document.querySelector("#prod-preco").value = produto.preco;
  document.querySelector("#prod-imagem").value = produto.imagemUrl || "";
  document.querySelector("#prod-imagem-file").value = "";
  document.querySelector("#preview-imagem").textContent = produto.imagemUrl
    ? "Imagem atual mantida. Selecione um arquivo para substituir."
    : "";
  document.querySelector("#prod-disponivel").value = produto.disponivel
    ? "true"
    : "false";
  document.querySelector("#form-produto").style.display = "block";
}

document
  .querySelector("#btn-salvar-produto")
  .addEventListener("click", async function () {
    const fileInput = document.querySelector("#prod-imagem-file");
    let imagemUrl = document.querySelector("#prod-imagem").value;

    // Se tem arquivo novo selecionado, faz upload primeiro
    if (fileInput.files.length > 0) {
      const formData = new FormData();
      formData.append("file", fileInput.files[0]);

      const preview = document.querySelector("#preview-imagem");
      preview.textContent = "Enviando imagem...";

      try {
        const res = await fetch(API + "/upload", {
          method: "POST",
          headers: { Authorization: "Bearer " + token },
          body: formData,
        });
        const data = await res.json();
        imagemUrl = data.url;
        preview.textContent = "Imagem enviada com sucesso!";
      } catch (e) {
        document.querySelector("#erro-produto").textContent =
          "Erro ao enviar imagem.";
        return;
      }
    }

    const dados = {
      nome: document.querySelector("#prod-nome").value,
      descricao: document.querySelector("#prod-descricao").value,
      preco: Number(document.querySelector("#prod-preco").value),
      imagemUrl: imagemUrl || null,
      disponivel: document.querySelector("#prod-disponivel").value === "true",
    };

    const url = editandoId
      ? API + "/produtos/" + editandoId
      : API + "/produtos";
    const method = editandoId ? "PUT" : "POST";

    fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token,
      },
      body: JSON.stringify(dados),
    }).then(() => {
      document.querySelector("#form-produto").style.display = "none";
      document.querySelector("#prod-imagem-file").value = "";
      document.querySelector("#prod-imagem").value = "";
      document.querySelector("#preview-imagem").textContent = "";
      editandoId = null;
      carregarProdutos();
    });
  });

document
  .querySelector("#btn-cancelar-produto")
  .addEventListener("click", function () {
    document.querySelector("#form-produto").style.display = "none";
    editandoId = null;
  });

function alternarDisponibilidade(id) {
  fetch(API + "/produtos/" + id + "/alternar-estado", {
    method: "PATCH",
    headers: { Authorization: "Bearer " + token },
  }).then(() => carregarProdutos());
}

function deletarProduto(id) {
  if (!confirm("Excluir este produto permanentemente?")) return;
  fetch(API + "/produtos/" + id, {
    method: "DELETE",
    headers: { Authorization: "Bearer " + token },
  }).then(() => carregarProdutos());
}

function confirmarExclusao(id) {
  fetch(API + "/produtos/" + id, {
    method: "DELETE",
    headers: { Authorization: "Bearer " + token },
  }).then(() => carregarProdutos());
}

// Carrega pedidos ao abrir
carregarPedidos();
