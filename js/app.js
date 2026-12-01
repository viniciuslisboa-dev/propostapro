let usuarioAtual = null;
let perfilEmpresa = null;
let propostasGuardadas = [];
let ehModoDemo = false;

// Se o banco ainda não recebeu a atualização (migração v2), salvamos só os campos antigos
let bancoSemColunasNovas = false;
const CAMPOS_ANTIGOS_PROPOSTA = ['cliente_nome', 'titulo', 'valor', 'descricao', 'validade_dias', 'status'];

// true = usuário com conta real (dados salvos no Supabase). false = modo demonstração (dados só neste navegador)
function usaNuvem() {
  return !!usuarioAtual && !ehModoDemo;
}

// Protege contra texto com < > & " ' digitado pelo usuário
function esc(v) {
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function erroGenerico(e) {
  console.error(e);
  alert('Erro ao salvar. Tente novamente.');
}

// O Supabase avisa assim quando uma coluna nova ainda não existe no banco
function ehErroColunaFaltando(err) {
  const msg = String((err && (err.message || err.details)) || '');
  return (err && err.code === 'PGRST204') || /column .* (does not exist|of .* in the schema cache)|Could not find the .* column/i.test(msg);
}

function somenteCampos(obj, campos) {
  const r = {};
  campos.forEach(c => { if (c in obj) r[c] = obj[c]; });
  return r;
}

async function verificarSessaoAtiva() {
  try {
    const { data: { session } } = await _supabase.auth.getSession();
    if (session) ativarPainelApp(session.user, false);
  } catch (e) {
    console.error(e);
  }
}

async function ativarPainelApp(user, demo = false) {
  usuarioAtual = user;
  ehModoDemo = demo;

  document.getElementById('telaLoginContainer').classList.add('hidden');
  document.getElementById('telaDashboardPrincipal').classList.remove('hidden');
  document.getElementById('telaDashboardPrincipal').classList.add('flex');

  await carregarAssinatura();
  atualizarBadgeSessao();

  await carregarPerfil();
  carregarPropostas();
  if (typeof carregarClientes === 'function') carregarClientes();
  if (typeof carregarTemplates === 'function') carregarTemplates();
}

/* ===================== NAVEGAÇÃO ===================== */

const SECOES = {
  propostas: 'secaoPropostas', clientes: 'secaoClientes', relatorios: 'secaoRelatorios',
  templates: 'secaoTemplates', planos: 'secaoPlanos', perfil: 'secaoPerfil'
};

function alternarAba(aba) {
  if (!SECOES[aba]) aba = 'propostas';
  Object.values(SECOES).forEach(id => {
    const s = document.getElementById(id);
    if (s) s.classList.add('hidden');
  });
  const alvo = document.getElementById(SECOES[aba]);
  if (alvo) alvo.classList.remove('hidden');

  // Marca o item ativo no menu lateral (computador) e na barra de baixo (celular)
  document.querySelectorAll('[data-aba]').forEach(b => {
    const ativo = b.getAttribute('data-aba') === aba ||
      (b.getAttribute('data-aba') === 'mais' && ['templates', 'perfil', 'planos'].includes(aba));
    b.classList.toggle('ativo', ativo);
  });

  if (aba === 'clientes' && typeof carregarClientes === 'function') carregarClientes();
  if (aba === 'relatorios' && typeof carregarRelatorios === 'function') carregarRelatorios();
  if (aba === 'templates' && typeof carregarTemplates === 'function') carregarTemplates();
  if (aba === 'perfil') atualizarPreviaPerfil();
  if (aba === 'planos' && typeof atualizarInfoPlanos === 'function') atualizarInfoPlanos();

  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
}

function abrirFolhaMais() {
  const f = document.getElementById('folhaMais');
  if (f) f.classList.remove('hidden');
}
function fecharFolhaMais() {
  const f = document.getElementById('folhaMais');
  if (f) f.classList.add('hidden');
}

function abrirModal(id) {
  const m = document.getElementById(id);
  if (!m) return;
  m.classList.remove('hidden');
  m.classList.add('flex');
  document.body.style.overflow = 'hidden';
  document.body.classList.add('janela-aberta');
}

function fecharModal(id) {
  const m = document.getElementById(id);
  if (!m) return;
  m.classList.add('hidden');
  m.classList.remove('flex');
  if (!document.querySelector('#modalEditor:not(.hidden), [id^="modal"].flex')) {
    document.body.style.overflow = '';
    document.body.classList.remove('janela-aberta');
  }
}

// Tecla Esc fecha a janela que estiver aberta
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const abertos = ['modalGovBr', 'modalDemo', 'modalCliente', 'modalTemplate', 'modalCheckout', 'modalVisualizar']
    .filter(id => { const m = document.getElementById(id); return m && !m.classList.contains('hidden'); });
  if (abertos.length) { fecharModal(abertos[0]); return; }
  const editor = document.getElementById('modalEditor');
  if (editor && !editor.classList.contains('hidden')) fecharEditorProposta();
  fecharFolhaMais();
});

// Fecha o menu "⋯" das propostas ao clicar fora dele
document.addEventListener('click', (e) => {
  document.querySelectorAll('details.menu-acoes[open]').forEach(d => { if (!d.contains(e.target)) d.removeAttribute('open'); });
});

/* ===================== PERFIL ===================== */

