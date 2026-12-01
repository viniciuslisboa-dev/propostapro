// ===== PLANOS E LIMITES DO PLANO GRATUITO =====
const LIMITE_GRATIS_PROPOSTAS = 3;
const LIMITE_GRATIS_CLIENTES = 5;
let ehPro = false;
let expiraProEm = null; // data em que o PRO acaba (null = sem data)

const MSG_LIMITE_PROPOSTAS = 'Você atingiu o limite de 3 propostas do plano gratuito. Assine o PRO para criar propostas ilimitadas.';
const MSG_LIMITE_CLIENTES = 'Você atingiu o limite de 5 clientes do plano gratuito. Assine o PRO para cadastrar clientes ilimitados.';

// Pergunta ao Supabase se esta conta tem o PRO ativo.
// Só você (pelo painel do Supabase) consegue liberar o PRO: o cliente não consegue se dar o plano sozinho.
async function carregarAssinatura() {
  ehPro = false;
  expiraProEm = null;
  if (!usuarioAtual || ehModoDemo) return;
  try {
    const { data, error } = await _supabase
      .from('pp_assinaturas')
      .select('plano, expira_em')
      .eq('user_id', usuarioAtual.id)
      .maybeSingle();
    if (error) throw error;
    ehPro = !!data && (!data.expira_em || new Date(data.expira_em) > new Date());
    expiraProEm = ehPro && data.expira_em ? new Date(data.expira_em) : null;
  } catch (e) {
    console.error('Erro ao verificar assinatura:', e);
  }
}

function atualizarBadgeSessao() {
  const badge = document.getElementById('statusSessaoBadge');
  const badgeCelular = document.getElementById('statusSessaoBadgeCelular');
  let texto, classe;
  if (ehModoDemo) {
    texto = 'Modo Demonstração (Limite: 3 Propostas)';
    classe = 'text-[10px] font-medium px-2.5 py-1 bg-amber-500/10 text-amber-400 rounded-full border border-amber-500/20';
  } else if (ehPro) {
    texto = 'Plano PRO Ativo ⚡';
    classe = 'text-[10px] font-bold px-2.5 py-1 bg-emerald-500/10 text-emerald-400 rounded-full border border-emerald-500/20';
  } else {
    texto = 'Plano Gratuito (Limite: 3 Propostas)';
    classe = 'text-[10px] font-medium px-2.5 py-1 bg-indigo-500/10 text-indigo-300 rounded-full border border-indigo-500/20';
  }
  if (badge) { badge.innerText = texto; badge.className = 'inline-block ' + classe; }
  if (badgeCelular) badgeCelular.innerText = texto;
  atualizarInfoPlanos();
}

// Mostra até quando o PRO vale e ajusta o botão do plano gratuito
function atualizarInfoPlanos() {
  const info = document.getElementById('infoValidadePro');
  const btnGratis = document.getElementById('btnPlanoGratuito');
  if (btnGratis) btnGratis.innerText = ehPro ? 'Incluído no PRO' : 'Plano Atual';
  if (!info) return;
  if (ehPro) {
    info.classList.remove('hidden');
    info.innerHTML = expiraProEm
      ? '<span>Seu PRO está ativo até</span> <span>' + expiraProEm.toLocaleDateString(document.documentElement.lang || 'pt-BR') + '</span><span>. Se renovar antes, os dias são somados.</span>'
      : '<span>Seu PRO está ativo.</span>';
  } else {
    info.classList.add('hidden');
  }
}

function avisarLimite(tipo) {
  if (tipo === 'proposta' && ehModoDemo) {
    alert(`Limite de ${LIMITE_GRATIS_PROPOSTAS} propostas atingido no modo de demonstração. Crie uma conta para continuar.`);
    return;
  }
  alert(tipo === 'proposta' ? MSG_LIMITE_PROPOSTAS : MSG_LIMITE_CLIENTES);
  if (!ehModoDemo && typeof alternarAba === 'function') alternarAba('planos');
}

function podeCriarProposta() {
  if (ehPro || propostasGuardadas.length < LIMITE_GRATIS_PROPOSTAS) return true;
  avisarLimite('proposta');
  return false;
}

function podeCriarCliente() {
  if (ehPro || listaClientes.length < LIMITE_GRATIS_CLIENTES) return true;
  avisarLimite('cliente');
  return false;
}

// O banco de dados também barra quem passa do limite (segurança extra): ele devolve o erro LIMITE_GRATIS
function tratarErroLimite(err, tipo) {
  if (err && /LIMITE_GRATIS/.test(String(err.message || ''))) {
    avisarLimite(tipo);
    return true;
  }
  return false;
}