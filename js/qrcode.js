/* =========================================================================
   qrcode.js — Pagamento do plano PRO por Pix

   Dois jeitos de funcionar:
   1. AUTOMÁTICO (Mercado Pago): o QR Code vem do Mercado Pago e o PRO é
      liberado sozinho assim que o Pix cai. Precisa das funções do Supabase
      "criar-pix" e "webhook-mercadopago" publicadas (veja LEIA-ME.md).
   2. MANUAL (como antes): QR Code da sua chave Pix + aviso pelo WhatsApp.
      É usado sempre que o automático não estiver configurado ou falhar.
   ========================================================================= */

// Coloque false para usar sempre o modo manual
const PAGAMENTO_AUTOMATICO = true;

// Dados do Pix manual (os seus)
const PIX_MANUAL = { chave: '+5598991094467', nome: 'VINICIUS G L SILVA', cidade: 'SAO LUIS', whatsapp: '5598991094467' };

// Links de pagamento com cartão (ex.: Stripe). Deixe '' enquanto não tiver os links.
// Quando você colar o link, o botão "Pagar com cartão (internacional)" aparece sozinho.
const LINKS_PAGAMENTO_INTERNACIONAL = { 'Plano PRO': '', 'Plano Anual PRO': '' };

const CODIGO_PLANO = { 'Plano PRO': 'mensal', 'Plano Anual PRO': 'anual' };

// Cálculo do CRC16 exigido pelo Pix (polinômio 0x1021, semente 0xFFFF)
function calcularCRC16Pix(texto) {
  var crc = 0xFFFF;
  for (var c = 0; c < texto.length; c++) {
    crc ^= texto.charCodeAt(c) << 8;
    for (var i = 0; i < 8; i++) {
      crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) : (crc << 1);
      crc &= 0xFFFF;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

// Monta um campo no formato do Banco Central: ID + tamanho (2 dígitos) + valor
function campoPix(id, valor) {
  valor = String(valor);
  return id + String(valor.length).padStart(2, '0') + valor;
}

function limparTextoPix(texto, max) {
  return texto
    .toUpperCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Z0-9 ]/g, '')
    .substring(0, max)
    .trim();
}

function gerarPayloadPixEMVCo(chave, nome, cidade, valor) {
  var conta = campoPix('00', 'br.gov.bcb.pix') + campoPix('01', chave.trim());

  var payload =
    campoPix('00', '01') +
    campoPix('01', '11') +
    campoPix('26', conta) +
    campoPix('52', '0000') +
    campoPix('53', '986') +
    campoPix('54', valor.toFixed(2)) +
    campoPix('58', 'BR') +
    campoPix('59', limparTextoPix(nome, 25)) +
    campoPix('60', limparTextoPix(cidade, 15)) +
    campoPix('62', campoPix('05', '***')) +
    '6304';

  return payload + calcularCRC16Pix(payload);
}

var codigoPixCopiaColaAtual = '';
var checkoutAtual = { plano: '', valor: 0, modo: 'manual', pagamentoId: null };
var vigiaPagamento = null;

function desenharQRCode(container, texto) {
  container.innerHTML = '';
  if (typeof QRCode !== 'undefined') {
    new QRCode(container, { text: texto, width: 150, height: 150, colorDark: '#0f172a', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.M });
  }
}

function mostrarCodigoPix(codigo, imagemBase64) {
  var container = document.getElementById('qrCodePixContainer');
  var input = document.getElementById('inputPixCopiaCola');
  codigoPixCopiaColaAtual = codigo;
  if (input) input.value = codigo;
  if (!container) return;
  if (imagemBase64) {
    container.innerHTML = '<img alt="QR Code Pix" class="w-40 h-40" src="data:image/png;base64,' + imagemBase64 + '">';
  } else {
    desenharQRCode(container, codigo);
  }
}

// Modo manual: QR Code da sua chave Pix
window.gerarQRCodePixModal = function (valorPlano) {
  mostrarCodigoPix(gerarPayloadPixEMVCo(PIX_MANUAL.chave, PIX_MANUAL.nome, PIX_MANUAL.cidade, valorPlano), null);
};

