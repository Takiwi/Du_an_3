# User Service (`user-service`)

## 1. Vai trò trong hệ thống
`user-service` quản lý thông tin cá nhân và toàn bộ tương tác của người dùng: hồ sơ (Profile), danh sách yêu thích (Bookmark), bình luận (Comment) và lịch sử xem phim (Watch History). Service duy trì các bảng Snapshot (`AnimeSnapshot`, `EpisodeSnapshot`) đồng bộ qua gRPC và RabbitMQ để tránh phụ thuộc cứng giữa các database riêng biệt.

---

## 2. Chức năng chính

### REST API (`/api/v1`)
- **User Profile (`/user`):**
  - `GET /api/v1/user/me`: Lấy thông tin hồ sơ người dùng đang đăng nhập.
  - `PATCH /api/v1/user/update`: Cập nhật thông tin hồ sơ (kiểm tra blacklist username & cooldown đổi tên).
- **Bookmark (`/bookmark`):**
  - `GET /api/v1/bookmark`: Lấy danh sách anime đã bookmark (phân trang `page`, `limit`, JOIN `AnimeSnapshot`).
  - `POST /api/v1/bookmark/:id`: Lưu bookmark (nếu chưa có `AnimeSnapshot` sẽ gọi gRPC `findByAnimeId` sang `anime-service`).
  - `DELETE /api/v1/bookmark/:id`: Xóa bookmark.
- **Watch History (`/watch-history`):**
  - `PUT /api/v1/watch-history/:id`: Lưu/cập nhật tiến độ xem theo tập bằng cơ chế **Redis Write-Behind Cache** (`watch:${userId}:${episodeId}`, `episode:${episodeId}`, `watch:dirty`).
  - `GET /api/v1/watch-history`: Lấy danh sách lịch sử xem có phân trang, kèm thông tin từ `EpisodeSnapshot`.
  - `DELETE /api/v1/watch-history/:id` & `DELETE /api/v1/watch-history`: Xóa 1 bản ghi hoặc toàn bộ lịch sử (xóa đồng thời trên Redis, `watch:dirty` và Postgres).
- **Comment (`/comment`):**
  - `POST /api/v1/comment`, `PATCH /api/v1/comment`, `DELETE /api/v1/comment`: Tạo, sửa, xóa bình luận gốc và phản hồi.
  - `GET /api/v1/comment/episode/:episodeId`: Lấy bình luận gốc (public, hỗ trợ `limit`, `cursor`, `sort` `newest` | `oldest`, trả kèm thông tin tác giả).
  - `GET /api/v1/comment/:commentId/replies`: Lấy danh sách phản hồi của bình luận.

### Scheduler & Đồng bộ liên dịch vụ
- **Scheduler (`WatchHistoryScheduler`):** Chạy mỗi `30s` (`@Interval(30000)`), gom các key từ `watch:dirty`, gọi gRPC `findByEpisodeId` nếu snapshot tập chưa verified, upsert `EpisodeSnapshot` + `WatchHistory` xuống Postgres và tính trạng thái `completed` ($\ge 90\%$ thời lượng).
- **RabbitMQ Consumers:**
  - `AUTH_QUEUE` (bind `auth.topic`): lắng nghe `account.created` (tạo profile idempotent) và `account.deleted` (xóa profile).
  - `USER_QUEUE` (bind `anime.topic`): lắng nghe `anime.deleted`, `anime.updated`, `episode.delete` để cập nhật/xóa `AnimeSnapshot`, `EpisodeSnapshot`, `Comment`, `Bookmark`, `WatchHistory` và dọn sạch Redis cache.
- **gRPC Client (`ANIME_GRPC_CLIENT`):** Kết nối tới `anime-service` (`localhost:5001`) để lấy dữ liệu snapshot khi bookmark hoặc flush lịch sử xem.

---

## 3. Biến môi trường (`.env`)

Xem mẫu tại [`.env.example`](.env.example).

| Biến | Bắt buộc | Mặc định / Ví dụ | Mô tả |
| :--- | :---: | :--- | :--- |
| `PORT` | Không | `3003` | Cổng HTTP của `user-service` |
| `NODE_ENV` | Có | `dev` / `production` | Môi trường chạy |
| `DATABASE_URL` | Có | `postgresql://user:pass@localhost:5434/user_db?schema=public` | Chuỗi kết nối PostgreSQL |
| `REDIS_HOST` | Có | `localhost` | Host Redis |
| `REDIS_PORT` | Không | `6381` *(code fallback `6379`)* | Port Redis |
| `WATCH_CACHE_TTL` | Không | `86400` | TTL key tiến độ xem `watch:${userId}:${episodeId}` (giây) |
| `EPISODE_CACHE_TTL` | Không | `86400` | TTL key snapshot tập `episode:${episodeId}` (giây) |
| `JWT_ISSUER` | Không | `http://localhost:3001/api/v1/auth` | Issuer cấu hình JWT (`jwt.config.ts`) |
| `JWKS_URL` | Không | `http://localhost:3001/api/v1/.well-known/jwks.json` | URL JWKS cấu hình (`jwks.config.ts`) |
| `RABBITMQ_USER` | Có | `guest` | Username RabbitMQ |
| `RABBITMQ_PASS` | Có | `guest` | Password RabbitMQ |
| `RABBITMQ_HOST` | Có | `localhost` | Host RabbitMQ |
| `RABBITMQ_PORT` | Có | `5672` | Port AMQP RabbitMQ |
| `RABBITMQ_VHOST` | Có | `/` | Virtual host RabbitMQ |

---

## 4. Lệnh thường dùng

```bash
# Bật Postgres (5434) & Redis (6381) của user-service
docker compose -f docker-compose.db.yml up -d

# Chạy Prisma migrate & generate client
pnpm --filter user-service exec prisma migrate dev
pnpm --filter user-service exec prisma generate

# Chạy dev / build / xuất OpenAPI
pnpm --filter user-service run start:dev
pnpm --filter user-service run build
pnpm --filter user-service run openapi
```
