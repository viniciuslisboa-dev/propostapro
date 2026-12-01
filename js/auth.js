// Configuração do Supabase
const SUPABASE_URL = "https://ndzkhiweymeordxjieho.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5kemtoaXdleW1lb3JkeGppZWhvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODgxMjc5NDcsImV4cCI6MjEwMzcwMzk0N30.jFcJWEKx0v-AdXBHgpNgaWNed1ooYABH4Mza4tU-LVI";

const _supabase = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
let modoCadastro = false;
let idiomaAtual = 'pt';
const SENHA_MINIMA = 8;

window.addEventListener('DOMContentLoaded', () => {
  criarLinkEsqueciSenha();
  verificarSessaoAtiva();
});

// Veio do modo demonstração pelo botão "Criar conta grátis": já abre a tela de cadastro
window.addEventListener('load', () => {
  let abrir = false;
  try { abrir = sessionStorage.getItem('ppAbrirCadastro') === '1'; sessionStorage.removeItem('ppAbrirCadastro'); } catch (e) { /* ignora */ }
  if (!abrir || modoCadastro) return;
  setTimeout(() => {
    if (typeof window.alternarModoAuth === 'function') window.alternarModoAuth();
    exibirFeedback('Crie sua conta grátis abaixo. Leva menos de 1 minuto.', false);
    const campo = document.getElementById('email');
    if (campo) campo.focus();
  }, 0);
});

/* ===================== LOGIN E CADASTRO ===================== */

function alternarVisibilidadeSenha() {
  const campo = document.getElementById('password');
  campo.type = campo.type === 'password' ? 'text' : 'password';
}

function alternarModoAuth() {
  modoCadastro = !modoCadastro;
  const painel = document.getElementById('painelForcaSenha');
  if (modoCadastro) painel.classList.remove('hidden');
  else painel.classList.add('hidden');

  // Textos em português (o idiomas.js traduz sozinho para inglês e espanhol)
  const btnEntrar = document.getElementById('txtBtnEntrar');
  const btnCriar = document.getElementById('txtBtnCriarConta');
  if (btnEntrar) btnEntrar.innerText = modoCadastro ? 'Registrar Minha Conta' : 'Entrar';
  if (btnCriar) btnCriar.innerText = modoCadastro ? 'Já possui uma conta? Fazer Login' : 'Criar Nova Conta';

  const link = document.getElementById('btnEsqueciSenha');
  if (link) link.classList.toggle('hidden', modoCadastro);

  if (typeof mudarIdioma === 'function') mudarIdioma(idiomaAtual);
  ocultarFeedback();
}

