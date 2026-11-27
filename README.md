# Minhas Tarefas: sistema de controle de tarefas

Aplicação web para organizar tarefas pessoais, feita com **HTML, CSS, JavaScript e Bootstrap 5.3.9**, sem back-end.

## Funcionalidades
- Cadastro e login de usuários, com validação no padrão do Bootstrap
- "Manter conectado": sessão no `localStorage` (permanente) ou no `sessionStorage` (até fechar a aba)
- Página de tarefas protegida: sem login, volta para a tela de entrada
- CRUD de tarefas (criar, listar, editar em modal, excluir), separadas por usuário
- Conclusão de tarefas, com texto riscado e barra de progresso
- Prioridade (alta, média, baixa), prazo e aviso de tarefa atrasada
- Busca e filtro (todas, pendentes, concluídas); o filtro fica salvo no `sessionStorage`
- Tema claro/escuro (`data-bs-theme`) salvo no `localStorage`
- Layout responsivo, feito com abordagem mobile first

## Estrutura
O projeto será construido em aula a partir da versão base disponibilizada no primeiro commit. Após serão implementados os TODOs numerados por etapa.
```
  index.html        login e cadastro
  tarefas.html      lista de tarefas
  css/style.css     ajustes próprios (mobile first)
  js/storage.js     funções de localStorage/sessionStorage (compartilhadas)
  js/auth.js        cadastro e login
  js/tarefas.js     CRUD, filtros, resumo, sair
```

## Como rodar
Abra `index.html` no navegador ou use a extensão **Live Server** do VS Code. O Bootstrap vem por CDN, então é preciso estar conectado à internet.

## Aviso importante
A autenticação é **simulada** para fins de estudo: usuários e senhas ficam no navegador, sem criptografia. Em um sistema real, cadastro e login acontecem no servidor, com senhas armazenadas como hash.