function mostrarLogo(src) {
  const box = document.getElementById('previewLogoContainer');
  if (!box || !src) return;
  box.innerHTML = '';
  const img = document.createElement('img');
  img.src = src;
  img.className = 'w-full h-full object-contain';
  box.appendChild(img);
}

// Reduz o logotipo para no máximo 320px (fica leve e cabe no banco de dados)
function redimensionarLogo(file, max = 320) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) return reject(new Error('Arquivo inválido'));
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Imagem inválida'));
      img.onload = () => {
        const escala = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * escala));
        canvas.height = Math.max(1, Math.round(img.height * escala));
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/png'));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

let corDocumentoEscolhida = 'classico';

function montarSeletorCor() {
  const box = document.getElementById('seletorCorDocumento');
  if (!box) return;
  box.innerHTML = Object.keys(PALETAS_DOC).map(k => `
    <button type="button" data-cor="${k}" title="${esc(PALETAS_DOC[k].nome)}" aria-label="${esc(PALETAS_DOC[k].nome)}"
      class="bolinha-cor ${k === corDocumentoEscolhida ? 'ativa' : ''}"
      style="background: linear-gradient(135deg, ${PALETAS_DOC[k].tinta} 0 50%, ${PALETAS_DOC[k].acento} 50% 100%)"></button>`).join('');
  box.querySelectorAll('[data-cor]').forEach(b => b.addEventListener('click', () => {
    corDocumentoEscolhida = b.getAttribute('data-cor');
    montarSeletorCor();
    atualizarPreviaPerfil(true);
  }));
}

// Lê o formulário do perfil (para a prévia mudar enquanto a pessoa digita)
function perfilDoFormulario() {
  const v = id => (document.getElementById(id) || {}).value || '';
  return {
    ...(perfilEmpresa || {}),
    nome_comercial: v('perfil_nome').trim(),
    documento: v('perfil_documento').trim(),
    telefone: v('perfil_telefone').trim(),
    email_contato: v('perfil_email').trim(),
    cidade: v('perfil_cidade').trim(),
    chave_pix: v('perfil_pix').trim(),
    chave_pix_tipo: v('perfil_pix_tipo'),
    cor_documento: corDocumentoEscolhida
  };
}

let temporizadorPreviaPerfil = null;
function atualizarPreviaPerfil(usarFormulario) {
  const area = document.getElementById('previaPerfil');
  if (!area || area.offsetParent === null && !usarFormulario) return;
  clearTimeout(temporizadorPreviaPerfil);
  temporizadorPreviaPerfil = setTimeout(() => {
    const original = perfilEmpresa;
    if (usarFormulario) perfilEmpresa = perfilDoFormulario();
    try { renderizarPrevia(area, propostaExemplo()); } finally { perfilEmpresa = original; }
  }, 120);
}

async function carregarPerfil() {
  if (!usuarioAtual) return;
  perfilEmpresa = null;
  try {
    if (usaNuvem()) {
      const { data, error } = await _supabase
        .from('pp_perfis')
        .select('*')
        .eq('user_id', usuarioAtual.id)
        .maybeSingle();
      if (error) throw error;
      perfilEmpresa = data || null;
    } else {
      const salvo = localStorage.getItem(`perfil_${usuarioAtual.id}`);
      perfilEmpresa = salvo ? JSON.parse(salvo) : null;
    }
  } catch (e) {
    console.error(e);
  }

  const p = perfilEmpresa || {};
  const definir = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ''; };
  definir('perfil_nome', p.nome_comercial);
  definir('perfil_documento', p.documento);
  definir('perfil_telefone', p.telefone);
  definir('perfil_email', p.email_contato);
  definir('perfil_cidade', p.cidade);
  definir('perfil_pix', p.chave_pix);
  definir('perfil_pix_tipo', p.chave_pix_tipo);
  corDocumentoEscolhida = PALETAS_DOC[p.cor_documento] ? p.cor_documento : 'classico';
  montarSeletorCor();
  if (p.logo_url) mostrarLogo(p.logo_url);
}

document.getElementById('formPerfil').addEventListener('input', () => atualizarPreviaPerfil(true));
document.getElementById('formPerfil').addEventListener('change', () => atualizarPreviaPerfil(true));

document.getElementById('formPerfil').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!usuarioAtual) return;

  const fileInput = document.getElementById('upload_logo');
  const botao = e.target.querySelector('button[type="submit"]');
  if (botao) botao.disabled = true;
  try {
    let logo = perfilEmpresa ? perfilEmpresa.logo_url : null;
    if (fileInput.files.length > 0) logo = await redimensionarLogo(fileInput.files[0]);

    const form = perfilDoFormulario();
    const dados = {
      nome_comercial: form.nome_comercial,
      documento: form.documento,
      telefone: form.telefone,
      chave_pix: form.chave_pix,
      logo_url: logo,
      email_contato: form.email_contato,
      cidade: form.cidade,
      chave_pix_tipo: form.chave_pix_tipo || null,
      cor_documento: form.cor_documento
    };

    if (usaNuvem()) {
      let { error } = await _supabase
        .from('pp_perfis')
        .upsert({ user_id: usuarioAtual.id, ...dados, atualizado_em: new Date().toISOString() });
      if (error && ehErroColunaFaltando(error)) {
        bancoSemColunasNovas = true;
        ({ error } = await _supabase.from('pp_perfis').upsert({
          user_id: usuarioAtual.id, ...somenteCampos(dados, ['nome_comercial', 'documento', 'telefone', 'chave_pix', 'logo_url']),
          atualizado_em: new Date().toISOString()
        }));
      }
      if (error) throw error;
    } else {
      localStorage.setItem(`perfil_${usuarioAtual.id}`, JSON.stringify({ user_id: usuarioAtual.id, ...dados }));
    }

    perfilEmpresa = { user_id: usuarioAtual.id, ...dados };
    mostrarLogo(logo);
    fileInput.value = '';
    atualizarPreviaPerfil();
    avisar('Perfil comercial salvo com sucesso!');
  } catch (err) {
    erroGenerico(err);
  } finally {
    if (botao) botao.disabled = false;
  }
});