window.copiarPixCopiaCola = function () {
  var input = document.getElementById('inputPixCopiaCola');
  if (!input || !input.value) return;

  function avisarCopiado() {
    var btn = document.getElementById('btnCopiarPix');
    if (btn) {
      btn.innerText = '✅ Copiado!';
      setTimeout(function () { btn.innerText = 'Copiar Código'; }, 2000);
    }
  }

  function copiarPeloMetodoAntigo() {
    input.removeAttribute('readonly');
    input.select();
    input.setSelectionRange(0, 99999);
    try { document.execCommand('copy'); avisarCopiado(); } catch (e) { alert('Não foi possível copiar. Selecione o código e copie manualmente.'); }
    input.setAttribute('readonly', 'readonly');
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(input.value).then(avisarCopiado).catch(copiarPeloMetodoAntigo);
  } else {
    copiarPeloMetodoAntigo();
  }
};

// Botão verde: abre o WhatsApp com o aviso (no modo automático serve para quem pagou e o plano ainda não liberou)
window.confirmarPagamentoReal = function () {
  var elPlano = document.getElementById('txtPlanoCheckout');
  var elValor = document.getElementById('txtValorCheckout');
  var plano = elPlano ? elPlano.innerText : 'Plano PRO';
  var valor = elValor ? elValor.innerText : '';
  var email = (typeof usuarioAtual !== 'undefined' && usuarioAtual && usuarioAtual.email) ? usuarioAtual.email : '';
  var msg = encodeURIComponent(
    'Olá Vinicius! Realizei o pagamento do ' + plano + ' (' + valor + ') na plataforma PropostaPro.\n' +
    'E-mail da minha conta: ' + email + '\n' +
    (checkoutAtual.pagamentoId ? 'Código do pagamento: ' + checkoutAtual.pagamentoId + '\n' : '') +
    'Segue o comprovante para liberação.'
  );
  window.open('https://wa.me/' + PIX_MANUAL.whatsapp + '?text=' + msg, '_blank');
  if (checkoutAtual.modo === 'manual') {
    alert('Aviso enviado! Assim que o pagamento for confirmado, o seu plano será liberado na conta com este e-mail. Depois, atualize a página.');
  }
};

function configurarPagamentoInternacional(nomePlano) {
  var modal = document.getElementById('modalCheckout');
  if (!modal) return;
  var bloco = document.getElementById('blocoPagamentoInternacional');
  var base = LINKS_PAGAMENTO_INTERNACIONAL[nomePlano];
  if (!base) { if (bloco) bloco.classList.add('hidden'); return; }

  if (!bloco) {
    bloco = document.createElement('div');
    bloco.id = 'blocoPagamentoInternacional';
    bloco.className = 'space-y-1.5 border-t border-slate-100 pt-4';
    bloco.innerHTML =
      '<p class="text-[11px] text-slate-500 text-center">Fora do Brasil? Pague com cartão de crédito:</p>' +
      '<a id="linkPagamentoInternacional" target="_blank" rel="noopener noreferrer" class="block w-full text-center bg-slate-900 hover:bg-slate-800 text-white font-semibold py-3 rounded-xl text-sm transition">Pagar com cartão (internacional)</a>';
    var confirmar = modal.querySelector('button.bg-emerald-600');
    if (confirmar && confirmar.parentNode) {
      confirmar.parentNode.insertBefore(bloco, confirmar);
    } else {
      (modal.firstElementChild || modal).appendChild(bloco);
    }
  }

  var url = base;
  var email = (typeof usuarioAtual !== 'undefined' && usuarioAtual && usuarioAtual.email) ? usuarioAtual.email : '';
  if (email && /stripe\.com/.test(base)) {
    url += (base.indexOf('?') === -1 ? '?' : '&') + 'prefilled_email=' + encodeURIComponent(email);
  }
  bloco.classList.remove('hidden');
  var link = bloco.querySelector('#linkPagamentoInternacional');
  if (link) link.href = url;
}

function ajustarTelaCheckout(modo) {
  checkoutAtual.modo = modo;
  var status = document.getElementById('statusPagamentoAuto');
  var txtBotao = document.getElementById('txtBtnConfirmarPix');
  var instrucao = document.getElementById('txtInstrucaoPix');
  if (status) { status.classList.toggle('hidden', modo !== 'automatico'); status.classList.toggle('flex', modo === 'automatico'); }
  if (txtBotao) txtBotao.innerText = modo === 'automatico' ? 'Paguei e não liberou? Avise no WhatsApp' : 'Já realizei o pagamento via Pix';
  if (instrucao) instrucao.innerText = modo === 'automatico'
    ? 'Abra o app do seu banco e escaneie a imagem acima ou use o Pix Copia e Cola abaixo. O plano é liberado na hora.'
    : 'Abra o app do seu banco e escaneie a imagem acima ou use o Pix Copia e Cola abaixo.';
  var botao = document.querySelector('#modalCheckout button.bg-emerald-600');
  if (botao) {
    botao.classList.toggle('!bg-white', modo === 'automatico');
    botao.classList.toggle('!text-emerald-700', modo === 'automatico');
    botao.classList.toggle('border', modo === 'automatico');
    botao.classList.toggle('border-emerald-200', modo === 'automatico');
    botao.classList.toggle('!shadow-none', modo === 'automatico');
  }
}

