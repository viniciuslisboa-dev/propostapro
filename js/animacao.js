(function () {
  'use strict';

  var reduzir = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WHATS = '5598991094467'; // WhatsApp do suporte (só números, com 55 do Brasil)
  var loginManual = false;
  var contadorIcone = 0;
  var btnAjuda = null, painel = null;

  /* ===== Dúvidas da central de ajuda (edite os textos aqui se os planos ou regras mudarem) ===== */
  var TOPICOS = [
    {
      t: "Como criar uma proposta?",
      r: "Clique em Nova proposta. Preencha o cliente, o projeto, os itens com preço e as condições de pagamento. A prévia do PDF aparece ao lado enquanto você digita.",
      rot: "Ir para Propostas", aba: 'propostas'
    },
    {
      t: "Como baixar o PDF?",
      r: "Em cada proposta, clique em Baixar PDF. No menu ⋯ você também pode Enviar ao cliente (no celular o PDF vai direto para o WhatsApp) ou Imprimir. No plano gratuito o PDF leva marca d'água.",
      rot: "Ir para Propostas", aba: 'propostas'
    },
    {
      t: "Como colocar meu logotipo e minha chave Pix no PDF?",
      r: "Abra Meu Perfil e preencha o nome, o contato e a chave Pix (com o tipo da chave). Assim o PDF ganha um QR Code Pix com o valor certo. O logotipo aparece no PDF no plano PRO.",
      rot: "Ir para Meu Perfil", aba: 'perfil'
    },
    {
      t: "Como assinar com o gov.br?",
      r: "Baixe o PDF e abra o Assinador gov.br. Entre com a sua conta gov.br (nível Prata ou Ouro), envie o PDF e baixe o arquivo já assinado. Cada proposta também tem o botão Assinar com gov.br.",
      rot: "Abrir Assinador gov.br", url: 'https://assinador.iti.br'
    },
    {
      t: "O que muda no plano PRO?",
      r: "O PRO tem propostas e clientes ilimitados, logotipo no PDF e sem marca d'água. Custa R$ 29,90 por 30 dias ou R$ 239,00 por 365 dias, pagos por Pix, sem renovação automática.",
      rot: "Ver planos", aba: 'planos'
    },
    {
      t: "Paguei o Pix. E agora?",
      r: "Depois de pagar, clique no botão verde da tela de pagamento. Ele abre o WhatsApp para você enviar o comprovante, e o plano é liberado assim que o pagamento é confirmado."
    },
    {
      t: "Como usar modelos de escopo?",
      r: "Na aba Modelos, salve textos prontos de escopo. Ao criar uma proposta, escolha o modelo em Carregar Modelo e o texto entra sozinho.",
      rot: "Ir para Modelos", aba: 'templates'
    },
    {
      t: "Falar com o suporte",
      r: "Não achou o que procurava? Fale com a gente pelo WhatsApp. Respondemos o quanto antes.",
      rot: "Abrir WhatsApp",
      url: 'https://wa.me/' + WHATS + '?text=' + encodeURIComponent('Olá! Preciso de ajuda com o PropostaPro.')
    }
  ];

  /* ===================== ESTILOS ===================== */
  function injetarCSS() {
    if (document.getElementById('ppEstilos')) return;
    var s = document.createElement('style');
    s.id = 'ppEstilos';
    s.textContent =
      '@keyframes ppFade{from{opacity:0}to{opacity:1}}' +
      '@keyframes ppSubir{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}' +
      '.pp-fade{animation:ppFade .4s ease both}' +
      'html,body{max-width:100%;overflow-x:hidden}' +
      '#statusSessaoBadge{white-space:normal!important;overflow-wrap:anywhere;min-width:0;max-width:100%;line-height:1.25}' +
      'html,body{max-width:100%;overflow-x:hidden}' +
      '.pp-card-entrada{animation:ppFade .45s ease both}' +

      '.pp-selo{display:flex;align-items:center;justify-content:center;gap:8px;margin:2px auto 12px;width:fit-content;max-width:100%;background:#eef2ff;color:#3730a3;border:1px solid #c7d2fe;border-radius:999px;padding:6px 14px;font-size:12px;font-weight:600;line-height:1.3}' +

      '#ppBoasVindas{position:fixed;inset:0;z-index:90;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#0f172a;animation:ppFade .3s ease both;transition:opacity .45s ease}' +
      '#ppBoasVindas.saindo{opacity:0;pointer-events:none}' +
      '#ppBoasVindas p{margin:0;color:#e2e8f0;font-size:15px;font-weight:600;text-align:center;padding:0 24px}' +

      '#ppAjudaBtn{position:fixed;right:16px;bottom:76px;z-index:45;display:flex;align-items:center;gap:8px;height:44px;padding:0 16px 0 12px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:#0f172a;color:#ffffff;font-size:13px;font-weight:600;cursor:pointer;box-shadow:0 6px 20px rgba(15,23,42,.30);transition:background .2s ease,transform .2s ease;animation:ppFade .4s ease both}' +
      '#ppAjudaBtn:hover{background:#1e293b;transform:translateY(-1px)}' +
      '#ppAjudaBtn .pp-ponto{position:absolute;top:-2px;right:-2px;width:11px;height:11px;border-radius:50%;background:#f59e0b;border:2px solid #0f172a}' +
      '#ppDica{position:fixed;right:16px;bottom:130px;z-index:55;max-width:220px;background:#ffffff;color:#1e293b;border:1px solid #e2e8f0;border-radius:12px;padding:9px 13px;font-size:12px;font-weight:600;line-height:1.35;box-shadow:0 8px 24px rgba(15,23,42,.18);cursor:pointer;animation:ppFade .3s ease both}' +
      '#ppDica:after{content:"";position:absolute;right:34px;bottom:-6px;width:10px;height:10px;background:#ffffff;border-right:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0;transform:rotate(45deg)}' +

      '#ppAjudaPainel{position:fixed;right:16px;bottom:132px;z-index:46;width:min(340px,calc(100vw - 32px));max-height:min(65vh,520px);overflow-y:auto;background:#ffffff;color:#1e293b;border:1px solid #e2e8f0;border-radius:16px;box-shadow:0 18px 50px rgba(15,23,42,.28);animation:ppSubir .2s ease both}' +
      '.pp-ap-topo{display:flex;align-items:center;gap:10px;padding:14px 16px;background:#0f172a;color:#ffffff;border-radius:16px 16px 0 0}' +
      '.pp-ap-topo h4{margin:0;font-size:14px;font-weight:700;color:#ffffff}' +
      '.pp-ap-topo p{margin:0;font-size:11px;color:#cbd5e1}' +
      '.pp-ap-x{margin-left:auto;background:transparent;border:0;color:#cbd5e1;font-size:16px;cursor:pointer;padding:4px}' +
      '.pp-ap-x:hover{color:#ffffff}' +
      '.pp-ap-corpo{padding:12px 14px 14px}' +
      '.pp-ap-item{display:block;width:100%;text-align:left;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;font-size:12px;font-weight:600;color:#1e293b;margin-bottom:8px;cursor:pointer;transition:background .15s ease}' +
      '.pp-ap-item:hover{background:#eef2ff;border-color:#c7d2fe}' +
      '.pp-ap-titulo{font-size:13px;font-weight:700;color:#0f172a;margin:0 0 8px}' +
      '.pp-ap-texto{font-size:12px;line-height:1.55;color:#334155;margin:0 0 12px}' +
      '.pp-ap-acao{display:inline-block;background:#4f46e5;color:#ffffff;border:0;border-radius:10px;padding:8px 12px;font-size:12px;font-weight:600;cursor:pointer;text-decoration:none;margin:0 6px 8px 0}' +
      '.pp-ap-acao:hover{background:#4338ca}' +
      '.pp-ap-voltar{background:transparent;border:0;color:#4f46e5;font-size:12px;font-weight:600;cursor:pointer;padding:0;margin-bottom:10px}' +

      '@media (prefers-reduced-motion: reduce){.pp-fade,.pp-card-entrada,#ppBoasVindas,#ppAjudaBtn,#ppDica,#ppAjudaPainel{animation:none!important}#ppAjudaBtn,#ppBoasVindas,.pp-ap-item{transition:none!important}}';
    document.head.appendChild(s);
  }

  /* ===================== AJUDANTES ===================== */
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt) e.textContent = txt;
    return e;
  }

  // Ícone de brilho (duas estrelas de quatro pontas), limpo e sem rosto
  function icone(tam, cor1, cor2) {
    var id = 'ppIc' + (++contadorIcone);
    return '<svg viewBox="0 0 24 24" width="' + tam + '" height="' + tam + '" aria-hidden="true" style="flex:none">' +
      '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + cor1 + '"/><stop offset="1" stop-color="' + cor2 + '"/></linearGradient></defs>' +
      '<path d="M11 3 C11.7 8.4 14.6 11.3 20 12 C14.6 12.7 11.7 15.6 11 21 C10.3 15.6 7.4 12.7 2 12 C7.4 11.3 10.3 8.4 11 3 Z" fill="url(#' + id + ')"/>' +
      '<path d="M19 2.5 C19.2 4 20 4.8 21.5 5 C20 5.2 19.2 6 19 7.5 C18.8 6 18 5.2 16.5 5 C18 4.8 18.8 4 19 2.5 Z" fill="url(#' + id + ')"/>' +
    '</svg>';
  }

  /* ===================== TELA DE LOGIN ===================== */
  function iniciarLogin() {
    var form = document.getElementById('formAuth');
    if (!form || document.getElementById('ppSelo')) return;

    var cartao = form.closest('[class*="rounded-"]') || form;
    if (!reduzir) cartao.classList.add('pp-card-entrada');

    var selo = el('div', 'pp-selo');
    selo.id = 'ppSelo';
    selo.insertAdjacentHTML('beforeend', icone(16, '#6366f1', '#4338ca'));
    selo.appendChild(el('span', '', 'Crie propostas profissionais em minutos'));
    form.parentNode.insertBefore(selo, form);

    // Marca que a pessoa fez login de verdade (não é uma sessão que já estava aberta)
    form.addEventListener('submit', function () { loginManual = true; });
  }

  /* ===================== BOAS-VINDAS AO ENTRAR ===================== */
  function mostrarBoasVindas() {
    if (reduzir || document.getElementById('ppBoasVindas')) return;
    var ov = el('div');
    ov.id = 'ppBoasVindas';
    ov.insertAdjacentHTML('beforeend', icone(56, '#c7d2fe', '#818cf8'));
    ov.appendChild(el('p', '', 'Tudo certo! Bem-vindo!'));
    document.body.appendChild(ov);

    setTimeout(function () { ov.classList.add('saindo'); }, 900);
    setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); }, 1400);
  }

  function entradaSuave(elem) {
    if (!elem || reduzir) return;
    elem.classList.remove('pp-fade');
    void elem.offsetWidth;
    elem.classList.add('pp-fade');
    elem.addEventListener('animationend', function () { elem.classList.remove('pp-fade'); }, { once: true });
  }

  /* ===================== CENTRAL DE AJUDA NA TELA PRINCIPAL ===================== */
  function fecharPainel() {
    if (painel) painel.style.display = 'none';
  }

  function montarTopo() {
    var topo = el('div', 'pp-ap-topo');
    topo.insertAdjacentHTML('beforeend', icone(22, '#c7d2fe', '#818cf8'));
    var tx = el('div');
    tx.appendChild(el('h4', '', 'Central de ajuda'));
    tx.appendChild(el('p', '', 'Como podemos ajudar?'));
    topo.appendChild(tx);
    var x = el('button', 'pp-ap-x', '✕');
    x.type = 'button';
    x.setAttribute('aria-label', 'Fechar');
    x.onclick = fecharPainel;
    topo.appendChild(x);
    return topo;
  }

  function abrirLista() {
    painel.innerHTML = '';
    painel.appendChild(montarTopo());
    var corpo = el('div', 'pp-ap-corpo');
    TOPICOS.forEach(function (t, i) {
      var b = el('button', 'pp-ap-item', t.t);
      b.type = 'button';
      b.onclick = function () { abrirResposta(i); };
      corpo.appendChild(b);
    });
    painel.appendChild(corpo);
  }

  function abrirResposta(i) {
    var t = TOPICOS[i];
    painel.innerHTML = '';
    painel.appendChild(montarTopo());
    var corpo = el('div', 'pp-ap-corpo');

    var voltar = el('button', 'pp-ap-voltar', 'Voltar');
    voltar.type = 'button';
    voltar.onclick = abrirLista;
    corpo.appendChild(voltar);

    corpo.appendChild(el('p', 'pp-ap-titulo', t.t));
    corpo.appendChild(el('p', 'pp-ap-texto', t.r));

    if (t.url) {
      var a = el('a', 'pp-ap-acao', t.rot);
      a.href = t.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      corpo.appendChild(a);
    } else if (t.aba) {
      var b = el('button', 'pp-ap-acao', t.rot);
      b.type = 'button';
      b.onclick = function () {
        if (typeof alternarAba === 'function') alternarAba(t.aba);
        fecharPainel();
      };
      corpo.appendChild(b);
    }
    painel.appendChild(corpo);
  }

  function removerDica() {
    var d = document.getElementById('ppDica');
    if (d && d.parentNode) d.parentNode.removeChild(d);
  }

  function alternarPainel() {
    if (painel.style.display === 'none') {
      removerDica();
      abrirLista();
      painel.style.display = 'block';
      var ponto = btnAjuda.querySelector('.pp-ponto');
      if (ponto) ponto.parentNode.removeChild(ponto);
      try { localStorage.setItem('ppAjudaAberta', '1'); } catch (e) {}
    } else {
      fecharPainel();
    }
  }

  function agendarDica() {
    var visto = false;
    try { visto = sessionStorage.getItem('ppDicaVista') === '1'; } catch (e) {}
    if (visto) return;
    setTimeout(function () {
      if (!painel || painel.style.display !== 'none' || document.getElementById('ppDica')) return;
      var d = el('div', '', 'Dúvidas? Veja as respostas rápidas aqui.');
      d.id = 'ppDica';
      d.onclick = alternarPainel;
      document.body.appendChild(d);
      try { sessionStorage.setItem('ppDicaVista', '1'); } catch (e) {}
      setTimeout(removerDica, 7000);
    }, 2500);
  }

  function montarAjuda() {
    if (document.getElementById('ppAjudaBtn')) return;

    btnAjuda = el('button');
    btnAjuda.id = 'ppAjudaBtn';
    btnAjuda.type = 'button';
    btnAjuda.setAttribute('aria-label', 'Abrir ajuda');
    btnAjuda.insertAdjacentHTML('beforeend', icone(20, '#c7d2fe', '#818cf8'));
    btnAjuda.appendChild(el('span', '', 'Ajuda'));

    var jaAbriu = false;
    try { jaAbriu = localStorage.getItem('ppAjudaAberta') === '1'; } catch (e) {}
    if (!jaAbriu) btnAjuda.appendChild(el('span', 'pp-ponto'));

    btnAjuda.onclick = alternarPainel;
    document.body.appendChild(btnAjuda);

    painel = el('div');
    painel.id = 'ppAjudaPainel';
    painel.style.display = 'none';
    document.body.appendChild(painel);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') fecharPainel();
    });

    agendarDica();
  }

  /* ===================== LIGAÇÕES COM O RESTO DO SITE ===================== */
  injetarCSS();

  // Quando alguém entra no painel (login, cadastro, demonstração ou sessão que já estava aberta)
  var ativarOriginal = window.ativarPainelApp;
  if (typeof ativarOriginal === 'function') {
    window.ativarPainelApp = function () {
      var manual = loginManual;
      loginManual = false;
      var r = ativarOriginal.apply(this, arguments);
      try {
        if (manual) mostrarBoasVindas();
        entradaSuave(document.getElementById('telaDashboardPrincipal'));
        montarAjuda();
      } catch (e) { console.error(e); }
      return r;
    };
  }

  // O botão "Testar sem cadastro" também mostra as boas-vindas
  var testeOriginal = window.entrarModoTeste;
  if (typeof testeOriginal === 'function') {
    window.entrarModoTeste = function () {
      loginManual = true;
      return testeOriginal.apply(this, arguments);
    };
  }

  function iniciar() { iniciarLogin(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();

  // Segurança: se o painel já estiver aberto e a central de ajuda ainda não apareceu
  window.addEventListener('load', function () {
    var dash = document.getElementById('telaDashboardPrincipal');
    if (dash && !dash.classList.contains('hidden')) montarAjuda();
  });
})();