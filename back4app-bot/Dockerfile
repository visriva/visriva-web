# Back4App Containers (free tier ~256 MB RAM) — Node, no extra npm packages
FROM node:20-alpine

WORKDIR /app

ENV NODE_ENV=production

COPY package.json ./
COPY index.mjs ./

RUN node --check index.mjs

EXPOSE 8080

CMD ["node", "index.mjs"]