/* ===================== PROPOSTAS ===================== */

function normalizarProposta(r) {
  let itens = r.itens;
  if (typeof itens === 'string') { try { itens = JSON.parse(itens); } catch (e) { itens = []; } }
  let pagamento = r.pagamento;
  if (typeof pagamento === 'string') { try { pagamento = JSON.parse(pagamento); } catch (e) { pagamento = {}; } }
  return {
    id: Number(r.id),
    numero: r.numero ? Number(r.numero) : null,
    cliente_nome: r.cliente_nome,
    cliente_email: r.cliente_email || '',
    cliente_telefone: r.cliente_telefone || '',
    cliente_documento: r.cliente_documento || '',
    titulo: r.titulo,
    valor: Number(r.valor) || 0,
    descricao: r.descricao,
    status: r.status || 'Pendente',
    validade_dias: r.validade_dias || 15,
    itens: Array.isArray(itens) ? itens : [],
    desconto: Number(r.desconto) || 0,
    desconto_tipo: r.desconto_tipo === 'percentual' ? 'percentual' : 'valor',
    pagamento: pagamento && typeof pagamento === 'object' ? pagamento : {},
    prazo_entrega: r.prazo_entrega || '',
    observacoes: r.observacoes || '',
    criado_em: r.criado_em || null
  };
}

function salvarPropostasLocal() {
  localStorage.setItem(`propostas_${usuarioAtual.id}`, JSON.stringify(propostasGuardadas));
}

async function carregarPropostas() {
  if (!usuarioAtual) return;
  try {
    if (usaNuvem()) {
      const { data, error } = await _supabase
        .from('pp_propostas')
        .select('*')
        .order('criado_em', { ascending: false });
      if (error) throw error;
      propostasGuardadas = (data || []).map(normalizarProposta);
    } else {
      const locais = JSON.parse(localStorage.getItem(`propostas_${usuarioAtual.id}`)) || [];
      propostasGuardadas = locais.map(normalizarProposta);
    }
  } catch (e) {
    console.error(e);
    alert('Erro ao carregar seus dados. Verifique sua conexão e atualize a página.');
  }
  atualizarDashboard(propostasGuardadas);
  filtrarPropostas();
}

// Grava no Supabase. Se o banco ainda não tem as colunas novas, grava só o básico (e avisa uma vez no console).
async function gravarPropostaNuvem(dados, id) {
  const enviar = (obj) => id
    ? _supabase.from('pp_propostas').update(obj).eq('id', id).select().single()
    : _supabase.from('pp_propostas').insert(obj).select().single();

  let corpo = bancoSemColunasNovas ? somenteCampos(dados, CAMPOS_ANTIGOS_PROPOSTA) : dados;
  let { data, error } = await enviar(corpo);
  if (error && !bancoSemColunasNovas && ehErroColunaFaltando(error)) {
    bancoSemColunasNovas = true;
    console.warn('O banco ainda não tem as colunas novas (rode supabase/migracao_v2.sql). Salvando só os campos básicos.');
    ({ data, error } = await enviar(somenteCampos(dados, CAMPOS_ANTIGOS_PROPOSTA)));
  }
  if (error) throw error;
  return data;
}

function proximoNumeroLocal() {
  return propostasGuardadas.reduce((m, p) => Math.max(m, Number(p.numero) || 0), 0) + 1;
}

async function salvarProposta(dados, id) {
  if (usaNuvem()) {
    return normalizarProposta(await gravarPropostaNuvem(dados, id));
  }
  if (id) {
    const idx = propostasGuardadas.findIndex(p => p.id === id);
    if (idx !== -1) propostasGuardadas[idx] = { ...propostasGuardadas[idx], ...dados };
    salvarPropostasLocal();
    return propostasGuardadas[idx];
  }
  const nova = normalizarProposta({
    id: Date.now(), numero: proximoNumeroLocal(), status: 'Pendente', criado_em: new Date().toISOString(), ...dados
  });
  propostasGuardadas.unshift(nova);
  salvarPropostasLocal();
  return nova;
}

