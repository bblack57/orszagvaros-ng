# 1. Kliens (Angular) építése
FROM node:24-alpine AS client-build
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

# 2. Szerver (NestJS) építése
FROM node:24-alpine AS server-build
WORKDIR /app/server
COPY server/package*.json ./
RUN npm ci
COPY server/ ./
RUN npm run build && npm prune --omit=dev

# 3. Futtatás
FROM node:24-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=server-build /app/server/package.json ./
COPY --from=server-build /app/server/node_modules ./node_modules
COPY --from=server-build /app/server/dist ./dist
COPY --chown=node:node --from=client-build /app/client/dist/client/browser ./public
USER node
EXPOSE 3000
CMD ["node", "dist/main"]
