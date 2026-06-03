# CLAUDE.md — TeamUp Backend

> Arquivo de contexto para o Claude Code. Sempre leia este arquivo antes de modificar qualquer código.

---

## 📌 Visão Geral do Projeto

**TeamUp** é uma rede social voltada para empreendedores e colaboradores que desejam criar ou participar de startups. Usuários podem publicar ideias, formar grupos em torno delas e conectar-se com desenvolvedores, designers, investidores e outros perfis.

Este repositório contém **exclusivamente o backend** da aplicação: uma API REST construída com Node.js + TypeScript, arquitetura modular, pronta para produção e com suíte de testes de integração.

---

## 🛠 Tech Stack

| Camada              | Tecnologia                          |
|---------------------|-------------------------------------|
| Runtime             | Node.js 20 LTS                      |
| Linguagem           | TypeScript 5.x (strict mode)        |
| Framework HTTP      | Fastify 4.x                         |
| ORM                 | Prisma 5.x                          |
| Banco Principal     | MongoDB 7                           |
| Cache / Sessions    | Redis 7                             |
| Autenticação        | JWT (jsonwebtoken) + bcrypt         |
| Validação           | Zod                                 |
| Testes              | Vitest + Supertest                  |
| Logging             | Pino                                |
| Documentação API    | @fastify/swagger + Swagger UI       |
| Containerização     | Docker + Docker Compose             |
| Process Manager     | PM2 (produção)                      |
| Lint / Format       | ESLint + Prettier                   |

---

## 🏗 Arquitetura

O projeto segue uma **arquitetura modular por domínio** (Domain-Driven Modules), onde cada funcionalidade de negócio é encapsulada em seu próprio módulo com controller, service, repository, rotas e schemas independentes.

```
Requisição HTTP
    │
    ▼
[Route Layer]       → define endpoints, aplica middleware de auth/validação
    │
    ▼
[Controller Layer]  → extrai params, chama service, formata resposta HTTP
    │
    ▼
[Service Layer]     → lógica de negócio, orquestra repositórios, lança AppErrors
    │
    ▼
[Repository Layer]  → abstração do banco via Prisma, sem lógica de negócio
    │
    ▼
[Database]          → MongoDB (via Prisma) + Redis (cache/sessions)
```

**Princípios adotados:**
- Cada módulo é independente e testável isoladamente
- Services nunca importam de outros controllers
- Repositories nunca contêm lógica de negócio
- Erros de negócio são instâncias de `AppError` com código HTTP explícito
- Toda entrada é validada com Zod antes de chegar ao controller

---

## 📁 Estrutura de Pastas

