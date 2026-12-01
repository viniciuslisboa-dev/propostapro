/* =========================================================================
   documento.js — O documento da proposta (prévia, PDF, impressão e envio)

   Visual editorial, inspirado no relatório do Prumo: títulos com serifa,
   faixa decorativa, seções numeradas, tabela de itens, total em destaque,
   condições de pagamento, Pix com QR Code e espaço para o aceite.

   Funções usadas pelo resto do sistema:
   - montarDocumentoProposta(p)   cria a folha (um elemento <article>)
   - renderizarPrevia(area, p)    mostra a folha encolhida para caber na tela
   - gerarPDF(id)                 baixa o PDF
   - imprimirProposta(id)         abre a janela de impressão
   - compartilharProposta(id)     envia o PDF (WhatsApp, e-mail...) no celular
   - calcularTotais(p)            subtotal, desconto e total
   ========================================================================= */

const LARGURA_DOC = 794; // largura de uma folha A4 na tela (em pixels)

// Cores que a pessoa pode escolher para o documento (Meu Perfil)
const PALETAS_DOC = {
  classico: { nome: 'Clássico', acento: '#96692E', claro: '#EFE2CB', escuro: '#7A5422', tinta: '#1F1B16', tinta2: '#4F483E', cinza: '#7A7266', linha: '#E6DDCF', suave: '#FAF7F1' },
  azulejo: { nome: 'Azulejo', acento: '#24457A', claro: '#DCE4F2', escuro: '#18325B', tinta: '#14213D', tinta2: '#3D4A63', cinza: '#6B7489', linha: '#DDE3EE', suave: '#F5F7FB' },
  esmeralda: { nome: 'Esmeralda', acento: '#2E6A4E', claro: '#D7EADF', escuro: '#204D38', tinta: '#16241D', tinta2: '#3F5248', cinza: '#6A7A71', linha: '#DCE7E0', suave: '#F4F8F5' },
  vinho: { nome: 'Vinho', acento: '#8A2E3B', claro: '#F1DADD', escuro: '#6A202B', tinta: '#24161A', tinta2: '#56434A', cinza: '#7D6C71', linha: '#EBDDE0', suave: '#FBF6F6' },
  indigo: { nome: 'Índigo', acento: '#4F46E5', claro: '#E0E7FF', escuro: '#3730A3', tinta: '#111827', tinta2: '#374151', cinza: '#6B7280', linha: '#E3E6F3', suave: '#F7F8FE' },
  grafite: { nome: 'Grafite', acento: '#3F3F46', claro: '#E4E4E7', escuro: '#27272A', tinta: '#18181B', tinta2: '#3F3F46', cinza: '#71717A', linha: '#E4E4E7', suave: '#F7F7F8' }
};

const TIPOS_PAGAMENTO = ['avista', '50_50', 'entrada_parcelas', 'parcelado', 'personalizado'];

/* ===================== IDIOMA DO DOCUMENTO ===================== */
// O documento é escrito direto no idioma escolhido (assim os dados do cliente nunca são "traduzidos" por engano)
function idiomaDoc() {
  const l = String(document.documentElement.lang || 'pt').slice(0, 2);
  return (l === 'en' || l === 'es') ? l : 'pt';
}
function tr(pt, en, es) {
  const l = idiomaDoc();
  return l === 'en' ? en : (l === 'es' ? es : pt);
}
function localeDoc() {
  return { pt: 'pt-BR', en: 'en-US', es: 'es-ES' }[idiomaDoc()];
}
function moedaDoc(v) {
  return (Number(v) || 0).toLocaleString(localeDoc(), { style: 'currency', currency: 'BRL' });
}
function dataDoc(d) {
  const dt = d instanceof Date ? d : new Date(d);
  if (isNaN(dt)) return '';
  return dt.toLocaleDateString(localeDoc(), { day: '2-digit', month: '2-digit', year: 'numeric' });
}
function dataExtensaDoc(d) {
  const dt = d instanceof Date ? d : new Date(d);
  if (isNaN(dt)) return '';
  return dt.toLocaleDateString(localeDoc(), { day: 'numeric', month: 'long', year: 'numeric' });
}

/* ===================== CÁLCULOS ===================== */
function arred(v) { return Math.round((Number(v) || 0) * 100) / 100; }

