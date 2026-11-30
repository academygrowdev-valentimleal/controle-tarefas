/* =========================================================
   tarefas.js — CRUD de tarefas (página tarefas.html)
   Cada ETAPA indica as aulas do EAD que ela revisa.
   ========================================================= */

/* ---------------------------------------------------------
   ETAPA 4 — PROTEGENDO A PÁGINA
   EAD: Condicionais · Window Location · Storage
   --------------------------------------------------------- */

const sessao = obterSessao();

if (!sessao) {
  // replace: não deixa o "voltar" do navegador trazer a página protegida
  window.location.replace('index.html');
}

/* ---------------------------------------------------------
   ESTADO DA APLICAÇÃO
   EAD: Variáveis · Arrays · Objetos · filter
   Uma tarefa: { id, usuarioId, titulo, prioridade, prazo, concluida, criadaEm }
   --------------------------------------------------------- */

let tarefas = sessao ? obterTodasTarefas().filter((t) => t.usuarioId === sessao.id) : [];
let idEmEdicao = null;

const ROTULOS_PRIORIDADE = {
  alta: { texto: 'Alta', classe: 'text-bg-danger' },
  media: { texto: 'Média', classe: 'text-bg-warning' },
  baixa: { texto: 'Baixa', classe: 'text-bg-info' },
};
const PESO_PRIORIDADE = { alta: 0, media: 1, baixa: 2 };

/* ---------------------------------------------------------
   ELEMENTOS DO DOM
   --------------------------------------------------------- */

const nomeUsuario = document.getElementById('nome-usuario');
const botaoSair = document.getElementById('botao-sair');
const botaoTema = document.getElementById('botao-tema');

const formTarefa = document.getElementById('form-tarefa');
const campoTitulo = document.getElementById('tarefa-titulo');
const campoPrioridade = document.getElementById('tarefa-prioridade');
const campoPrazo = document.getElementById('tarefa-prazo');

const filtroBusca = document.getElementById('filtro-busca');
const radiosFiltro = document.querySelectorAll('input[name="filtro-status"]');

const listaTarefas = document.getElementById('lista-tarefas');
const estadoVazio = document.getElementById('estado-vazio');
const textoVazio = document.getElementById('texto-vazio');
const botaoLimparConcluidas = document.getElementById('botao-limpar-concluidas');

const totalPendentes = document.getElementById('total-pendentes');
const totalConcluidas = document.getElementById('total-concluidas');
const barraProgresso = document.getElementById('barra-progresso');
const textoProgresso = document.getElementById('texto-progresso');

const formEditar = document.getElementById('form-editar');
const editarTitulo = document.getElementById('editar-titulo');
const editarPrioridade = document.getElementById('editar-prioridade');
const editarPrazo = document.getElementById('editar-prazo');

// Componentes JavaScript do Bootstrap (objeto global "bootstrap")
const modalEditar = new bootstrap.Modal('#modal-editar');
const toast = bootstrap.Toast.getOrCreateInstance('#toast', { delay: 2500 });
const toastMensagem = document.getElementById('toast-mensagem');

/* ---------------------------------------------------------
   FUNÇÕES UTILITÁRIAS
   EAD: Funções · Métodos de String
   --------------------------------------------------------- */

function hojeISO() {
  const hoje = new Date();
  hoje.setMinutes(hoje.getMinutes() - hoje.getTimezoneOffset());
  return hoje.toISOString().slice(0, 10);
}

const formatarData = (dataISO) => dataISO.split('-').reverse().join('/');

function avisar(mensagem) {
  toastMensagem.textContent = mensagem;
  toast.show();
}

// Salva as tarefas DESTE usuário sem apagar as dos outros usuários
function persistir() {
  const outrosUsuarios = obterTodasTarefas().filter((t) => t.usuarioId !== sessao.id);
  salvarTodasTarefas([...outrosUsuarios, ...tarefas]);
}

function tituloValido(titulo) {
  return titulo.trim().length >= 3;
}

