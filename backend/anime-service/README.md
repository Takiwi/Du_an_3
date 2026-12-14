# Anime Service (`anime-service`)

## 1. Vai trò trong hệ thống
`anime-service` là dịch vụ quản lý dữ liệu nghiệp vụ cốt lõi về phim hoạt hình (Anime, Episode, Category, Franchise, Rating). Ngoài HTTP REST API, service còn:
- Phát sự kiện vòng đời Anime & Episode qua **Transactional Outbox** (`anime.topic` & `anime.fanout`) để đồng bộ sang `search-service`, `media-service` và `user-service`.
- Đóng vai trò **gRPC Server** (`AnimeService` trên port `5001`) cho `user-service` xác thực snapshot anime/episode.
- Tính lại bảng xếp hạng điểm **Bayesian Weighted Score** định kỳ mỗi ngày.

---

## 2. Chức năng chính

### REST API (`/api/v1`)
- **Anime (`/anime`):** Tạo anime (kèm/không kèm franchise), sửa, xóa, xem chi tiết (`/:id`), danh sách lọc & phân trang (`/`), danh sách nổi bật Hero Banner (`/featured`).
- **Episode (`/episode`):** Lấy danh sách tập theo `animeId` (`/`), chi tiết tập (`/:id`), tạo/sửa/xóa tập (Admin).
- **Category (`/category`):** Lấy toàn bộ thể loại (public, không phân trang), tạo/sửa/xóa (Admin).
- **Franchise (`/franchise`):** Xem chi tiết franchise (`/:id`), tạo/sửa/xóa franchise và liên kết danh sách anime (Admin).
- **Rating (`/rating`):** Lấy bảng xếp hạng (`/rank`, public), đánh giá điểm 1–10 (`POST`), sửa (`PATCH`) và xóa (`DELETE`) đánh giá.

### Giao tiếp liên dịch vụ & Scheduler
- **gRPC Server (`UserGRpcController` — `anime.v1.AnimeService`):**
  - `findByAnimeId`: Trả về `title`, `poster`, `updateAt` phục vụ tạo Bookmark ở `user-service`.
  - `findByEpisodeId`: Trả về danh sách `EpisodesSnapshot` (`id`, `animeId`, `title`, `episodeNumber`, `duration`, `thumbnail`, `updateAt`) phục vụ Watch History ở `user-service`.
- **RabbitMQ Outbox (`OutboxPublisher` mỗi `1000ms`):** Phát `anime.created`, `anime.updated`, `anime.deleted`, `episode.delete`.
- **RabbitMQ Consumers (Retry 5s → 30s → 5m → DLQ):**
  - `anime.media.main` (bind `media.fanout`): lắng nghe `media.video.episode_video.uploaded`, `media.image.banner.uploaded`, `media.image.poster.uploaded` để gắn media asset và đánh dấu phát hành anime.
  - `anime.stream.main` (bind `stream.fanout`): lắng nghe `stream.transcoding_successes` để chuyển trạng thái tập phim sang `READY` và lưu `duration`.
- **Cron Scheduler (`CalculatorTotalAverage`):** Chạy `00:00` hằng ngày để tính lại `weightedRating` cho toàn bộ anime.

---

## 3. Cơ sở dữ liệu & Hạ tầng

- **PostgreSQL (`5433`):** Lưu trữ danh mục phim, tập phim, thể loại, franchise, đánh giá và outbox events (`Anime`, `Episode`, `Categories`, `Franchise`, `AnimeCategories`, `AnimeFranchise`, `AnimeRating`, `outbox_events`).
- **Redis (`6380`):** Cache dữ liệu truy vấn anime và bảng xếp hạng.
- **RabbitMQ (`5672`):** Publish lên `anime.topic`/`anime.fanout` và consume từ `media.fanout`, `stream.fanout` với topology retry & DLQ.

### Sơ đồ cấu trúc Database (PostgreSQL / Prisma)

```mermaid
erDiagram
    Anime ||--o{ Episode : "has"
    Anime ||--o{ AnimeRating : "receives"
    Anime ||--o{ AnimeCategory : "tagged"
    Category ||--o{ AnimeCategory : "contains"
    Anime ||--o{ AnimeFranchise : "belongs to"
    Franchise ||--o{ AnimeFranchise : "groups"

    Anime {
        String id PK
        String title
        String description "text, nullable"
        Status status "DEFAULT COMING_SOON"
        Type type "DEFAULT MOVIE"
        String[] author
        String[] studio
        Int totalEpisodes "nullable"
        DateTime releaseDate "nullable"
        Season season
        Int views "DEFAULT 0"
        Float averageRating "DEFAULT 0"
        Int ratingCount "DEFAULT 0"
        Float weightedRating "DEFAULT 0"
        String poster "nullable"
        String banner "nullable"
        Boolean isPublished "DEFAULT false"
        DateTime createdAt
        DateTime updatedAt
    }

    Episode {
        String id PK
        String animeId FK "INDEX"
        String title "nullable"
        BigInt duration "nullable"
        Decimal episodeNumber "UNIQUE(animeId, episodeNumber)"
        String videoMediaId UK "nullable"
        STATUS status "DEFAULT DRAFT"
        String thumbnail UK "nullable"
        DateTime createAt
        DateTime updateAt
    }

    Category {
        String id PK
        String title UK "varchar(255)"
        String description "varchar(255), nullable"
    }

    Franchise {
        String id PK "uuid"
        String name UK
        String description "text, nullable"
        DateTime createdAt
        DateTime updatedAt
    }

    AnimeCategory {
        String animeId PK,FK
        String categoryId PK,FK
    }

    AnimeFranchise {
        String animeId PK,FK
        String franchiseId PK,FK "INDEX"
    }

    AnimeRating {
        String animeId PK,FK
        String userId PK "INDEX"
        Int score
        DateTime createdAt
        DateTime updatedAt
    }

    OutboxEvent {
        String id PK "uuid"
        String eventType
        String aggregateType
        String aggregateId
        Json payload
        OutboxStatus status "DEFAULT PENDING"
        DateTime createdAt
        DateTime publishedAt "nullable"
        Int attempts "DEFAULT 0"
        DateTime nextAttemptAt
        String lastError "nullable"
    }
```