function formatarMoeda(val) {
  return (parseFloat(val) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function obterBadgeStatus(status, vencida) {
  if (status === 'Aprovada') return `<span class="bg-emerald-50 text-emerald-700 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border border-emerald-200">Aprovada</span>`;
  if (status === 'Recusada') return `<span class="bg-rose-50 text-rose-700 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border border-rose-200">Recusada</span>`;
  if (vencida) return `<span class="bg-slate-100 text-slate-600 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border border-slate-200">Vencida</span>`;
  return `<span class="bg-amber-50 text-amber-700 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border border-amber-200">Em Negociação</span>`;
}

function atualizarDashboard(dados) {
  let aprovado = 0, pendente = 0, aprovadosQtd = 0;
  dados.forEach(p => {
    const val = parseFloat(p.valor) || 0;
    if (p.status === 'Aprovada') { aprovado += val; aprovadosQtd++; }
    else if (p.status !== 'Recusada') { pendente += val; }
  });
  const taxa = dados.length > 0 ? ((aprovadosQtd / dados.length) * 100).toFixed(0) : 0;

  document.getElementById('cardTotalAprovado').innerText = formatarMoeda(aprovado);
  document.getElementById('cardTotalPendente').innerText = formatarMoeda(pendente);
  document.getElementById('cardQtdPropostas').innerText = dados.length;
  document.getElementById('cardTaxaConversao').innerText = taxa + '%';
}

const ICONE_MAIS = '<svg viewBox="0 0 24 24" class="w-4 h-4" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>';

function resumoEscopo(texto) {
  return String(texto || '').split(/\r?\n/).map(l => l.replace(/^\s*([-•*–—]|\d+[.)])\s*/, '').trim()).filter(Boolean).join(' · ');
}

function renderizarLista(lista) {
  const container = document.getElementById('listaPropostas');
  if (lista.length === 0) {
    const semNenhuma = propostasGuardadas.length === 0;
    container.innerHTML = semNenhuma ? `
      <div class="xl:col-span-2 bg-white p-8 sm:p-12 rounded-2xl border border-slate-200/80 text-center space-y-4">
        <div class="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
          <svg viewBox="0 0 24 24" class="w-7 h-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h4"/></svg>
        </div>
        <div>
          <h3 class="text-base font-bold text-slate-900">Nenhuma proposta cadastrada.</h3>
          <p class="text-sm text-slate-500">Crie a primeira em poucos minutos e envie um PDF bonito para o seu cliente.</p>
        </div>
        <div class="flex flex-col sm:flex-row gap-2 justify-center">
          <button onclick="abrirEditorProposta()" class="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold">Criar minha primeira proposta</button>
          <button onclick="verExemploProposta()" class="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold">Ver exemplo</button>
        </div>
      </div>` : `
      <div class="xl:col-span-2 bg-white p-10 rounded-2xl border border-slate-200/80 text-center text-slate-400 text-sm">Nenhuma proposta encontrada.</div>`;
    return;
  }

  const botaoStatus = (p, valor, rotulo, cores) => {
    const ativo = (p.status || 'Pendente') === valor;
    return `<button type="button" onclick="alterarStatus(${p.id}, '${valor}')" class="${ativo ? 'ativo ' + cores : ''}" aria-pressed="${ativo}">${rotulo}</button>`;
  };

  container.innerHTML = lista.map(p => {
    const { itens, total } = calcularTotais(p);
    const vencida = propostaVencida(p);
    const resumo = resumoEscopo(p.descricao);
    return `
    <article class="cartao-proposta pp-card-entrada bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-5 flex flex-col gap-3">
      <div class="flex items-start justify-between gap-3">
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-2 mb-1">
            <span class="text-xs font-bold text-slate-500 truncate max-w-[180px]">${esc(p.cliente_nome) || 'Cliente'}</span>
            ${obterBadgeStatus(p.status, vencida)}
          </div>
          <h3 class="text-base font-bold text-slate-900 leading-snug break-words">${esc(p.titulo) || 'Sem Título'}</h3>
          <p class="text-[11px] text-slate-400 mt-1">
            <span>Nº ${numeroProposta(p)}</span> · <span>Criada em</span> <span>${dataDoc(dataCriacao(p))}</span> ·
            <span class="${vencida ? 'text-rose-600 font-semibold' : ''}">${vencida ? 'Venceu em' : 'Válida até'}</span> <span class="${vencida ? 'text-rose-600 font-semibold' : ''}">${dataDoc(dataValidade(p))}</span>
          </p>
        </div>
        <div class="text-right shrink-0">
          <p class="text-lg font-bold text-slate-900 whitespace-nowrap">${formatarMoeda(total)}</p>
          <p class="text-[11px] text-slate-400"><span>${itens.length}</span> <span>${itens.length === 1 ? 'item' : 'itens'}</span></p>
        </div>
      </div>
      ${resumo ? `<p class="text-xs text-slate-500 leading-relaxed" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(resumo)}</p>` : ''}
      <div class="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 mt-auto">
        <div class="alternador w-full sm:w-auto justify-between" role="group" aria-label="Status">
          ${botaoStatus(p, 'Pendente', 'Negociação', '!text-amber-700')}
          ${botaoStatus(p, 'Aprovada', 'Aprovada', '!text-emerald-700')}
          ${botaoStatus(p, 'Recusada', 'Recusada', '!text-rose-700')}
        </div>
        <div class="flex gap-2 sm:ml-auto w-full sm:w-auto">
          <button onclick="visualizarProposta(${p.id})" class="flex-1 sm:flex-none text-xs px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition font-semibold">Visualizar</button>
          <button onclick="gerarPDF(${p.id})" class="flex-1 sm:flex-none text-xs px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition font-semibold shadow-sm">Baixar PDF</button>
          <details class="menu-acoes relative">
            <summary class="h-full px-2.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition flex items-center" aria-label="Mais ações">${ICONE_MAIS}</summary>
            <div class="absolute right-0 bottom-full mb-2 sm:bottom-auto sm:top-full sm:mt-2 sm:mb-0 w-52 bg-white border border-slate-200 rounded-xl shadow-xl p-1.5 z-30 text-sm">
              <button onclick="compartilharProposta(${p.id})" class="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 text-slate-700 font-medium">Enviar ao cliente</button>
              <button onclick="abrirEditorProposta(${p.id})" class="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 text-slate-700 font-medium">Editar</button>
              <button onclick="duplicarProposta(${p.id})" class="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 text-slate-700 font-medium">Duplicar</button>
              <button onclick="imprimirProposta(${p.id})" class="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 text-slate-700 font-medium">Imprimir</button>
              <button onclick="abrirGuiaGovBr(${p.id})" class="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 text-slate-700 font-medium">Assinar com gov.br</button>
              <div class="border-t border-slate-100 my-1"></div>
              <button onclick="excluirProposta(${p.id})" class="w-full text-left px-3 py-2 rounded-lg hover:bg-rose-50 text-rose-600 font-medium">Excluir</button>
            </div>
          </details>
        </div>
      </div>
    </article>`;
  }).join('');
}

