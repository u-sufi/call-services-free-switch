FROM node:20-alpine AS builder

WORKDIR /app
ENV NX_DAEMON=false NX_CLOUD=false

COPY package*.json ./
COPY nx.json tsconfig*.json ./
COPY apps/call-service/package.json ./apps/call-service/package.json
COPY libs/integrations/package.json libs/integrations/package.json
COPY libs/shared/package.json libs/shared/package.json
COPY libs/common/errors/package.json libs/common/errors/package.json

RUN npm install --legacy-peer-deps --no-fund --no-audit --loglevel=error --ignore-scripts

COPY . .

RUN npx nx build @ahk-enterprise-backend/call-service

RUN npm prune --omit=dev \
 && npm cache clean --force

FROM node:20-alpine

WORKDIR /app

RUN addgroup -g 1001 -S nodejs && \
    adduser -S nextjs -u 1001

COPY .env .

COPY --chown=nextjs:nodejs --from=builder /app/apps/call-service/package.json ./apps/call-service/package.json
COPY --chown=nextjs:nodejs --from=builder /app/package.json /app/package-lock.json ./

RUN npm ci --omit=dev --no-fund --no-audit --loglevel=error --ignore-scripts \
 && npm install openai@4.67.0 \
 && npm cache clean --force

COPY --chown=nextjs:nodejs --from=builder /app/dist/apps/call-service ./dist/apps/call-service
COPY --chown=nextjs:nodejs --from=builder /app/apps/call-service/migrations ./migrations
COPY --chown=nextjs:nodejs --from=builder /app/apps/call-service/freeswitch ./freeswitch
COPY --chown=nextjs:nodejs --from=builder /app/apps/call-service/sequelize.config.js ./sequelize.config.js
COPY --chown=nextjs:nodejs --from=builder /app/apps/call-service/sequelize-cli.json ./sequelize-cli.json
COPY --chown=nextjs:nodejs --from=builder /app/apps/call-service/docker-entrypoint.sh ./docker-entrypoint.sh
COPY --chown=nextjs:nodejs --from=builder /app/libs/integrations/package.json ./libs/integrations/package.json
COPY --chown=nextjs:nodejs --from=builder /app/libs/shared/package.json ./libs/shared/package.json

RUN chmod +x ./docker-entrypoint.sh

USER nextjs
EXPOSE 4005

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD node -e "require('net').connect({ port:4005, host:'127.0.0.1' }) \
    .on('connect',()=>process.exit(0)).on('error',()=>process.exit(1))"

ENTRYPOINT ["./docker-entrypoint.sh"]
CMD ["node", "dist/apps/call-service/main.js"]