// Itens da proposta. Propostas antigas (sem itens) viram um item só, com o título e o valor.
function itensDaProposta(p) {
  const lista = Array.isArray(p.itens) ? p.itens : [];
  const validos = lista
    .map(i => ({
      descricao: String(i.descricao || '').trim(),
      quantidade: Number(i.quantidade) > 0 ? Number(i.quantidade) : 1,
      valor_unitario: Number(i.valor_unitario) || 0
    }))
    .filter(i => i.descricao || i.valor_unitario);
  if (validos.length) return validos;
  return [{ descricao: p.titulo || tr('Serviço', 'Service', 'Servicio'), quantidade: 1, valor_unitario: Number(p.valor) || 0 }];
}

function calcularTotais(p) {
  const itens = itensDaProposta(p);
  const subtotal = arred(itens.reduce((s, i) => s + i.quantidade * i.valor_unitario, 0));
  let desconto = Number(p.desconto) || 0;
  if (p.desconto_tipo === 'percentual') desconto = subtotal * Math.min(Math.max(desconto, 0), 100) / 100;
  desconto = arred(Math.min(Math.max(desconto, 0), subtotal));
  return { itens, subtotal, desconto, total: arred(subtotal - desconto) };
}

// Data de criação (nunca muda) e data de validade
function dataCriacao(p) {
  if (p.criado_em) {
    const d = new Date(p.criado_em);
    if (!isNaN(d)) return d;
  }
  // Propostas antigas do modo demonstração: o id é a data de criação em milissegundos
  if (Number(p.id) > 1e12) return new Date(Number(p.id));
  return new Date();
}
function dataValidade(p) {
  const d = new Date(dataCriacao(p));
  d.setDate(d.getDate() + (Number(p.validade_dias) || 15));
  return d;
}
function propostaVencida(p) {
  if (p.status === 'Aprovada' || p.status === 'Recusada') return false;
  const fim = dataValidade(p);
  fim.setHours(23, 59, 59, 999);
  return fim < new Date();
}
function numeroProposta(p) {
  const n = Number(p.numero) || Number(p.id) || 0;
  const curto = n > 1e9 ? n % 10000 : n;
  return String(curto).padStart(4, '0');
}

// Condições de pagamento em texto, mais o valor que vai no Pix
function descreverPagamento(p, total) {
  const pg = p.pagamento || {};
  const tipo = TIPOS_PAGAMENTO.includes(pg.tipo) ? pg.tipo : 'avista';
  const parcelas = Math.min(Math.max(parseInt(pg.parcelas, 10) || 2, 1), 48);
  const entradaPct = Math.min(Math.max(Number(pg.entrada_pct) || 30, 1), 99);

  if (tipo === '50_50') {
    const metade = arred(total / 2);
    return {
      titulo: tr('50% na aprovação + 50% na entrega', '50% on approval + 50% on delivery', '50% al aprobar + 50% en la entrega'),
      detalhe: tr('2 pagamentos de ', '2 payments of ', '2 pagos de ') + moedaDoc(metade),
      valorPix: metade, rotuloPix: tr('Pix da entrada (50%)', 'Down payment via Pix (50%)', 'Pix de la entrada (50%)')
    };
  }
  if (tipo === 'entrada_parcelas') {
    const entrada = arred(total * entradaPct / 100);
    const resto = arred(total - entrada);
    const parcela = arred(resto / parcelas);
    return {
      titulo: tr('Entrada de ', 'Down payment of ', 'Entrada de ') + moedaDoc(entrada) + ' (' + entradaPct + '%) + ' + parcelas + '× ' + moedaDoc(parcela),
      detalhe: tr('Entrada na aprovação e o restante em ', 'Down payment on approval, the rest in ', 'Entrada al aprobar y el resto en ') + parcelas +
        (parcelas === 1 ? tr(' parcela mensal', ' monthly installment', ' cuota mensual') : tr(' parcelas mensais', ' monthly installments', ' cuotas mensuales')),
      valorPix: entrada, rotuloPix: tr('Pix da entrada', 'Down payment via Pix', 'Pix de la entrada')
    };
  }
  if (tipo === 'parcelado') {
    const parcela = arred(total / parcelas);
    return {
      titulo: parcelas + '× ' + moedaDoc(parcela) + tr(' sem entrada', ' with no down payment', ' sin entrada'),
      detalhe: tr('Parcelas mensais, a primeira na aprovação', 'Monthly installments, the first on approval', 'Cuotas mensuales, la primera al aprobar'),
      valorPix: parcela, rotuloPix: tr('Pix da 1ª parcela', 'First installment via Pix', 'Pix de la 1ª cuota')
    };
  }
  if (tipo === 'personalizado') {
    return {
      titulo: String(pg.texto || '').trim() || tr('A combinar', 'To be agreed', 'A convenir'),
      detalhe: '', valorPix: null, rotuloPix: tr('Pague com Pix', 'Pay with Pix', 'Paga con Pix')
    };
  }
  return {
    titulo: tr('À vista', 'Single payment', 'Al contado') + ' — ' + moedaDoc(total),
    detalhe: tr('Pagamento integral na aprovação', 'Full payment on approval', 'Pago total al aprobar'),
    valorPix: total, rotuloPix: tr('Pague com Pix', 'Pay with Pix', 'Paga con Pix')
  };
}

