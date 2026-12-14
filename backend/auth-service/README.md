# Auth Service (`auth-service`)

## 1. Vai trò trong hệ thống

`auth-service` chịu trách nhiệm xác thực, cấp/thu hồi token JWT (RS256), quản lý tài khoản, phân quyền RBAC (Roles & Permissions) và cung cấp Public Keys chuẩn JWKS cho `api-gateway` và các service khác. Service sử dụng **Transactional Outbox Pattern** để đồng bộ sự kiện tài khoản mới sang `user-service` qua RabbitMQ Topic Exchange.

---

## 2. Chức năng chính

### Authentication (`/api/v1/auth`)

- `POST /api/v1/auth/register`: Đăng ký tài khoản mới (kiểm tra định dạng & blacklist username, hash mật khẩu bằng bcrypt, lưu `Account` + `OutboxEvent` trong cùng một transaction).
- `POST /api/v1/auth/login`: Đăng nhập, chống brute-force bằng Redis (`RedisFailedLoginTracker`), cấp `accessToken` và `refreshToken` qua HTTP-only cookies (`sameSite: 'strict'`, `secure` bật khi `NODE_ENV=production`, `refreshToken` gắn `path: '/api/v1/auth'`).
- `POST /api/v1/auth/logout`: Yêu cầu đăng nhập (`ADMIN` hoặc `USER`), thu hồi refresh token trong PostgreSQL, đưa access token vào blacklist trên Redis và xóa cookies.
- `POST /api/v1/auth/refresh`: Cấp cặp token mới theo cơ chế Refresh Token Rotation trong transaction; nếu phát hiện tái sử dụng token cũ (`TOKEN_USED_DETECTED`), thu hồi toàn bộ refresh token của tài khoản đó.

### Account (`/api/v1/account`)

Tất cả endpoint dưới `/api/v1/account` đều đi qua `RoleAndPermissionGuard` và lấy ngữ cảnh người dùng từ `ClsService` (`userId`):

- `PATCH /api/v1/account/update`: Cập nhật thông tin tài khoản hiện tại (`ADMIN`, `USER`).
- `PATCH /api/v1/account/change-password`: Đổi mật khẩu tài khoản hiện tại (`ADMIN`, `USER` và yêu cầu permission `USER_DATA:WRITE`).
- `PATCH /api/v1/account/update-role/:id`: Gán một hoặc nhiều vai trò (`roleIds`) cho tài khoản theo UUID (`ADMIN`).
- `PATCH /api/v1/account/ban/:id`: Khóa tài khoản (chuyển `status` sang `LOCKED`) theo UUID (`ADMIN`).
- `GET /api/v1/account/bans`: Lấy danh sách tài khoản phân trang (mặc định lọc trạng thái `LOCKED`) (`ADMIN`).

### JWKS & RBAC

- `GET /api/v1/.well-known/jwks.json`: Trả về danh sách Public Key chuẩn JWK (dùng bởi `api-gateway` và `user-service`, bỏ qua response wrapper chuẩn).
- `GET /api/v1/roles`: Lấy danh sách vai trò (`Role`) kèm danh sách permission ID được cấu hình qua seed/migration (`ADMIN`).
- `GET /api/v1/permissions`: Lấy toàn bộ danh sách quyền (`Permission`) được cấu hình qua seed/migration (`ADMIN`).

### Health & Monitoring

- `GET /api/v1/health`: Trả về trạng thái tổng quan của `auth-service`.
- `GET /api/v1/version`: Trả về phiên bản hiện tại (`APP_VERSION` hoặc `1.0.0`).
- `GET /api/v1/health/live`: Liveness probe.
- `GET /api/v1/health/ready`: Readiness probe.

### Giao tiếp bất đồng bộ (RabbitMQ Outbox)

- `OutboxPublisher` chạy định kỳ mỗi `1000ms` (`@Interval(1000)`), đọc các bản ghi `PENDING` trong bảng `outbox_events` và publish lên Topic Exchange `auth.topic` (`AUTH_SERVICE_EXCHANGE.AUTH_TOPIC`) qua `RMQ_PUBLISHER_CHANNEL` (ví dụ `account.created`).

---

## 3. Cơ sở dữ liệu & Hạ tầng

- **PostgreSQL (`5432`):** Lưu trữ tài khoản, phân quyền RBAC, phiên refresh token và outbox events.
- **Redis (`6379`):** Blacklist access token và đếm số lần đăng nhập sai (`RedisFailedLoginTracker`).
- **RabbitMQ (`5672`):** Publish sự kiện tài khoản lên exchange `auth.topic`.

### Sơ đồ cấu trúc Database (PostgreSQL / Prisma)

