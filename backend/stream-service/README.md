# Stream Service (`stream-service`)

## 1. Vai trò trong hệ thống
`stream-service` đảm nhiệm hai phần việc chính trong luồng video:
1. **Pipeline chuyển mã HLS:** Lắng nghe sự kiện upload video thành công từ `media-service`, tải video gốc từ S3 về xử lý bằng `ffprobe` / `ffmpeg` sang chuẩn HLS (`master.m3u8` + phân đoạn `.ts`), rồi upload ngược lên S3 và báo kết quả về `anime-service` & `media-service`.
2. **Phát video bảo mật qua CloudFront:** Cấp URL kèm chữ ký số (CloudFront Signed Parameters) cho file `master.m3u8` để người dùng phát video HLS.

---

## 2. Chức năng chính

### REST API (`/api/v1`)
- `GET /api/v1/play/:id` *(Public — `@PublicRoute()`)*:
  - Kiểm tra sự tồn tại của `hls/<videoMediaId>/master.m3u8` trên S3 (`OBJECT_NOT_FOUND` nếu chưa có).
  - Ký URL phát video qua **AWS CloudFront Signed URL** (`StreamResponseDto`).

### Pipeline xử lý video (RabbitMQ + FFmpeg)
- **Consumer (`stream.media.main` bind `media.fanout` — Retry 5s → 30s → 5m → DLQ, `prefetchCount: 2`, timeout `10m`):** Lắng nghe `MEDIA_SERVICE_EVENT.EPISODE_VIDEO_UPLOADED` (lọc `purpose === 'EPISODE_VIDEO'`).
- **Transcode (`TranscodeVideoUseCase`):**
  1. Tải `origin.mp4` từ S3 về thư mục tạm `media/videos/<videoId>/`.
  2. Kiểm tra định dạng & trích xuất metadata (độ dài video `durationSeconds`, độ phân giải...) bằng `ffprobe`.
  3. Chuyển mã sang định dạng HLS bằng `ffmpeg` (`media/hls/<videoId>/`).
  4. Upload thư mục HLS lên S3 dưới prefix `hls/<videoId>/`.
  5. Phát event `STREAM_SERVICE_EVENT.STREAM_TRANSCODING_SUCCESSES` lên Fanout Exchange `stream.fanout` để `anime-service` chuyển trạng thái tập phim sang `READY` và cập nhật `duration`.

> **Yêu cầu hệ thống:** Máy chạy `stream-service` phải cài sẵn `ffmpeg` và `ffprobe` trong `PATH` (hoặc chạy qua `Dockerfile` của service).

---

## 3. Cơ sở dữ liệu & Hạ tầng

`stream-service` là service **stateless (không sử dụng database SQL/NoSQL riêng)**:
- **AWS S3:** Đọc video gốc (`origin.mp4`) và ghi các phân đoạn HLS (`hls/<videoId>/master.m3u8`, `*.ts`).
- **AWS CloudFront:** Phân phối nội dung HLS qua Signed URL.
- **RabbitMQ (`5672`):** Consume từ `media.fanout` qua `stream.media.main` (có retry & DLQ) và publish kết quả transcode lên `stream.fanout` qua `ConfirmChannel`.

---

## 4. Biến môi trường (`.env`)

Xem mẫu tại [`.env.example`](.env.example).

| Biến | Bắt buộc | Mặc định / Ví dụ | Mô tả |
| :--- | :---: | :--- | :--- |
| `PORT` | Không | `3006` *(code fallback `3000`)* | Cổng HTTP của `stream-service` |
| `AWS_BUCKET_NAME` | Có | — | Tên S3 Bucket chứa video gốc và thư mục `hls/` |
| `AWS_BUCKET_REGION` | Có | `ap-southeast-1` | AWS Region của S3 Bucket |
| `AWS_BUCKET_ACCESS_KEY` | Có | — | AWS Access Key ID có quyền đọc/ghi S3 |
| `AWS_BUCKET_SECRET_KEY` | Có | — | AWS Secret Access Key |
| `CLOUDFRONT_DOMAIN` | Có | `https://xxxx.cloudfront.net` | Domain phân phối CloudFront trỏ tới S3 |
| `CLOUDFRONT_KEY_ID` | Có | — | Key Pair ID của CloudFront dùng ký URL |
| `CLOUDFRONT_PRIVATE_KEY_B64` | Có | — | Private Key CloudFront mã hóa dạng Base64 |
| `RABBITMQ_USER` | Có | `guest` | Username RabbitMQ |
| `RABBITMQ_PASS` | Có | `guest` | Password RabbitMQ |
| `RABBITMQ_HOST` | Có | `localhost` | Host RabbitMQ |
| `RABBITMQ_PORT` | Có | `5672` | Port AMQP RabbitMQ |
| `RABBITMQ_VHOST` | Có | `/` | Virtual host RabbitMQ |

---

## 5. Lệnh thường dùng

```bash
# Chạy dev / build / xuất OpenAPI
pnpm --filter stream-service run start:dev
pnpm --filter stream-service run build
pnpm --filter stream-service run openapi
```

- **Swagger UI:** `http://localhost:3006/api/docs`
