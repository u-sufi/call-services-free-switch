#!/bin/sh
set -e

echo "🚀 Starting Listings Service..."

# Wait for database
echo "⏳ Waiting for database..."
until nc -z ${DB_HOST:-localhost} ${DB_PORT:-5432}; do
  echo "Database is unavailable - sleeping"
  sleep 2
done

echo "✅ Database is up!"

# Run migrations
echo "🔄 Running database migrations..."
npx sequelize-cli db:migrate --config sequelize.config.js --migrations-path migrations || echo "⚠️  Migrations failed or already applied"

# Start the application
echo "🎯 Starting application..."
exec "$@"