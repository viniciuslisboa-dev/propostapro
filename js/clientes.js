let listaClientes = [];

async function carregarClientes() {
  if (!usuarioAtual) return;
  try {
    if (usaNuvem()) {
      const { data, error } = await _supabase
        .from('pp_clientes')
        .select('*')
        .order('criado_em', { ascending: false });
      if (error) throw error;
      listaClientes = (data || []).map(c => ({ id: Number(c.id), nome: c.nome, email: c.email, telefone: c.telefone, documento: c.documento || '' }));
    } else {
      listaClientes = JSON.parse(localStorage.getItem(`clientes_${usuarioAtual.id}`)) || [];
    }
  } catch (e) {
    console.error(e);
    alert('Erro ao carregar seus dados. Verifique sua conexão e atualize a página.');
  }
  renderizarClientes();
  atualizarSugestoesClientes();
}

function salvarClientesLocal() {
  localStorage.setItem(`clientes_${usuarioAtual.id}`, JSON.stringify(listaClientes));
}

// Máscara de telefone: formato brasileiro (00) 00000-0000 ou internacional começando com +
function aplicarMascaraTelefone(input) {
  const bruto = input.value;

  if (bruto.trim().startsWith('+')) {
    input.value = '+' + bruto.replace(/[^\d\s\-()]/g, '').slice(0, 19);
    return;
  }

  let v = bruto.replace(/\D/g, '').substring(0, 11);
  if (v.length > 10) {
    v = `(${v.substring(0, 2)}) ${v.substring(2, 7)}-${v.substring(7)}`;
  } else if (v.length > 6) {
    v = `(${v.substring(0, 2)}) ${v.substring(2, 6)}-${v.substring(6)}`;
  } else if (v.length > 2) {
    v = `(${v.substring(0, 2)}) ${v.substring(2)}`;
  } else if (v.length > 0) {
    v = `(${v}`;
  }
  input.value = v;
}

// Grava no Supabase. Se o banco ainda não tem a coluna "documento", grava sem ela.
async function gravarClienteNuvem(dados, id) {
  const enviar = (obj) => id
    ? _supabase.from('pp_clientes').update(obj).eq('id', id)
    : _supabase.from('pp_clientes').insert(obj);
  let { error } = await enviar(dados);
  if (error && typeof ehErroColunaFaltando === 'function' && ehErroColunaFaltando(error)) {
    const { documento, ...semDocumento } = dados;
    ({ error } = await enviar(semDocumento));
  }
  if (error) throw error;
}

async function cadastrarCliente(event) {
  event.preventDefault();
  if (!usuarioAtual) return;
  if (!podeCriarCliente()) return;

  const dados = {
    nome: document.getElementById('cliente_nome').value.trim(),
    email: document.getElementById('cliente_email').value.trim(),
    telefone: document.getElementById('cliente_telefone').value.trim(),
    documento: document.getElementById('cliente_documento').value.trim()
  };
  if (!dados.nome) return;

  try {
    if (usaNuvem()) {
      await gravarClienteNuvem(dados, null);
    } else {
      listaClientes.unshift({ id: Date.now(), ...dados });
      salvarClientesLocal();
    }
    document.getElementById('formNovoCliente').reset();
    await carregarClientes();
    avisar('Cliente cadastrado com sucesso!');
  } catch (err) {
    if (!tratarErroLimite(err, 'cliente')) erroGenerico(err);
  }
}

