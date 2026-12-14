# Media Service (`media-service`)

## 1. Vai trò trong hệ thống
`media-service` quản lý toàn bộ vòng đời tệp phương tiện (Video tập phim, Poster, Banner, Avatar) trên AWS S3: cấp Presigned Upload URL cho client upload trực tiếp lên S3, tự động xác nhận upload qua AWS SQS, xử lý/kiểm tra định dạng ảnh và điều phối sự kiện media sang `anime-service` và `stream-service`.

---

## 2. Chức năng chính

### REST API (`/api/v1`)
- `POST /api/v1/files/upload-url` *(Roles: `ADMIN`, `USER`)*:
  - Tạo S3 Presigned Upload URL và lưu bản ghi `MediaAsset` trạng thái `UPLOADING` trong PostgreSQL.
  - Hỗ trợ `mediaType` (`VIDEO`, `IMAGE`), `purpose` (`EPISODE_VIDEO`, `POSTER`, `BANNER`, `AVATAR`), `mimeType`, `ownerId` (UUID v4 của episode/anime/user).

### Luồng xử lý bất đồng bộ (SQS + Outbox + RabbitMQ)
1. **AWS SQS Consumers (`MediaUploadEventsConsumer`):**
   - Lắng nghe 2 SQS Queue (`AWS_SQS_VIDEO_UPLOAD_QUEUE_URL` và `AWS_SQS_IMAGE_UPLOAD_QUEUE_URL`) khi S3 bắn sự kiện `ObjectCreated`.
   - Kiểm tra metadata thực tế trên S3 (`HeadObjectCommand`), kiểm tra magic bytes / định dạng ảnh (`ProcessImageUseCase`), chuyển trạng thái `MediaAsset` sang `READY` và lưu `OutboxEvent`.
2. **RabbitMQ Outbox (`OutboxPublisher`):**
   - Phát sự kiện lên Fanout Exchange `media.fanout` (`episode.video.uploaded`, `poster.uploaded`, `banner.uploaded`) tới `anime-service` và `stream-service`.
3. **RabbitMQ Consumers (`media.stream.main` — Retry 5s → 30s → 5m → DLQ):**
   - Nghe `stream.transcoding_successes` (`stream.fanout`) để cập nhật metadata/trạng thái sau khi transcode HLS.
   - Nghe `ANIME_DELETED` và `EPISODE_DELETE` để dọn file trên S3 và xóa bản ghi `MediaAsset`.

---

## 3. Cơ sở dữ liệu & Hạ tầng

- **PostgreSQL (`5435`):** Lưu trữ metadata vòng đời tệp media và outbox events (`MediaAsset`, `outbox_events`).
- **AWS S3 & SQS:** Lưu trữ file gốc/HLS và nhận thông báo `ObjectCreated` từ S3 qua SQS.
- **RabbitMQ (`5672`):** Publish lên `media.fanout` và consume từ `stream.fanout` qua `media.stream.main` kèm retry & DLQ.

### Sơ đồ cấu trúc Database (PostgreSQL / Prisma)

