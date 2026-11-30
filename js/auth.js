/* =========================================================
   auth.js — cadastro e login (página index.html)
   EAD: Objetos e Listas de Objetos · Condicionais ·
        Métodos de Array (some, find, push) · DOM ·
        Eventos · Window Location

   ⚠️ Guardar senha no navegador NÃO é seguro. Em um sistema
   real isso acontece no back-end, com a senha criptografada.
   Aqui simulamos o fluxo para praticar lógica e DOM.
   ========================================================= */

// TODO 3.6 — Se obterSessao() retornar alguém, mande direto para tarefas.html
// (window.location.replace).
if (obterSessao()) {
  window.location.replace('tarefas.html');
}

/* ---------- Elementos (prontos) ---------- */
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

/* ---------- Funções de interface (prontas) ---------- */

// tipo: 'success' | 'danger' -> vira alert-success / alert-danger do Bootstrap
function mostrarAlerta(mensagem, tipo) {
  alerta.textContent = mensagem;
  alerta.className = `alert alert-${tipo}`; // success | danger
}

function esconderAlerta() {
  alerta.className = 'alert d-none';
}

// Padrão de validação do Bootstrap: .is-invalid no campo + texto no .invalid-feedback
// Retorna true se o campo está OK e false se tem erro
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
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* ---------- Cadastro ---------- */

function validarCadastro(dados, usuarios) {
  let valido = true;

  // Exemplo pronto (nome):
  valido = marcarCampo(cadastroNome,
    dados.nome.length < 2 ? 'Informe seu nome.' : '') && valido;

  // TODO 3.1 — Faça o mesmo para:
  //  - e-mail: inválido (emailValido) OU já cadastrado (usuarios.some(...))
  //  - senha: menos de 6 caracteres
  //  - confirmação: diferente da senha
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

  // TODO 3.2 — Adicione o novo usuário na lista com push:
  //   { id: gerarId(), nome, email, senha, criadoEm: new Date().toISOString() }
  // e salve com salvarUsuarios(usuarios).
  const novoUsuario = {
    id: gerarId(),
    nome: dados.nome,
    email: dados.email,
    senha: dados.senha,
    criadoEm: new Date().toISOString(),
  };

  usuarios.push(novoUsuario);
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

  // TODO 3.3 — Procure o usuário com find (e-mail E senha iguais).
  //  - Não achou? mostrarAlerta('E-mail ou senha incorretos.', 'danger') e return
  //  - Achou? iniciarSessao(usuario, loginLembrar.checked)
  //           e window.location.href = 'tarefas.html'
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

/* ---------- Eventos (prontos) ---------- */

formCadastro.addEventListener('submit', cadastrar);
formLogin.addEventListener('submit', entrar);

document.querySelectorAll('.form-control').forEach((campo) => {
  campo.addEventListener('input', () => campo.classList.remove('is-invalid'));
});

document.querySelectorAll('#abas-auth [data-bs-toggle="tab"]').forEach((aba) => {
  aba.addEventListener('shown.bs.tab', esconderAlerta);
});
