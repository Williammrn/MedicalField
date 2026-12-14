FROM node:24-bookworm-slim

WORKDIR /app

ENV NODE_ENV=production

ENV PEOPLE_HOST=0.0.0.0

ENV PEOPLE_PORT=8082

COPY package.json package-lock.json ./

RUN npm ci --omit=dev \
    && npm cache clean --force

COPY --chown=node:node src ./src

USER node

EXPOSE 8082

CMD ["node", "src/server.js"]
