FROM node:22-bookworm-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates openssl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY backend/package.json backend/package-lock.json ./
RUN npm ci

COPY backend/ ./
ENV DATABASE_URL=postgresql://newswave:newswave_dev@postgres:5432/newswave?schema=public
RUN npx prisma generate

EXPOSE 3000
CMD ["npm", "run", "dev"]
