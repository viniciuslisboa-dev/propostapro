(function () {
  'use strict';

  /* ===== DADOS DO RESPONSÁVEL (edite aqui se algo mudar) ===== */
  var DADOS = {
    nome: 'Vinicius Gabriel Lisboa Silva',
    documento: 'CPF 617.687.683-40',
    endereco: 'São Luís – Maranhão, Brasil',
    email: 'gabriell.lisboa.08@gmail.com',
    whatsapp: '(98) 99109-4467'
  };
  var CHAVE_AVISO = 'avisoArmazenamentoPropostaPro';
  var VERSAO_TERMOS = '1.0'; // para exigir novo aceite no futuro, mude este número (e o do auth.js)
  var aceiteConfirmado = false;

  /* ===== Ajudantes para montar textos (cada frase em seu próprio pedaço, para o tradutor funcionar) ===== */
  function criar(tag, classe, texto) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto) e.textContent = texto;
    return e;
  }

  function criarLink(href, texto, classe) {
    var a = criar('a', classe, texto);
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener';
    return a;
  }

  function espaco() {
    return document.createTextNode(' ');
  }

  function montarFraseAceite(alvo) {
    alvo.appendChild(criar('span', '', 'Li e aceito os'));
    alvo.appendChild(espaco());
    alvo.appendChild(criarLink('termos.html', 'Termos de Uso', 'underline text-indigo-600'));
    alvo.appendChild(espaco());
    alvo.appendChild(criar('span', '', 'e a'));
    alvo.appendChild(espaco());
    alvo.appendChild(criarLink('privacidade.html', 'Política de Privacidade', 'underline text-indigo-600'));
    alvo.appendChild(criar('span', '', '.'));
  }

  /* ===== Rodapé ===== */
  function criarRodape(classeExtra) {
    var div = criar('div', 'text-center text-[11px] leading-relaxed text-slate-500 ' + (classeExtra || ''));

    var p1 = criar('p');
    p1.appendChild(criarLink('termos.html', 'Termos de Uso', 'underline hover:text-indigo-600'));
    p1.appendChild(document.createTextNode(' · '));
    p1.appendChild(criarLink('privacidade.html', 'Política de Privacidade', 'underline hover:text-indigo-600'));

    var p2 = criar('p', 'mt-1');
    p2.appendChild(document.createTextNode('PropostaPro · ' + DADOS.nome + ' · ' + DADOS.documento + ' · ' + DADOS.endereco));
    p2.appendChild(document.createElement('br'));
    p2.appendChild(document.createTextNode(DADOS.email + ' · WhatsApp ' + DADOS.whatsapp));

    div.appendChild(p1);
    div.appendChild(p2);
    return div;
  }

  function instalarRodapes() {
    var form = document.getElementById('formAuth');
    if (form && !document.getElementById('rodapeLegalLogin')) {
      var r1 = criarRodape('pt-2');
      r1.id = 'rodapeLegalLogin';
      form.insertAdjacentElement('afterend', r1);
    }
    var dash = document.getElementById('areaConteudo') || document.getElementById('telaDashboardPrincipal');
    if (dash && !document.getElementById('rodapeLegalApp')) {
      var r2 = criarRodape('py-6 px-4 border-t border-slate-200');
      r2.id = 'rodapeLegalApp';
      dash.appendChild(r2);
    }
  }

  /* ===== Caixinha de aceite no cadastro ===== */
  function instalarCheckboxAceite() {
    if (document.getElementById('chkAceiteTermos')) return;
    var btn = document.getElementById('btnPrincipal');
    if (!btn) {
      var f = document.getElementById('formAuth');
      if (f) btn = f.querySelector('button[type="submit"]');
    }
    if (!btn || !btn.parentNode) return;

    var alvo = btn;
    if (btn.parentElement && btn.parentElement.parentElement && btn.parentElement.id !== 'formAuth') {
      alvo = btn.parentElement;
    }

    var box = criar('label', 'hidden items-start gap-2 text-[11px] text-slate-600 leading-snug cursor-pointer');
    box.id = 'boxAceiteTermos';
    var chk = document.createElement('input');
    chk.id = 'chkAceiteTermos';
    chk.type = 'checkbox';
    chk.className = 'mt-0.5 h-4 w-4 rounded border-slate-300 accent-indigo-600';
    var frase = criar('span');
    montarFraseAceite(frase);
    box.appendChild(chk);
    box.appendChild(frase);
    alvo.parentNode.insertBefore(box, alvo);
  }

  function atualizarCheckbox() {
    var ativo = (typeof modoCadastro !== 'undefined') && modoCadastro;
    var box = document.getElementById('boxAceiteTermos');
    if (box) {
      box.classList.toggle('hidden', !ativo);
      box.classList.toggle('flex', ativo);
      var chk = document.getElementById('chkAceiteTermos');
      if (chk && !ativo) chk.checked = false;
    }
    var esqueci = document.getElementById('btnEsqueciSenha');
    if (esqueci) esqueci.classList.toggle('hidden', ativo);
  }

  /* ===== Aviso de armazenamento ===== */
  function instalarAviso() {
    var visto = false;
    try { visto = localStorage.getItem(CHAVE_AVISO) === '1'; } catch (e) {}
    if (visto || document.getElementById('avisoArmazenamento')) return;

    var aviso = criar('div', 'fixed inset-x-0 bottom-0 z-[60] p-3');
    aviso.id = 'avisoArmazenamento';

    var caixa = criar('div', 'max-w-3xl mx-auto bg-slate-900 text-slate-100 rounded-2xl shadow-2xl border border-slate-700 p-4 flex flex-col sm:flex-row sm:items-center gap-3');
    var texto = criar('p', 'text-xs leading-relaxed flex-1');
    texto.appendChild(criar('span', '', 'Usamos apenas o armazenamento essencial do seu navegador (login, idioma e tema). Não usamos cookies de publicidade nem de rastreamento.'));
    texto.appendChild(espaco());
    texto.appendChild(criar('span', '', 'Saiba mais na'));
    texto.appendChild(espaco());
    texto.appendChild(criarLink('privacidade.html', 'Política de Privacidade', 'underline text-indigo-300'));
    texto.appendChild(criar('span', '', '.'));

    var botao = criar('button', 'shrink-0 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-xl', 'Entendi');
    botao.type = 'button';
    botao.onclick = function () {
      try { localStorage.setItem(CHAVE_AVISO, '1'); } catch (e) {}
      aviso.remove();
    };

    caixa.appendChild(texto);
    caixa.appendChild(botao);
    aviso.appendChild(caixa);
    document.body.appendChild(aviso);
  }

  /* ===== Resumo no checkout ===== */
  function instalarResumoCheckout() {
    var modal = document.getElementById('modalCheckout');
    if (!modal || document.getElementById('resumoContratoCheckout')) return;
    var confirmar = modal.querySelector('button.bg-emerald-600');
    if (!confirmar || !confirmar.parentNode) return;

    var p = criar('p', 'text-[11px] leading-relaxed text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-3');
    p.id = 'resumoContratoCheckout';
    p.appendChild(criar('strong', '', 'Resumo da contratação:'));
    p.appendChild(espaco());
    p.appendChild(criar('span', '', 'acesso PRO por 30 dias (mensal) ou 365 dias (anual), sem renovação automática, liberado depois da confirmação do Pix.'));
    p.appendChild(espaco());
    p.appendChild(criar('span', '', 'Você pode desistir em até 7 dias, com reembolso integral. Veja os'));
    p.appendChild(espaco());
    p.appendChild(criarLink('termos.html', 'Termos de Uso', 'underline text-indigo-600'));
    p.appendChild(criar('span', '', '.'));
    confirmar.parentNode.insertBefore(p, confirmar);
  }

  /* ===== Janela obrigatória de aceite (contas que ainda não aceitaram a versão atual) ===== */
  function abrirModalAceite() {
    if (document.getElementById('modalAceiteTermos')) return;

    var fundo = criar('div', 'fixed inset-0 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 z-[80]');
    fundo.id = 'modalAceiteTermos';

    var cx = criar('div', 'bg-white text-slate-800 rounded-2xl shadow-xl max-w-sm w-full p-6 space-y-4');
    cx.appendChild(criar('h3', 'text-base font-bold', 'Atualizamos nossos Termos'));
    cx.appendChild(criar('p', 'text-xs text-slate-600 leading-relaxed', 'Para continuar usando o PropostaPro, leia e aceite os Termos de Uso e a Política de Privacidade.'));

    var rotulo = criar('label', 'flex items-start gap-2 text-xs text-slate-600 leading-snug cursor-pointer');
    var chk = document.createElement('input');
    chk.type = 'checkbox';
    chk.className = 'mt-0.5 h-4 w-4 rounded border-slate-300 accent-indigo-600';
    var frase = criar('span');
    montarFraseAceite(frase);
    rotulo.appendChild(chk);
    rotulo.appendChild(frase);
    cx.appendChild(rotulo);

    var msg = criar('p', 'text-xs text-rose-600 hidden');
    cx.appendChild(msg);

    var btnAceitar = criar('button', 'w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-xl text-sm transition', 'Aceitar e continuar');
    btnAceitar.type = 'button';
    var btnSair = criar('button', 'w-full text-xs font-medium text-slate-500 hover:text-slate-700 underline', 'Sair');
    btnSair.type = 'button';

    btnAceitar.onclick = function () {
      msg.classList.add('hidden');
      if (!chk.checked) {
        msg.textContent = 'Marque a caixinha para continuar.';
        msg.classList.remove('hidden');
        return;
      }
      btnAceitar.disabled = true;
      _supabase.auth.updateUser({ data: { aceite_termos_em: new Date().toISOString(), versao_termos: VERSAO_TERMOS } })
        .then(function (r) {
          if (r.error) throw r.error;
          aceiteConfirmado = true;
          fundo.remove();
        })
        .catch(function (e) {
          console.error(e);
          btnAceitar.disabled = false;
          msg.textContent = 'Não foi possível salvar o seu aceite. Tente novamente.';
          msg.classList.remove('hidden');
        });
    };

    btnSair.onclick = function () {
      if (typeof executarLogout === 'function') executarLogout();
    };

    cx.appendChild(btnAceitar);
    cx.appendChild(btnSair);
    fundo.appendChild(cx);
    document.body.appendChild(fundo);
  }

  function verificarAceite(user) {
    if (!user || aceiteConfirmado) return;
    var meta = user.user_metadata || {};
    if (meta.versao_termos === VERSAO_TERMOS) {
      aceiteConfirmado = true;
      return;
    }
    abrirModalAceite();
  }

  // Quando alguém entra (ou já estava logado), confere se aceitou a versão atual dos Termos
  if (typeof _supabase !== 'undefined') {
    _supabase.auth.onAuthStateChange(function (evento, sessao) {
      if ((evento === 'INITIAL_SESSION' || evento === 'SIGNED_IN') && sessao && sessao.user) {
        setTimeout(function () { verificarAceite(sessao.user); }, 0);
      }
    });
  }

  /* ===== Não deixa criar conta sem aceitar os termos ===== */
  if (typeof window.processarAutenticacao === 'function') {
    var processarOriginal = window.processarAutenticacao;
    window.processarAutenticacao = function (ev) {
      try {
        var cadastro = (typeof modoCadastro !== 'undefined') && modoCadastro;
        var chk = document.getElementById('chkAceiteTermos');
        if (cadastro && chk && !chk.checked) {
          if (ev && ev.preventDefault) ev.preventDefault();
          if (typeof exibirFeedback === 'function') {
            exibirFeedback('Para criar a conta, aceite os Termos de Uso e a Política de Privacidade.');
          }
          return;
        }
      } catch (e) { console.error(e); }
      return processarOriginal.call(this, ev);
    };
  }

  /* ===== Embrulha o alternarModoAuth DEPOIS que todos os arquivos carregaram =====
     (o idiomas.js troca essa função; por isso esperamos tudo carregar) */
  function envolverAlternar() {
    if (window.__alternarEnvolvido || typeof window.alternarModoAuth !== 'function') return;
    window.__alternarEnvolvido = true;
    var original = window.alternarModoAuth;
    window.alternarModoAuth = function () {
      var r = original.apply(this, arguments);
      atualizarCheckbox();
      return r;
    };
  }

  if (document.readyState === 'complete') envolverAlternar();
  else window.addEventListener('load', envolverAlternar);

  function iniciar() {
    instalarRodapes();
    instalarCheckboxAceite();
    instalarResumoCheckout();
    instalarAviso();
    atualizarCheckbox();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();