function filtrarPropostas() {
  const texto = document.getElementById('campoBusca').value.toLowerCase();
  const statusFiltro = document.getElementById('filtroStatus').value;
  const res = propostasGuardadas.filter(p => {
    const atendeTexto = (p.cliente_nome || '').toLowerCase().includes(texto) || (p.titulo || '').toLowerCase().includes(texto);
    const atendeStatus = statusFiltro === 'TODOS' || (p.status || 'Pendente') === statusFiltro;
    return atendeTexto && atendeStatus;
  });
  renderizarLista(res);
}

async function alterarStatus(id, novoStatus) {
  const p = propostasGuardadas.find(x => x.id === id);
  if (p && p.status === novoStatus) return;
  try {
    if (usaNuvem()) {
      const { error } = await _supabase.from('pp_propostas').update({ status: novoStatus }).eq('id', id);
      if (error) throw error;
    } else {
      const idx = propostasGuardadas.findIndex(p => p.id === id);
      if (idx !== -1) {
        propostasGuardadas[idx].status = novoStatus;
        salvarPropostasLocal();
      }
    }
    await carregarPropostas();
    if (novoStatus === 'Aprovada') avisar('Parabéns! Venda fechada.');
  } catch (e) {
    erroGenerico(e);
  }
}

async function excluirProposta(id) {
  if (!confirm('Deseja excluir esta proposta?')) return;
  try {
    if (usaNuvem()) {
      const { error } = await _supabase.from('pp_propostas').delete().eq('id', id);
      if (error) throw error;
    } else {
      propostasGuardadas = propostasGuardadas.filter(p => p.id !== id);
      salvarPropostasLocal();
    }
    await carregarPropostas();
  } catch (e) {
    erroGenerico(e);
  }
}

function dadosParaGravar(p) {
  const { total } = calcularTotais(p);
  return {
    cliente_nome: p.cliente_nome,
    cliente_email: p.cliente_email || null,
    cliente_telefone: p.cliente_telefone || null,
    cliente_documento: p.cliente_documento || null,
    titulo: p.titulo,
    descricao: p.descricao,
    itens: p.itens,
    desconto: Number(p.desconto) || 0,
    desconto_tipo: p.desconto_tipo,
    pagamento: p.pagamento,
    prazo_entrega: p.prazo_entrega || null,
    observacoes: p.observacoes || null,
    validade_dias: Number(p.validade_dias) || 15,
    valor: total
  };
}

async function duplicarProposta(id) {
  const p = propostasGuardadas.find(x => x.id === id);
  if (!p || !podeCriarProposta()) return;
  try {
    const dados = dadosParaGravar({ ...p, titulo: (p.titulo || '') + ' (cópia)' });
    await salvarProposta(dados, null);
    await carregarPropostas();
    avisar('Proposta duplicada.');
  } catch (err) {
    if (!tratarErroLimite(err, 'proposta')) erroGenerico(err);
  }
}

/* ===================== EDITOR DE PROPOSTA ===================== */

let itensEditor = [];
let descontoTipoEditor = 'valor';
let temporizadorPreviaEditor = null;
let editorAlterado = false;

function abrirEditorProposta(id) {
  if (!usuarioAtual) return;
  const p = id ? propostasGuardadas.find(x => x.id === id) : null;
  if (!p && !podeCriarProposta()) return;

  const form = document.getElementById('formEditor');
  form.reset();
  document.getElementById('ed_id').value = p ? p.id : '';
  document.getElementById('tituloEditor').innerText = p ? 'Editar proposta' : 'Nova proposta';

  const definir = (campo, v) => { document.getElementById(campo).value = v == null ? '' : v; };
  definir('ed_cliente', p ? p.cliente_nome : '');
  definir('ed_cliente_email', p ? p.cliente_email : '');
  definir('ed_cliente_telefone', p ? p.cliente_telefone : '');
  definir('ed_cliente_documento', p ? p.cliente_documento : '');
  definir('ed_titulo', p ? p.titulo : '');
  definir('ed_escopo', p ? p.descricao : '');
  definir('ed_prazo', p ? p.prazo_entrega : '');
  definir('ed_validade', p ? p.validade_dias : 15);
  definir('ed_observacoes', p ? p.observacoes : '');
  definir('ed_desconto', p && p.desconto ? p.desconto : '');

  const pg = (p && p.pagamento) || {};
  definir('ed_pagamento_tipo', TIPOS_PAGAMENTO.includes(pg.tipo) ? pg.tipo : 'avista');
  definir('ed_entrada_pct', pg.entrada_pct || 30);
  definir('ed_parcelas', pg.parcelas || 3);
  definir('ed_pagamento_texto', pg.texto || '');

  descontoTipoEditor = p && p.desconto_tipo === 'percentual' ? 'percentual' : 'valor';
  itensEditor = p ? itensDaProposta(p).map(i => ({ ...i })) : [{ descricao: '', quantidade: 1, valor_unitario: '' }];
  renderizarItensEditor();
  atualizarAlternadorDesconto();
  atualizarCamposPagamento();

  editorAlterado = false;
  mostrarAbaEditor('form');
  const modal = document.getElementById('modalEditor');
  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  document.body.classList.add('janela-aberta');
  atualizarEditor(true);
  setTimeout(() => { if (!p && window.innerWidth >= 1024) document.getElementById('ed_cliente').focus(); }, 50);
}

