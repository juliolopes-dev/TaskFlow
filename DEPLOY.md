# 🚀 Deploy do TaskFlow Pro no Easypanel

Este guia explica como fazer deploy do TaskFlow Pro no Easypanel usando GitHub e Docker.

## 📋 Pré-requisitos

- Conta no Easypanel
- Repositório GitHub: https://github.com/juliolopes-dev/TaskFlow.git
- Banco de dados PostgreSQL (já configurado no Easypanel)

## 🐳 Arquitetura do Deploy

O projeto usa um **Dockerfile único** que:
- Faz build do frontend (React + Vite)
- Serve o backend (Express + Prisma)
- Serve os arquivos estáticos do frontend
- Executa migrations automaticamente na inicialização

## 📦 Configuração no Easypanel

### 1. Criar Novo Serviço

1. Acesse seu Easypanel
2. Clique em **"Create Service"**
3. Selecione **"GitHub"** como source

### 2. Conectar Repositório

1. Conecte sua conta do GitHub
2. Selecione o repositório: `juliolopes-dev/TaskFlow`
3. Branch: `main` (ou a branch que você usa)

### 3. Configurar Build

**Build Settings:**
- **Build Method**: Dockerfile
- **Dockerfile Path**: `./Dockerfile`
- **Build Context**: `.`

### 4. Configurar Variáveis de Ambiente

Adicione as seguintes variáveis de ambiente:

```env
NODE_ENV=production
PORT=3001
DATABASE_URL=postgres://postgres:00db161fc0ac252df392@easypanel.juliolopes.site:4121/meu-orcamento?sslmode=disable
GEMINI_API_KEY=sua_chave_api_aqui
```

**⚠️ Importante**: Use a mesma `DATABASE_URL` que você já tem configurada.

### 5. Configurar Porta

- **Container Port**: `3001`
- **Public Port**: `80` ou `443` (com SSL)

### 6. Configurar Domínio (Opcional)

1. Vá em **"Domains"**
2. Adicione seu domínio customizado
3. Configure SSL automático

### 7. Deploy

1. Clique em **"Deploy"**
2. Aguarde o build (pode levar 3-5 minutos)
3. Acompanhe os logs

## 📊 Verificação do Deploy

### Health Check

Após o deploy, verifique se a API está funcionando:

```bash
curl https://seu-dominio.com/api/health
```

Resposta esperada:
```json
{"status":"ok"}
```

### Logs

Você deve ver nos logs:

```
🚀 Starting TaskFlow Pro...
⏳ Waiting for database...
✅ Database is ready!
📦 Running database migrations...
✨ Starting application...
🚀 Server running on http://localhost:3001
```

## 🔄 Atualizações Automáticas

O Easypanel pode ser configurado para fazer deploy automático:

1. Vá em **"Settings"** do serviço
2. Ative **"Auto Deploy"**
3. Selecione a branch (ex: `main`)

Agora, cada push no GitHub fará deploy automático! 🎉

## 🐛 Troubleshooting

### Build Falha

**Erro**: `npm install` falha
- **Solução**: Verifique se o `package.json` está correto
- Tente fazer build local: `docker build -t taskflow .`

### Migrations Falham

**Erro**: Não consegue conectar ao banco
- **Solução**: Verifique a `DATABASE_URL`
- Teste a conexão: `pg_isready -h host -p port`

### Frontend não carrega

**Erro**: Página em branco
- **Solução**: Verifique se `NODE_ENV=production` está definido
- Verifique os logs do container
- Confirme que o build do Vite foi bem-sucedido

### API retorna 404

**Erro**: Rotas `/api/*` não funcionam
- **Solução**: Verifique se o servidor está rodando na porta correta
- Confirme que o CORS está configurado
- Verifique os logs do Express

## 📝 Comandos Úteis

### Build local do Docker

```bash
docker build -t taskflow-pro .
```

### Rodar container localmente

```bash
docker run -p 3001:3001 \
  -e DATABASE_URL="sua_url" \
  -e NODE_ENV=production \
  taskflow-pro
```

### Testar migrations

```bash
docker exec -it container_id npx prisma migrate status
```

## 🎯 Estrutura de Portas

- **Desenvolvimento**:
  - Frontend (Vite): `http://localhost:3000`
  - Backend (Express): `http://localhost:3001`

- **Produção (Docker)**:
  - Aplicação completa: `http://localhost:3001`
  - Frontend servido pelo Express
  - API em `/api/*`

## 🔐 Segurança

### Variáveis de Ambiente

**Nunca commite** no Git:
- ✅ `.env` está no `.gitignore`
- ✅ Use variáveis de ambiente do Easypanel
- ✅ Mantenha `GEMINI_API_KEY` segura

### Database

- ✅ Use SSL quando possível (`?sslmode=require`)
- ✅ Mantenha credenciais seguras
- ✅ Faça backups regulares

## 📈 Monitoramento

### Logs no Easypanel

1. Acesse o serviço
2. Clique em **"Logs"**
3. Monitore erros e performance

### Métricas

- CPU usage
- Memory usage
- Request count
- Response time

## 🎉 Deploy Completo!

Após seguir todos os passos, sua aplicação estará:

- ✅ Rodando em produção
- ✅ Com frontend e backend integrados
- ✅ Migrations aplicadas automaticamente
- ✅ Pronta para receber tráfego
- ✅ Com deploy automático via GitHub

**URL da aplicação**: Fornecida pelo Easypanel ou seu domínio customizado

---

**Repositório**: https://github.com/juliolopes-dev/TaskFlow.git

**Suporte**: Verifique os logs do Easypanel em caso de problemas
