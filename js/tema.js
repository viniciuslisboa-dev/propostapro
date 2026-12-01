(function () {
  'use strict';

  var CHAVE = 'temaPropostaPro';
  var ESCOPOS = ['#telaDashboardPrincipal', '#modalCheckout', '#modalEditor', '#modalVisualizar', '#modalCliente', '#modalTemplate', '#modalDemo', '#modalGovBr'];
  // O documento da proposta fica sempre claro, para o PDF sair certo
  var FORA_PREVIEW = ':not(.doc):not(.doc *)';
  var CORES_BORDA = ['slate', 'indigo', 'emerald', 'amber', 'rose', 'blue', 'red', 'white'];

  var FUNDOS = {
    '.bg-white': '#131c31',
    '.bg-slate-50': '#0d1527',
    '.bg-slate-100': '#1b2742',
    '.bg-indigo-50': 'rgba(99,102,241,.14)',
    '.bg-indigo-50\\/70': 'rgba(99,102,241,.14)',
    '.bg-indigo-100': 'rgba(99,102,241,.22)',
    '.bg-emerald-50': 'rgba(16,185,129,.14)',
    '.bg-emerald-100': 'rgba(16,185,129,.22)',
    '.bg-amber-50': 'rgba(245,158,11,.14)',
    '.bg-amber-100': 'rgba(245,158,11,.22)',
    '.bg-rose-50': 'rgba(244,63,94,.14)',
    '.bg-rose-100': 'rgba(244,63,94,.22)',
    '.bg-blue-50': 'rgba(59,130,246,.14)',
    '.bg-blue-100': 'rgba(59,130,246,.22)',
    '.hover\\:bg-slate-50:hover': '#1b2742',
    '.hover\\:bg-slate-100:hover': '#1b2742'
  };

  var TEXTOS = {
    '.text-slate-900': '#f1f5f9',
    '.text-slate-800': '#f1f5f9',
    '.text-slate-700': '#cbd5e1',
    '.text-slate-600': '#aab6cc',
    '.text-slate-500': '#94a3b8',
    '.text-slate-400': '#7f8ca6',
    '.text-indigo-600': '#a5b4fc',
    '.text-indigo-700': '#a5b4fc',
    '.text-indigo-800': '#c7d2fe',
    '.text-indigo-900': '#e0e7ff',
    '.text-emerald-600': '#34d399',
    '.text-emerald-700': '#34d399',
    '.text-emerald-800': '#6ee7b7',
    '.text-amber-600': '#fbbf24',
    '.text-amber-700': '#fbbf24',
    '.text-rose-600': '#fb7185',
    '.text-rose-700': '#fb7185',
    '.text-blue-600': '#60a5fa',
    '.text-blue-700': '#60a5fa'
  };

  var BORDAS = {
    '.border-slate-100': '#22304d',
    '.border-slate-200': '#2a3a5c',
    '.border-slate-200\\/80': '#2a3a5c',
    '.border-slate-300': '#33466b',
    '.border-indigo-100': 'rgba(129,140,248,.25)',
    '.border-indigo-200': 'rgba(129,140,248,.30)',
    '.border-emerald-200': 'rgba(52,211,153,.30)',
    '.border-emerald-200\\/80': 'rgba(52,211,153,.30)',
    '.border-amber-200': 'rgba(251,191,36,.30)',
    '.border-rose-200': 'rgba(251,113,133,.30)'
  };

  function regra(seletores, css) {
    var lista = [];
    ESCOPOS.forEach(function (escopo) {
      seletores.forEach(function (sel) {
        lista.push('html.dark ' + escopo + ' ' + sel + FORA_PREVIEW);
      });
    });
    return lista.join(',\n') + ' { ' + css + ' }\n';
  }

  function montarCSS() {
    var css = '';

    // Bases
    css += 'html.dark #telaDashboardPrincipal { background:#0b1120; color:#e2e8f0; color-scheme:dark; }\n';
    css += 'html.dark #modalCheckout, html.dark #modalEditor, html.dark #modalVisualizar, html.dark #modalCliente, html.dark #modalTemplate, html.dark #modalDemo { color:#e2e8f0; color-scheme:dark; }\n';
    css += 'html.dark .doc { color-scheme:light; }\n';
    css += 'html.dark #modalEditor, html.dark #modalEditor .painel-editor > div { background-color:#131c31; border-color:#22304d; }\n';
    css += 'html.dark #modalEditor .coluna-previa, html.dark #conteudoPreview, html.dark #previaPerfil { background:#0b1120; border-color:#22304d; }\n';
    css += 'html.dark .campo { background:#0d1527; border-color:#2a3a5c; color:#f1f5f9; }\n';
    css += 'html.dark .campo:focus { background:#0d1527; border-color:#818cf8; }\n';
    css += 'html.dark .rotulo { color:#aab6cc; }\n';
    css += 'html.dark .alternador { background:#0d1527; border-color:#2a3a5c; }\n';
    css += 'html.dark .alternador button { color:#94a3b8; }\n';
    css += 'html.dark .alternador button.ativo { background:#1b2742; color:#c7d2fe; }\n';
    css += 'html.dark .bolinha-cor { border-color:#131c31; }\n';
    css += 'html.dark #folhaMais .folha { background:#131c31; }\n';
    css += 'html.dark #folhaMais .folha button, html.dark #folhaMais .folha select { background:#1b2742; color:#e2e8f0; border-color:#2a3a5c; }\n';
    css += 'html.dark details.menu-acoes > div { background:#131c31; border-color:#2a3a5c; }\n';
    css += 'html.dark details.menu-acoes > div button:hover { background:#1b2742; }\n';
    css += 'html.dark .botao-remover-item:hover { background:rgba(244,63,94,.14); }\n';

    // Borda padrão (elementos com "border" mas sem cor definida)
    var semCor = CORES_BORDA.map(function (c) { return ':not([class*="border-' + c + '"])'; }).join('');
    css += regra(['.border', '.border-b', '.border-t', '.border-l', '.border-r'].map(function (s) { return s + semCor; }),
      'border-color:#22304d;');

    // Mapas de cores
    Object.keys(FUNDOS).forEach(function (sel) { css += regra([sel], 'background-color:' + FUNDOS[sel] + ';'); });
    Object.keys(TEXTOS).forEach(function (sel) { css += regra([sel], 'color:' + TEXTOS[sel] + ';'); });
    Object.keys(BORDAS).forEach(function (sel) { css += regra([sel], 'border-color:' + BORDAS[sel] + ';'); });

    // Campos de formulário
    ESCOPOS.forEach(function (escopo) {
      css += 'html.dark ' + escopo + ' :where(input, textarea, select) { color:#f1f5f9; }\n';
      css += 'html.dark ' + escopo + ' input::placeholder, html.dark ' + escopo + ' textarea::placeholder { color:#64748b; }\n';
      css += 'html.dark ' + escopo + ' option { background:#131c31; color:#f1f5f9; }\n';
    });

    // Aba de planos
    css += 'html.dark #secaoPlanos div.bg-slate-900 { background:linear-gradient(160deg,#1e1b4b 0%,#0f172a 100%); }\n';
    css += 'html.dark #secaoPlanos button.bg-slate-900 { background:#334155; }\n';
    css += 'html.dark #secaoPlanos button.bg-slate-900:hover { background:#475569; }\n';

    // QR Code sempre em fundo branco (senão o banco não consegue ler)
    css += 'html.dark #modalCheckout .bg-white:has(> #qrCodePixContainer) { background-color:#ffffff; }\n';

    // Barra de rolagem
    css += 'html.dark ::-webkit-scrollbar-track { background:#0f172a; }\n';
    css += 'html.dark ::-webkit-scrollbar-thumb { background:#334155; }\n';

    return css;
  }

  function injetarEstilo() {
    if (document.getElementById('estiloModoEscuro')) return;
    var estilo = document.createElement('style');
    estilo.id = 'estiloModoEscuro';
    estilo.textContent = montarCSS();
    document.head.appendChild(estilo);
  }

  function atualizarGraficos(escuro) {
    if (typeof Chart === 'undefined') return;
    try {
      Chart.defaults.color = escuro ? '#94a3b8' : '#666666';
      Chart.defaults.borderColor = escuro ? 'rgba(148,163,184,.18)' : 'rgba(0,0,0,0.1)';
      Object.values(Chart.instances || {}).forEach(function (g) { g.update(); });
    } catch (e) { /* ignora */ }
  }

  function aplicar(escuro) {
    document.documentElement.classList.toggle('dark', escuro);
    document.querySelectorAll('[data-botao-tema], #btnAlternarTema').forEach(function (btn) {
      btn.innerText = escuro ? 'Modo Claro' : 'Modo Escuro';
    });
    atualizarGraficos(escuro);
    try { localStorage.setItem(CHAVE, escuro ? 'escuro' : 'claro'); } catch (e) { /* ignora */ }
  }

  window.alternarTema = function () {
    aplicar(!document.documentElement.classList.contains('dark'));
  };

  function iniciar() {
    injetarEstilo();
    var salvo = null;
    try { salvo = localStorage.getItem(CHAVE); } catch (e) { /* ignora */ }
    aplicar(salvo === 'escuro');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();