# Projeto: Service Manager – TP4 (MySubs)

**Identificação do estudante:** Simão Baltazar (Nº de Aluno: 240001316)  
**Domínio:** Gestão de subscrições

**TP4:** Foi criada a **MySubs**, uma interface web em React que consome a API REST dos trabalhos anteriores. Permite consultar, criar, editar e apagar subscrições e utilizadores, com os dados guardados no PostgreSQL através da API.

## Tecnologias e versões

| Parte | Tecnologias |
| :--- | :--- |
| Frontend | React 19, Vite 8, React Router 6.30, CSS simples |
| API | Node.js v24.21.0, Express 5, Zod 3, cors |
| Base de dados | PostgreSQL 16 (Docker) e Prisma 6 |

## Instalação

1. Clone o repositório:

   ```bash
   git clone https://github.com/simaobaltazar/lei022-tp1-Simao-Baltazar.git
   cd lei022-tp1-Simao-Baltazar
   ```

2. Instale as dependências e crie os ficheiros `.env` a partir dos exemplos:

   ```bash
   cd backend
   npm install
   cp .env.example .env

   cd ../frontend
   npm install
   cp .env.example .env
   ```

   O `frontend/.env` tem uma só variável, o endereço da API:

   ```
   VITE_API_URL=http://localhost:3000
   ```

## Ordem de arranque (BD → API → Frontend)

Cada passo num terminal próprio:

1. **Base de dados** (com o Docker Desktop aberto):

   ```bash
   cd backend
   docker compose up -d
   npx prisma migrate deploy
   npm run db:seed
   ```

2. **API**:

   ```bash
   cd backend
   npm start
   ```

   Fica disponível em [http://localhost:3000](http://localhost:3000). A API só aceita pedidos do browser vindos do frontend (CORS para `http://localhost:5173`).

3. **Frontend**:

   ```bash
   cd frontend
   npm run dev
   ```

   Abra [http://localhost:5173](http://localhost:5173).

## Páginas

| Página | Endereço | O que faz |
| :--- | :--- | :--- |
| Painel | `/` | Mostra o utilizador escolhido, o resumo das suas subscrições e a tabela. Permite criar, editar e apagar subscrições |
| Pesquisar | `/search` | Pesquisa as subscrições de todos os utilizadores pelo nome  |
| Definições | `/settings` | Editar o nome e o email do utilizador, e apagar a conta |
| Novo utilizador | `/users/new` | Criar um utilizador, que passa a ser o utilizador do painel |
| Não encontrada | qualquer outro | Mensagem de página inexistente, com ligação de volta ao painel principal |

O utilizador do painel escolhe-se no menu da barra de navegação (é provisório, até haver autenticação no TP5).

## Organização do código

```
frontend/src/
├── api.js          ← todas as chamadas à API
├── App.jsx         ← rotas e utilizador escolhido
├── utils.js        ← formatar datas e validar o utilizador
├── styles.css      ← estilos e versão para telemóvel(@media)
├── pages/          ← uma por ecrã
└── components/     ← peças reutilizáveis tipo Lego
```

| Componente | Função |
| :--- | :--- |
| `Navbar` | Barra de navegação, com o menu do utilizador |
| `SummaryCards` | Os 4 indicadores do resumo, calculados a partir das subscrições |
| `SubscriptionTable` | Tabela das subscrições, com os botões de editar e apagar |
| `ServiceFormModal` | Formulário da subscrição, em modo de criação ou de edição |
| `ConfirmModal` | Pedido de confirmação antes de apagar |
| `FormField` | Campo de formulário com `<label>` e mensagem de erro |
| `Spinner` | Estado "a carregar" |
| `ErrorBox` | Estado de erro, com o botão "Tentar de novo" |
| `Empty` | Estado "sem registos" |

## Testes

Testes manuais. As capturas de ecrã estão em `tests/tp4/evidencias/`.

| Teste | Evidência |
| :--- | :--- |
| Abrir o painel principal | `01-painel.png` |
| Pesquisar "netflix" | `02-pesquisa.png` |
| Criar uma subscrição e recarregar a página | `03-criar-depois-f5.png` |
| Criar com os campos vazios | `04-validacao.png` |
| Criar com um nome repetido | `05-erro-409.png` |
| API desligada | `06-api-desligada.png` |
| Painel no ecrã de telemóvel | `07-mobile.png` |

## Limitações conhecidas

* A pesquisa só encontra o **nome completo** do serviço (a API usa `equals`) ou seja "netflix" encontra "Netflix", mas "net" não.
* Não foram feitos testes automáticos.
* A pesquisa mostra as subscrições de todos os utilizadores, e não só as do utilizador escolhido vai ser corrigido no Tp5.

## Commit a avaliar

Tag `tp4-entrega`.

## Utilização de IA

* **Ferramenta:** Claude
* **Finalidade:** Planeamento do trabalho, explicação dos conceitos de React (componentes, props, estado, efeitos, rotas) e revisão do código.
* **Partes geradas:** O  `api.js`, a ligação das páginas à API e o menu de utilizador foram gerados com ajuda da IA, e depois adaptados e testados por mim. O HTML e o CSS do painel foram escritos por mim, com a explicação da IA.