```
teamup-backend/
├── src/
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.repository.ts
│   │   │   ├── auth.routes.ts
│   │   │   └── auth.schemas.ts
│   │   ├── users/
│   │   │   ├── users.controller.ts
│   │   │   ├── users.service.ts
│   │   │   ├── users.repository.ts
│   │   │   ├── users.routes.ts
│   │   │   └── users.schemas.ts
│   │   ├── posts/
│   │   │   ├── posts.controller.ts
│   │   │   ├── posts.service.ts
│   │   │   ├── posts.repository.ts
│   │   │   ├── posts.routes.ts
│   │   │   └── posts.schemas.ts
│   │   ├── groups/
│   │   │   ├── groups.controller.ts
│   │   │   ├── groups.service.ts
│   │   │   ├── groups.repository.ts
│   │   │   ├── groups.routes.ts
│   │   │   └── groups.schemas.ts
│   │   ├── comments/
│   │   │   ├── comments.controller.ts
│   │   │   ├── comments.service.ts
│   │   │   ├── comments.repository.ts
│   │   │   ├── comments.routes.ts
│   │   │   └── comments.schemas.ts
│   │   ├── likes/
│   │   │   ├── likes.controller.ts
│   │   │   ├── likes.service.ts
│   │   │   ├── likes.repository.ts
│   │   │   ├── likes.routes.ts
│   │   │   └── likes.schemas.ts
│   │   ├── shares/
│   │   │   ├── shares.controller.ts
│   │   │   ├── shares.service.ts
│   │   │   ├── shares.repository.ts
│   │   │   ├── shares.routes.ts
│   │   │   └── shares.schemas.ts
│   │   └── notifications/
│   │       ├── notifications.controller.ts
│   │       ├── notifications.service.ts
│   │       ├── notifications.repository.ts
│   │       └── notifications.routes.ts
│   ├── shared/
│   │   ├── errors/
│   │   │   ├── AppError.ts
│   │   │   └── http-errors.ts
│   │   ├── middleware/
│   │   │   ├── authenticate.ts       ← verifica JWT e injeta req.user
│   │   │   ├── error-handler.ts      ← converte AppError em resposta JSON
│   │   │   ├── rate-limiter.ts       ← @fastify/rate-limit
│   │   │   └── request-logger.ts
│   │   ├── utils/
│   │   │   ├── jwt.ts
│   │   │   ├── hash.ts
│   │   │   ├── pagination.ts
│   │   │   └── slugify.ts
│   │   └── types/
│   │       ├── fastify.d.ts          ← augmentation: FastifyRequest.user
│   │       └── index.ts
│   ├── config/
│   │   ├── env.ts                    ← parse/validação das env vars com Zod
│   │   ├── database.ts               ← instância Prisma Client (singleton)
│   │   └── redis.ts                  ← instância Redis Client (singleton)
│   ├── app.ts                        ← factory: registra plugins, rotas, hooks
│   └── server.ts                     ← entry point: inicia escuta na porta
├── tests/
│   ├── integration/
│   │   ├── auth.test.ts
│   │   ├── users.test.ts
│   │   ├── posts.test.ts
│   │   ├── groups.test.ts
│   │   ├── comments.test.ts
│   │   ├── likes.test.ts
│   │   └── shares.test.ts
│   └── helpers/
│       ├── setup.ts                  ← antes de todos os testes
│       ├── teardown.ts               ← depois de todos os testes
│       ├── factories.ts              ← criação de dados de teste
│       └── request.ts                ← wrapper do Supertest
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── docker/
│   ├── Dockerfile
│   ├── Dockerfile.dev
│   └── .dockerignore
├── .env.example
├── .env.test
├── docker-compose.yml
├── docker-compose.prod.yml
├── .github/
│   └── workflows/
│       ├── ci.yml                    ← lint, build e testes em cada PR/push
│       └── cd.yml                   ← deploy automático em merge na main
├── vitest.config.ts
├── tsconfig.json
├── tsconfig.build.json
├── .eslintrc.cjs
├── .prettierrc
└── package.json
```

---

## 🗄 Schema do Banco de Dados

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mongodb"
  url      = env("DATABASE_URL")
}

model User {
  id           String   @id @default(cuid())
  email        String   @unique
  passwordHash String   @map("password_hash")
  name         String
  username     String   @unique
  avatarUrl    String?  @map("avatar_url")
  bio          String?
  skills       String[]
  interests    String[]
  createdAt    DateTime @default(now()) @map("created_at")
  updatedAt    DateTime @updatedAt @map("updated_at")

  posts         Post[]
  comments      Comment[]
  likes         Like[]
  shares        Share[]
  groupMembers  GroupMember[]
  notifications Notification[]

  @@map("users")
}

model Post {
  id             String        @id @default(cuid())
  userId         String        @map("user_id")
  title          String
  description    String
  problem        String
  targetAudience String        @map("target_audience")
  category       PostCategory
  profilesNeeded String[]      @map("profiles_needed")
  likesCount     Int           @default(0) @map("likes_count")
  commentsCount  Int           @default(0) @map("comments_count")
  sharesCount    Int           @default(0) @map("shares_count")
  createdAt      DateTime      @default(now()) @map("created_at")
  updatedAt      DateTime      @updatedAt @map("updated_at")

  user     User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  comments Comment[]
  likes    Like[]
  shares   Share[]
  group    Group?

  @@map("posts")
}

model Share {
  id        String   @id @default(cuid())
  postId    String   @map("post_id")
  userId    String   @map("user_id")
  comment   String?
  createdAt DateTime @default(now()) @map("created_at")

  post Post @relation(fields: [postId], references: [id], onDelete: Cascade)
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([postId, userId])
  @@map("shares")
}

enum PostCategory {
  TECNOLOGIA
  SAUDE
  EDUCACAO
  FINANCAS
  SUSTENTABILIDADE
  MARKETPLACE
  OUTROS

  @@map("post_category")
}

model Group {
  id          String   @id @default(cuid())
  postId      String   @unique @map("post_id")
  name        String
  description String
  createdBy   String   @map("created_by")
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")

  post     Post          @relation(fields: [postId], references: [id], onDelete: Cascade)
  members  GroupMember[]
  comments Comment[]

  @@map("groups")
}

model GroupMember {
  id       String          @id @default(cuid())
  groupId  String          @map("group_id")
  userId   String          @map("user_id")
  role     GroupMemberRole @default(MEMBER)
  joinedAt DateTime        @default(now()) @map("joined_at")

  group Group @relation(fields: [groupId], references: [id], onDelete: Cascade)
  user  User  @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([groupId, userId])
  @@map("group_members")
}

