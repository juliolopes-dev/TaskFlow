# Configuração do Banco de Dados PostgreSQL

## ✅ Status: Configurado e Funcional

O **TaskFlow Pro** foi migrado de localStorage para PostgreSQL usando Prisma ORM 7.2.0 com adapter-pg.

## 🗄️ Informações do Banco

- **Tipo**: PostgreSQL
- **Host**: easypanel.juliolopes.site:4121
- **Database**: meu-orcamento
- **Schema**: public
- **ORM**: Prisma 7.2.0 com @prisma/adapter-pg

## 📦 Estrutura de Tabelas

### `projects`

- **id** (String, PK) - Identificador único (CUID)
- **name** (String) - Nome do projeto
- **color** (String) - Cor de identificação visual
- **description** (String) - Descrição do projeto
- **createdAt** (DateTime) - Data de criação

**Relacionamentos:**

- `tasks[]` - Lista de tarefas do projeto
- `insights[]` - Lista de insights do projeto

### `tasks`

- **id** (String, PK) - Identificador único (CUID)
- **projectId** (String, FK → projects.id) - Projeto associado
- **title** (String) - Título da tarefa
- **description** (String) - Descrição detalhada
- **completed** (Boolean) - Status de conclusão
- **priority** (Enum: LOW, MEDIUM, HIGH) - Prioridade
- **order** (Int) - Ordem de exibição (drag and drop)
- **dueDate** (DateTime, nullable) - Data de vencimento
- **createdAt** (DateTime) - Data de criação

**Índices:**

- `[projectId]` - Busca por projeto
- `[projectId, order]` - Ordenação de tarefas
- `[projectId, dueDate]` - Filtro por data

**Relacionamentos:**

- `project` - Projeto pai (onDelete: Cascade)

### `insights`

- **id** (String, PK) - Identificador único (CUID)
- **projectId** (String, FK → projects.id) - Projeto associado
- **title** (String) - Título do insight
- **content** (Text) - Conteúdo completo
- **createdAt** (DateTime) - Data de criação

**Índices:**

- `[projectId]` - Busca por projeto

**Relacionamentos:**

- `project` - Projeto pai (onDelete: Cascade)

## 🎯 Funcionalidades Implementadas

### ✅ CRUD Completo

- Criar, ler, atualizar e excluir projetos, tarefas e insights
- Validação de dados no backend
- Tratamento de erros com mensagens descritivas

### ✅ Drag and Drop

- Reordenação de tarefas por arrastar e soltar
- Persistência da ordem no campo `order`
- Feedback visual durante o arrasto
- Endpoint `/tasks/reorder` para salvar nova ordem

### ✅ Organização por Data

- Agrupamento automático de tarefas por data de vencimento
- Seções: **Hoje** 🔥, **Amanhã** 📅, **Esta Semana** 📆, **Mais Tarde** ⏰, **Sem Data** 📋
- Seletor de data ao criar/editar tarefas
- Atualização inline de datas

### ✅ Prioridades

- Três níveis: LOW (Baixa), MEDIUM (Média), HIGH (Alta)
- Conversão automática entre frontend (lowercase) e backend (uppercase)
- Indicadores visuais coloridos

## 🚀 Como Executar

### 1. Instalar Dependências

```bash
npm install
```

### 2. Rodar Migrations (já aplicadas)

```bash
npx prisma migrate dev
```

### 3. Gerar Prisma Client (já gerado)

```bash
npx prisma generate
```

### 4. Iniciar Aplicação

**Opção A - Frontend e Backend separados:**

```bash
# Terminal 1 - Backend API
npm run dev:server

# Terminal 2 - Frontend React
npm run dev
```

**Opção B - Tudo junto (recomendado):**

```bash
npm run dev:all
```

## 🔌 Endpoints da API

Base URL: `http://localhost:3001/api`

### Projects
- `GET /projects` - Listar todos os projetos
- `GET /projects/:id` - Buscar projeto por ID (com tarefas)
- `POST /projects` - Criar novo projeto
  - Body: `{ name, color, description? }`
- `DELETE /projects/:id` - Excluir projeto (cascade)

### Tasks
- `GET /tasks/project/:projectId` - Listar tarefas de um projeto (ordenadas)
- `POST /tasks` - Criar nova tarefa
  - Body: `{ projectId, title, description?, priority?, dueDate? }`
