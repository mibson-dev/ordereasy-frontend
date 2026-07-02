const API = "http://localhost:8080";
const carrinho = [];

// Máscara de telefone
document.querySelector("#telefone").addEventListener("input", function (e) {
  let v = e.target.value.replace(/\D/g, "").substring(0, 11);
  if (v.length > 6) {
    v =
      "(" + v.substring(0, 2) + ") " + v.substring(2, 7) + "-" + v.substring(7);
  } else if (v.length > 2) {
    v = "(" + v.substring(0, 2) + ") " + v.substring(2);
  } else if (v.length > 0) {
    v = "(" + v;
  }
  e.target.value = v;
});

// Carrega produtos disponíveis
fetch(API + "/produtos")
  .then((r) => r.json())
  .then((pagina) => {
    const grid = document.querySelector("#grid-produtos");
    if (pagina.content.length === 0) {
      grid.innerHTML =
        "<p style='color:#999'>Nenhum produto disponível no momento.</p>";
      return;
    }
    pagina.content.forEach((produto) => {
      const card = document.createElement("div");
      card.className = "card-produto";
      card.innerHTML =
        (produto.imagemUrl
          ? "<img src='" +
            produto.imagemUrl +
            "' alt='" +
            produto.nome +
            "' style='width:100%; height:160px; object-fit:cover; border-radius:6px; margin-bottom:10px;'>"
          : "") +
        "<h3>" +
        produto.nome +
        "</h3>" +
        "<p>" +
        (produto.descricao || "") +
        "</p>" +
        "<div class='preco'>R$ " +
        produto.preco.toFixed(2).replace(".", ",") +
        "</div>" +
        "<button onclick='adicionarAoCarrinho(" +
        produto.id +
        ', "' +
        produto.nome +
        '", ' +
        produto.preco +
        ")'>Adicionar</button>";
      grid.appendChild(card);
    });
  });

function adicionarAoCarrinho(id, nome, preco) {
  const existente = carrinho.find((i) => i.id === id);
  if (existente) {
    existente.quantidade++;
  } else {
    carrinho.push({ id, nome, preco, quantidade: 1 });
  }
  renderizarCarrinho();
}

function renderizarCarrinho() {
  const container = document.querySelector("#carrinho");
  const msgVazio = document.querySelector("#msg-carrinho-vazio");
  const totalDiv = document.querySelector("#total-carrinho");
  const valorTotal = document.querySelector("#valor-total");
  const formulario = document.querySelector("#formulario-encomenda");

  container.innerHTML = "";

  if (carrinho.length === 0) {
    container.innerHTML =
      "<p class='carrinho-vazio'>Nenhum item adicionado ainda.</p>";
    totalDiv.style.display = "none";
    formulario.style.display = "none";
    return;
  }

  let total = 0;
  carrinho.forEach((item) => {
    total += item.preco * item.quantidade;
    const linha = document.createElement("div");
    linha.className = "item-carrinho";
    linha.innerHTML =
      "<span>" +
      item.nome +
      "</span>" +
      "<div class='controles'>" +
      "<button onclick='alterarQuantidade(" +
      item.id +
      ", -1)'>−</button>" +
      "<span>" +
      item.quantidade +
      "</span>" +
      "<button onclick='alterarQuantidade(" +
      item.id +
      ", 1)'>+</button>" +
      "</div>" +
      "<span>R$ " +
      (item.preco * item.quantidade).toFixed(2).replace(".", ",") +
      "</span>";
    container.appendChild(linha);
  });

  valorTotal.textContent = "R$ " + total.toFixed(2).replace(".", ",");
  totalDiv.style.display = "block";
  formulario.style.display = "block";
}

function alterarQuantidade(id, delta) {
  const item = carrinho.find((i) => i.id === id);
  if (!item) return;
  item.quantidade += delta;
  if (item.quantidade <= 0) {
    const index = carrinho.indexOf(item);
    carrinho.splice(index, 1);
  }
  renderizarCarrinho();
}

document.querySelector("#btn-enviar").addEventListener("click", function () {
  const nome = document.querySelector("#nome").value.trim();
  const telefone = document.querySelector("#telefone").value.trim();
  const dataRetirada = document.querySelector("#data-retirada").value;
  const observacao = document.querySelector("#observacao").value.trim();
  const erro = document.querySelector("#erro-pedido");
  const sucesso = document.querySelector("#sucesso-pedido");

  erro.textContent = "";
  sucesso.style.display = "none";

  if (!nome || !telefone || !dataRetirada) {
    erro.textContent = "Preencha nome, telefone e data de retirada.";
    return;
  }

  if (carrinho.length === 0) {
    erro.textContent = "Adicione pelo menos um produto.";
    return;
  }

  const dadosPedido = {
    nomeCliente: nome,
    telefone: telefone,
    dataRetirada: dataRetirada,
    observacao: observacao || null,
    itens: carrinho.map((i) => ({ produtoId: i.id, quantidade: i.quantidade })),
  };

  fetch(API + "/pedidos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dadosPedido),
  })
    .then(function (response) {
      if (!response.ok) {
        return response.json().then((e) => {
          throw new Error(e.mensagem);
        });
      }
      return response.json();
    })
    .then(function (pedido) {
      carrinho.length = 0;
      renderizarCarrinho();
      document.querySelector("#nome").value = "";
      document.querySelector("#telefone").value = "";
      document.querySelector("#data-retirada").value = "";
      document.querySelector("#observacao").value = "";
      sucesso.style.display = "block";
      sucesso.textContent =
        "Encomenda #" +
        pedido.id +
        " recebida! Entraremos em contato para confirmar.";
    })
    .catch(function (e) {
      erro.textContent = e.message;
    });
});
