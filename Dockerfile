# ── Build stage: React client ──────────────────────────────────
FROM node:20-alpine AS client-build

WORKDIR /app/client
COPY client/package*.json ./
RUN npm install
COPY client/ ./
RUN npm run build

# ── Production stage: Express server ───────────────────────────
FROM node:20-alpine AS production

WORKDIR /app

# Copy server
COPY server/package*.json ./
RUN npm install --omit=dev

COPY server/ .

# Copy the built React app into server/public
COPY --from=client-build /app/client/../server/public ./public

# Compile TypeScript
RUN npm install -g tsx

ENV NODE_ENV=production
ENV PORT=8080

EXPOSE 8080

CMD ["npx", "tsx", "src/index.ts"]
