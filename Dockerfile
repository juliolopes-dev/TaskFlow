# Dockerfile para TaskFlow Pro - Frontend + Backend em um único container
FROM node:20-alpine AS builder

# Instalar dependências necessárias
RUN apk add --no-cache python3 make g++

# Definir diretório de trabalho
WORKDIR /app

# Copiar arquivos de dependências
COPY package*.json ./
COPY prisma ./prisma/

# Instalar todas as dependências (incluindo devDependencies para o build)
RUN npm ci && npm cache clean --force

# Copiar código fonte
COPY . .

# Gerar Prisma Client
RUN npx prisma generate

# Build do frontend
RUN npm run build

# Stage de produção
FROM node:20-alpine

# Instalar dependências de runtime
RUN apk add --no-cache postgresql-client

WORKDIR /app

# Copiar package.json e instalar apenas dependências de produção
COPY --from=builder /app/package*.json ./
RUN npm ci --only=production && npm cache clean --force

# Copiar arquivos necessários do builder
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server ./server
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/prisma.config.ts ./
COPY --from=builder /app/generated ./generated

# Criar diretório para servir arquivos estáticos
RUN mkdir -p /app/public

# Expor porta
EXPOSE 3001

# Variáveis de ambiente padrão
ENV NODE_ENV=production
ENV PORT=3001

# Script de inicialização
COPY docker-entrypoint.sh /app/
RUN chmod +x /app/docker-entrypoint.sh

# Comando de inicialização
ENTRYPOINT ["/app/docker-entrypoint.sh"]
CMD ["npm", "start"]
