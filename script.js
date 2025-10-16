let servicos = [];
let total = 0;

document.getElementById("adicionar").addEventListener("click", () => {
  const descricao = document.getElementById("descricao").value.trim();
  const valor = parseFloat(document.getElementById("valor").value);

  if (!descricao || isNaN(valor)) {
    alert("Preencha a descrição e o valor corretamente!");
    return;
  }

  servicos.push({ descricao, valor });
  total += valor;
  atualizarTabela();
});

function atualizarTabela() {
  const tbody = document.querySelector("#tabelaServicos tbody");
  tbody.innerHTML = "";

  servicos.forEach((s, i) => {
    tbody.innerHTML += `
      <tr>
        <td>${s.descricao}</td>
        <td>R$ ${s.valor.toFixed(2)}</td>
        <td><button onclick="removerServico(${i})">Remover</button></td>
      </tr>
    `;
  });

  document.getElementById("total").textContent = total.toFixed(2);
}

function removerServico(index) {
  total -= servicos[index].valor;
  servicos.splice(index, 1);
  atualizarTabela();
}

document.getElementById("gerarOrcamento").addEventListener("click", async () => {
  const marca = document.getElementById("marca").value;
  const modelo = document.getElementById("modelo").value;
  const ano = document.getElementById("ano").value;
  const placa = document.getElementById("placa").value;
  const seguradora = document.getElementById("seguradora").value;

  if (!marca || !modelo || !ano || !placa || !seguradora) {
    alert("Preencha todos os campos obrigatórios!");
    return;
  }

  // Preenche dados no modelo PDF
  document.getElementById("pdfSeguradora").textContent = seguradora;
  document.getElementById("pdfVeiculo").textContent = `${marca} ${modelo} (${ano})`;
  document.getElementById("pdfPlaca").textContent = placa;

  const pdfTbody = document.querySelector("#pdfTabela tbody");
  pdfTbody.innerHTML = "";
  servicos.forEach(s => {
    pdfTbody.innerHTML += `<tr><td>${s.descricao}</td><td>R$ ${s.valor.toFixed(2)}</td></tr>`;
  });
  document.getElementById("pdfTotal").textContent = total.toFixed(2);

  const pdfArea = document.getElementById("pdfArea");
  pdfArea.style.display = "block";

  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF("p", "mm", "a4");

  const canvas = await html2canvas(pdfArea, { scale: 2 });
  const imgData = canvas.toDataURL("image/png");
  const imgProps = pdf.getImageProperties(imgData);
  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

  let yPosition = 0;
  const pageHeight = pdf.internal.pageSize.height;

  while (yPosition < pdfHeight) {
    pdf.addImage(imgData, "PNG", 0, -yPosition, pdfWidth, pdfHeight);
    yPosition += pageHeight;
    if (yPosition < pdfHeight) pdf.addPage();
  }

  pdf.save(`orcamento_${placa}.pdf`);

  pdfArea.style.display = "none";
});