/* ---------------------------------------------------------
   ETAPA 5 — LISTAR (Read)
   EAD: filter · sort · forEach · Criar e Inserir Elementos ·
        Manipulando Atributos (classList, dataset)
   --------------------------------------------------------- */

function obterFiltroStatus() {
  return document.querySelector('input[name="filtro-status"]:checked').value;
}

function obterTarefasVisiveis() {
  const busca = normalizar(filtroBusca.value);
  const status = obterFiltroStatus();

  const filtradas = tarefas.filter((tarefa) => {
    const casaBusca = normalizar(tarefa.titulo).includes(busca);

    let casaStatus = true;
    if (status === 'pendentes') casaStatus = !tarefa.concluida;
    if (status === 'concluidas') casaStatus = tarefa.concluida;

    return casaBusca && casaStatus;
  });

  // Pendentes primeiro; depois por prazo (sem prazo vai pro fim); depois prioridade
  return filtradas.sort((a, b) => {
    if (a.concluida !== b.concluida) return a.concluida ? 1 : -1;
    const prazoA = a.prazo || '9999-12-31';
    const prazoB = b.prazo || '9999-12-31';
    if (prazoA !== prazoB) return prazoA.localeCompare(prazoB);
    return PESO_PRIORIDADE[a.prioridade] - PESO_PRIORIDADE[b.prioridade];
  });
}

function criarBadge(texto, classe) {
  const badge = document.createElement('span');
  badge.className = `badge rounded-pill ${classe}`;
  badge.textContent = texto;
  return badge;
}

function criarItemTarefa(tarefa) {
  const li = document.createElement('li');
  li.className = `list-group-item tarefa prioridade-${tarefa.prioridade}`;
  li.classList.toggle('concluida', tarefa.concluida);
  li.dataset.id = tarefa.id;

  // Checkbox de conclusão
  const check = document.createElement('input');
  check.type = 'checkbox';
  check.className = 'form-check-input';
  check.id = `check-${tarefa.id}`;
  check.checked = tarefa.concluida;
  check.dataset.acao = 'concluir';

  // Conteúdo: título + badges
  const conteudo = document.createElement('div');
  conteudo.className = 'tarefa__conteudo';

  const titulo = document.createElement('label');
  titulo.className = 'tarefa__titulo d-block fw-medium';
  titulo.htmlFor = check.id;
  titulo.textContent = tarefa.titulo; // textContent: o texto do usuário nunca vira HTML

  const detalhes = document.createElement('div');
  detalhes.className = 'd-flex flex-wrap gap-1 mt-1';

  const prioridade = ROTULOS_PRIORIDADE[tarefa.prioridade];
  detalhes.appendChild(criarBadge(prioridade.texto, prioridade.classe));

  if (tarefa.prazo) {
    const atrasada = !tarefa.concluida && tarefa.prazo < hojeISO();
    const venceHoje = !tarefa.concluida && tarefa.prazo === hojeISO();

    let classePrazo = 'bg-body-secondary text-body border';
    let textoPrazo = `Prazo: ${formatarData(tarefa.prazo)}`;
    if (atrasada) {
      classePrazo = 'text-bg-danger';
      textoPrazo = `Atrasada · ${formatarData(tarefa.prazo)}`;
    } else if (venceHoje) {
      classePrazo = 'text-bg-warning';
      textoPrazo = 'Vence hoje';
    }
    detalhes.appendChild(criarBadge(textoPrazo, classePrazo));
  }

  conteudo.append(titulo, detalhes);

  // Ações
  const acoes = document.createElement('div');
  acoes.className = 'tarefa__acoes';

  const botaoEditar = document.createElement('button');
  botaoEditar.type = 'button';
  botaoEditar.className = 'btn btn-sm btn-outline-secondary';
  botaoEditar.textContent = 'Editar';
  botaoEditar.dataset.acao = 'editar';
  botaoEditar.setAttribute('aria-label', `Editar "${tarefa.titulo}"`);

  const botaoExcluir = document.createElement('button');
  botaoExcluir.type = 'button';
  botaoExcluir.className = 'btn btn-sm btn-outline-danger';
  botaoExcluir.textContent = 'Excluir';
  botaoExcluir.dataset.acao = 'excluir';
  botaoExcluir.setAttribute('aria-label', `Excluir "${tarefa.titulo}"`);

  acoes.append(botaoEditar, botaoExcluir);

  li.append(check, conteudo, acoes);
  return li;
}

