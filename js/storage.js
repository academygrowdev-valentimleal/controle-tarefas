/* =========================================================
   storage.js — funções compartilhadas pelas duas páginas
   EAD: Funções · Objetos · Armazenamento Web (Local e
        Session Storage) · Lidando com erros (try/catch)

   localStorage   -> fica salvo mesmo fechando o navegador
   sessionStorage -> some quando a aba é fechada
   Os dois só guardam TEXTO, por isso usamos JSON.
   ========================================================= */

const CHAVES = {
  usuarios: 'tarefas.usuarios', // localStorage: lista de usuários cadastrados
  tarefas: 'tarefas.lista',     // localStorage: tarefas de todos os usuários
  sessao: 'tarefas.sessao',     // localStorage (manter conectado) OU sessionStorage
  filtro: 'tarefas.filtro',     // sessionStorage: filtro escolhido nesta aba
  tema: 'tarefas.tema',         // localStorage: claro ou escuro
};

/* ---------- Leitura e escrita genéricas (prontas) ---------- */

function lerJSON(armazenamento, chave, valorPadrao) {
  try {
    const texto = armazenamento.getItem(chave);
    return texto ? JSON.parse(texto) : valorPadrao;
  } catch (erro) {
    console.error(`Não foi possível ler "${chave}":`, erro);
    return valorPadrao;
  }
}

function salvarJSON(armazenamento, chave, valor) {
  try {
    armazenamento.setItem(chave, JSON.stringify(valor));
  } catch (erro) {
    console.error(`Não foi possível salvar "${chave}":`, erro);
  }
}

/* ---------- Usuários (prontas) ---------- */

function obterUsuarios() {
  return lerJSON(localStorage, CHAVES.usuarios, []);
}

function salvarUsuarios(usuarios) {
  salvarJSON(localStorage, CHAVES.usuarios, usuarios);
}

/* ---------- Sessão (quem está logado) ---------- */

function iniciarSessao(usuario, lembrar) {
  // TODO 3.4 — Monte um objeto sessao com id, nome e email do usuário
  // (NUNCA a senha!). Se "lembrar" for true, salve no localStorage;
  // senão, no sessionStorage. Use salvarJSON(destino, CHAVES.sessao, sessao).
  const sessao = { id: usuario.id, nome: usuario.nome, email: usuario.email };
  const destino = lembrar ? localStorage : sessionStorage;
  salvarJSON(destino, CHAVES.sessao, sessao);
}

function obterSessao() {
  // TODO 3.5 — Procure a sessão primeiro no sessionStorage e, se não achar,
  // no localStorage. Dica: lerJSON(...) || lerJSON(...)
  return lerJSON(sessionStorage, CHAVES.sessao, null) || lerJSON(localStorage, CHAVES.sessao, null);
}

function encerrarSessao() {
  // TODO 4.2 — Remova CHAVES.sessao dos DOIS armazenamentos (removeItem).
  sessionStorage.removeItem(CHAVES.sessao);
  localStorage.removeItem(CHAVES.sessao);
}

/* ---------- Tarefas (prontas) ---------- */

function obterTodasTarefas() {
  return lerJSON(localStorage, CHAVES.tarefas, []);
}

function salvarTodasTarefas(tarefas) {
  salvarJSON(localStorage, CHAVES.tarefas, tarefas);
}

/* ---------- Utilitários ---------- */

const gerarId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const normalizar = (texto) => texto.trim().toLowerCase();

/* ---------- Tema claro/escuro (bônus, pronto) ---------- */

function aplicarTema(tema) {
  document.documentElement.setAttribute('data-bs-theme', tema);
}

aplicarTema(localStorage.getItem(CHAVES.tema) || 'light');
