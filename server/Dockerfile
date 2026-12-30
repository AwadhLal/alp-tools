FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json ./
COPY packages/shared/package.json ./packages/shared/
COPY server/package.json ./server/
COPY client/package.json ./client/

RUN npm ci --omit=dev --workspace=server --workspace=packages/shared

COPY packages/shared ./packages/shared
COPY server ./server

USER node

EXPOSE 5000

CMD ["node", "server/src/server.js"]