function pararVigia() {
  if (vigiaPagamento) { clearInterval(vigiaPagamento); vigiaPagamento = null; }
}

// Pergunta ao banco de dados, a cada 4 segundos, se o Mercado Pago já confirmou o Pix
function vigiarPagamento(pagamentoId) {
  pararVigia();
  var tentativas = 0;
  vigiaPagamento = setInterval(async function () {
    tentativas++;
    if (tentativas > 225) { pararVigia(); return; } // para depois de ~15 minutos
    try {
      var r = await _supabase.from('pp_pagamentos').select('status').eq('id', pagamentoId).maybeSingle();
      if (r.error || !r.data) return;
      if (r.data.status === 'aprovado') {
        pararVigia();
        await carregarAssinatura();
        atualizarBadgeSessao();
        document.getElementById('checkoutPagamento').classList.add('hidden');
        document.getElementById('checkoutSucesso').classList.remove('hidden');
        if (typeof filtrarPropostas === 'function') filtrarPropostas();
      } else if (r.data.status === 'recusado' || r.data.status === 'expirado') {
        pararVigia();
        alert('O pagamento não foi concluído. Gere um novo Pix e tente de novo.');
      }
    } catch (e) { /* tenta de novo na próxima volta */ }
  }, 4000);
}

async function iniciarPixAutomatico(nomePlano) {
  var resposta = await _supabase.functions.invoke('criar-pix', { body: { plano: CODIGO_PLANO[nomePlano] } });
  if (resposta.error || !resposta.data || !resposta.data.qr_code) throw resposta.error || new Error('Sem QR Code');
  checkoutAtual.pagamentoId = resposta.data.id;
  mostrarCodigoPix(resposta.data.qr_code, resposta.data.qr_code_base64);
  ajustarTelaCheckout('automatico');
  vigiarPagamento(resposta.data.id);
}

window.fecharCheckout = function () {
  pararVigia();
  fecharModal('modalCheckout');
};

// No modo demonstração, em vez de sair na hora, explica e oferece criar a conta
window.irParaCadastro = function () {
  try { sessionStorage.setItem('ppAbrirCadastro', '1'); } catch (e) { /* ignora */ }
  if (typeof executarLogout === 'function') executarLogout();
  else window.location.reload();
};

window.abrirModalCheckout = function (nomePlano, valor) {
  if (typeof ehModoDemo !== 'undefined' && ehModoDemo) {
    abrirModal('modalDemo');
    return;
  }

  var valNum = Number(String(valor).replace(',', '.'));
  if (!isFinite(valNum) || valNum <= 0) {
    alert('Valor do plano inválido.');
    return;
  }

  checkoutAtual = { plano: nomePlano, valor: valNum, modo: 'manual', pagamentoId: null };
  var elNome = document.getElementById('txtPlanoCheckout');
  var elVal = document.getElementById('txtValorCheckout');
  if (elNome) elNome.innerText = 'Assinar ' + nomePlano;
  if (elVal) elVal.innerText = 'R$ ' + valNum.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  document.getElementById('checkoutPagamento').classList.remove('hidden');
  document.getElementById('checkoutSucesso').classList.add('hidden');
  var container = document.getElementById('qrCodePixContainer');
  if (container) container.innerHTML = '<span class="text-xs text-slate-400">Gerando QR Code...</span>';
  var input = document.getElementById('inputPixCopiaCola');
  if (input) input.value = '';

  configurarPagamentoInternacional(nomePlano);
  abrirModal('modalCheckout');

  (async function () {
    if (PAGAMENTO_AUTOMATICO && CODIGO_PLANO[nomePlano]) {
      try {
        await iniciarPixAutomatico(nomePlano);
        return;
      } catch (e) {
        console.warn('Pix automático indisponível, usando o modo manual.', e);
      }
    }
    ajustarTelaCheckout('manual');
    window.gerarQRCodePixModal(valNum, nomePlano);
  })();
};