/* ===================== PIX DO PRESTADOR (QR CODE NO DOCUMENTO) ===================== */
// Deixa a chave no formato que o Banco Central pede. Se não der para ter certeza, devolve '' (aí só mostramos a chave em texto).
function normalizarChavePix(chave, tipo) {
  const c = String(chave || '').trim();
  if (!c) return '';
  const digitos = c.replace(/\D/g, '');
  if (tipo === 'email') return c.toLowerCase();
  if (tipo === 'aleatoria') return c.toLowerCase();
  if (tipo === 'cpf' || tipo === 'cnpj') return digitos;
  if (tipo === 'telefone') {
    if (c.startsWith('+')) return '+' + digitos;
    return (digitos.length >= 12 && digitos.startsWith('55')) ? '+' + digitos : '+55' + digitos;
  }
  // Sem tipo definido (cadastros antigos): adivinha só quando não há dúvida
  if (c.includes('@')) return c.toLowerCase();
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(c)) return c.toLowerCase();
  if (c.startsWith('+')) return '+' + digitos;
  if (/[()]/.test(c)) return '+55' + digitos;
  if (digitos.length === 14) return digitos;
  return '';
}

function payloadPixDoc(chave, nome, cidade, valor) {
  if (typeof campoPix !== 'function' || typeof calcularCRC16Pix !== 'function') return '';
  const limpar = (t, max) => String(t || '').toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Z0-9 ]/g, '').substring(0, max).trim();
  const conta = campoPix('00', 'br.gov.bcb.pix') + campoPix('01', chave);
  let payload = campoPix('00', '01') + campoPix('26', conta) + campoPix('52', '0000') + campoPix('53', '986');
  if (valor && valor > 0) payload += campoPix('54', Number(valor).toFixed(2));
  payload += campoPix('58', 'BR') + campoPix('59', limpar(nome, 25) || 'PRESTADOR') +
    campoPix('60', limpar(cidade, 15) || 'BRASIL') + campoPix('62', campoPix('05', '***')) + '6304';
  return payload + calcularCRC16Pix(payload);
}

function imagemQRCode(texto) {
  if (!texto || typeof QRCode === 'undefined') return '';
  try {
    const tmp = document.createElement('div');
    new QRCode(tmp, { text: texto, width: 220, height: 220, colorDark: '#111111', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.M });
    const canvas = tmp.querySelector('canvas');
    if (canvas) return canvas.toDataURL('image/png');
    const img = tmp.querySelector('img');
    return img ? img.src : '';
  } catch (e) {
    console.error(e);
    return '';
  }
}

/* ===================== PEDAÇOS DO DOCUMENTO ===================== */
function faixaDecorativa(cor) {
  let s = '';
  for (let x = 0, i = 0; x < 682; x += 14, i++) {
    const c = x + 7;
    s += i % 2
      ? `<path d="M${c} 2.2L${c + 3.8} 6L${c} 9.8L${c - 3.8} 6Z" fill="none" stroke="${cor}" stroke-width="1"/>`
      : `<path d="M${c} 1.5L${c + 4.5} 6L${c} 10.5L${c - 4.5} 6Z" fill="${cor}"/>`;
  }
  return `<svg class="doc-faixa" viewBox="0 0 682 12" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">` +
    `<line x1="0" y1="0.5" x2="682" y2="0.5" stroke="${cor}" stroke-width="1" opacity=".5"/>` + s +
    `<line x1="0" y1="11.5" x2="682" y2="11.5" stroke="${cor}" stroke-width="1" opacity=".5"/></svg>`;
}