function avaliarForcaSenha(senha) {
  if (!modoCadastro) return;
  const b1 = document.getElementById('barForca1'), b2 = document.getElementById('barForca2'), b3 = document.getElementById('barForca3');
  const stat = document.getElementById('txtForcaStatus');
  let p = (senha.length >= 8 ? 1 : 0) + (/\d/.test(senha) ? 1 : 0) + (/[!@#$%^&*]/.test(senha) ? 1 : 0);

  if (p === 1) { b1.className = "w-1/3 h-full bg-rose-500"; stat.innerText = "Fraca"; stat.className = "text-rose-500 font-bold"; }
  else if (p === 2) { b1.className = b2.className = "w-1/3 h-full bg-amber-500"; stat.innerText = "Média"; stat.className = "text-amber-500 font-bold"; }
  else if (p === 3) { b1.className = b2.className = b3.className = "w-1/3 h-full bg-emerald-500"; stat.innerText = "Forte"; stat.className = "text-emerald-600 font-bold"; }
}

function exibirFeedback(msg, erro = true) {
  const box = document.getElementById('boxFeedback');
  box.innerText = msg;
  box.className = `p-3 rounded-xl text-xs font-medium text-center border ${erro ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`;
  box.classList.remove('hidden');
}

function ocultarFeedback() {
  document.getElementById('boxFeedback').classList.add('hidden');
}

// Traduz os erros do Supabase para português fácil de entender
function traduzirErroAuth(err, contexto) {
  const codigo = String((err && err.code) || '').toLowerCase();
  const msg = String((err && err.message) || '').toLowerCase();
  const suporte = "Fale com o suporte pelo WhatsApp (98) 99109-4467.";

  if (codigo === 'email_address_not_authorized' || msg.includes('not authorized')) {
    return "Não foi possível enviar e-mail para este endereço no momento. " + suporte;
  }
  if (codigo === 'over_email_send_rate_limit' || codigo === 'over_request_rate_limit' || msg.includes('rate limit') || msg.includes('too many')) {
    return "Muitas tentativas seguidas. Aguarde alguns minutos e tente de novo.";
  }
  if (codigo === 'user_already_exists' || msg.includes('already registered')) {
    return "Este e-mail já tem cadastro. Clique em \"Já possui uma conta? Fazer Login\" para entrar.";
  }
  if (codigo === 'weak_password' || msg.includes('password should be') || msg.includes('weak password')) {
    return "Senha fraca. Use pelo menos 8 caracteres, com letras e números.";
  }
  if (codigo === 'invalid_credentials' || msg.includes('invalid login credentials')) {
    if (contexto === 'cadastro') {
      return "Este e-mail já tem cadastro com outra senha. Clique em \"Já possui uma conta? Fazer Login\".";
    }
    return "E-mail ou senha incorretos.";
  }
  if (codigo === 'email_not_confirmed' || msg.includes('email not confirmed')) {
    return "E-mail ainda não confirmado. " + suporte;
  }
  if (codigo === 'email_address_invalid' || msg.includes('invalid email') || msg.includes('is invalid')) {
    return "Este e-mail parece inválido. Confira se digitou certo.";
  }
  if (codigo === 'signup_disabled' || msg.includes('signups not allowed')) {
    return "Novos cadastros estão temporariamente desativados. " + suporte;
  }
  if (msg.includes('failed to fetch') || msg.includes('network')) {
    return "Sem conexão com a internet. Verifique e tente de novo.";
  }
  return "Não foi possível concluir agora. Tente de novo. " + suporte;
}

async function processarAutenticacao(event) {
  event.preventDefault();
  ocultarFeedback();

  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  try {
    if (!modoCadastro) {
      const { data, error } = await _supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      ativarPainelApp(data.user, false);
    } else {
      if (password.length < SENHA_MINIMA) {
        exibirFeedback("A senha deve ter pelo menos 8 caracteres.");
        return;
      }
      const { data, error } = await _supabase.auth.signUp({ email, password, options: { data: { aceite_termos_em: new Date().toISOString(), versao_termos: '1.0' } } });
      if (error) throw error;
      if (data.session) {
        ativarPainelApp(data.user, false);
        return;
      }
      // Sem sessão: tenta entrar direto com o e-mail e a senha
      const entrada = await _supabase.auth.signInWithPassword({ email, password });
      if (entrada.error) {
        console.error(entrada.error);
        exibirFeedback(traduzirErroAuth(entrada.error, 'cadastro'));
        return;
      }
      ativarPainelApp(entrada.data.user, false);
    }
  } catch (err) {
    console.error(err);
    exibirFeedback(traduzirErroAuth(err, modoCadastro ? 'cadastro' : 'login'));
  }
}

/* ===================== ESQUECI MINHA SENHA ===================== */

function criarLinkEsqueciSenha() {
  if (document.getElementById('btnEsqueciSenha')) return;
  const campo = document.getElementById('password');
  if (!campo) return;

  const btn = document.createElement('button');
  btn.id = 'btnEsqueciSenha';
  btn.type = 'button';
  btn.className = 'text-xs font-medium text-indigo-600 hover:text-indigo-700 underline block mx-auto';
  btn.innerText = 'Esqueci minha senha';
  btn.onclick = enviarRecuperacaoSenha;
  if (modoCadastro) btn.classList.add('hidden');

  const ancora = campo.parentElement && campo.parentElement.classList.contains('relative') ? campo.parentElement : campo;
  ancora.parentNode.insertBefore(btn, ancora.nextSibling);
}

async function enviarRecuperacaoSenha() {
  ocultarFeedback();
  const email = document.getElementById('email').value.trim();
  if (!email) {
    exibirFeedback("Digite seu e-mail acima para receber o link de redefinição de senha.");
    return;
  }
  try {
    const { error } = await _supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + window.location.pathname
    });
    if (error) throw error;
    exibirFeedback("Se este e-mail estiver cadastrado, enviamos um link para redefinir a senha. Verifique também o spam.", false);
  } catch (e) {
    console.error(e);
    exibirFeedback("Não foi possível enviar o e-mail agora. Fale com o suporte pelo WhatsApp (98) 99109-4467.");
  }
}

function abrirModalNovaSenha() {
  let modal = document.getElementById('modalNovaSenha');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'modalNovaSenha';
    modal.className = 'fixed inset-0 bg-slate-900/60 backdrop-blur-sm hidden items-center justify-center p-4 z-50';
    modal.innerHTML = `
      <div class="bg-white text-slate-800 rounded-2xl shadow-xl max-w-sm w-full p-6 space-y-4">
        <h3 class="text-base font-bold">Criar nova senha</h3>
        <input id="inputNovaSenha" type="password" placeholder="Nova senha (mínimo 8 caracteres)" class="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
        <p id="msgNovaSenha" class="text-xs text-rose-600 hidden"></p>
        <button id="btnSalvarNovaSenha" type="button" class="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-xl text-sm transition">Salvar nova senha</button>
      </div>`;
    document.body.appendChild(modal);
    document.getElementById('btnSalvarNovaSenha').onclick = salvarNovaSenha;
  }
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

async function salvarNovaSenha() {
  const campo = document.getElementById('inputNovaSenha');
  const msg = document.getElementById('msgNovaSenha');
  const senha = campo.value;
  msg.classList.add('hidden');

  if (senha.length < SENHA_MINIMA) {
    msg.innerText = "A senha deve ter pelo menos 8 caracteres.";
    msg.classList.remove('hidden');
    return;
  }
  try {
    const { error } = await _supabase.auth.updateUser({ password: senha });
    if (error) throw error;
    campo.value = '';
    const modal = document.getElementById('modalNovaSenha');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    alert('Senha atualizada com sucesso!');
  } catch (e) {
    console.error(e);
    msg.innerText = traduzirErroAuth(e, 'senha');
    msg.classList.remove('hidden');
  }
}

// Quando o cliente clica no link do e-mail de recuperação, o Supabase avisa por aqui
_supabase.auth.onAuthStateChange((evento) => {
  if (evento === 'PASSWORD_RECOVERY') {
    if (document.body) abrirModalNovaSenha();
    else window.addEventListener('DOMContentLoaded', abrirModalNovaSenha);
  }
});

/* ===================== DEMONSTRAÇÃO E SAÍDA ===================== */

function entrarModoTeste() {
  const demoUUID = "00000000-0000-4000-a000-000000000000";
  ativarPainelApp({ id: demoUUID, email: 'visitante.demo@propostapro.com' }, true);
}

async function executarLogout() {
  await _supabase.auth.signOut();
  window.location.reload();
}