```mermaid
erDiagram
    Account ||--o{ AccountRole : "has"
    Role ||--o{ AccountRole : "assigned to"
    Role ||--o{ RolePermission : "grants"
    Permission ||--o{ RolePermission : "included in"
    Account ||--o{ RefreshToken : "owns"

    Account {
        String id PK
        String email UK "varchar(255)"
        String password "varchar(255)"
        AuthStatus status "DEFAULT VERIFIED"
        String username UK "varchar(50)"
        DateTime createAt
        DateTime updateAt
    }

    Role {
        String id PK
        String name UK
    }

    Permission {
        String id PK
        Action action "UNIQUE(action, resource)"
        Resource resource "UNIQUE(action, resource)"
    }

    AccountRole {
        String accountId PK,FK
        String roleId PK,FK
    }

    RolePermission {
        String permissionId PK,FK
        String roleId PK,FK
    }

    RefreshToken {
        String id PK
        String accountId FK
        String token UK
        String[] tokensUsed
        DateTime expiresAt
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

1. **`Account`**: Lưu thông tin định danh và trạng thái tài khoản (`email`, `username` đều unique; `password` lưu hash bcrypt). Enum `AuthStatus` gồm `LOCKED`, `EMAIL_UNVERIFIED`, `VERIFIED` (mặc định `VERIFIED`).
2. **`Role` & `Permission` (RBAC nhiều-nhiều)**:
   - `Role`: Lưu tên vai trò (`ADMIN`, `USER`, ...) với `name` unique.
   - `Permission`: Lưu cặp `(action, resource)` với ràng buộc unique kép `@@unique([action, resource])`.
     - `Action`: `READ`, `WRITE`, `APPROVE`
     - `Resource`: `USER_DATA`, `ANIME_DATA`, `STREAM_DATA`
   - `AccountRole` (`@@id([accountId, roleId])`) và `RolePermission` (`@@id([permissionId, roleId])`) là hai bảng trung gian, đều cấu hình `onDelete: Cascade`.
3. **`RefreshToken` (tên bảng vật lý: `RefreshTokens`)**:
   - Quan hệ `1-N` với `Account` (`onDelete: Cascade`), cho phép một tài khoản có nhiều phiên đăng nhập.
   - `token` lưu giá trị đã hash (unique) của refresh token hiện tại.
   - `tokensUsed` (`String[]`) lưu lịch sử tối đa 10 token đã được rotate trước đó trong cùng phiên. Khi refresh, repository tra cứu theo cả `token` lẫn `tokensUsed` để phát hiện replay (`TOKEN_USED_DETECTED`) và thu hồi toàn bộ phiên của tài khoản.
4. **`OutboxEvent` (tên bảng vật lý: `outbox_events`)**:
   - Phục vụ **Transactional Outbox Pattern**: khi tạo hoặc seed tài khoản, sự kiện (như `account.created`) được ghi vào `outbox_events` trong cùng transaction với `Account`.
   - `OutboxStatus` gồm `PENDING` và `PUBLISHED`.
   - Có index `@@index([status, nextAttemptAt, createdAt])` để `OutboxPublisher` quét nhanh các event `PENDING` đến hạn retry (`attempts`, `nextAttemptAt`, `lastError`).

---

## 4. Biến môi trường (`.env`)

Xem mẫu tại [`.env.example`](.env.example).

| Biến                              | Bắt buộc | Mặc định / Ví dụ                                              | Mô tả                                               |
| :-------------------------------- | :------: | :------------------------------------------------------------ | :-------------------------------------------------- |
| `PORT`                            |  Không   | `3001` _(code fallback `3001`)_                               | Cổng HTTP của `auth-service`                        |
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
| `ADMIN_EMAIL`                     | Khi seed | —                                                             | Email tài khoản Admin tạo bởi `prisma db seed`      |
| `ADMIN_USERNAME`                  | Khi seed | —                                                             | Username tài khoản Admin tạo bởi `prisma db seed`   |
| `ADMIN_PASSWORD`                  | Khi seed | —                                                             | Mật khẩu tài khoản Admin tạo bởi `prisma db seed`   |

---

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

Seed yêu cầu `ADMIN_EMAIL`, `ADMIN_USERNAME` và `ADMIN_PASSWORD`. Mật khẩu phải đáp ứng cùng chính sách như đăng ký tài khoản. Nếu email đã tồn tại, seed chỉ gán thêm role `ADMIN`, không thay đổi username hoặc mật khẩu hiện tại. Seed cũng ghi sự kiện `account.created` vào outbox cùng transaction để `user-service` tạo profile qua RabbitMQ. Khi seed xong, cần chạy `auth-service` để outbox relay publish sự kiện và `user-service` để nhận sự kiện. Chạy seed lại sẽ phát lại sự kiện; consumer `user-service` xử lý lặp an toàn nếu profile đã tồn tại.
