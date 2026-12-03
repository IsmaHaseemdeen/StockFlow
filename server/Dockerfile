FROM node:24-bookworm-slim

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci --omit=dev

COPY . .

RUN mkdir -p /app/.cache/huggingface \
    && chown -R node:node /app/.cache

ENV NODE_ENV=production
ENV HF_CACHE_DIR=/app/.cache/huggingface

EXPOSE 5000

USER node

CMD ["node", "server.js"]