```mermaid
erDiagram
    MediaAsset {
        String id PK
        MediaType mediaType "IMAGE | VIDEO"
        PURPOSE purpose "AVATAR | POSTER | BANNER | EPISODE_VIDEO | THUMBNAIL"
        STATUS status "DEFAULT UPLOADING"
        String originalObjectKey UK
        String mimeType
        BigInt size "nullable"
        String ownerId "INDEX"
        DateTime createdAt
        DateTime updateAt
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

### Giải thích chi tiết từng bảng

1. **`MediaAsset`**: Quản lý trạng thái và metadata của từng file upload lên S3.
   - `mediaType`: `IMAGE` hoặc `VIDEO`.
   - `purpose`: `AVATAR`, `POSTER`, `BANNER`, `EPISODE_VIDEO`, `THUMBNAIL`.
   - `status`: Vòng đời `UPLOADING` -> `UPLOADED` -> `PROCESSING` -> `READY` (hoặc `FAILED`, `DELETING`).
   - `originalObjectKey`: Đường dẫn object gốc trên S3 (unique), `ownerId` được đánh index để tra cứu nhanh theo chủ sở hữu (user/anime/episode).
2. **`OutboxEvent` (`outbox_events`)**: Ghi nhận sự kiện upload hoàn tất (`media.video.episode_video.uploaded`, `media.image.*.uploaded`) trong cùng transaction với `MediaAsset` (`OutboxStatus`: `PENDING` | `PUBLISHED`), kèm index `[status, nextAttemptAt, createdAt]` cho `OutboxPublisher`.

---

## 4. Biến môi trường (`.env`)

Xem mẫu tại [`.env.example`](.env.example).

| Biến | Bắt buộc | Mặc định / Ví dụ | Mô tả |
| :--- | :---: | :--- | :--- |
| `PORT` | Không | `3005` *(code fallback `3000`)* | Cổng HTTP của `media-service` |
| `NODE_ENV` | Có | `dev` / `production` | Môi trường chạy |
| `DATABASE_URL` | Có | `postgresql://user:pass@localhost:5435/media_db?schema=public` | Chuỗi kết nối PostgreSQL |
| `POSTGRES_USER` | Khi chạy Docker DB | `postgres` | User khởi tạo container Postgres (`docker-compose.db.yml`) |
| `POSTGRES_PASSWORD` | Khi chạy Docker DB | — | Mật khẩu khởi tạo container Postgres |
| `POSTGRES_DB` | Khi chạy Docker DB | `media_db` | Tên database khởi tạo trong Docker |
| `AWS_BUCKET_NAME` | Có | — | Tên S3 Bucket lưu media gốc và HLS |
| `AWS_BUCKET_REGION` | Có | `ap-southeast-1` | AWS Region dùng chung cho S3 Client và SQS Client |
| `AWS_BUCKET_ACCESS_KEY` | Có | — | AWS Access Key ID có quyền S3 & SQS |
| `AWS_BUCKET_SECRET_KEY` | Có | — | AWS Secret Access Key |
| `AWS_SQS_VIDEO_QUEUE_NAME` | Tùy chọn | — | Tên SQS Queue cho video |
| `AWS_SQS_VIDEO_UPLOAD_QUEUE_URL` | Không *(nếu dùng queue video)* | `https://sqs.<region>.amazonaws.com/...` | URL SQS Queue nhận sự kiện upload video từ S3 |
| `AWS_SQS_IMAGE_QUEUE_NAME` | Tùy chọn | — | Tên SQS Queue cho ảnh |
| `AWS_SQS_IMAGE_UPLOAD_QUEUE_URL` | Không *(nếu dùng queue ảnh)* | `https://sqs.<region>.amazonaws.com/...` | URL SQS Queue nhận sự kiện upload ảnh từ S3 |
| `RABBITMQ_USER` | Có | `guest` | Username RabbitMQ |
| `RABBITMQ_PASS` | Có | `guest` | Password RabbitMQ |
| `RABBITMQ_HOST` | Có | `localhost` | Host RabbitMQ |
| `RABBITMQ_PORT` | Có | `5672` | Port AMQP RabbitMQ |
| `RABBITMQ_VHOST` | Có | `/` | Virtual host RabbitMQ |

---

## 5. Lệnh thường dùng

```bash
# Bật Postgres (port 5435) của media-service
docker compose -f docker/docker-compose.db.yml up -d

# Chạy Prisma migrate & generate client
pnpm --filter media-service exec prisma migrate dev
pnpm --filter media-service exec prisma generate

# Chạy dev / build / xuất OpenAPI
pnpm --filter media-service run start:dev
pnpm --filter media-service run build
pnpm --filter media-service run openapi
```

- **Swagger UI:** `http://localhost:3005/api/docs`
