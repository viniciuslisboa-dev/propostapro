let meuGraficoFaturamento = null;
let modoGraficoRelatorio = 'quantidade'; // 'quantidade' ou 'valor'

function resumirPropostas(propostas) {
  const r = {
    Aprovada: { qtd: 0, total: 0 },
    Pendente: { qtd: 0, total: 0 },
    Recusada: { qtd: 0, total: 0 }
  };
  propostas.forEach(p => {
    const chave = p.status === 'Aprovada' ? 'Aprovada' : (p.status === 'Recusada' ? 'Recusada' : 'Pendente');
    r[chave].qtd += 1;
    r[chave].total += parseFloat(p.valor) || 0;
  });
  return r;
}

function moedaRelatorio(v) {
  return typeof formatarMoeda === 'function' ? formatarMoeda(v) : `R$ ${(Number(v) || 0).toFixed(2)}`;
}

function carregarRelatorios() {
  const propostas = propostasGuardadas || [];
  const resumo = resumirPropostas(propostas);

  const qtdAprovadas = resumo.Aprovada.qtd;
  const totalAprovado = resumo.Aprovada.total;
  const ticketMedio = qtdAprovadas > 0 ? (totalAprovado / qtdAprovadas) : 0;
  const taxaConversao = propostas.length > 0 ? ((qtdAprovadas / propostas.length) * 100).toFixed(1) : 0;

  const elTicket = document.getElementById('relatorioTicketMedio');
  const elTaxa = document.getElementById('relatorioTaxaConversao');
  const elTotal = document.getElementById('relatorioTotalVendas');

  if (elTicket) elTicket.innerText = moedaRelatorio(ticketMedio);
  if (elTaxa) elTaxa.innerText = `${taxaConversao}%`;
  if (elTotal) elTotal.innerText = moedaRelatorio(totalAprovado);

  renderizarGrafico(resumo);
  renderizarResumoRelatorio(resumo);
}

function garantirControlesRelatorio(canvas) {
  const area = canvas.parentElement;
  const pai = area ? area.parentElement : null;
  if (!area || !pai) return;

  if (!document.getElementById('controlesRelatorio')) {
    const barra = document.createElement('div');
    barra.id = 'controlesRelatorio';
    barra.className = 'flex gap-2 mb-4';
    barra.innerHTML = `
      <button id="btnModoQuantidade" type="button">Quantidade</button>
      <button id="btnModoValor" type="button">Valor (R$)</button>`;
    pai.insertBefore(barra, area);
    document.getElementById('btnModoQuantidade').onclick = () => definirModoGrafico('quantidade');
    document.getElementById('btnModoValor').onclick = () => definirModoGrafico('valor');
  }

  if (!document.getElementById('resumoRelatorio')) {
    const resumo = document.createElement('div');
    resumo.id = 'resumoRelatorio';
    resumo.className = 'grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4';
    pai.appendChild(resumo);
  }

  const ativo = 'text-xs font-semibold px-3 py-1.5 rounded-lg bg-indigo-600 text-white transition';
  const inativo = 'text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition';
  document.getElementById('btnModoQuantidade').className = modoGraficoRelatorio === 'quantidade' ? ativo : inativo;
  document.getElementById('btnModoValor').className = modoGraficoRelatorio === 'valor' ? ativo : inativo;
}

function definirModoGrafico(modo) {
  modoGraficoRelatorio = modo;
  carregarRelatorios();
}

function renderizarResumoRelatorio(resumo) {
  const box = document.getElementById('resumoRelatorio');
  if (!box) return;
  const itens = [
    ['Aprovada', 'Aprovadas', 'bg-emerald-50 border-emerald-200 text-emerald-700'],
    ['Pendente', 'Em Negociação', 'bg-amber-50 border-amber-200 text-amber-700'],
    ['Recusada', 'Recusadas', 'bg-rose-50 border-rose-200 text-rose-700']
  ];
  box.innerHTML = itens.map(([chave, rotulo, classes]) => `
    <div class="p-3 rounded-xl border ${classes}">
      <p class="text-[11px] font-semibold uppercase">${rotulo}</p>
      <p class="text-xl font-bold">${resumo[chave].qtd}</p>
      <p class="text-xs">${moedaRelatorio(resumo[chave].total)}</p>
    </div>`).join('');
}

function renderizarGrafico(resumo) {
  const ctx = document.getElementById('graficoFaturamento');
  if (!ctx) return;
  garantirControlesRelatorio(ctx);

  if (meuGraficoFaturamento) {
    meuGraficoFaturamento.destroy();
  }

  const chaves = ['Aprovada', 'Pendente', 'Recusada'];
  const porQuantidade = modoGraficoRelatorio === 'quantidade';
  const dados = chaves.map(k => porQuantidade ? resumo[k].qtd : resumo[k].total);

  meuGraficoFaturamento = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Aprovadas', 'Em Negociação', 'Recusadas'],
      datasets: [{
        label: porQuantidade ? 'Quantidade' : 'Volume em R$',
        data: dados,
        backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (item) => {
              const r = resumo[chaves[item.dataIndex]];
              return `${r.qtd} · ${moedaRelatorio(r.total)}`;
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: porQuantidade
            ? { precision: 0 }
            : { callback: (v) => moedaRelatorio(v) }
        }
      }
    }
  });
}