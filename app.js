
const formulario = document.getElementById("formLancamento");
const lista = document.getElementById("listaLancamentos");

let lancamentos = JSON.parse(
  localStorage.getItem("meuFinanceiro")
) || [];

document.getElementById("data").value =
  new Date().toISOString().split("T")[0];

function salvar() {
  localStorage.setItem(
    "meuFinanceiro",
    JSON.stringify(lancamentos)
  );
}

function moeda(valor) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function atualizar() {
  const receitas = lancamentos
    .filter(item => item.tipo === "entrada")
    .reduce((total, item) => total + item.valor, 0);

  const despesas = lancamentos
    .filter(item => item.tipo === "saida")
    .reduce((total, item) => total + item.valor, 0);

  document.getElementById("totalReceitas").textContent =
    moeda(receitas);

  document.getElementById("totalDespesas").textContent =
    moeda(despesas);

  document.getElementById("saldo").textContent =
    moeda(receitas - despesas);

  mostrarLancamentos();
}

function mostrarLancamentos() {
  const busca = document.getElementById("filtro")
    .value.toLowerCase();

  lista.innerHTML = "";

  lancamentos
    .filter(item =>
      item.descricao.toLowerCase().includes(busca) ||
      item.categoria.toLowerCase().includes(busca)
    )
    .forEach(item => {
      const linha = document.createElement("tr");

      const descricao = document.createElement("td");
      descricao.textContent = item.descricao;

      const tipo = document.createElement("td");
      tipo.textContent =
        item.tipo === "entrada" ? "Receita" : "Despesa";

      tipo.className = item.tipo;

      const valor = document.createElement("td");
      valor.textContent = moeda(item.valor);

      const acao = document.createElement("td");
      const botao = document.createElement("button");

      botao.textContent = "Excluir";
      botao.className = "excluir";

      botao.addEventListener("click", () => {
        lancamentos = lancamentos.filter(
          registro => registro.id !== item.id
        );

        salvar();
        atualizar();
      });

      acao.appendChild(botao);

      linha.append(descricao, tipo, valor, acao);
      lista.appendChild(linha);
    });
}

formulario.addEventListener("submit", function(event) {
  event.preventDefault();

  const descricao = document
    .getElementById("descricao").value.trim();

  const valor = Number(
    document.getElementById("valor").value
  );

  const tipo = document.getElementById("tipo").value;
  const categoria = document.getElementById("categoria").value;
  const data = document.getElementById("data").value;

  if (!descricao || !Number.isFinite(valor) ||
      valor <= 0 || !data) {
    alert("Preencha todos os campos corretamente.");
    return;
  }

  lancamentos.push({
    id: Date.now() + Math.random(),
    descricao,
    valor,
    tipo,
    categoria,
    data
  });

  salvar();
  formulario.reset();

  document.getElementById("data").value =
    new Date().toISOString().split("T")[0];

  atualizar();
});

document.getElementById("filtro")
  .addEventListener("input", mostrarLancamentos);

document.getElementById("exportar")
  .addEventListener("click", function() {
    const cabecalho = ["Descrição", "Tipo", "Categoria", "Data", "Valor"];

    const linhas = lancamentos.map(item => [
      item.descricao,
      item.tipo === "entrada" ? "Receita" : "Despesa",
      item.categoria,
      item.data,
      item.valor.toFixed(2)
    ]);

    const csv = [cabecalho, ...linhas]
      .map(linha =>
        linha.map(valor =>
          '"' + String(valor).replace(/"/g, '""') + '"'
        ).join(";")
      ).join("\n");

    const arquivo = new Blob(
      ["\uFEFF" + csv],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(arquivo);
    const link = document.createElement("a");

    link.href = url;
    link.download = "meu-financeiro.csv";
    link.click();

    URL.revokeObjectURL(url);
  });

atualizar();