enum GroupMemberRole {
  OWNER
  MEMBER

  @@map("group_member_role")
}

model Comment {
  id        String   @id @default(cuid())
  postId    String?  @map("post_id")
  groupId   String?  @map("group_id")
  userId    String   @map("user_id")
  parentId  String?  @map("parent_id")
  content   String
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  post     Post?     @relation(fields: [postId], references: [id], onDelete: Cascade)
  group    Group?    @relation(fields: [groupId], references: [id], onDelete: Cascade)
  user     User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  parent   Comment?  @relation("CommentReplies", fields: [parentId], references: [id])
  replies  Comment[] @relation("CommentReplies")

  @@map("comments")
}

model Like {
  id        String   @id @default(cuid())
  postId    String   @map("post_id")
  userId    String   @map("user_id")
  createdAt DateTime @default(now()) @map("created_at")

  post Post @relation(fields: [postId], references: [id], onDelete: Cascade)
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([postId, userId])
  @@map("likes")
}

model Notification {
  id        String           @id @default(cuid())
  userId    String           @map("user_id")
  type      NotificationType
  title     String
  body      String
  read      Boolean          @default(false)
  metadata  Json?
  createdAt DateTime         @default(now()) @map("created_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("notifications")
}

enum NotificationType {
  NEW_LIKE
  NEW_COMMENT
  NEW_GROUP_MEMBER
  NEW_POST
  NEW_SHARE

  @@map("notification_type")
}
```

---

## 🔌 Endpoints da API

Base URL: `/api/v1`

### Auth
| Método | Rota              | Auth | Descrição                        |
|--------|-------------------|------|----------------------------------|
| POST   | `/auth/register`  | ❌   | Cadastro de novo usuário         |
| POST   | `/auth/login`     | ❌   | Login, retorna access token      |
| POST   | `/auth/refresh`   | ❌   | Renova access token via refresh  |
| POST   | `/auth/logout`    | ✅   | Invalida refresh token no Redis  |
| GET    | `/auth/me`        | ✅   | Retorna usuário autenticado      |

### Users
| Método | Rota                       | Auth | Descrição                         |
|--------|----------------------------|------|-----------------------------------|
| GET    | `/users/:id`               | ❌   | Perfil público do usuário         |
| GET    | `/users/:id/posts`         | ❌   | Posts publicados pelo usuário     |
| GET    | `/users/:id/groups`        | ❌   | Grupos que o usuário participa    |
| PATCH  | `/users/me`                | ✅   | Atualizar perfil próprio          |
| PATCH  | `/users/me/avatar`         | ✅   | Upload de avatar (multipart)      |
| DELETE | `/users/me`                | ✅   | Deletar conta                     |

### Posts
| Método | Rota                  | Auth | Descrição                              |
|--------|-----------------------|------|----------------------------------------|
| GET    | `/posts`              | ❌   | Listar posts (paginado, filtro, busca) |
| GET    | `/posts/:id`          | ❌   | Detalhe de um post                     |
| POST   | `/posts`              | ✅   | Criar novo post (cria grupo automático)|
| PATCH  | `/posts/:id`          | ✅   | Atualizar post (somente autor)         |
| DELETE | `/posts/:id`          | ✅   | Deletar post (somente autor)           |
| POST   | `/posts/:id/share`    | ✅   | Compartilhar post                      |

**Query params de `/posts`:**
- `page` (default: 1), `limit` (default: 20, max: 50)
- `category`: filtro por categoria
- `search`: busca full-text em título e descrição
- `sort`: `recent` | `popular` | `mostCommented`

### Groups
| Método | Rota                          | Auth | Descrição                         |
|--------|-------------------------------|------|-----------------------------------|
| GET    | `/groups/:id`                 | ❌   | Detalhe do grupo                  |
| POST   | `/groups/:id/join`            | ✅   | Entrar no grupo                   |
| DELETE | `/groups/:id/leave`           | ✅   | Sair do grupo                     |
| DELETE | `/groups/:id/members/:userId` | ✅   | Remover membro (somente dono)     |

### Comments
| Método | Rota                          | Auth | Descrição                    |
|--------|-------------------------------|------|------------------------------|
| GET    | `/posts/:postId/comments`     | ❌   | Listar comentários do post   |
| POST   | `/posts/:postId/comments`     | ✅   | Comentar no post             |
| GET    | `/groups/:groupId/comments`   | ❌   | Listar posts do grupo        |
| POST   | `/groups/:groupId/comments`   | ✅   | Postar no grupo              |
| DELETE | `/comments/:id`               | ✅   | Deletar comentário (autor)   |

### Likes
| Método | Rota                    | Auth | Descrição           |
|--------|-------------------------|------|---------------------|
| POST   | `/posts/:postId/like`   | ✅   | Curtir/descurtir    |

### Notifications
| Método | Rota                          | Auth | Descrição                     |
|--------|-------------------------------|------|-------------------------------|
| GET    | `/notifications`              | ✅   | Listar notificações           |
| PATCH  | `/notifications/:id/read`     | ✅   | Marcar como lida              |
| PATCH  | `/notifications/read-all`     | ✅   | Marcar todas como lidas       |

---

## ⚙️ Variáveis de Ambiente

Copie `.env.example` para `.env` antes de iniciar:

```env
# .env.example

# App
NODE_ENV=development
PORT=3333
API_PREFIX=/api/v1

# Database
DATABASE_URL=mongodb://teamup:teamup@localhost:27017/teamup_dev?authSource=admin

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your-super-secret-key-change-in-production
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your-refresh-secret-change-in-production
JWT_REFRESH_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=http://localhost:3000

# Upload
MAX_FILE_SIZE_MB=5
UPLOAD_DEST=./uploads

# Rate Limit
RATE_LIMIT_MAX=100
RATE_LIMIT_WINDOW_MS=60000

# Bcrypt
BCRYPT_SALT_ROUNDS=12
```

**Para testes** (`.env.test`):
```env
NODE_ENV=test
DATABASE_URL=mongodb://teamup:teamup@localhost:27017/teamup_test?authSource=admin
REDIS_URL=redis://localhost:6379/1
JWT_SECRET=test-jwt-secret
JWT_REFRESH_SECRET=test-refresh-secret
```

---

## 🧪 Estratégia de Testes

### Filosofia
Usamos **testes de integração como camada principal de cobertura**. Cada teste bate na API real via Supertest, usando um banco de dados MongoDB dedicado para testes (banco separado do desenvolvimento).

**Não usamos mocks de banco** — os testes exercitam o stack completo: rotas → controller → service → repository → Prisma → MongoDB.

Redis é mockado apenas quando necessário (ex: sessões) usando `ioredis-mock`.

---

```

---

## 🔐 Fluxo de Autenticação

```
[Login Request]
      │
      ▼
Valida email/senha no banco
      │
      ▼
Gera ACCESS TOKEN (JWT, 15 min)
      │
Gera REFRESH TOKEN (JWT opaco, 7 dias)
      │
Armazena refresh token no Redis: key = `refresh:${userId}`, value = token hash
      │
      ▼
Retorna { accessToken, refreshToken } ao cliente

[Request Autenticado]
      │
Bearer <accessToken> no header Authorization
      │
Middleware authenticate.ts → verifica JWT → injeta req.user = { id, email }

[Renovar Token]
      │
POST /auth/refresh com { refreshToken }
      │
Valida token → consulta Redis → se válido, emite novo par de tokens
```

---

## 📐 Padrões de Código

### Nomenclatura
- **Arquivos**: `kebab-case.ts` (ex: `auth.service.ts`)
- **Classes**: `PascalCase`
- **Funções/Variáveis**: `camelCase`
- **Constantes de env/config**: `UPPER_SNAKE_CASE`
- **Tipos/Interfaces**: `PascalCase` com prefixo `I` para interfaces de repositório (ex: `IPostsRepository`)

### Convenções de Resposta da API

```typescript
// Sucesso - recurso criado
reply.status(201).send(resource)

// Sucesso - lista com paginação
reply.status(200).send({
  data: items,
  pagination: {
    page: 1,
    limit: 20,
    total: 100,
    totalPages: 5,
  },
})

// Sucesso - operação sem retorno (ex: like toggle)
reply.status(204).send()

// Erro - usar AppError lançado no service
throw new AppError('Post not found', 404, 'NOT_FOUND')
```

### Service Pattern

```typescript
// services NUNCA dependem de req/reply
// services SEMPRE lançam AppError em caso de erro de negócio
// services NUNCA fazem log (quem loga é o middleware)

export class PostsService {
  constructor(private readonly postsRepository: PostsRepository) {}

  async findById(id: string): Promise<Post> {
    const post = await this.postsRepository.findById(id)
    if (!post) throw NotFoundError('Post')
    return post
  }
}
```

### Zod Schemas

Cada módulo define seus schemas em `*.schemas.ts`. Sempre exporte o tipo inferido:

```typescript
// posts.schemas.ts
import { z } from 'zod'

export const createPostSchema = z.object({
  title: z.string().min(3).max(100),
  description: z.string().min(10).max(2000),
  problem: z.string().min(10).max(1000),
  targetAudience: z.string().min(3).max(200),
  category: z.enum(['TECNOLOGIA', 'SAUDE', 'EDUCACAO', 'FINANCAS', 'SUSTENTABILIDADE', 'MARKETPLACE', 'OUTROS']),
  profilesNeeded: z.array(z.string()).min(1).max(10),
})

export type CreatePostDto = z.infer<typeof createPostSchema>
```

---

## 🚀 Setup do Ambiente Local

```bash
# 1. Clonar e instalar dependências
git clone https://github.com/your-org/teamup-backend.git
cd teamup-backend
npm install

# 2. Configurar variáveis de ambiente
cp .env.example .env

# 3. Subir dependências via Docker
docker compose up mongo redis -d

# 4. Rodar migrations e seed
npm run db:migrate
npm run db:seed

# 5. Iniciar servidor em desenvolvimento
npm run dev
# → http://localhost:3333
# → Swagger: http://localhost:3333/docs
```

---

## 🚀 Deploy em Produção

```bash
# 1. Variáveis de ambiente de produção
cp .env.example .env.production
# Preencher com valores reais e secrets seguros

# 2. Build e iniciar containers
docker compose -f docker-compose.prod.yml up -d --build

# 3. Rodar migrations (apenas na primeira vez ou ao atualizar schema)
docker compose -f docker-compose.prod.yml exec api npx prisma migrate deploy

# 4. Verificar saúde da aplicação
curl https://api.teamup.app/health
```

**Checklist de Produção:**
- [ ] `JWT_SECRET` e `JWT_REFRESH_SECRET` com mínimo 64 chars aleatórios
- [ ] `MONGO_INITDB_ROOT_PASSWORD` e `REDIS_PASSWORD` definidos e fortes
- [ ] `NODE_ENV=production`
- [ ] SSL configurado no Nginx
- [ ] Backup automático do volume `mongo_data`
- [ ] Monitoramento com Sentry (`SENTRY_DSN`)
- [ ] Rate limit ajustado por ambiente

---

```

---

## ⚠️ Armadilhas Conhecidas

1. **Prisma + MongoDB**: o Prisma Client deve ser importado de `src/config/database.ts` (singleton), nunca instanciado diretamente no código de módulos. Com MongoDB, o Prisma usa o conector nativo — não há migrações (`prisma migrate`); use `prisma db push` para sincronizar o schema.

2. **`singleThread` nos testes**: no Vitest, use `singleThread: true` (ou `--pool=forks --poolOptions.forks.singleFork`) para evitar race conditions com o banco de dados de teste.

3. **Contador de likes/comments**: use `$runCommandRaw` do Prisma para operações atômicas com MongoDB (`$inc`), nunca leia-então-escreva no service.

4. **Enum do Prisma vs TypeScript**: o enum `PostCategory` do Prisma é convertido para string no transporte HTTP. Valide com Zod antes de passar ao Prisma.

5. **Autenticação nos testes**: cada `describe` que precisa de auth deve gerar seu próprio usuário e token — não compartilhe estado entre suítes.

6. **CI/CD com GitHub Actions**: o repositório deve conter `.github/workflows/ci.yml` (roda lint, build e `vitest run` em todo PR e push) e `.github/workflows/cd.yml` (deploy automático ao fazer merge na `main`). Segredos como `DATABASE_URL` e `JWT_SECRET` devem ser configurados em *Settings → Secrets and variables → Actions* no repositório.

7. **Compartilhamento de posts**: um usuário só pode compartilhar um post uma vez (constraint `@@unique([postId, userId])`). O `sharesCount` no `Post` deve ser incrementado atomicamente via `$runCommandRaw` com `$inc`, assim como `likesCount` e `commentsCount`. O share dispara uma notificação `NEW_SHARE` ao autor do post original.

8. **Documentação Swagger do módulo shares**: ao implementar o módulo `shares`, documente todos os endpoints com `@fastify/swagger` — inclua summary, description, tags (`shares`), body schema (campo `comment` opcional), response schemas para os status `201` e `409` (já compartilhado), e marque o endpoint como protegido com o security scheme `bearerAuth` já configurado na aplicação.


---

*Atualizado em: 2025 · TeamUp Backend v1.0*