function renderizarLista() {
  const visiveis = obterTarefasVisiveis();
  listaTarefas.innerHTML = '';

  visiveis.forEach((tarefa) => {
    listaTarefas.appendChild(criarItemTarefa(tarefa));
  });

  const vazia = visiveis.length === 0;
  estadoVazio.classList.toggle('d-none', !vazia);
  listaTarefas.classList.toggle('d-none', vazia);

  if (tarefas.length === 0) {
    textoVazio.textContent = 'Nenhuma tarefa ainda. Que tal criar a primeira?';
  } else {
    textoVazio.textContent = 'Nenhuma tarefa encontrada com esse filtro.';
  }
}

/* ---------------------------------------------------------
   ETAPA 6 — RESUMO / PROGRESSO
   EAD: reduce · Operadores aritméticos · Condicionais
   --------------------------------------------------------- */

function renderizarResumo() {
  const concluidas = tarefas.reduce((total, t) => (t.concluida ? total + 1 : total), 0);
  const pendentes = tarefas.length - concluidas;
  const percentual = tarefas.length > 0 ? Math.round((concluidas / tarefas.length) * 100) : 0;

  totalPendentes.textContent = pendentes;
  totalConcluidas.textContent = concluidas;

  barraProgresso.setAttribute('aria-valuenow', percentual);
  barraProgresso.firstElementChild.style.width = `${percentual}%`;

  if (tarefas.length === 0) {
    textoProgresso.textContent = 'Nenhuma tarefa cadastrada.';
  } else if (pendentes === 0) {
    textoProgresso.textContent = 'Tudo concluído. Mandou bem! 🎉';
  } else {
    textoProgresso.textContent = `${percentual}% concluído`;
  }

  botaoLimparConcluidas.classList.toggle('d-none', concluidas === 0);
}

function renderizar() {
  renderizarLista();
  renderizarResumo();
}

/* ---------------------------------------------------------
   ETAPA 5 — CRIAR (Create)
   EAD: Eventos (submit) · push · Validação com if
   --------------------------------------------------------- */

function criarTarefa(evento) {
  evento.preventDefault();

  const titulo = campoTitulo.value.trim();
  if (!tituloValido(titulo)) {
    campoTitulo.classList.add('is-invalid');
    campoTitulo.focus();
    return;
  }

  tarefas.push({
    id: gerarId(),
    usuarioId: sessao.id,
    titulo,
    prioridade: campoPrioridade.value,
    prazo: campoPrazo.value, // '' quando não informado
    concluida: false,
    criadaEm: new Date().toISOString(),
  });

  persistir();
  formTarefa.reset();
  campoTitulo.focus();
  renderizar();
  avisar('Tarefa adicionada.');
}

/* ---------------------------------------------------------
   ETAPA 6 — CONCLUIR, EDITAR (Update) e EXCLUIR (Delete)
   EAD: find · findIndex · filter · Delegação de eventos
   --------------------------------------------------------- */

function alternarConclusao(id) {
  const tarefa = tarefas.find((t) => t.id === id);
  if (!tarefa) return;

  tarefa.concluida = !tarefa.concluida;
  persistir();
  renderizar();
  avisar(tarefa.concluida ? 'Tarefa concluída. ✔' : 'Tarefa reaberta.');
}

function abrirEdicao(id) {
  const tarefa = tarefas.find((t) => t.id === id);
  if (!tarefa) return;

  idEmEdicao = id;
  editarTitulo.value = tarefa.titulo;
  editarPrioridade.value = tarefa.prioridade;
  editarPrazo.value = tarefa.prazo;
  editarTitulo.classList.remove('is-invalid');

  modalEditar.show();
}

