#!/bin/sh
set -e

echo "🚀 Starting TaskFlow Pro..."

# Aguardar banco de dados estar disponível
echo "⏳ Waiting for database..."
until pg_isready -h $(echo $DATABASE_URL | sed -n 's/.*@\([^:]*\):.*/\1/p') -p $(echo $DATABASE_URL | sed -n 's/.*:\([0-9]*\)\/.*/\1/p') 2>/dev/null; do
  echo "Database is unavailable - sleeping"
  sleep 2
done

echo "✅ Database is ready!"

# Executar migrations
echo "📦 Running database migrations..."
npx prisma migrate deploy

echo "✨ Starting application..."
exec "$@"
