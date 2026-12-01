let listaTemplates = [];

const TEMPLATES_PADRAO = [
  { titulo: 'Website Institucional', texto: '- Design Responsivo\n- Painel Administrativo\n- Otimização SEO\n- Formulário de Contato' },
  { titulo: 'Gestão de Redes Sociais', texto: '- 12 Posts Mensais\n- Design de Criativos\n- Relatório de Métrica Mensal\n- Gestão de Tráfego Pago' }
];

function idUsuarioTemplates() {
  return (typeof usuarioAtual !== 'undefined' && usuarioAtual) ? usuarioAtual.id : 'demo';
}

async function carregarTemplates() {
  const idUser = idUsuarioTemplates();
  try {
    if (typeof usaNuvem === 'function' && usaNuvem()) {
      let { data, error } = await _supabase
        .from('pp_templates')
        .select('*')
        .order('criado_em', { ascending: false });
      if (error) throw error;

      // Primeira vez deste usuário neste navegador: cria os dois modelos de exemplo
      const chaveSemente = `templates_semente_${idUser}`;
      if ((data || []).length === 0 && localStorage.getItem(chaveSemente) !== '1') {
        localStorage.setItem(chaveSemente, '1');
        const ins = await _supabase.from('pp_templates').insert(TEMPLATES_PADRAO);
        if (ins.error) throw ins.error;
        const novo = await _supabase.from('pp_templates').select('*').order('criado_em', { ascending: false });
        if (novo.error) throw novo.error;
        data = novo.data;
      }
      listaTemplates = (data || []).map(t => ({ id: Number(t.id), titulo: t.titulo, texto: t.texto }));
    } else {
      listaTemplates = JSON.parse(localStorage.getItem(`templates_${idUser}`)) ||
        TEMPLATES_PADRAO.map((t, i) => ({ id: i + 1, ...t }));
    }
  } catch (e) {
    console.error(e);
  }
  renderizarTemplates();
  atualizarSelectTemplates();
}

async function cadastrarTemplate(event) {
  event.preventDefault();
  const tit = document.getElementById('template_titulo')?.value.trim();
  const txt = document.getElementById('template_texto')?.value;
  if (!tit || !txt) return;

  try {
    if (usaNuvem()) {
      const { error } = await _supabase.from('pp_templates').insert({ titulo: tit, texto: txt });
      if (error) throw error;
    } else {
      listaTemplates.unshift({ id: Date.now(), titulo: tit, texto: txt });
      salvarTemplatesLocal();
    }
    document.getElementById('formNovoTemplate')?.reset();
    await carregarTemplates();
    avisar('Modelo salvo com sucesso!');
  } catch (e) {
    erroGenerico(e);
  }
}

function renderizarTemplates() {
  const container = document.getElementById('listaTemplatesContainer');
  if (!container) return;

  if (listaTemplates.length === 0) {
    container.innerHTML = `<div class="bg-white p-12 rounded-2xl border border-slate-200/80 text-center text-slate-400 text-sm">Nenhum modelo cadastrado.</div>`;
    return;
  }

  container.innerHTML = listaTemplates.map(t => `
    <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-2">
      <div class="flex justify-between items-center gap-2">
        <h4 class="text-sm font-bold text-slate-900 min-w-0 truncate">${esc(t.titulo)}</h4>
        <div class="flex gap-1.5 shrink-0">
          <button onclick="abrirEdicaoTemplate(${t.id})" class="text-xs px-2.5 py-1.5 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition font-semibold">Editar</button>
          <button onclick="excluirTemplate(${t.id})" class="text-xs px-2.5 py-1.5 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-100 transition font-semibold">Excluir</button>
        </div>
      </div>
      <p class="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100 whitespace-pre-line">${esc(t.texto)}</p>
    </div>
  `).join('');
}

function salvarTemplatesLocal() {
  localStorage.setItem(`templates_${idUsuarioTemplates()}`, JSON.stringify(listaTemplates));
}

function abrirEdicaoTemplate(id) {
  const t = listaTemplates.find(x => x.id === id);
  if (!t) return;
  document.getElementById('mt_id').value = t.id;
  document.getElementById('mt_titulo').value = t.titulo || '';
  document.getElementById('mt_texto').value = t.texto || '';
  abrirModal('modalTemplate');
}

async function salvarEdicaoTemplate(event) {
  event.preventDefault();
  const id = Number(document.getElementById('mt_id').value);
  const titulo = document.getElementById('mt_titulo').value.trim();
  const texto = document.getElementById('mt_texto').value;
  if (!titulo || !texto) return;
  try {
    if (usaNuvem()) {
      const { error } = await _supabase.from('pp_templates').update({ titulo, texto }).eq('id', id);
      if (error) throw error;
    } else {
      const idx = listaTemplates.findIndex(t => t.id === id);
      if (idx !== -1) listaTemplates[idx] = { ...listaTemplates[idx], titulo, texto };
      salvarTemplatesLocal();
    }
    fecharModal('modalTemplate');
    await carregarTemplates();
    avisar('Modelo atualizado!');
  } catch (e) {
    erroGenerico(e);
  }
}

async function excluirTemplate(id) {
  const t = listaTemplates.find(x => x.id === id);
  if (!confirm('Deseja excluir este modelo?' + (t ? '\n\n' + t.titulo : ''))) return;
  try {
    if (usaNuvem()) {
      const { error } = await _supabase.from('pp_templates').delete().eq('id', id);
      if (error) throw error;
    } else {
      listaTemplates = listaTemplates.filter(t => t.id !== id);
      salvarTemplatesLocal();
    }
    await carregarTemplates();
  } catch (e) {
    erroGenerico(e);
  }
}

function atualizarSelectTemplates() {
  const select = document.getElementById('selectInserirTemplate');
  if (!select) return;

  select.innerHTML = `<option value="">Carregar Modelo...</option>` +
    listaTemplates.map(t => `<option value="${t.id}">${esc(t.titulo)}</option>`).join('');
}

// Coloca o texto do modelo no escopo. Se já houver texto, pergunta se quer substituir ou juntar.
function inserirTemplateNoEscopo(id) {
  if (!id) return;
  const temp = listaTemplates.find(t => t.id === parseInt(id));
  const campoEscopo = document.getElementById('ed_escopo');
  if (!temp || !campoEscopo) return;
  const atual = campoEscopo.value.trim();
  if (atual && !confirm('Substituir o escopo atual pelo modelo? (Cancelar = adicionar no final)')) {
    campoEscopo.value = atual + '\n' + temp.texto;
  } else {
    campoEscopo.value = temp.texto;
  }
  const titulo = document.getElementById('ed_titulo');
  if (titulo && !titulo.value.trim()) titulo.value = temp.titulo;
  campoEscopo.dispatchEvent(new Event('input', { bubbles: true }));
}
