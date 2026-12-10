# Auth Service (`auth-service`)

## 1. Vai trò trong hệ thống

`auth-service` chịu trách nhiệm xác thực, cấp/thu hồi token JWT (RS256), quản lý tài khoản, phân quyền RBAC (Roles & Permissions) và cung cấp Public Keys chuẩn JWKS cho `api-gateway` và các service khác. Service sử dụng **Outbox Pattern** để đồng bộ sự kiện tài khoản mới sang `user-service` qua RabbitMQ Topic Exchange.

---

## 2. Chức năng chính

### Authentication (`/api/v1/auth`)

- `POST /api/v1/auth/register`: Đăng ký tài khoản mới (kiểm tra định dạng & blacklist username, hash mật khẩu bằng bcrypt, lưu `Account` + `OutboxEvent` trong cùng một transaction).
- `POST /api/v1/auth/login`: Đăng nhập, chống brute-force bằng Redis (`RedisFailedLoginTracker`), cấp `accessToken` và `refreshToken` qua HTTP-only cookies.
- `POST /api/v1/auth/logout`: Thu hồi refresh token trong Postgres và đưa access token vào blacklist trên Redis.
- `POST /api/v1/auth/refresh`: Cấp cặp token mới theo cơ chế Refresh Token Rotation & phát hiện tái sử dụng token (`TOKEN_USED_DETECTED`).
- `PATCH /api/v1/auth/change-password/:id`: Đổi mật khẩu (yêu cầu đăng nhập và permission `USER_DATA:WRITE`).

### JWKS & RBAC

- `GET /api/v1/.well-known/jwks.json`: Trả về danh sách Public Key chuẩn JWK (dùng bởi `api-gateway` và `user-service`).
- `/api/v1/roles/*` (`create`, `update/:id`, `delete/:id`, `/`): Quản lý vai trò (Admin).
- `/api/v1/permissions/*` (`create`, `update/:id`, `delete/:id`, `/`): Quản lý quyền hạn (Admin).

### Giao tiếp bất đồng bộ (RabbitMQ Outbox)

- `OutboxPublisher` chạy định kỳ mỗi `1000ms` (`@Interval(1000)`), đọc các bản ghi `PENDING` trong `outbox_events` và publish lên Topic Exchange `auth.topic` (`AUTH_SERVICE_EXCHANGE.AUTH_TOPIC`) qua `RMQ_PUBLISHER_CHANNEL` (ví dụ `account.created`).

---

## 3. Cơ sở dữ liệu & Hạ tầng

- **PostgreSQL (`5432`):** Bảng `Account`, `Role`, `Permission`, `AccountRole`, `RolePermission`, `RefreshToken`, `OutboxEvent`.
- **Redis (`6379`):** Blacklist access token và đếm số lần đăng nhập sai (`RedisFailedLoginTracker`).
- **RabbitMQ (`5672`):** Publish sự kiện tài khoản lên exchange `auth.topic`.

---

## 4. Biến môi trường (`.env`)

Xem mẫu tại [`.env.example`](.env.example).

| Biến                              | Bắt buộc | Mặc định / Ví dụ                                              | Mô tả                                               |
| :-------------------------------- | :------: | :------------------------------------------------------------ | :-------------------------------------------------- |
| `PORT`                            |  Không   | `3001` _(code fallback `3000`)_                               | Cổng HTTP của `auth-service`                        |
| `NODE_ENV`                        |    Có    | `dev` / `production`                                          | Môi trường chạy                                     |
| `DATABASE_URL`                    |    Có    | `postgresql://user:pass@localhost:5432/auth_db?schema=public` | Chuỗi kết nối PostgreSQL                            |
| `REDIS_HOST`                      |    Có    | `localhost`                                                   | Host Redis                                          |
| `REDIS_PORT`                      |  Không   | `6379`                                                        | Port Redis                                          |
| `TTL_CACHE`                       |  Không   | `3600`                                                        | TTL cache Redis (giây)                              |
| `JWT_PRIVATE_KEY`                 |    Có    | `-----BEGIN PRIVATE KEY-----...`                              | Private Key RSA dùng ký JWT access/refresh token    |
| `JWT_PUBLIC_KEY`                  |    Có    | `-----BEGIN PUBLIC KEY-----...`                               | Public Key RSA dùng verify và xuất ra endpoint JWKS |
| `JWK_KID`                         |    Có    | `auth-key-2026-09`                                            | Key ID (`kid`) gắn trong JWKS                       |
| `JWT_ACCESS_TOKEN_EXPIRED_IN`     |  Không   | `300`                                                         | Thời hạn Access Token (giây)                        |
| `JWT_REFRESH_TOKEN_EXPIRED_IN`    |  Không   | `604800`                                                      | Thời hạn Refresh Token (giây)                       |
| `JWT_ISSUER`                      |    Có    | `http://localhost:3001/api/v1/auth`                           | Trường `iss` trong JWT payload                      |
| `COOKIE_ACCESS_TOKEN_EXPIRED_IN`  |    Có    | `300000`                                                      | `maxAge` của cookie `accessToken` (ms)              |
| `COOKIE_REFRESH_TOKEN_EXPIRED_IN` |    Có    | `604800000`                                                   | `maxAge` của cookie `refreshToken` (ms)             |
| `RABBITMQ_USER`                   |    Có    | `guest`                                                       | Username kết nối RabbitMQ                           |
| `RABBITMQ_PASS`                   |    Có    | `guest`                                                       | Password kết nối RabbitMQ                           |
| `RABBITMQ_HOST`                   |    Có    | `localhost`                                                   | Host RabbitMQ                                       |
| `RABBITMQ_PORT`                   |    Có    | `5672`                                                        | Port AMQP RabbitMQ                                  |
| `RABBITMQ_VHOST`                  |    Có    | `/`                                                           | Virtual host RabbitMQ                               |

## 5. Lệnh thường dùng

```bash
# Bật Postgres & Redis của auth-service
docker compose -f docker-compose.db.yml up -d

# Chạy Prisma migrate & generate client
pnpm --filter auth-service exec prisma migrate dev
pnpm --filter auth-service exec prisma generate

# Khởi tạo permissions, roles và tài khoản admin (cần cấu hình ADMIN_EMAIL,
# ADMIN_USERNAME, ADMIN_PASSWORD trong môi trường; không commit mật khẩu)
pnpm --filter auth-service exec prisma db seed

# Chạy dev / build / xuất OpenAPI
pnpm --filter auth-service run start:dev
pnpm --filter auth-service run build
pnpm --filter auth-service run openapi
```

- **Swagger UI:** `http://localhost:3001/api`

Seed yêu cầu `ADMIN_EMAIL`, `ADMIN_USERNAME` và `ADMIN_PASSWORD`. Mật khẩu phải
đáp ứng cùng chính sách như đăng ký tài khoản. Nếu email đã tồn tại, seed chỉ
gán thêm role `ADMIN`, không thay đổi username hoặc mật khẩu hiện tại. Seed
cũng ghi sự kiện `account.created` vào outbox cùng transaction để user-service
tạo profile qua RabbitMQ. Khi seed xong, cần chạy auth-service để outbox relay
publish sự kiện và user-service để nhận sự kiện. Chạy seed lại sẽ phát lại sự
kiện; consumer user-service xử lý lặp an toàn nếu profile đã tồn tại.