function fecharEditorProposta(forcar) {
  if (!forcar && editorAlterado && !confirm('Sair sem salvar as alterações?')) return;
  document.getElementById('modalEditor').classList.add('hidden');
  if (!document.querySelector('[id^="modal"].flex')) {
    document.body.style.overflow = '';
    document.body.classList.remove('janela-aberta');
  }
}

function mostrarAbaEditor(aba) {
  const modal = document.getElementById('modalEditor');
  modal.classList.toggle('mostrando-previa', aba === 'previa');
  document.getElementById('abaEditorForm').classList.toggle('ativo', aba !== 'previa');
  document.getElementById('abaEditorPrevia').classList.toggle('ativo', aba === 'previa');
  if (aba === 'previa') atualizarEditor(true);
}

function renderizarItensEditor() {
  const box = document.getElementById('ed_itens');
  box.innerHTML = itensEditor.map((i, n) => `
    <div class="linha-item" data-n="${n}">
      <input class="campo item-descricao" data-campo="descricao" type="text" placeholder="Ex: Desenvolvimento do site" value="${esc(i.descricao)}" aria-label="Descrição">
      <input class="campo" data-campo="quantidade" type="number" min="1" step="1" inputmode="numeric" value="${esc(i.quantidade || 1)}" aria-label="Quantidade">
      <input class="campo" data-campo="valor_unitario" type="number" min="0" step="0.01" inputmode="decimal" placeholder="0,00" value="${esc(i.valor_unitario)}" aria-label="Valor unitário">
      <button type="button" class="botao-remover-item" onclick="removerItemEditor(${n})" aria-label="Remover item" ${itensEditor.length === 1 ? 'disabled style="opacity:.35"' : ''}>
        <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>
      </button>
    </div>`).join('');
}

function adicionarItemEditor() {
  itensEditor.push({ descricao: '', quantidade: 1, valor_unitario: '' });
  renderizarItensEditor();
  const linhas = document.querySelectorAll('#ed_itens .item-descricao');
  if (linhas.length) linhas[linhas.length - 1].focus();
  editorAlterado = true;
  atualizarEditor();
}

function removerItemEditor(n) {
  if (itensEditor.length <= 1) return;
  itensEditor.splice(n, 1);
  renderizarItensEditor();
  editorAlterado = true;
  atualizarEditor();
}

document.getElementById('ed_itens').addEventListener('input', (e) => {
  const campo = e.target.getAttribute('data-campo');
  const linha = e.target.closest('.linha-item');
  if (!campo || !linha) return;
  itensEditor[Number(linha.getAttribute('data-n'))][campo] = e.target.value;
});

function atualizarAlternadorDesconto() {
  document.querySelectorAll('#ed_desconto_tipo button').forEach(b =>
    b.classList.toggle('ativo', b.getAttribute('data-tipo') === descontoTipoEditor));
}
document.querySelectorAll('#ed_desconto_tipo button').forEach(b => b.addEventListener('click', () => {
  descontoTipoEditor = b.getAttribute('data-tipo');
  atualizarAlternadorDesconto();
  editorAlterado = true;
  atualizarEditor();
}));

function atualizarCamposPagamento() {
  const tipo = document.getElementById('ed_pagamento_tipo').value;
  document.getElementById('ed_bloco_parcelas').classList.toggle('hidden', !['entrada_parcelas', 'parcelado'].includes(tipo));
  document.getElementById('ed_bloco_entrada').classList.toggle('hidden', tipo !== 'entrada_parcelas');
  document.getElementById('ed_bloco_texto_pagamento').classList.toggle('hidden', tipo !== 'personalizado');
}
document.getElementById('ed_pagamento_tipo').addEventListener('change', atualizarCamposPagamento);

// Ao escolher um cliente cadastrado, preenche e-mail, telefone e documento
document.getElementById('ed_cliente').addEventListener('change', (e) => {
  if (typeof listaClientes === 'undefined') return;
  const nome = e.target.value.trim().toLowerCase();
  const c = listaClientes.find(x => (x.nome || '').trim().toLowerCase() === nome);
  if (!c) return;
  const preencher = (id, v) => { const el = document.getElementById(id); if (el && !el.value && v) el.value = v; };
  preencher('ed_cliente_email', c.email);
  preencher('ed_cliente_telefone', c.telefone);
  preencher('ed_cliente_documento', c.documento);
  atualizarEditor();
});

