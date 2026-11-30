/* =========================================================
   tarefas.js — CRUD de tarefas (página tarefas.html)
   Procure os "TODO". Console aberto (F12) o tempo todo!
   ========================================================= */

/* ---------------------------------------------------------
   ETAPA 4 — PROTEGENDO A PÁGINA
   --------------------------------------------------------- */

const sessao = obterSessao();

// TODO 4.1 — Se não houver sessão, mande para index.html com
// window.location.replace (assim o botão "voltar" não traz esta página de volta).
if (!sessao) {
  window.location.replace('index.html');
}

/* ---------------------------------------------------------
   ESTADO DA APLICAÇÃO
   Uma tarefa: { id, usuarioId, titulo, prioridade, prazo, concluida, criadaEm }
   --------------------------------------------------------- */

// Só as tarefas do usuário logado (filter pelo usuarioId)
let tarefas = sessao ? obterTodasTarefas().filter((t) => t.usuarioId === sessao.id) : [];
let idEmEdicao = null;

const ROTULOS_PRIORIDADE = {
  alta: { texto: 'Alta', classe: 'text-bg-danger' },
  media: { texto: 'Média', classe: 'text-bg-warning' },
  baixa: { texto: 'Baixa', classe: 'text-bg-info' },
};

/* ---------------------------------------------------------
   ELEMENTOS DO DOM (prontos)
   --------------------------------------------------------- */

const nomeUsuario = document.getElementById('nome-usuario');
const botaoSair = document.getElementById('botao-sair');
const botaoTema = document.getElementById('botao-tema');

const formTarefa = document.getElementById('form-tarefa');
const campoTitulo = document.getElementById('tarefa-titulo');
const campoPrioridade = document.getElementById('tarefa-prioridade'); // existe depois do TODO 1.2
const campoPrazo = document.getElementById('tarefa-prazo');           // existe depois do TODO 1.2

const filtroBusca = document.getElementById('filtro-busca');
const radiosFiltro = document.querySelectorAll('input[name="filtro-status"]'); // TODO 1.3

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
   FUNÇÕES UTILITÁRIAS (prontas)
   --------------------------------------------------------- */

function hojeISO() {
  const hoje = new Date();
  hoje.setMinutes(hoje.getMinutes() - hoje.getTimezoneOffset());
  return hoje.toISOString().slice(0, 10); // 2026-11-30
}

const formatarData = (dataISO) => dataISO.split('-').reverse().join('/'); // 30/11/2026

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
   --------------------------------------------------------- */

function obterFiltroStatus() {
  const marcado = document.querySelector('input[name="filtro-status"]:checked');
  return marcado ? marcado.value : 'todas'; // 'todas', 'pendentes' ou 'concluidas'
}

