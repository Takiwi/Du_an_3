# API Gateway (`api-gateway`)

## 1. Vai trò trong hệ thống

`api-gateway` là cổng giao tiếp HTTP duy nhất (Single Entry Point) giữa Frontend (Next.js) và 6 microservice phía sau thông qua prefix `/api/v1`. Service chịu trách nhiệm:

- **Xác thực JWT tập trung:** Kiểm tra `accessToken` trong cookie bằng RS256 thông qua Remote JWKS (`auth-service`).
- **Ủy quyền ngữ cảnh nội bộ:** Tách thông tin user đã xác thực và gắn vào header nội bộ (`x-user-id`, `x-user-roles`, `x-user-permissions`, `x-request-id`) trước khi chuyển tiếp xuống service đích (đồng thời xóa sạch các header này nếu client tự gửi giả mạo từ ngoài vào).
- **Rate Limiting theo prefix:** Giới hạn lưu lượng theo từng nhóm API lưu trạng thái trên Redis (`@nestjs/throttler` + `ThrottlerStorageRedisService`).
- **Reverse Proxy:** Điều hướng request tới đúng service theo `ROUTE_MAP` bằng `http-proxy-middleware`.

---

## 2. Chức năng chính & Định tuyến

### Monitoring Endpoints (công khai)

| Method | Path                   | Mô tả                                               |
| :----- | :--------------------- | :-------------------------------------------------- |
| `GET`  | `/api/v1/health`       | Kiểm tra trạng thái hoạt động tổng quan của gateway |
| `GET`  | `/api/v1/version`      | Lấy phiên bản hiện tại (`APP_VERSION`)              |
| `GET`  | `/api/v1/health/live`  | Liveness probe                                      |
| `GET`  | `/api/v1/health/ready` | Readiness probe                                     |

### Bảng định tuyến (`ROUTE_MAP`)

| Prefix sau `/api/v1/`                                        | Service đích              | Rate limit (req / 60s)                  |
| :----------------------------------------------------------- | :------------------------ | :-------------------------------------- |
| `auth`, `roles`, `permissions`, `.well-known`                | `auth-service` (`3001`)   | `20` (với `auth`), `100` mặc định       |
| `anime`, `episode`, `franchise`, `rating`, `category`        | `anime-service` (`3002`)  | `100`                                   |
| `user`, `comment`, `bookmark`                                | `user-service` (`3003`)   | `100`                                   |
| `search` _(và `/anime/search` được map riêng sang `search`)_ | `search-service` (`3004`) | `100`                                   |
| `media`, `files`                                             | `media-service` (`3005`)  | `50` (với `media`), `100` (với `files`) |
| `stream`, `play`                                             | `stream-service` (`3006`) | `60`                                    |

> **Lưu ý:**
>
> - Các route trong `PUBLIC_ROUTES` (xem anime, chi tiết tập, ranking, search, play HLS, đọc comment, login/register/refresh/jwks, health) cho phép truy cập không cần cookie; nếu có cookie hợp lệ vẫn tự động gắn `req.user`.
> - Nếu Frontend gọi `/api/v1/watch-history` qua gateway, cần bổ sung `'watch-history': SERVICES.USER` vào [routeMap.contract.ts](src/contracts/routeMap.contract.ts).

---

## 3. Biến môi trường (`.env`)

| Biến                 | Bắt buộc | Mặc định / Ví dụ                                     | Mô tả                                                          |
| :------------------- | :------: | :--------------------------------------------------- | :------------------------------------------------------------- |
| `PORT`               |  Không   | `3007`                                               | Cổng HTTP của API Gateway                                      |
| `NODE_ENV`           |    Có    | `dev` / `production`                                 | Môi trường chạy (ảnh hưởng format log Pino & Redis TLS/config) |
| `APP_VERSION`        |  Không   | `1.0.0`                                              | Phiên bản trả về ở `GET /api/v1/version`                       |
| `REDIS_HOST`         |    Có    | `localhost`                                          | Host Redis lưu bộ đếm Rate Limiter                             |
| `REDIS_PORT`         |    Có    | `6385`                                               | Port Redis của Gateway                                         |
| `JWT_ISSUER`         |    Có    | `http://localhost:3001/api/v1/auth`                  | Issuer hợp lệ khi verify JWT trong `jwtGuard`                  |
| `JWKS_URL`           |    Có    | `http://localhost:3001/api/v1/.well-known/jwks.json` | URL lấy Public Key RS256 từ `auth-service`                     |
| `JWT_AUDIENCE`       |  Không   | —                                                    | Audience kiểm tra khi verify JWT (nếu cấu hình)                |
| `AUTH_SERVICE_URL`   |  Không   | `http://localhost:3001`                              | URL nội bộ tới `auth-service`                                  |
| `ANIME_SERVICE_URL`  |  Không   | `http://localhost:3002`                              | URL nội bộ tới `anime-service`                                 |
| `USER_SERVICE_URL`   |  Không   | `http://localhost:3003`                              | URL nội bộ tới `user-service`                                  |
| `SEARCH_SERVICE_URL` |  Không   | `http://localhost:3004`                              | URL nội bộ tới `search-service`                                |
| `MEDIA_SERVICE_URL`  |  Không   | `http://localhost:3005`                              | URL nội bộ tới `media-service`                                 |
| `STREAM_SERVICE_URL` |  Không   | `http://localhost:3006`                              | URL nội bộ tới `stream-service`                                |

---

## 4. Hạ tầng & Chạy cục bộ

```bash
# 1. Bật Redis riêng của API Gateway (port 6385)
docker compose -f docker/docker-compose.redis.yml up -d

# 2. Chạy development (từ root monorepo)
pnpm --filter api-gateway run start:dev

# 3. Build production
pnpm --filter api-gateway run build
```

- **Swagger UI:** `http://localhost:3007/api`
