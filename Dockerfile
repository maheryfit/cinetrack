# ==========================================
# Étape 1 : Build du Frontend (Vite / React)
# ==========================================
FROM node:22-alpine AS frontend-builder

WORKDIR /app/frontend
COPY frontend/package*.json ./
# OPTIMISATION 1 : npm ci pour des builds fiables en CD
RUN npm ci

COPY frontend/ ./

ARG VITE_API_URL=/api
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build

# ==========================================
# Étape 2 : Build du Backend (TypeScript)
# ==========================================
FROM node:22-alpine AS backend-builder

WORKDIR /app/backend

RUN apk add --no-cache python3 make g++ linux-headers

COPY backend/package*.json ./

RUN npm ci
RUN npm rebuild better-sqlite3

COPY backend/ ./
RUN npm run build:prod

RUN npm prune --omit=dev && npm rebuild better-sqlite3

# ==========================================
# Étape 3 : Image Finale (Production)
# ==========================================
FROM node:22-alpine

ENV NODE_ENV=production

WORKDIR /app/backend

# On copie les dépendances de prod avec les modules natifs déjà compilés par le builder
COPY --from=backend-builder /app/backend/node_modules ./node_modules
COPY --from=backend-builder /app/backend/dist ./dist
COPY --from=backend-builder /app/backend/package.json ./package.json

COPY --from=frontend-builder /app/frontend/dist ./public

# OPTIMISATION 5 : Exécution sans droits root (sécurité)
USER node

EXPOSE 8080

CMD ["npm", "run", "start:prod"]