// "- item" vira lista com marcador; linhas que terminam com ":" viram subtítulo; o resto vira parágrafo
function escopoHTML(texto) {
  const linhas = String(texto || '').split(/\r?\n/);
  const partes = [];
  let lista = [];
  const fecharLista = () => {
    if (lista.length) partes.push('<ul class="doc-lista">' + lista.map(l => `<li>${esc(l)}</li>`).join('') + '</ul>');
    lista = [];
  };
  linhas.forEach(bruta => {
    const linha = bruta.trim();
    const m = linha.match(/^(?:[-•*–—]\s*|\d+[.)]\s+)(.+)$/);
    if (m && m[1]) { lista.push(m[1]); return; }
    fecharLista();
    if (!linha) return;
    if (/:$/.test(linha)) partes.push(`<p class="doc-subtitulo">${esc(linha)}</p>`);
    else partes.push(`<p class="doc-paragrafo">${esc(linha)}</p>`);
  });
  fecharLista();
  return partes.join('') || `<p class="doc-paragrafo">${tr('Escopo a definir.', 'Scope to be defined.', 'Alcance por definir.')}</p>`;
}

function juntar(lista, sep) { return lista.filter(Boolean).join(sep); }

/* ===================== A FOLHA COMPLETA ===================== */
function montarDocumentoProposta(p, opcoes) {
  opcoes = opcoes || {};
  const empresa = (typeof perfilEmpresa !== 'undefined' && perfilEmpresa) ? perfilEmpresa : {};
  const pro = (typeof ehPro !== 'undefined') && !!ehPro;
  const pal = PALETAS_DOC[empresa.cor_documento] || PALETAS_DOC.classico;
  const { itens, subtotal, desconto, total } = calcularTotais(p);
  const pg = descreverPagamento(p, total);
  const criado = dataCriacao(p);
  const valido = dataValidade(p);
  const nomeEmpresa = empresa.nome_comercial || tr('Sua empresa', 'Your company', 'Tu empresa');
  const cliente = p.cliente_nome || tr('Cliente', 'Client', 'Cliente');
  const numero = numeroProposta(p);

  const art = document.createElement('article');
  art.className = 'doc';
  art.setAttribute('translate', 'no');
  [['--doc-acento', pal.acento], ['--doc-acento-claro', pal.claro], ['--doc-acento-escuro', pal.escuro], ['--doc-tinta', pal.tinta],
   ['--doc-tinta-2', pal.tinta2], ['--doc-cinza', pal.cinza], ['--doc-linha', pal.linha], ['--doc-suave', pal.suave]]
    .forEach(([k, v]) => art.style.setProperty(k, v));

  // Cabeçalho: logotipo (PRO) ou monograma com a inicial
  const inicial = esc((nomeEmpresa.trim()[0] || 'P').toUpperCase());
  const marca = (pro && empresa.logo_url)
    ? `<img class="doc-logo" src="${esc(empresa.logo_url)}" alt="">`
    : `<div class="doc-monograma">${inicial}</div>`;
  const infoEmissor = juntar([
    empresa.documento ? tr('CNPJ/CPF ', 'Tax ID ', 'ID fiscal ') + esc(empresa.documento) : '',
    esc(empresa.telefone), esc(empresa.email_contato), esc(empresa.cidade)
  ], ' · ');

  const linhasItens = itens.map((i, n) => `
      <tr>
        <td class="item-n">${String(n + 1).padStart(2, '0')}</td>
        <td>${esc(i.descricao) || '—'}</td>
        <td class="qtd">${i.quantidade.toLocaleString(localeDoc())}</td>
        <td class="num">${moedaDoc(i.valor_unitario)}</td>
        <td class="num"><strong>${moedaDoc(i.quantidade * i.valor_unitario)}</strong></td>
      </tr>`).join('');

  const rotuloDesconto = p.desconto_tipo === 'percentual'
    ? tr('Desconto', 'Discount', 'Descuento') + ' (' + (Number(p.desconto) || 0).toLocaleString(localeDoc()) + '%)'
    : tr('Desconto', 'Discount', 'Descuento');

  // Pix do prestador com QR Code (quando a chave está num formato seguro)
  let blocoPix = '';
  if (empresa.chave_pix) {
    const chaveNormal = normalizarChavePix(empresa.chave_pix, empresa.chave_pix_tipo);
    const qr = chaveNormal ? imagemQRCode(payloadPixDoc(chaveNormal, nomeEmpresa, empresa.cidade, pg.valorPix)) : '';
    blocoPix = `
      <div class="doc-pix doc-evitar">
        ${qr ? `<div class="doc-pix-qr"><img src="${qr}" alt=""></div>` : ''}
        <div>
          <p class="doc-rotulo">${esc(pg.rotuloPix)}</p>
          <p class="doc-pix-titulo">${pg.valorPix ? moedaDoc(pg.valorPix) : tr('Valor combinado', 'Agreed amount', 'Valor acordado')}</p>
          <p class="doc-pix-linha">${tr('Chave Pix: ', 'Pix key: ', 'Clave Pix: ')}<strong>${esc(empresa.chave_pix)}</strong></p>
          <p class="doc-pix-linha">${qr
            ? tr('Abra o app do banco, escolha Pix e escaneie o código.', 'Open your banking app, choose Pix and scan the code.', 'Abre la app del banco, elige Pix y escanea el código.')
            : tr('Use a chave acima no app do seu banco.', 'Use the key above in your banking app.', 'Usa la clave de arriba en la app de tu banco.')}</p>
        </div>
      </div>`;
  }

  const contatoCliente = juntar([
    p.cliente_documento ? tr('CNPJ/CPF ', 'Tax ID ', 'ID fiscal ') + esc(p.cliente_documento) : '',
    esc(p.cliente_email), esc(p.cliente_telefone)
  ], '<br>');

  let numSecao = 0;
  const proximaSecao = () => String(++numSecao).padStart(2, '0');

  const marcaDagua = pro ? '' : `<div class="doc-marca-dagua" aria-hidden="true">${[480, 1505, 2530, 3555, 4580]
    .map(t => `<span style="top:${t}px">${tr('PropostaPro · versão gratuita', 'PropostaPro · free version', 'PropostaPro · versión gratuita')}</span>`).join('')}</div>`;

  art.innerHTML = `
    ${marcaDagua}
    <div class="doc-conteudo">
      <header class="doc-cabeca">
        <div class="doc-emissor">
          ${marca}
          <div style="min-width:0">
            <div class="doc-emissor-nome">${esc(nomeEmpresa)}</div>
            ${infoEmissor ? `<div class="doc-emissor-info">${infoEmissor}</div>` : ''}
          </div>
        </div>
        <div class="doc-ident">
          <span class="doc-rotulo">${tr('Proposta comercial', 'Business proposal', 'Propuesta comercial')}</span>
          <span class="doc-numero">Nº ${numero}</span>
          <div class="doc-datas">
            ${tr('Emitida em ', 'Issued on ', 'Emitida el ')}${dataDoc(criado)}<br>
            ${tr('Válida até ', 'Valid until ', 'Válida hasta ')}${dataDoc(valido)}
          </div>
        </div>
      </header>
      ${faixaDecorativa(pal.acento)}

      <section class="doc-abertura">
        <p class="doc-sobretitulo">${tr('Preparada para ', 'Prepared for ', 'Preparada para ')}${esc(cliente)}</p>
        <h1 class="doc-titulo">${esc(p.titulo) || tr('Proposta de serviços', 'Service proposal', 'Propuesta de servicios')}</h1>
        <p class="doc-intro">${tr(
          'Apresentamos a seguir a nossa proposta, com o escopo do trabalho, o investimento e as condições para a sua aprovação. Ficamos à disposição para qualquer ajuste.',
          'Below is our proposal, with the scope of work, the investment and the terms for your approval. We are happy to make any adjustments.',
          'A continuación presentamos nuestra propuesta, con el alcance del trabajo, la inversión y las condiciones para su aprobación. Quedamos a disposición para cualquier ajuste.')}</p>
      </section>

      <div class="doc-partes">
        <div class="doc-parte doc-evitar">
          <span class="doc-rotulo">${tr('Cliente', 'Client', 'Cliente')}</span>
          <p class="doc-parte-nome">${esc(cliente)}</p>
          ${contatoCliente ? `<p class="doc-parte-linha">${contatoCliente}</p>` : ''}
        </div>
        <div class="doc-parte doc-evitar">
          <span class="doc-rotulo">${tr('Prestador', 'Provider', 'Proveedor')}</span>
          <p class="doc-parte-nome">${esc(nomeEmpresa)}</p>
          <p class="doc-parte-linha">${juntar([
            empresa.documento ? tr('CNPJ/CPF ', 'Tax ID ', 'ID fiscal ') + esc(empresa.documento) : '',
            esc(empresa.email_contato), esc(empresa.telefone)], '<br>') || tr('Contato a informar', 'Contact to be provided', 'Contacto por informar')}</p>
        </div>
      </div>

      <section class="doc-secao">
        <h2 class="doc-secao-titulo"><span class="doc-secao-num">${proximaSecao()}</span>${tr('Escopo dos serviços', 'Scope of services', 'Alcance de los servicios')}</h2>
        ${escopoHTML(p.descricao)}
      </section>

      <section class="doc-secao">
        <h2 class="doc-secao-titulo"><span class="doc-secao-num">${proximaSecao()}</span>${tr('Investimento', 'Investment', 'Inversión')}</h2>
        <table class="doc-tabela">
          <thead><tr>
            <th class="item-n">#</th>
            <th>${tr('Descrição', 'Description', 'Descripción')}</th>
            <th class="qtd">${tr('Qtd.', 'Qty.', 'Cant.')}</th>
            <th class="num">${tr('Valor unitário', 'Unit price', 'Precio unitario')}</th>
            <th class="num">${tr('Total', 'Total', 'Total')}</th>
          </tr></thead>
          <tbody>${linhasItens}</tbody>
        </table>
        <div class="doc-totais doc-evitar">
          <div class="doc-totais-caixa">
            ${desconto > 0 ? `
              <div class="doc-totais-linha"><span>${tr('Subtotal', 'Subtotal', 'Subtotal')}</span><span>${moedaDoc(subtotal)}</span></div>
              <div class="doc-totais-linha desconto"><span>${rotuloDesconto}</span><span>− ${moedaDoc(desconto)}</span></div>` : ''}
            <div class="doc-total-final"><span>${tr('Total da proposta', 'Proposal total', 'Total de la propuesta')}</span><strong>${moedaDoc(total)}</strong></div>
          </div>
        </div>
      </section>

      <section class="doc-secao">
        <h2 class="doc-secao-titulo"><span class="doc-secao-num">${proximaSecao()}</span>${tr('Condições', 'Terms', 'Condiciones')}</h2>
        <div class="doc-condicoes">
          <div class="doc-condicao doc-evitar">
            <span class="doc-rotulo">${tr('Pagamento', 'Payment', 'Pago')}</span>
            <p class="doc-condicao-valor">${esc(pg.titulo)}</p>
            ${pg.detalhe ? `<p class="doc-condicao-detalhe">${esc(pg.detalhe)}</p>` : ''}
          </div>
          <div class="doc-condicao doc-evitar">
            <span class="doc-rotulo">${tr('Prazo de entrega', 'Delivery time', 'Plazo de entrega')}</span>
            <p class="doc-condicao-valor">${esc(p.prazo_entrega) || tr('A combinar', 'To be agreed', 'A convenir')}</p>
            <p class="doc-condicao-detalhe">${tr('Contado a partir da aprovação', 'Counted from approval', 'Contado desde la aprobación')}</p>
          </div>
          <div class="doc-condicao doc-evitar">
            <span class="doc-rotulo">${tr('Validade', 'Validity', 'Validez')}</span>
            <p class="doc-condicao-valor">${Number(p.validade_dias) || 15} ${tr('dias', 'days', 'días')}</p>
            <p class="doc-condicao-detalhe">${tr('Até ', 'Until ', 'Hasta ')}${dataDoc(valido)}</p>
          </div>
        </div>
        ${blocoPix}
      </section>

      ${String(p.observacoes || '').trim() ? `
      <section class="doc-secao doc-evitar">
        <h2 class="doc-secao-titulo"><span class="doc-secao-num">${proximaSecao()}</span>${tr('Observações', 'Notes', 'Observaciones')}</h2>
        <div class="doc-obs">${esc(String(p.observacoes).trim())}</div>
      </section>` : ''}

      <section class="doc-aceite doc-evitar">
        <h3 style="font-size:19px;margin-bottom:6px">${tr('De acordo', 'Agreement', 'Conformidad')}</h3>
        <p class="doc-aceite-texto">${tr(
          'Ao assinar, as partes concordam com o escopo, o investimento e as condições descritos nesta proposta.',
          'By signing, both parties agree to the scope, investment and terms described in this proposal.',
          'Al firmar, las partes aceptan el alcance, la inversión y las condiciones descritos en esta propuesta.')}</p>
        <div class="doc-assinaturas">
          <div class="doc-assinatura"><strong>${esc(nomeEmpresa)}</strong><span>${tr('Prestador', 'Provider', 'Proveedor')}</span></div>
          <div class="doc-assinatura"><strong>${esc(cliente)}</strong><span>${tr('Cliente', 'Client', 'Cliente')}</span></div>
        </div>
        <p class="doc-local">${tr('Local e data', 'Place and date', 'Lugar y fecha')}: ${esc(empresa.cidade || '')}${empresa.cidade ? ', ' : ''}______ / ______ / __________</p>
      </section>

      ${pro ? '' : `
      <div class="doc-rodape">
        <span>${tr('Proposta', 'Proposal', 'Propuesta')} Nº ${numero} · ${dataExtensaDoc(criado)}</span>
        <span>${tr('Criada com PropostaPro', 'Made with PropostaPro', 'Creada con PropostaPro')}</span>
      </div>`}
    </div>`;

  return art;
}

