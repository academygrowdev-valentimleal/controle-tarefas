/* =========================================================
   auth.js — cadastro e login (página index.html)
   EAD: Variáveis · Objetos e Listas de Objetos ·
        Condicionais · Métodos de String e de Array
        (some, find, push) · DOM · Eventos · Window Location

   ⚠️ IMPORTANTE (conversar com a turma):
   Guardar senha no navegador NÃO é seguro. Em um sistema real,
   o cadastro e o login acontecem no back-end, com a senha
   criptografada (hash). Aqui simulamos o fluxo para praticar
   a lógica e o DOM.
   ========================================================= */

// Se já existe alguém logado, não faz sentido ver a tela de login
if (obterSessao()) {
  window.location.replace('tarefas.html');
}

/* ---------- Elementos ---------- */
const alerta = document.getElementById('alerta-auth');

const formLogin = document.getElementById('form-login');
const loginEmail = document.getElementById('login-email');
const loginSenha = document.getElementById('login-senha');
const loginLembrar = document.getElementById('login-lembrar');

const formCadastro = document.getElementById('form-cadastro');
const cadastroNome = document.getElementById('cadastro-nome');
const cadastroEmail = document.getElementById('cadastro-email');
const cadastroSenha = document.getElementById('cadastro-senha');
const cadastroConfirmacao = document.getElementById('cadastro-confirmacao');

/* ---------- Funções de interface ---------- */

// tipo: 'success' | 'danger' -> vira a classe alert-success / alert-danger do Bootstrap
function mostrarAlerta(mensagem, tipo) {
  alerta.textContent = mensagem;
  alerta.className = `alert alert-${tipo}`;
}

function esconderAlerta() {
  alerta.className = 'alert d-none';
}

// Marca o campo como inválido no padrão do Bootstrap (.is-invalid + .invalid-feedback)
function marcarCampo(campo, mensagemErro) {
  const feedback = campo.parentElement.querySelector('.invalid-feedback');

  if (mensagemErro) {
    campo.classList.add('is-invalid');
    if (feedback) feedback.textContent = mensagemErro;
    return false;
  }

  campo.classList.remove('is-invalid');
  return true;
}

function emailValido(email) {
  // Regra simples para estudo: texto@texto.texto
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* ---------- Cadastro ---------- */

function validarCadastro(dados, usuarios) {
  let valido = true;

  // Cada linha usa o retorno de marcarCampo (true/false) com o operador lógico &&
  valido = marcarCampo(cadastroNome,
    dados.nome.length < 2 ? 'Informe seu nome.' : '') && valido;

  let erroEmail = '';
  if (!emailValido(dados.email)) {
    erroEmail = 'Informe um e-mail válido.';
  } else if (usuarios.some((u) => u.email === dados.email)) {
    erroEmail = 'Este e-mail já está cadastrado.';
  }
  valido = marcarCampo(cadastroEmail, erroEmail) && valido;

  valido = marcarCampo(cadastroSenha,
    dados.senha.length < 6 ? 'A senha precisa ter pelo menos 6 caracteres.' : '') && valido;

  valido = marcarCampo(cadastroConfirmacao,
    dados.confirmacao !== dados.senha ? 'As senhas não conferem.' : '') && valido;

  return valido;
}

function cadastrar(evento) {
  evento.preventDefault();
  esconderAlerta();

  const dados = {
    nome: cadastroNome.value.trim(),
    email: normalizar(cadastroEmail.value),
    senha: cadastroSenha.value,
    confirmacao: cadastroConfirmacao.value,
  };

  const usuarios = obterUsuarios();
  if (!validarCadastro(dados, usuarios)) return;

  usuarios.push({
    id: gerarId(),
    nome: dados.nome,
    email: dados.email,
    senha: dados.senha, // apenas para estudo! (ver aviso no topo)
    criadoEm: new Date().toISOString(),
  });
  salvarUsuarios(usuarios);

  formCadastro.reset();

  // Volta para a aba "Entrar" usando a API JavaScript do Bootstrap
  bootstrap.Tab.getOrCreateInstance(document.getElementById('aba-login')).show();
  loginEmail.value = dados.email;
  loginSenha.focus();
  mostrarAlerta('Conta criada com sucesso! Agora é só entrar.', 'success');
}

/* ---------- Login ---------- */

function entrar(evento) {
  evento.preventDefault();
  esconderAlerta();

  const email = normalizar(loginEmail.value);
  const senha = loginSenha.value;

  const emailOk = marcarCampo(loginEmail, emailValido(email) ? '' : 'Informe um e-mail válido.');
  const senhaOk = marcarCampo(loginSenha, senha ? '' : 'Informe sua senha.');
  if (!emailOk || !senhaOk) return;

  const usuario = obterUsuarios().find((u) => u.email === email && u.senha === senha);

  if (!usuario) {
    // Mensagem genérica de propósito: não revelamos se o e-mail existe
    mostrarAlerta('E-mail ou senha incorretos.', 'danger');
    loginSenha.value = '';
    loginSenha.focus();
    return;
  }

  iniciarSessao(usuario, loginLembrar.checked);
  window.location.href = 'tarefas.html';
}

/* ---------- Eventos ---------- */

formCadastro.addEventListener('submit', cadastrar);
formLogin.addEventListener('submit', entrar);

// Tira o vermelho do campo assim que o usuário volta a digitar
document.querySelectorAll('.form-control').forEach((campo) => {
  campo.addEventListener('input', () => campo.classList.remove('is-invalid'));
});

// Ao trocar de aba, some o alerta da aba anterior (evento próprio do Bootstrap)
document.querySelectorAll('#abas-auth [data-bs-toggle="tab"]').forEach((aba) => {
  aba.addEventListener('shown.bs.tab', esconderAlerta);
});