function renderizarClientes() {
  const container = document.getElementById('listaClientesContainer');
  if (!container) return;

  const busca = ((document.getElementById('buscaClientes') || {}).value || '').toLowerCase().trim();
  const lista = listaClientes.filter(c => !busca ||
    [c.nome, c.email, c.telefone, c.documento].some(v => String(v || '').toLowerCase().includes(busca)));

  if (lista.length === 0) {
    container.innerHTML = `<div class="bg-white p-12 rounded-2xl border border-slate-200/80 text-center text-slate-400 text-sm">${listaClientes.length ? 'Nenhum cliente encontrado.' : 'Nenhum cliente cadastrado ainda.'}</div>`;
    return;
  }

  container.innerHTML = lista.map(c => {
    const qtd = (propostasGuardadas || []).filter(p => (p.cliente_nome || '').trim().toLowerCase() === (c.nome || '').trim().toLowerCase()).length;
    const inicial = esc(((c.nome || '?').trim()[0] || '?').toUpperCase());
    return `
    <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">
      <div class="w-10 h-10 rounded-full bg-indigo-50 text-indigo-700 font-bold flex items-center justify-center shrink-0">${inicial}</div>
      <div class="min-w-0 flex-1">
        <h4 class="text-sm font-bold text-slate-900 truncate">${esc(c.nome)}</h4>
        <p class="text-xs text-slate-500 truncate">${c.email ? esc(c.email) : 'Sem e-mail'} • ${c.telefone ? esc(c.telefone) : 'Sem telefone'}</p>
        ${qtd ? `<p class="text-[11px] text-indigo-600 font-semibold mt-0.5"><span>${qtd}</span> <span>${qtd === 1 ? 'proposta' : 'propostas'}</span></p>` : ''}
      </div>
      <div class="flex gap-1.5 shrink-0">
        <button onclick="novaPropostaParaCliente(${c.id})" class="text-xs px-2.5 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 transition font-semibold" title="Nova proposta">+ Proposta</button>
        <button onclick="abrirEdicaoCliente(${c.id})" class="text-xs px-2.5 py-1.5 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition font-semibold">Editar</button>
        <button onclick="excluirCliente(${c.id})" class="text-xs px-2.5 py-1.5 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-100 transition font-semibold">Excluir</button>
      </div>
    </div>`;
  }).join('');
}

function abrirEdicaoCliente(id) {
  const c = listaClientes.find(x => x.id === id);
  if (!c) return;
  document.getElementById('mc_id').value = c.id;
  document.getElementById('mc_nome').value = c.nome || '';
  document.getElementById('mc_email').value = c.email || '';
  document.getElementById('mc_telefone').value = c.telefone || '';
  document.getElementById('mc_documento').value = c.documento || '';
  abrirModal('modalCliente');
}

async function salvarEdicaoCliente(event) {
  event.preventDefault();
  const id = Number(document.getElementById('mc_id').value);
  const dados = {
    nome: document.getElementById('mc_nome').value.trim(),
    email: document.getElementById('mc_email').value.trim(),
    telefone: document.getElementById('mc_telefone').value.trim(),
    documento: document.getElementById('mc_documento').value.trim()
  };
  if (!dados.nome) return;
  try {
    if (usaNuvem()) {
      await gravarClienteNuvem(dados, id);
    } else {
      const idx = listaClientes.findIndex(c => c.id === id);
      if (idx !== -1) listaClientes[idx] = { ...listaClientes[idx], ...dados };
      salvarClientesLocal();
    }
    fecharModal('modalCliente');
    await carregarClientes();
    avisar('Cliente atualizado!');
  } catch (err) {
    erroGenerico(err);
  }
}

function novaPropostaParaCliente(id) {
  const c = listaClientes.find(x => x.id === id);
  if (!c) return;
  abrirEditorProposta();
  const editor = document.getElementById('modalEditor');
  if (editor.classList.contains('hidden')) return; // limite do plano gratuito
  document.getElementById('ed_cliente').value = c.nome || '';
  document.getElementById('ed_cliente_email').value = c.email || '';
  document.getElementById('ed_cliente_telefone').value = c.telefone || '';
  document.getElementById('ed_cliente_documento').value = c.documento || '';
  atualizarEditor(true);
  document.getElementById('ed_titulo').focus();
}

async function excluirCliente(id) {
  if (!confirm('Deseja excluir este cliente?')) return;
  try {
    if (usaNuvem()) {
      const { error } = await _supabase.from('pp_clientes').delete().eq('id', id);
      if (error) throw error;
    } else {
      listaClientes = listaClientes.filter(c => c.id !== id);
      salvarClientesLocal();
    }
    await carregarClientes();
  } catch (e) {
    erroGenerico(e);
  }
}

function atualizarSugestoesClientes() {
  const datalist = document.getElementById('listaClientesSugestao');
  if (!datalist) return;
  datalist.innerHTML = listaClientes.map(c => `<option value="${esc(c.nome)}">`).join('');
}