// Junta tudo o que está no formulário numa proposta (sem salvar)
function propostaDoEditor() {
  const v = id => document.getElementById(id).value;
  const id = Number(v('ed_id')) || null;
  const original = id ? propostasGuardadas.find(x => x.id === id) : null;
  const itens = itensEditor
    .map(i => ({
      descricao: String(i.descricao || '').trim(),
      quantidade: Math.max(1, Number(i.quantidade) || 1),
      valor_unitario: Math.max(0, Number(String(i.valor_unitario).replace(',', '.')) || 0)
    }))
    .filter(i => i.descricao || i.valor_unitario);
  const tipo = v('ed_pagamento_tipo');
  const pagamento = { tipo };
  if (tipo === 'entrada_parcelas') pagamento.entrada_pct = Math.min(Math.max(Number(v('ed_entrada_pct')) || 30, 1), 99);
  if (tipo === 'entrada_parcelas' || tipo === 'parcelado') pagamento.parcelas = Math.min(Math.max(parseInt(v('ed_parcelas'), 10) || 2, 1), 48);
  if (tipo === 'personalizado') pagamento.texto = v('ed_pagamento_texto').trim();

  return {
    ...(original || {}),
    id: id || 0,
    numero: original ? original.numero : (usaNuvem() ? null : proximoNumeroLocal()),
    cliente_nome: v('ed_cliente').trim(),
    cliente_email: v('ed_cliente_email').trim(),
    cliente_telefone: v('ed_cliente_telefone').trim(),
    cliente_documento: v('ed_cliente_documento').trim(),
    titulo: v('ed_titulo').trim(),
    descricao: v('ed_escopo'),
    itens,
    desconto: Math.max(0, Number(v('ed_desconto')) || 0),
    desconto_tipo: descontoTipoEditor,
    pagamento,
    prazo_entrega: v('ed_prazo').trim(),
    observacoes: v('ed_observacoes'),
    validade_dias: Math.min(Math.max(parseInt(v('ed_validade'), 10) || 15, 1), 365),
    status: original ? original.status : 'Pendente',
    criado_em: original ? original.criado_em : new Date().toISOString()
  };
}

function atualizarEditor(imediato) {
  const p = propostaDoEditor();
  const { subtotal, desconto, total } = calcularTotais(p);
  document.getElementById('ed_resumo_subtotal').innerText = formatarMoeda(subtotal);
  document.getElementById('ed_resumo_desconto').innerText = (desconto ? '− ' : '') + formatarMoeda(desconto);
  document.getElementById('ed_resumo_total').innerText = formatarMoeda(total);
  document.getElementById('ed_total_rodape').innerText = formatarMoeda(total);
  const pg = descreverPagamento(p, total);
  document.getElementById('ed_pagamento_resumo').innerText = pg.titulo + (pg.detalhe ? ' — ' + pg.detalhe : '');

  clearTimeout(temporizadorPreviaEditor);
  const area = document.getElementById('ed_previa');
  const desenhar = () => { if (area.offsetParent !== null) renderizarPrevia(area, p); };
  if (imediato) requestAnimationFrame(desenhar);
  else temporizadorPreviaEditor = setTimeout(desenhar, 220);
}

document.getElementById('formEditor').addEventListener('input', () => { editorAlterado = true; atualizarEditor(); });
document.getElementById('formEditor').addEventListener('change', () => { editorAlterado = true; atualizarEditor(); });
document.getElementById('formEditor').addEventListener('submit', (e) => { e.preventDefault(); salvarPropostaEditor(); });

async function salvarPropostaEditor() {
  const p = propostaDoEditor();
  const faltando = !p.cliente_nome ? 'ed_cliente' : (!p.titulo ? 'ed_titulo' : '');
  if (faltando) {
    mostrarAbaEditor('form');
    const campo = document.getElementById(faltando);
    campo.focus();
    campo.reportValidity && campo.reportValidity();
    avisar(faltando === 'ed_cliente' ? 'Informe o cliente.' : 'Informe o título do projeto.', true);
    return;
  }
  if (!p.itens.length || calcularTotais(p).total <= 0) {
    if (!confirm('A proposta está com valor zero. Deseja salvar assim mesmo?')) return;
  }
  if (!p.id && !podeCriarProposta()) return;

  const botao = document.getElementById('btnSalvarProposta');
  botao.disabled = true;
  try {
    const salva = await salvarProposta(dadosParaGravar(p), p.id || null);
    fecharEditorProposta(true);
    await carregarPropostas();
    if (!p.id) alternarAba('propostas');
    avisar(p.id ? 'Proposta atualizada!' : 'Proposta criada!');
    if (!p.id && salva && salva.id) visualizarProposta(salva.id);
  } catch (err) {
    if (!tratarErroLimite(err, 'proposta')) erroGenerico(err);
  } finally {
    botao.disabled = false;
  }
}

/* ===================== VISUALIZAR ===================== */

function visualizarProposta(id) {
  const p = buscarProposta(id);
  if (!p) return;
  const exemplo = id === 'exemplo';
  abrirModal('modalVisualizar');
  renderizarPrevia(document.getElementById('conteudoPreview'), p);
  document.getElementById('conteudoPreview').scrollTop = 0;

  document.getElementById('btnBaixarPdfModal').onclick = () => gerarPDF(exemplo ? 'exemplo' : id);
  document.getElementById('btnImprimirPreview').onclick = () => imprimirProposta(exemplo ? 'exemplo' : id);
  const btnEnviar = document.getElementById('btnEnviarPreview');
  const btnEditar = document.getElementById('btnEditarPreview');
  btnEnviar.classList.toggle('hidden', exemplo);
  btnEditar.classList.toggle('hidden', exemplo);
  btnEnviar.onclick = () => compartilharProposta(id);
  btnEditar.onclick = () => { fecharModal('modalVisualizar'); abrirEditorProposta(id); };
}

