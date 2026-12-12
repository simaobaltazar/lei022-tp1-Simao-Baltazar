# Projeto: Service Manager – TP5 (MySubs)

**Identificação do estudante:** Simão Baltazar (Nº de Aluno: 240001316)  
**Domínio:** Gestão de subscrições

**TP5:** Foi acrescentada autenticação e autorização à API: registo e login com password, sessão com JWT, papéis `USER` e `ADMIN`, e cada utilizador só acede às suas próprias subscrições.

## Tecnologias e versões

| Parte | Tecnologias |
| :--- | :--- |
| Frontend | React 19, Vite 8, React Router 6.30 |
| API | Node.js v24, Express 5, Zod 3, cors, bcryptjs, jsonwebtoken|
| Base de dados | PostgreSQL 16 (Docker) e Prisma 6 |

## Instalação

1. Clone o repositório e instale as dependências:

   ```bash
   git clone https://github.com/simaobaltazar/lei022-tp1-Simao-Baltazar.git
   cd lei022-tp1-Simao-Baltazar
   cd backend && npm install
   cd ../frontend && npm install
   ```

2. Crie os ficheiros `.env` a partir dos exemplos (`backend/.env.example` e `frontend/.env.example`).

3. No `backend/.env`, gere um segredo aleatório para o `JWT_SECRET`:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

   Se faltar o `JWT_SECRET` ou o `DATABASE_URL`, a API não arranca.

O `.env` e o `node_modules` estão no `.gitignore`. O `.env.example` não contém segredos reais.

## Execução (BD → API → Frontend)

```bash
# 1. Base de dados
cd backend
docker compose up -d
npx prisma migrate reset
npm run db:seed

# 2. API (http://localhost:3000)
npm start

# 3. Frontend (http://localhost:5173)
cd ../frontend
npm run dev
```

## Utilizadores de teste

Criados pelo seed:

| Email | Password | Papel |
| :--- | :--- | :--- |
| `admin@mysubs.pt` | `Admin123!` | ADMIN |
| `salvador@example.com` | `User123!` | USER |
| `maria@exemplo.pt` | `User123!` | USER |

## Rotas e permissões

| Rota | Sem sessão | USER | ADMIN |
| :--- | :--- | :--- | :--- |
| `POST /api/auth/register` | ✅ | ✅ | ✅ |
| `POST /api/auth/login` | ✅ (máx. 10 tentativas / 15 min) | ✅ | ✅ |
| `GET /api/serviceManager` |  401 | Só as suas | Todas |
| `POST /api/serviceManager` |  401 | ✅ (dono = utilizador da sessão) | ✅ |
| `GET/PUT/DELETE /api/serviceManager/:id` |  401 | Só as suas (as outras dão 404) | Todas |
| `GET /api/users` |  401 |  403 | ✅ |
| `GET/PUT/DELETE /api/users/:id` |  401 | Só o próprio (os outros dão 403) | Todos |

## Sessão: JWT

Foi escolhido o **JWT** em vez de sessões no servidor, porque a API não precisa de guardar sessões e não é preciso proteção CSRF.

* **Login:** a API verifica a password com o bcrypt e devolve um token assinado (HS256) com o `sub` e o `role`, válido por **1 hora**.
* **Pedidos:** o frontend envia `Authorization: Bearer <token>`. A API valida a assinatura, o algoritmo e a expiração em todas as rotas protegidas.
* **Logout:** o frontend apaga o token; o token também deixa de ser aceite quando expira.
* **Armazenamento:** o token fica no `localStorage`. O risco é se houver um script injetado poderia lê-lo.
* **401:** com um token em falta, inválido ou expirado, o frontend apaga a sessão e volta ao login. **403:** mostra "Acesso recusado".

## Outras proteções

* As passwords são guardadas só como hash bcrypt, e o `passwordHash` nunca é devolvido nas respostas.
* O login devolve sempre "Credenciais inválidas".
* Os emails são guardados em minúsculas.
* Validação no servidor com Zod.
* CORS só para `http://localhost:5173`, e limite de 10 kB no corpo dos pedidos.

## Testes

Coleção do Postman em `tests/tp5/postman/TP5-seguranca.postman_collection.json`. As capturas estão em `tests/tp5/`.

| Teste | Esperado | 
| :--- | :--- |
| A1 – Registo válido | 201 |
| A2 – Login com password errada | 401 "Credenciais inválidas" |
| A3/A4/A5 – Login USER, USER e ADMIN | 200 com token |
| S1 – Recurso protegido sem token | 401 |
| R1 – Criar subscrição | 201, dono = utilizador da sessão |
| R2 – Listar as subscrições da Maria | 200 |
| R3 – IDOR: ver a subscrição de outro utilizador | 404 |
| R4 – Mass Assignment: enviar `userId` no body | 400 |
| U1 – USER lista utilizadores | 403 |
| U2 – ADMIN lista utilizadores | 200 |

## Commit a avaliar

Tag `tp5-entrega`.

## Utilização de IA

* **Ferramenta:** Claude
* **Finalidade:** Planeamento do trabalho, explicação dos conceitos de segurança (JWT, bcrypt, RBAC, IDOR, Mass Assignment) e revisão do código.