### Giải thích chi tiết từng bảng & quan hệ

1. **`Anime`**: Bảng trung tâm lưu thông tin phim (`Status`: `COMING_SOON` | `CURRENT_SHOWING` | `COMPLETED`; `Season`: `Spring` | `Summer` | `Fall` | `Winter`; `Type`: `TV_SHOW` | `MOVIE` | `OVE` | `SPECIAL`). Có ràng buộc unique kép `@@unique([title, season, author, studio])` và các trường thống kê `views`, `averageRating`, `ratingCount`, `weightedRating` (cập nhật bởi cron Bayesian ranking).
2. **`Episode`**: Quan hệ `N-1` với `Anime` (`onDelete: Cascade`), ràng buộc `@@unique([animeId, episodeNumber])`. `videoMediaId` và `thumbnail` là unique, `STATUS` gồm `DRAFT`, `PROCESSING`, `READY`, `PUBLISHED`, `FAILED`.
3. **`Category` (`Categories`) & `Franchise`**: Phân loại thể loại và nhóm series anime thông qua hai bảng nối nhiều-nhiều `AnimeCategory` (`AnimeCategories`) và `AnimeFranchise` (`onDelete: Cascade`).
4. **`AnimeRating`**: Khóa chính kép `@@id([animeId, userId])` đảm bảo mỗi người dùng chỉ đánh giá một lần cho mỗi anime (có thể cập nhật điểm `score`).
5. **`OutboxEvent` (`outbox_events`)**: Lưu các sự kiện (`anime.created`, `anime.updated`, `anime.deleted`, `episode.delete`) trong cùng transaction với dữ liệu nghiệp vụ. `OutboxStatus` hỗ trợ `PENDING`, `PUBLISHED`, `PROCESSING`, `FAILED` kèm index `[status, nextAttemptAt, createdAt]`.

---

## 4. Biến môi trường (`.env`)

Xem mẫu tại [`.env.example`](.env.example).

| Biến | Bắt buộc | Mặc định / Ví dụ | Mô tả |
| :--- | :---: | :--- | :--- |
| `PORT` | Không | `3002` | Cổng HTTP của `anime-service` |
| `NODE_ENV` | Có | `dev` / `production` | Môi trường chạy |
| `DATABASE_URL` | Có | `postgresql://user:pass@localhost:5433/anime_db?schema=public` | Chuỗi kết nối PostgreSQL |
| `REDIS_HOST` | Có | `localhost` | Host Redis của `anime-service` |
| `REDIS_PORT` | Không | `6380` *(code fallback `6380`)* | Port Redis |
| `TTL_CACHE` | Có | `3600` | Thời gian sống cache Redis (giây) |
| `RATING_THRESHOLD` | Không | `7` | Ngưỡng lượt đánh giá $m$ trong công thức Bayesian ranking |
| `RABBITMQ_USER` | Có | `guest` | Username RabbitMQ |
| `RABBITMQ_PASS` | Có | `guest` | Password RabbitMQ |
| `RABBITMQ_HOST` | Có | `localhost` | Host RabbitMQ |
| `RABBITMQ_PORT` | Có | `5672` | Port AMQP RabbitMQ |
| `RABBITMQ_VHOST` | Có | `/` | Virtual host RabbitMQ |

---

## 5. Lệnh thường dùng

```bash
# Bật Postgres (5433) & Redis (6380) của anime-service
docker compose -f docker/docker-compose.db.yml -f docker/docker-compose.redis.yml up -d

# Chạy Prisma migrate & generate client
pnpm --filter anime-service exec prisma migrate dev
pnpm --filter anime-service exec prisma generate
pnpm --filter anime-service exec prisma db seed

# Chạy dev / build / xuất OpenAPI
pnpm --filter anime-service run start:dev
pnpm --filter anime-service run build
pnpm --filter anime-service run openapi
```

- **Swagger UI:** `http://localhost:3002/api`
- **gRPC Listen URL:** `localhost:5001` (`GRPC_URL.ANIME`)