// Proposta de exemplo (para a pessoa ver como o documento fica antes de criar a primeira)
function propostaExemplo() {
  return {
    id: 'exemplo', numero: 1, status: 'Pendente', criado_em: new Date().toISOString(), validade_dias: 15,
    cliente_nome: tr('Padaria Bom Sabor', 'Good Taste Bakery', 'Panadería Buen Sabor'),
    cliente_email: 'contato@bomsabor.com.br', cliente_telefone: '(98) 98888-1234', cliente_documento: '12.345.678/0001-90',
    titulo: tr('Site institucional com cardápio online', 'Company website with online menu', 'Sitio web con menú en línea'),
    descricao: tr(
      '- Site responsivo, pensado primeiro para o celular\n- Cardápio online com fotos e preços\n- Botão de pedido direto no WhatsApp\n- Integração com Google Maps e Instagram\n- Treinamento para atualizar o cardápio',
      '- Responsive website, designed mobile-first\n- Online menu with photos and prices\n- Order button straight to WhatsApp\n- Google Maps and Instagram integration\n- Training to update the menu',
      '- Sitio responsivo, pensado primero para el celular\n- Menú en línea con fotos y precios\n- Botón de pedido directo a WhatsApp\n- Integración con Google Maps e Instagram\n- Capacitación para actualizar el menú'),
    itens: [
      { descricao: tr('Criação do site (5 páginas)', 'Website design (5 pages)', 'Creación del sitio (5 páginas)'), quantidade: 1, valor_unitario: 2400 },
      { descricao: tr('Cardápio online', 'Online menu', 'Menú en línea'), quantidade: 1, valor_unitario: 800 },
      { descricao: tr('Fotos dos produtos (pacote)', 'Product photos (package)', 'Fotos de productos (paquete)'), quantidade: 2, valor_unitario: 350 }
    ],
    desconto: 10, desconto_tipo: 'percentual',
    pagamento: { tipo: 'entrada_parcelas', entrada_pct: 40, parcelas: 3 },
    prazo_entrega: tr('25 dias úteis', '25 business days', '25 días hábiles'),
    observacoes: tr('Inclui 2 rodadas de ajustes. Domínio e hospedagem pagos à parte pelo cliente.', 'Includes 2 rounds of revisions. Domain and hosting paid separately by the client.', 'Incluye 2 rondas de ajustes. Dominio y hosting pagados aparte por el cliente.')
  };
}

function verExemploProposta() { visualizarProposta('exemplo'); }

/* ===================== ASSINATURA ELETRÔNICA COM GOV.BR ===================== */

function garantirModalGovBr() {
  let modal = document.getElementById('modalGovBr');
  if (modal) return modal;

  modal = document.createElement('div');
  modal.id = 'modalGovBr';
  modal.className = 'fixed inset-0 bg-slate-900/60 backdrop-blur-sm hidden items-end sm:items-center justify-center sm:p-4 z-50 overflow-y-auto';
  modal.innerHTML = `
    <div class="bg-white text-slate-800 rounded-t-3xl sm:rounded-2xl shadow-xl max-w-lg w-full p-6 sm:my-8 space-y-4">
      <div class="flex justify-between items-center border-b pb-3">
        <h3 class="text-base font-bold">Assinatura Eletrônica com gov.br</h3>
        <button onclick="fecharModal('modalGovBr')" class="font-bold text-slate-400 hover:text-slate-600">✕</button>
      </div>
      <p class="text-xs text-slate-600">Assinatura eletrônica avançada do gov.br (Lei nº 14.063/2020), gratuita. Você precisa de uma conta gov.br nível Prata ou Ouro.</p>
      <ol class="text-xs text-slate-700 space-y-2 list-decimal pl-5">
        <li>Baixe o PDF da proposta pelo botão Baixar PDF.</li>
        <li>Abra o Assinador gov.br, entre com a sua conta e envie o PDF.</li>
        <li>Escolha onde a assinatura aparece, confirme com o código recebido e baixe o PDF já assinado.</li>
        <li>Envie o PDF assinado ao seu cliente. Ele pode conferir a assinatura no Validador do ITI.</li>
      </ol>
      <p class="text-[11px] text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-3">Importante: o gov.br assina o seu lado. Se o seu cliente também quiser assinar, ele pode usar o mesmo Assinador no PDF que você enviar.</p>
      <div class="flex flex-wrap gap-2 justify-end">
        <button id="btnGovBrBaixar" class="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition">Baixar PDF</button>
        <a href="https://validar.iti.gov.br" target="_blank" rel="noopener noreferrer" class="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition">Validar documento assinado</a>
        <a href="https://assinador.iti.br" target="_blank" rel="noopener noreferrer" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold transition">Abrir Assinador gov.br</a>
      </div>
    </div>`;
  document.body.appendChild(modal);
  return modal;
}

function abrirGuiaGovBr(id) {
  garantirModalGovBr();
  document.getElementById('btnGovBrBaixar').onclick = () => gerarPDF(id);
  abrirModal('modalGovBr');
}