/* ===================== PRÉVIA NA TELA ===================== */
function ajustarPrevia(caixa) {
  const doc = caixa && caixa.firstElementChild;
  const pai = caixa && caixa.parentElement;
  if (!doc || !pai) return;
  const estilo = getComputedStyle(pai);
  const disponivel = pai.clientWidth - parseFloat(estilo.paddingLeft) - parseFloat(estilo.paddingRight);
  if (!disponivel) return;
  const escala = Math.min(1, disponivel / LARGURA_DOC);
  doc.style.transform = 'scale(' + escala + ')';
  caixa.style.width = (LARGURA_DOC * escala) + 'px';
  caixa.style.height = (doc.offsetHeight * escala) + 'px';
}

function renderizarPrevia(area, p) {
  if (!area) return;
  area.innerHTML = '';
  const caixa = document.createElement('div');
  caixa.className = 'previa-caixa';
  caixa.appendChild(montarDocumentoProposta(p));
  area.appendChild(caixa);
  caixa.querySelectorAll('img').forEach(img => img.addEventListener('load', () => ajustarPrevia(caixa)));
  ajustarPrevia(caixa);
  requestAnimationFrame(() => ajustarPrevia(caixa));
}

window.addEventListener('resize', () => document.querySelectorAll('.previa-caixa').forEach(ajustarPrevia));

