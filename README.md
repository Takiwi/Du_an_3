# Du_an_3 — Nền tảng Xem Phim Anime Trực Tuyến (Microservices + Next.js)

`Du_an_3` là hệ thống xem phim Anime trực tuyến được xây dựng theo kiến trúc **Microservices** (NestJS + Prisma + RabbitMQ + gRPC + Elasticsearch + Redis + AWS S3/SQS/CloudFront) kết hợp với giao diện **Next.js** ở phía Frontend, sử dụng **pnpm workspaces** để quản lý monorepo.

---

## 1. Kiến trúc tổng thể

```text
                         Next.js Frontend (frontend/)
                                      │ HTTP + Cookies (RS256 JWT)
                                      ▼
                        API Gateway (3007) [Redis 6385]
          ┌──────────┬──────────┬──────────┬──────────┬──────────┬──────────┐
          ▼          ▼          ▼          ▼          ▼          ▼          │
        Auth       Anime      User      Search     Media     Stream         │
       (3001)     (3002)     (3003)     (3004)     (3005)    (3006)         │
      PG:5432    PG:5433    PG:5434    ES:9200    PG:5435    FFmpeg         │
     Red:6379   Red:6380   Red:6381               AWS S3     HLS +          │
                    ▲          │                  & SQS    CloudFront       │
                    └──────────┘                                            │
                  gRPC (5001)                                               │
                                                                            │
                     RabbitMQ Event Bus (AMQP 5672 / UI 15672)
          Exchanges: auth.topic │ anime.topic │ anime.fanout │ media.fanout │ stream.fanout
```

---

## 2. Danh sách các Service & Modules

### Backend Microservices (`backend/`)
| Service | Port HTTP | Hạ tầng & Giao tiếp | Vai trò chính | Tài liệu chi tiết |
| :--- | :---: | :--- | :--- | :--- |
| **`api-gateway`** | `3007` | Redis (`6385`) | Cổng vào duy nhất (`/api/v1`), xác thực JWT qua JWKS, rate limiting theo prefix, reverse proxy | [backend/api-gateway/README.md](backend/api-gateway/README.md) |
| **`auth-service`** | `3001` | PostgreSQL (`5432`), Redis (`6379`), RabbitMQ (`auth.topic`) | Đăng ký (Outbox), đăng nhập, refresh token rotation, blacklist token, JWKS, RBAC Roles/Permissions | [backend/auth-service/README.md](backend/auth-service/README.md) |
| **`anime-service`** | `3002` | PostgreSQL (`5433`), Redis (`6380`), gRPC (`5001`), RabbitMQ (`anime.topic` / `anime.fanout`) | Quản lý Anime, Episode, Category, Franchise, Rating & Bayesian Ranking, Outbox Publisher, gRPC Server | [backend/anime-service/README.md](backend/anime-service/README.md) |
| **`user-service`** | `3003` | PostgreSQL (`5434`), Redis (`6381`), gRPC Client (`5001`), RabbitMQ (`AUTH_QUEUE`, `USER_QUEUE`) | Profile người dùng, Bookmark, Comment (cursor pagination), Watch History (Write-Behind Cache) & Snapshot sync | [backend/user-service/README.md](backend/user-service/README.md) |
| **`search-service`** | `3004` | Elasticsearch (`9200`), RabbitMQ (`SEARCH_QUEUE`) | Tìm kiếm toàn văn, lọc đa tiêu chí, sắp xếp (`newest`, `oldest`, `popular`, `rating`) & đồng bộ index | [backend/search-service/README.md](backend/search-service/README.md) |
| **`media-service`** | `3005` | PostgreSQL (`5435`), AWS S3, AWS SQS, RabbitMQ (`media.fanout`) | Cấp S3 Presigned URL, consumer SQS xác nhận upload, xử lý ảnh, dọn tệp S3 khi xóa | [backend/media-service/README.md](backend/media-service/README.md) |
| **`stream-service`** | `3006` | AWS S3, CloudFront, FFmpeg/FFprobe, RabbitMQ (`STREAM_QUEUE`, `stream.fanout`) | Transcode video sang HLS đa phân giải, upload HLS lên S3 & cấp CloudFront Signed URL phát video | [backend/stream-service/README.md](backend/stream-service/README.md) |

### Frontend (`frontend/`)
- **Stack:** Next.js `16`, React `19`, Material UI (`@mui/material`), Tailwind CSS v4, TanStack React Query, Axios (`customInstance`), React Hook Form + Zod, HLS.js, Orval (`pnpm gen:api`) sinh hooks & Zod schemas từ `frontend/swaggers/*.openapi.json`.

