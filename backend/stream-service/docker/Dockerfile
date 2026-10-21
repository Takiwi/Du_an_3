FROM node:20-slim

# Cài ffmpeg
RUN apt-get update \
 && apt-get install -y --no-install-recommends ffmpeg \
 && rm -rf /var/lib/apt/lists/*

# Bật pnpm
RUN corepack enable

WORKDIR /app

# Copy file khai báo workspace trước để tận dụng cache
COPY pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY packages ./packages
COPY backend/stream-service/package.json ./backend/stream-service/

# Chỉ cài dependency cho stream-service (và các package nó dùng)
RUN pnpm install --frozen-lockfile --filter stream-service...

# Copy source rồi build
COPY backend/stream-service ./backend/stream-service
WORKDIR /app
RUN pnpm --filter "stream-service..." build
WORKDIR /app/backend/stream-service

CMD ["node", "dist/main.js"]