/* ===================== PDF ===================== */
function nomeArquivoPDF(p) {
  const limpar = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  return `${tr('Proposta', 'Proposal', 'Propuesta')}_${numeroProposta(p)}_${limpar(p.cliente_nome) || 'Cliente'}.pdf`;
}

function buscarProposta(id) {
  if (id === 'exemplo' && typeof propostaExemplo === 'function') return propostaExemplo();
  return (propostasGuardadas || []).find(item => item.id === id);
}

async function prepararPdf(p) {
  if (typeof html2pdf === 'undefined') throw new Error('Gerador de PDF não carregou');
  try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch (e) { /* segue */ }

  const elemento = montarDocumentoProposta(p);
  const opcoes = {
    margin: [12, 0, 14, 0],
    filename: nomeArquivoPDF(p),
    image: { type: 'jpeg', quality: 0.96 },
    html2canvas: {
      scale: window.innerWidth < 800 ? 1.7 : 2,
      useCORS: true, backgroundColor: '#ffffff', scrollX: 0, scrollY: 0,
      windowWidth: LARGURA_DOC
    },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    pagebreak: { mode: ['css', 'legacy'], avoid: ['.doc-evitar', 'tr', 'li', '.doc-subtitulo', '.doc-paragrafo'] }
  };

  const pdf = await html2pdf().set(opcoes).from(elemento).toPdf().get('pdf');

  // Rodapé em todas as páginas: número da proposta e "Página X de Y"
  const empresa = (typeof perfilEmpresa !== 'undefined' && perfilEmpresa) ? perfilEmpresa : {};
  const total = pdf.internal.getNumberOfPages();
  const esquerda = tr('Proposta', 'Proposal', 'Propuesta') + ' Nº ' + numeroProposta(p) + (empresa.nome_comercial ? ' · ' + empresa.nome_comercial : '');
  for (let i = 1; i <= total; i++) {
    pdf.setPage(i);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7.5);
    pdf.setTextColor(122, 114, 102);
    pdf.text(esquerda, 14.8, 289.5);
    pdf.text(tr('Página ', 'Page ', 'Página ') + i + tr(' de ', ' of ', ' de ') + total, 195.2, 289.5, { align: 'right' });
  }
  return pdf;
}