### Shared Packages (`packages/`)
- `@packages/api-docs`: Chuẩn hóa Swagger response/error DTO, `@ApiSuccessResponse`, `@ApplyApiErrorsResponse`, `generateOpenApiSpec`.
- `@packages/authorization`: Guard & decorators (`@Roles`, `@Permissions`, `@PublicRoute`) đọc header nội bộ từ `api-gateway`.
- `@packages/common`: Tiện ích & kiểu dùng chung.
- `@packages/grpc`: Hợp đồng `.proto`, generated TypeScript contracts, `GRpcModule` và ánh xạ lỗi gRPC.
- `@packages/logging`: Structured logger dùng Pino (`AppLoggerModule`).
- `@packages/messaging`: Event schemas (Zod), tên exchange/queue và `RabbitMqModule` / `RabbitMqService`.
- `@packages/pattern`: `AppError` chuẩn hóa lỗi nghiệp vụ xuyên suốt domain/application/presentation.
- `@packages/redis`: `RedisModule` và `RedisService`.
- `@packages/request-context`: `ClsModule` & `RequestIdMiddleware` theo dõi `userId` và `requestId` theo từng request.
- `@packages/s3`: AWS S3 client wrapper dùng cho `media-service` và `stream-service`.

---

## 3. Luồng dữ liệu & Đồng bộ chính
- **Xác thực:** `auth-service` ký JWT bằng RS256 (HTTP-only cookies) và mở `/.well-known/jwks.json`; `api-gateway` verify chữ ký và gắn `x-user-id`, `x-user-roles`, `x-user-permissions` cho các service phía sau.
- **Đăng ký tài khoản:** `auth-service` tạo `Account` + `OutboxEvent` trong cùng transaction → `OutboxPublisher` bắn `account.created` lên `auth.topic` → `user-service` tạo Profile tự động (idempotent).
- **Upload & Transcode Video:** Client xin Presigned URL từ `media-service` → upload thẳng lên S3 → S3 gửi thông báo vào SQS → `media-service` cập nhật `READY` và bắn `episode.video.uploaded` lên `media.fanout` → `stream-service` tải video, transcode HLS bằng FFmpeg, upload lên S3 và bắn `stream.transcoding.successes` lên `stream.fanout` → `anime-service` chuyển tập sang `READY`.
- **Đồng bộ xóa/sửa & Snapshot:** `anime-service` phát `anime.created`, `anime.updated`, `anime.deleted`, `episode.delete` qua Outbox lên `anime.topic` để `search-service` (Elasticsearch), `media-service` (S3) và `user-service` (`AnimeSnapshot`, `EpisodeSnapshot`, `Bookmark`, `Comment`, `WatchHistory` + Redis cache) tự động đồng bộ.

---

## 4. Hướng dẫn khởi chạy nhanh

### Yêu cầu môi trường
- **Node.js** >= 20, **pnpm** (`pnpm@11.10.0`), **Docker & Docker Compose**
- **FFmpeg / FFprobe** (nếu chạy `stream-service` trực tiếp ngoài Docker)

### Các bước chạy cục bộ
```bash
# 1. Cài dependencies cho toàn bộ workspace
pnpm install

# 2. Build các shared packages trong packages/*
pnpm --filter "./packages/*" run build

# 3. Khởi động toàn bộ Docker hạ tầng (Postgres, Redis, Elasticsearch, RabbitMQ)
docker compose up -d

# 4. Tạo file .env cho từng service từ .env.example tương ứng và chạy Prisma migrate
pnpm --filter auth-service exec prisma migrate deploy
pnpm --filter anime-service exec prisma migrate deploy
pnpm --filter user-service exec prisma migrate deploy
pnpm --filter media-service exec prisma migrate deploy

# 5. Chạy từng service (hoặc service cần thiết) ở chế độ dev
pnpm --filter api-gateway run start:dev
pnpm --filter auth-service run start:dev
pnpm --filter anime-service run start:dev
pnpm --filter user-service run start:dev
pnpm --filter search-service run start:dev
pnpm --filter media-service run start:dev
pnpm --filter stream-service run start:dev

# 6. Chạy Frontend (Next.js)
pnpm --filter nextjs run dev
```

### Sinh OpenAPI & API Hooks cho Frontend
```bash
# Xuất Swagger JSON từ các backend service sang frontend/swaggers/
pnpm --filter <service-name> run build
pnpm --filter <service-name> run openapi

# Sinh React Query hooks & Zod schemas tại frontend/src/generated/
pnpm --filter nextjs run gen:api
```
