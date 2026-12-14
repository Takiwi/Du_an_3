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
- **RabbitMQ Consumers (Retry 5s → 30s → 5m → DLQ):**
  - `user.auth.main` (bind `auth.topic`): lắng nghe `account.created` (tạo profile idempotent) và `account.deleted` (xóa profile).
  - `user.anime.main` (bind `anime.topic`): lắng nghe `anime.deleted`, `anime.updated`, `episode.delete` để cập nhật/xóa `AnimeSnapshot`, `EpisodeSnapshot`, `Comment`, `Bookmark`, `WatchHistory` và dọn sạch Redis cache.
  - `user.media.main` (bind `media.fanout`): lắng nghe `media.image.avatar.uploaded` để cập nhật avatar người dùng.
- **gRPC Client (`ANIME_GRPC_CLIENT`):** Kết nối tới `anime-service` (`localhost:5001`) để lấy dữ liệu snapshot khi bookmark hoặc flush lịch sử xem.

---

## 3. Cơ sở dữ liệu & Hạ tầng

- **PostgreSQL (`5434`):** Lưu trữ hồ sơ người dùng, bookmark, comment, lịch sử xem và snapshot anime/episode (`Users`, `AnimeSnapshot`, `EpisodeSnapshot`, `Bookmark`, `Comment`, `WatchHistory`).
- **Redis (`6381`):** Cache tiến độ xem Write-Behind (`watch:${userId}:${episodeId}`, `episode:${episodeId}`, `watch:dirty`).
- **RabbitMQ (`5672`):** Consume từ `auth.topic`, `anime.topic`, `media.fanout` với topology retry (`*.retry.5s`, `*.retry.30s`, `*.retry.5m`) và DLQ (`*.dlq`).

### Sơ đồ cấu trúc Database (PostgreSQL / Prisma)

```mermaid
erDiagram
    User ||--o{ Bookmark : "saves"
    AnimeSnapshot ||--o{ Bookmark : "bookmarked in"
    EpisodeSnapshot ||--o{ WatchHistory : "tracked in"
    Comment ||--o{ Comment : "replies"

    User {
        String id PK
        String username UK "varchar(255)"
        String displayName "varchar(255)"
        String email UK "varchar(255)"
        String avatar UK "nullable"
        String bio "nullable"
        DateTime createdAt
        DateTime updatedAt
        DateTime lastUsernameChangedAt "nullable"
    }

    AnimeSnapshot {
        String id PK
        String title
        String poster "nullable"
        DateTime updateAt "nullable"
    }

    EpisodeSnapshot {
        String id PK
        String animeId "INDEX"
        String title "nullable"
        Decimal episodeNumber
        String thumbnail "nullable"
        DateTime updateAt "nullable"
        Int duration
    }

    Bookmark {
        String id PK
        String userId FK "UNIQUE(userId, animeId)"
        String animeId FK "UNIQUE(userId, animeId)"
        DateTime createdAt
    }

    Comment {
        String id PK
        String userId "INDEX"
        String episodeId "INDEX"
        String parentId FK "nullable, self-ref"
        String replyToUserId "nullable"
        String content
        CommentStatus status "DEFAULT PUBLISHED"
        DateTime editedAt "nullable"
        DateTime createdAt
        DateTime updatedAt
    }

    WatchHistory {
        String userId PK,FK
        String episodeId PK,FK
        Int progressSeconds "DEFAULT 0"
        Boolean completed "DEFAULT false"
        DateTime lastWatchAt "nullable"
        DateTime createdAt
        DateTime updatedAt
    }
```

### Giải thích chi tiết từng bảng & quan hệ

1. **`User` (tên bảng vật lý: `Users`)**: Lưu thông tin hồ sơ người dùng (`username`, `email`, `avatar` đều unique), cùng `lastUsernameChangedAt` để kiểm soát cooldown đổi username.
2. **`AnimeSnapshot` & `EpisodeSnapshot`**: Bảng bản sao cục bộ dữ liệu phim/tập phim được đồng bộ từ `anime-service` qua gRPC (khi tạo bookmark hoặc flush watch history) và RabbitMQ (`anime.updated`, `anime.deleted`, `episode.delete`), giúp `user-service` truy vấn độc lập không cần gọi chéo DB.
3. **`Bookmark`**: Liên kết `User` và `AnimeSnapshot` (`onDelete: Cascade`) với ràng buộc `@@unique([userId, animeId])` để mỗi user chỉ bookmark một anime tối đa 1 lần.
4. **`Comment`**: Hỗ trợ bình luận nhiều cấp (comment gốc + reply) thông qua khóa ngoại tự tham chiếu `parentId -> id` (`onDelete: Cascade`). Enum `CommentStatus` gồm `PUBLISHED`, `BANNED`, `DELETED`. Có các index tối ưu cho truy vấn phân trang cursor theo tập phim (`[episodeId, parentId, createdAt(sort: Desc)]`), lấy replies (`[parentId, createdAt]`) và lọc theo `userId`.
5. **`WatchHistory`**: Khóa chính kép `@@id([userId, episodeId])` liên kết với `EpisodeSnapshot` (`onDelete: Cascade`), ghi nhận `progressSeconds`, cờ `completed` ($\ge 90\%$ thời lượng) và `lastWatchAt` (có index `[userId, lastWatchAt(sort: Desc)]` để lấy lịch sử xem gần nhất).

---

## 4. Biến môi trường (`.env`)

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

## 5. Lệnh thường dùng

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