- `PATCH /tasks/:id` - Atualizar tarefa
  - Body: `{ completed?, title?, description?, priority?, dueDate? }`
- `DELETE /tasks/:id` - Excluir tarefa
- `POST /tasks/reorder` - Reordenar tarefas (drag and drop)
  - Body: `{ tasks: [{ id, order }] }`

### Insights
- `GET /insights/project/:projectId` - Listar insights de um projeto
- `POST /insights` - Criar novo insight
  - Body: `{ projectId, title, content }`
- `PATCH /insights/:id` - Atualizar insight
  - Body: `{ title?, content? }`
- `DELETE /insights/:id` - Excluir insight

## 📋 Histórico de Migrations

### 20251223134731_add_task_order
- Adicionado campo `order` (Int) na tabela `tasks`
- Criado índice composto `[projectId, order]`
- Funcionalidade: Drag and drop para reordenar tarefas

### 20251223141230_add_task_due_date
- Adicionado campo `dueDate` (DateTime, nullable) na tabela `tasks`
- Criado índice composto `[projectId, dueDate]`
- Funcionalidade: Organização de tarefas por data de vencimento

## 🔧 Comandos Úteis do Prisma

```bash
# Ver dados no Prisma Studio
npx prisma studio

# Resetar banco de dados
npx prisma migrate reset

# Criar nova migration
npx prisma migrate dev --name nome_da_migration

# Aplicar migrations em produção
npx prisma migrate deploy

# Verificar status das migrations
npx prisma migrate status
```

## 🛠️ Stack Tecnológica

### Backend
- **Express** 5.2.1 - Framework web
- **Prisma** 7.2.0 - ORM
- **@prisma/adapter-pg** - Adapter para PostgreSQL
- **pg** - Driver PostgreSQL
- **CORS** - Middleware para Cross-Origin Resource Sharing

### Frontend
- **React** 19.2.3 - Biblioteca UI
- **TypeScript** 5.8.2 - Tipagem estática
- **Vite** 6.2.0 - Build tool
- **@dnd-kit** - Biblioteca de drag and drop
- **TailwindCSS** - Framework CSS

### Desenvolvimento
- **tsx** - TypeScript executor para Node.js
- **concurrently** - Executar múltiplos comandos simultaneamente

## 📝 Variáveis de Ambiente

Arquivo `.env`:

```env
DATABASE_URL="postgres://postgres:00db161fc0ac252df392@easypanel.juliolopes.site:4121/meu-orcamento?sslmode=disable"
```

## ⚠️ Troubleshooting

### Erro de conexão com o banco

1. Verifique se a URL do banco está correta no `.env`
2. Teste a conexão: `npx prisma db pull`
3. Verifique se o servidor backend está rodando na porta 3001

### Frontend não conecta com a API

1. Certifique-se de que o backend está rodando (`npm run dev:server`)
2. Verifique o console do navegador para erros de CORS
3. Confirme que a URL da API está correta em `services/api.ts`

### Migrations não aplicam

1. Verifique permissões no banco de dados
2. Tente: `npx prisma migrate reset` (⚠️ apaga todos os dados)
3. Reaplique: `npx prisma migrate dev`

### Erro ao arrastar tarefas

1. Verifique se a biblioteca @dnd-kit está instalada
2. Confirme que o campo `order` existe no banco
3. Teste o endpoint `/tasks/reorder` diretamente

### Tarefas não agrupam por data

1. Verifique se o campo `dueDate` existe no banco
2. Confirme que a data está sendo enviada no formato ISO
3. Verifique o console do navegador para erros de parsing de data

## 📊 Portas Utilizadas

- **Frontend (Vite)**: http://localhost:3000
- **Backend (Express)**: http://localhost:3001
- **PostgreSQL**: easypanel.juliolopes.site:4121

## 🎯 Próximos Passos Sugeridos

- [ ] Adicionar autenticação de usuários
- [ ] Implementar filtros avançados de tarefas
- [ ] Adicionar notificações para tarefas vencidas
- [ ] Criar dashboard com estatísticas
- [ ] Implementar compartilhamento de projetos
- [ ] Adicionar anexos às tarefas
- [ ] Criar API de webhooks para integrações
