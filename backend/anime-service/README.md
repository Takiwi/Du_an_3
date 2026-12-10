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
- **RabbitMQ Consumers (`ANIME_QUEUE`):**
  - Nghe `media.fanout` (`episode.video.uploaded`, `banner.uploaded`, `poster.uploaded`) để gắn media asset và đánh dấu phát hành anime.
  - Nghe `stream.fanout` (`stream.transcoding.successes`) để chuyển trạng thái tập phim sang `READY` và lưu `duration`.
- **Cron Scheduler (`CalculatorTotalAverage`):** Chạy `00:00` hằng ngày để tính lại `weightedRating` cho toàn bộ anime.

---

## 3. Biến môi trường (`.env`)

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

## 4. Lệnh thường dùng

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