function obterTarefasVisiveis() {
  // TODO 6.3 — Filtre "tarefas" com filter:
  //  - busca: normalizar(tarefa.titulo).includes(normalizar(filtroBusca.value))
  //  - status: 'pendentes' -> !concluida | 'concluidas' -> concluida | 'todas' -> tudo
  // Bônus: ordene com sort (pendentes primeiro, depois por prazo).
  const busca = normalizar(filtroBusca.value); // texto a ser buscado
  const status = obterFiltroStatus();  // 'todas', 'pendentes' ou 'concluidas'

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

// Pronta: leia com calma e compare com o HTML que ela gera (DevTools > Elements)
function criarItemTarefa(tarefa) {
  const li = document.createElement('li');
  li.className = `list-group-item tarefa prioridade-${tarefa.prioridade}`;
  li.classList.toggle('concluida', tarefa.concluida);
  li.dataset.id = tarefa.id;

  const check = document.createElement('input');
  check.type = 'checkbox';
  check.className = 'form-check-input';
  check.id = `check-${tarefa.id}`;
  check.checked = tarefa.concluida;
  check.dataset.acao = 'concluir';

  const conteudo = document.createElement('div');
  conteudo.className = 'tarefa__conteudo';

  const titulo = document.createElement('label');
  titulo.className = 'tarefa__titulo d-block fw-medium';
  titulo.htmlFor = check.id;
  titulo.textContent = tarefa.titulo;

  const detalhes = document.createElement('div');
  detalhes.className = 'd-flex flex-wrap gap-1 mt-1';

  const prioridade = ROTULOS_PRIORIDADE[tarefa.prioridade];
  detalhes.appendChild(criarBadge(prioridade.texto, prioridade.classe));

  if (tarefa.prazo) {
    const atrasada = !tarefa.concluida && tarefa.prazo < hojeISO();
    const classe = atrasada ? 'text-bg-danger' : 'bg-body-secondary text-body border';
    const texto = atrasada ? `Atrasada · ${formatarData(tarefa.prazo)}` : `Prazo: ${formatarData(tarefa.prazo)}`;
    detalhes.appendChild(criarBadge(texto, classe));
  }

  conteudo.append(titulo, detalhes);

  const acoes = document.createElement('div');
  acoes.className = 'tarefa__acoes';

  const botaoEditar = document.createElement('button');
  botaoEditar.type = 'button';
  botaoEditar.className = 'btn btn-sm btn-outline-secondary';
  botaoEditar.textContent = 'Editar';
  botaoEditar.dataset.acao = 'editar';

  const botaoExcluir = document.createElement('button');
  botaoExcluir.type = 'button';
  botaoExcluir.className = 'btn btn-sm btn-outline-danger';
  botaoExcluir.textContent = 'Excluir';
  botaoExcluir.dataset.acao = 'excluir';

  acoes.append(botaoEditar, botaoExcluir);
  li.append(check, conteudo, acoes);
  return li;
}

function renderizarLista() {
  const visiveis = obterTarefasVisiveis();
  listaTarefas.innerHTML = '';

  // TODO 5.2 — Para cada tarefa visível (forEach), crie o item com
  // criarItemTarefa(tarefa) e insira em listaTarefas (appendChild).

  // Estado vazio (pronto)
  const vazia = visiveis.length === 0;
  estadoVazio.classList.toggle('d-none', !vazia);
  listaTarefas.classList.toggle('d-none', vazia);
  textoVazio.textContent = tarefas.length === 0
    ? 'Nenhuma tarefa ainda. Que tal criar a primeira?'
    : 'Nenhuma tarefa encontrada com esse filtro.';
}

/* ---------------------------------------------------------
   ETAPA 6 — RESUMO / PROGRESSO
   --------------------------------------------------------- */

function renderizarResumo() {
  // TODO 6.4 (bônus) — Conte as concluídas (reduce ou filter().length),
  // calcule pendentes e o percentual e atualize:
  //  totalPendentes, totalConcluidas, textoProgresso e
  //  barraProgresso.firstElementChild.style.width = `${percentual}%`
}

function renderizar() {
  renderizarLista();
  renderizarResumo();
}

/* ---------------------------------------------------------
   ETAPA 5 — CRIAR (Create)
   --------------------------------------------------------- */

function criarTarefa(evento) {
  evento.preventDefault();

  // TODO 5.1 — O coração do CRUD:
  //  1. leia o título (trim). Se !tituloValido(titulo): adicione 'is-invalid'
  //     em campoTitulo e return
  //  2. push de um objeto tarefa em "tarefas":
  //     { id: gerarId(), usuarioId: sessao.id, titulo, prioridade, prazo,
  //       concluida: false, criadaEm: new Date().toISOString() }
  //  3. persistir(), formTarefa.reset(), renderizar(), avisar('Tarefa adicionada.')
}

/* ---------------------------------------------------------
   ETAPA 6 — CONCLUIR, EDITAR (Update) e EXCLUIR (Delete)
   --------------------------------------------------------- */

function alternarConclusao(id) {
  // TODO 6.1 — find pela tarefa, inverta "concluida" (!), persistir() e renderizar()
}

function excluirTarefa(id) {
  // TODO 6.2 — confirm(...). Se confirmar: tarefas = tarefas.filter(...),
  // persistir(), renderizar() e avisar('Tarefa excluída.')
}

function abrirEdicao(id) {
  // TODO 6.5 (desafio) — find pela tarefa, guarde o id em idEmEdicao,
  // preencha editarTitulo/editarPrioridade/editarPrazo e chame modalEditar.show()
}

function salvarEdicao(evento) {
  evento.preventDefault();
  // TODO 6.5 (desafio) — valide o título, encontre o índice (findIndex),
  // substitua a tarefa: tarefas[indice] = { ...tarefas[indice], titulo, prioridade, prazo }
  // persistir(), modalEditar.hide(), renderizar()
}

function limparConcluidas() {
  if (!confirm('Remover todas as tarefas concluídas?')) return;
  tarefas = tarefas.filter((t) => !t.concluida);
  persistir();
  renderizar();
}

/* ---------------------------------------------------------
   SAIR e TEMA
   --------------------------------------------------------- */

function sair() {
  // TODO 4.3 — encerrarSessao() e window.location.replace('index.html')
}

function alternarTema() {
  const novo = document.documentElement.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark';
  aplicarTema(novo);
  localStorage.setItem(CHAVES.tema, novo);
}

/* ---------------------------------------------------------
   INICIALIZAÇÃO
   --------------------------------------------------------- */

if (sessao) {
  nomeUsuario.textContent = sessao.nome.split(' ')[0];

  formTarefa.addEventListener('submit', criarTarefa);
  formEditar.addEventListener('submit', salvarEdicao);
  campoTitulo.addEventListener('input', () => campoTitulo.classList.remove('is-invalid'));

  // TODO 6.0 — Delegação de eventos: UM listener de 'click' em listaTarefas.
  //  const alvo = evento.target.closest('[data-acao]'); se não houver, return
  //  const id = alvo.closest('.tarefa').dataset.id
  //  conforme alvo.dataset.acao: 'concluir' | 'editar' | 'excluir'

  // TODO 6.3 — Filtros: 'input' na busca e 'change' em cada rádio (radiosFiltro)
  // chamando renderizarLista(). Bônus: salve o filtro no sessionStorage
  // (CHAVES.filtro) e restaure ao carregar a página.

  botaoLimparConcluidas.addEventListener('click', limparConcluidas);
  botaoSair.addEventListener('click', sair);
  botaoTema.addEventListener('click', alternarTema);

  renderizar();
}