async function gerarPDF(id) {
  const p = buscarProposta(id);
  if (!p) return;
  avisar(tr('Gerando o PDF...', 'Creating the PDF...', 'Generando el PDF...'));
  try {
    const pdf = await prepararPdf(p);
    pdf.save(nomeArquivoPDF(p));
    avisar(tr('PDF baixado!', 'PDF downloaded!', '¡PDF descargado!'));
  } catch (e) {
    console.error(e);
    avisar(tr('Não foi possível gerar o PDF. Tente de novo ou use Imprimir.', 'Could not create the PDF. Try again or use Print.', 'No se pudo generar el PDF. Inténtalo de nuevo o usa Imprimir.'), true);
  }
}

// Impressão: o texto sai nítido (dá para escolher "Salvar como PDF" na janela de impressão)
function imprimirProposta(id) {
  const p = buscarProposta(id);
  if (!p) return;
  let area = document.getElementById('areaImpressao');
  if (!area) {
    area = document.createElement('div');
    area.id = 'areaImpressao';
    document.body.appendChild(area);
  }
  area.innerHTML = '';
  area.appendChild(montarDocumentoProposta(p));
  const tituloAntigo = document.title;
  document.title = nomeArquivoPDF(p).replace(/\.pdf$/, '');
  setTimeout(() => {
    window.print();
    setTimeout(() => { document.title = tituloAntigo; }, 800);
  }, 150);
}