function salvarEdicao(evento) {
  evento.preventDefault();

  const titulo = editarTitulo.value.trim();
  if (!tituloValido(titulo)) {
    editarTitulo.classList.add('is-invalid');
    return;
  }

  const indice = tarefas.findIndex((t) => t.id === idEmEdicao);
  if (indice === -1) return;

  // Spread: copia a tarefa antiga e sobrescreve só o que mudou
  tarefas[indice] = {
    ...tarefas[indice],
    titulo,
    prioridade: editarPrioridade.value,
    prazo: editarPrazo.value,
  };

  persistir();
  modalEditar.hide();
  renderizar();
  avisar('Tarefa atualizada.');
}

function excluirTarefa(id) {
  const tarefa = tarefas.find((t) => t.id === id);
  if (!tarefa) return;

  if (!confirm(`Excluir a tarefa "${tarefa.titulo}"?`)) return;

  tarefas = tarefas.filter((t) => t.id !== id);
  persistir();
  renderizar();
  avisar('Tarefa excluída.');
}

function limparConcluidas() {
  const quantidade = tarefas.filter((t) => t.concluida).length;
  if (quantidade === 0) return;

  if (!confirm(`Remover ${quantidade} tarefa(s) concluída(s)?`)) return;

  tarefas = tarefas.filter((t) => !t.concluida);
  persistir();
  renderizar();
  avisar(`${quantidade} tarefa(s) removida(s).`);
}

/* ---------------------------------------------------------
   SAIR e TEMA
   --------------------------------------------------------- */

function sair() {
  encerrarSessao();
  sessionStorage.removeItem(CHAVES.filtro);
  window.location.replace('index.html');
}

function atualizarBotaoTema() {
  const escuro = document.documentElement.getAttribute('data-bs-theme') === 'dark';
  botaoTema.textContent = escuro ? '☀️' : '🌙';
}

function alternarTema() {
  const atual = document.documentElement.getAttribute('data-bs-theme');
  const novo = atual === 'dark' ? 'light' : 'dark';
  aplicarTema(novo);
  localStorage.setItem(CHAVES.tema, novo);
  atualizarBotaoTema();
}

/* ---------------------------------------------------------
   INICIALIZAÇÃO — ligando os eventos
   --------------------------------------------------------- */

if (sessao) {
  nomeUsuario.textContent = sessao.nome.split(' ')[0];

  formTarefa.addEventListener('submit', criarTarefa);
  formEditar.addEventListener('submit', salvarEdicao);
  campoTitulo.addEventListener('input', () => campoTitulo.classList.remove('is-invalid'));
  editarTitulo.addEventListener('input', () => editarTitulo.classList.remove('is-invalid'));

  // Delegação de eventos: UM listener na lista atende todas as tarefas
  listaTarefas.addEventListener('click', (evento) => {
    const alvo = evento.target.closest('[data-acao]');
    if (!alvo) return;

    const id = alvo.closest('.tarefa').dataset.id;
    const acao = alvo.dataset.acao;

    if (acao === 'concluir') alternarConclusao(id);
    if (acao === 'editar') abrirEdicao(id);
    if (acao === 'excluir') excluirTarefa(id);
  });

  // Filtros. O status escolhido fica no sessionStorage (só vale para esta aba)
  filtroBusca.addEventListener('input', renderizarLista);
  radiosFiltro.forEach((radio) => {
    radio.addEventListener('change', () => {
      sessionStorage.setItem(CHAVES.filtro, radio.value);
      renderizarLista();
    });
  });

  const filtroSalvo = sessionStorage.getItem(CHAVES.filtro);
  const radioSalvo = document.querySelector(`input[name="filtro-status"][value="${filtroSalvo}"]`);
  if (radioSalvo) radioSalvo.checked = true;

  botaoLimparConcluidas.addEventListener('click', limparConcluidas);
  botaoSair.addEventListener('click', sair);
  botaoTema.addEventListener('click', alternarTema);

  // Foco no modal ao abrir (evento próprio do Bootstrap)
  document.getElementById('modal-editar').addEventListener('shown.bs.modal', () => editarTitulo.focus());

  atualizarBotaoTema();
  renderizar();
}