function linkWhatsApp(telefone, texto) {
  let d = String(telefone || '').replace(/\D/g, '');
  if (d && d.length <= 11) d = '55' + d;
  return 'https://wa.me/' + (d || '') + '?text=' + encodeURIComponent(texto);
}

function mensagemEnvio(p) {
  const { total } = calcularTotais(p);
  return tr(
    `Olá, ${p.cliente_nome || ''}! Segue a proposta "${p.titulo || ''}" no valor de ${moedaDoc(total)}, válida até ${dataDoc(dataValidade(p))}. Fico à disposição para qualquer dúvida.`,
    `Hello, ${p.cliente_nome || ''}! Here is the proposal "${p.titulo || ''}" for ${moedaDoc(total)}, valid until ${dataDoc(dataValidade(p))}. Let me know if you have any questions.`,
    `¡Hola, ${p.cliente_nome || ''}! Te envío la propuesta "${p.titulo || ''}" por ${moedaDoc(total)}, válida hasta ${dataDoc(dataValidade(p))}. Quedo a disposición para cualquier duda.`
  );
}

// No celular abre a janela de compartilhar com o PDF anexado. No computador baixa o PDF e abre o WhatsApp com a mensagem.
async function compartilharProposta(id) {
  const p = buscarProposta(id);
  if (!p) return;
  avisar(tr('Preparando o envio...', 'Preparing to send...', 'Preparando el envío...'));
  try {
    const pdf = await prepararPdf(p);
    const nome = nomeArquivoPDF(p);
    const blob = pdf.output('blob');
    let arquivo = null;
    try { arquivo = new File([blob], nome, { type: 'application/pdf' }); } catch (e) { arquivo = null; }

    if (arquivo && navigator.canShare && navigator.canShare({ files: [arquivo] })) {
      try {
        await navigator.share({ files: [arquivo], title: nome, text: mensagemEnvio(p) });
      } catch (e) {
        if (e && e.name !== 'AbortError') throw e;
      }
      return;
    }
    pdf.save(nome);
    avisar(tr('PDF baixado. Anexe o arquivo na conversa do WhatsApp.', 'PDF downloaded. Attach the file in the WhatsApp chat.', 'PDF descargado. Adjunta el archivo en el chat de WhatsApp.'));
    window.open(linkWhatsApp(p.cliente_telefone, mensagemEnvio(p)), '_blank', 'noopener');
  } catch (e) {
    console.error(e);
    avisar(tr('Não foi possível preparar o envio. Tente baixar o PDF.', 'Could not prepare to send. Try downloading the PDF.', 'No se pudo preparar el envío. Intenta descargar el PDF.'), true);
  }
}

/* ===================== AVISO RÁPIDO (TOAST) ===================== */
let temporizadorAviso = null;
function avisar(msg, erro) {
  let t = document.getElementById('toastAviso');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toastAviso';
    t.className = 'toast';
    t.setAttribute('role', 'status');
    document.body.appendChild(t);
  }
  t.textContent = (typeof window.traduzirTexto === 'function') ? window.traduzirTexto(msg) : msg;
  t.classList.toggle('erro', !!erro);
  t.classList.add('visivel');
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => t.classList.remove('visivel'), erro ? 4500 : 2600);
}
