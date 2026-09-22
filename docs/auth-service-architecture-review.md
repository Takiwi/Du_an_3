# Auth-Service — Kiến Trúc Review

> **Phạm vi:** `backend/auth-service`
> **Ngày review:** 2026-09-22
> **Mục tiêu:** Phân tích thuần túy — không đề xuất refactoring

---

## 1. Tổng Quan Hệ Thống

`auth-service` là một microservice xây dựng trên **NestJS**, triển khai kiến trúc **Clean Architecture (Onion)** kết hợp các nguyên tắc **DDD (Domain-Driven Design)**. Service chịu trách nhiệm quản lý danh tính (Identity) và kiểm soát truy cập (Access Control) cho toàn bộ hệ thống backend gồm 4 service: `auth-service`, `user-service`, `anime-service`, `search-service`.

---

## 2. Bounded Contexts (Ngữ Cảnh Giới Hạn)

Service hiện chứa **hai bounded context nội bộ**, tồn tại chung trong một process duy nhất:

### 2.1 Authentication Context
*"Ai đang đăng nhập và session của họ trông như thế nào?"*

| Thành phần | File |
|---|---|
| Entity `Account` | `domain/entities/account/account.entity.ts` |
| Entity `RefreshToken` | `domain/entities/refreshToken/refreshToken.entity.ts` |
| VO `Password`, `AccountStatus`, `AccountId`, `RefreshTokenId` | `domain/value-objects/` |
| Use Cases | `Login`, `Logout`, `Register`, `RefreshToken`, `ChangePassword` |
| Saga | `CreateAccountSaga` (điều phối xuyên service) |

**Trách nhiệm cốt lõi:** Phát hành, xoay vòng và thu hồi token JWT; theo dõi session qua `RefreshToken`; bảo vệ tài khoản khỏi brute-force.

### 2.2 Authorization Context
*"Họ được phép làm gì?"*

| Thành phần | File |
|---|---|
| Entity `Role` | `domain/entities/authorization/role.entity.ts` |
| Entity `Permission` | `domain/entities/authorization/permission.entity.ts` |
| VO `RoleId`, `PermissionId` | `domain/value-objects/` |
| Use Cases | `CreateRole`, `UpdateRole`, `DeleteRole`, `GetRoleList`, `CreatePermission`, `UpdatePermission`, `DeletePermission`, `GetPermissionList` |

**Trách nhiệm cốt lõi:** Quản lý mô hình RBAC (Role-Based Access Control). `Permission` được định nghĩa theo cặp `(Action, Resource)` với tập giá trị cố định được hard-code trong entity.

> Hai context này chia sẻ cùng database PostgreSQL (Prisma), cùng Redis, và cùng AppModule. Không có ranh giới vật lý nào ngăn cách chúng.

---

## 3. Kiến Trúc Phân Lớp (Layer Architecture)

Service thực hiện **Clean Architecture** với 4 lớp tường minh:

```
+-------------------------------------------------+
|            PRESENTATION LAYER                   |
|  Controllers . Guards . Filters . DTOs          |
|  Interceptors . Decorators . Mappers            |
+-------------------------------------------------+
|            APPLICATION LAYER                    |
|  Use Cases (Commands) . Sagas . Ports           |
+-------------------------------------------------+
|              DOMAIN LAYER                       |
|  Entities . Value Objects . Repositories(I)     |
|  Domain Ports                                   |
+-------------------------------------------------+
|           INFRASTRUCTURE LAYER                  |
|  Repositories(Impl) . Services . DB Clients     |
|  Messaging . Auth Adapters . Mappers            |
+-------------------------------------------------+
```

### 3.1 Presentation Layer
**Mục đích:** Tiếp nhận HTTP request, thực thi validation, định dạng response.

- **Controllers:** `AuthenticationController`, `RoleController`, `PermissionController`, `JwksController`
- **Guards:** `JwtAuthGuard` (Passport JWT) + `RoleAndPermissionGuard` (từ package shared `@packages/authorization`)
- **Filter:** `AuthExceptionFilter` — Catch-all filter xử lý `AppError`, `ValidationFieldException`, `Prisma.*Error`, `NotFoundException`
- **Interceptor:** `FormatResponse` — Bọc tất cả response thành chuẩn `{ success, message, data, meta }`, có cơ chế `@SkipResponseTransform()` để bypass (dùng cho endpoint JWKS)
- **Token transport:** Cookie HttpOnly (`accessToken` + `refreshToken`). Không dùng Bearer header từ client.

### 3.2 Application Layer
**Mục đích:** Điều phối logic nghiệp vụ, không chứa business rule.

- **Use Cases (8 nhóm):** Mỗi use case là một class NestJS `@Injectable()` với method `execute()`, trả về `Result<T, AppError>` (thư viện `neverthrow`).
- **Saga:** `CreateAccountSaga` — Choreography-style saga thủ công cho luồng đăng ký xuyên service.
- **Ports (8 interface):** Định nghĩa cổng giao tiếp của application layer với thế giới bên ngoài:
  - `IPasswordHasher`, `IDataHasher` — Mã hoá
  - `IJwtAuthentication` — Phát hành/xác minh JWT
  - `IBlacklist` — Blacklist token
  - `IMessagePublisher`, `IMessageRequester` — Messaging
  - `IUserFacade` — Giao tiếp với user-service
  - `IUnitOfWork` — Quản lý transaction

### 3.3 Domain Layer
**Mục đích:** Encapsulate business rules và domain invariants.

- **Entities:** `Account`, `RefreshToken`, `Role`, `Permission` — Tất cả đều có constructor `private`, factory methods (`create`, `reconstitute`, `baseEntity`) trả về `Result<Entity, AppError>`.
- **Value Objects:** `Password` (validation mật khẩu mạnh), `AccountStatus` (state machine đơn giản), `AccountId`, `RoleId`, `PermissionId`, `RefreshTokenId`, `UsedTokenHistory`.
- **Repository Interfaces:** Nằm trong domain layer (`IAccountRepository`, `IRefreshTokenRepository`, `IRoleRepository`, `IPermissionRepository`).
- **Domain Ports:** `IFailedLoginTracker` — Port duy nhất đặt trong domain (không phải application), dùng `AccountId` làm argument.

### 3.4 Infrastructure Layer
**Mục đích:** Cài đặt cụ thể cho tất cả I/O.

| Nhóm | Thành phần |
|---|---|
| **Database** | `PrismaService` (PostgreSQL), `RedisService` (ioredis) |
| **Repositories** | `AccountRepository`, `RefreshTokenRepository`, `RoleRepository`, `PermissionRepository`, `BlacklistTokenRepository` |
| **Services** | `BcryptPasswordHasher`, `CryptoDataHasher`, `JwtAuthentication`, `JwksService`, `CacheService`, `RedisFailedLoginTracker`, `PrismaUnitOfWork`, `PrismaTransaction`, `UserAppService` |
| **Messaging** | `RabbitMQPublisherAdaptor` |
| **Auth** | `JwtStrategy` (Passport) |
| **Mappers** | `gRPCError.mapper`, `prismaError.mapper` |
| **Helpers** | `asyncHandlerPrismaError`, `asyncHandlerGRpcError` |

---

## 4. Chiều Phụ Thuộc (Dependency Direction)

```
Presentation  -->  Application  -->  Domain  <-- Infrastructure
                  (Ports định nghĩa)          (Ports cài đặt)
```

**Dependency Inversion** được thực hiện qua Dependency Injection Token:

```typescript
// Domain định nghĩa interface + token
export const ACCOUNT_REPOSITORY_TOKEN = 'IAccountRepository';
export interface IAccountRepository { ... }

// Infrastructure implements
class AccountRepository implements IAccountRepository { ... }

// AppModule bind
{ provide: ACCOUNT_REPOSITORY_TOKEN, useClass: AccountRepository }
```

**Chiều phụ thuộc hiện tại:**
- ✅ Domain KHÔNG import gì từ Infrastructure hay Application
- ✅ Application chỉ phụ thuộc Domain Interfaces (qua Ports)
- ✅ Infrastructure implement Domain Interfaces
- ⚠️ Presentation import trực tiếp Application Use Cases (không qua interface)

---

## 5. Ranh Giới Giữa Các Lớp

### 5.1 Ranh Giới Domain vs Application
- Use cases nhận DTO đơn giản (contract) làm input, domain entity được tạo bên trong use case.
- `RegisterUseCase` nhận `dto.profileId` — ID này được sinh ra bởi `user-service` (qua saga), điều này có nghĩa `Account.id` không phải được domain tự sinh trong luồng đăng ký bình thường.

### 5.2 Ranh Giới Application vs Infrastructure
- Tất cả giao tiếp qua Port interface + DI token
- `RefreshTokenRepository` import `IDataHasher` từ Application layer — repository đang thực hiện hash token trong infrastructure, tạo dependency bất thường (infrastructure → application port)

### 5.3 Ranh Giới Authentication vs Authorization (nội bộ)
- `LoginUseCase` và `RefreshTokenUseCase` đều gọi `IRoleRepository.findManyRoleAndPermissionById()` để lấy Role và Permission khi phát hành token.
- Điều này tạo coupling trực tiếp giữa Authentication Context và Authorization Context tại tầng Application.

---

## 6. Mức Độ Ghép Nối (Coupling)

### 6.1 Ghép Nối Nội Bộ

| Điểm ghép | Loại | Đánh giá |
|---|---|---|
| `LoginUseCase` → `IRoleRepository` | Dependency qua interface | Coupling mềm |
| `AuthExceptionFilter` → `Prisma.*Error` | Dependency trực tiếp vào Prisma type | **Coupling chặt** |
| `JwtStrategy` → `RedisService` | Direct dependency | **Nhỏ vi phạm** — Strategy biết chi tiết Redis |
| `RabbitMQPublisherAdaptor` implements cả `IMessagePublisher` và `IMessageRequester` | Một class 2 interface | Coupling nhẹ |
| `gRpc.module.ts` hard-code `url: 'localhost:5002'` | Config cứng | **Config coupling nghiêm trọng** |
| `rabbitMQ.module.ts` hard-code `urls: ['amqp://localhost:5672']` | Config cứng | **Config coupling nghiêm trọng** |

### 6.2 Ghép Nối Với Service Ngoài

| External Service | Giao thức | Hướng | Tính chất |
|---|---|---|---|
| `user-service` | gRPC | auth → user | Đồng bộ (sync), request-response |
| RabbitMQ `auth_queue` | AMQP | auth → ? | Setup sẵn nhưng chưa dùng |
| PostgreSQL | Prisma | auth → DB | Đồng bộ |
| Redis | ioredis | auth → Cache | Đồng bộ |

---

## 7. Ranh Giới Giao Dịch (Transaction Boundaries)

### 7.1 Cơ Chế UnitOfWork

`PrismaUnitOfWork` + `PrismaTransaction` sử dụng `AsyncLocalStorage` để truyền transaction context ngầm định qua call stack. Repositories sẽ tự lấy `tx` nếu đang trong một transaction thông qua `getPrismaClient()`.

```typescript
// PrismaUnitOfWork
return await this.prisma.$transaction(async (tx) => {
  const result = await this.prismaTransaction.run({ tx }, work);
  ...
});

// Repository
private get client() {
  return this.prismaTransaction.getPrismaClient(this.prismaService);
  //   ^ trả về tx nếu đang trong transaction, ngược lại trả về prismaService
}
```

### 7.2 Mapping Transaction theo Use Cases

| Use Case | Dùng Transaction | Phạm vi |
|---|---|---|
| `RegisterUseCase` | ✅ `unitOfWork.runInTransaction()` | Wrap `insertAccount()` |
| `RefreshTokenUseCase` | ✅ `unitOfWork.runInTransaction()` | Chỉ dùng trong nhánh token reuse (revoke all) |
| `LoginUseCase` | ❌ Không | `insertRefreshToken` + `updateStatusById` ở 2 nơi riêng biệt, không có transaction chung |
| `LogoutUseCase` | ❌ Không | `deleteByToken` + `blacklist.insertToken` vào 2 store khác nhau (Postgres + Redis) |
| `ChangePasswordUseCase` | ❌ Không | Single write operation — không cần |
| `CreateAccountSaga` | Compensating | Saga tự quản lý compensation thủ công |
| Role/Permission CRUD | ❌ Không | Mỗi write là một operation đơn |

**Vấn đề ranh giới giao dịch:**
- `LoginUseCase`: `insertRefreshToken` và `updateStatusById` không trong cùng transaction — có thể inconsistent
- `LogoutUseCase`: Xóa refresh token (Postgres) và add blacklist (Redis) không atomic — nếu Redis fail sau khi Postgres xóa token, access token cũ vẫn hợp lệ cho đến khi hết hạn

---

## 8. Ranh Giới Sự Kiện (Event Boundaries)

### 8.1 Trạng Thái Hiện Tại

`RabbitMQPublisherAdaptor` implements `IMessagePublisher` và `IMessageRequester`. Module `RabbitMQModule` được đăng ký với `auth_queue` (durable).

**Quan sát:** `MESSAGE_PUBLISHER_TOKEN` được định nghĩa, `RabbitMQModule` được import vào `AppModule`, nhưng **không có use case nào hiện tại inject `IMessagePublisher` hay `IMessageRequester`**.

- Không có sự kiện domain nào được publish qua RabbitMQ.
- `RabbitMQModule` không có `exports` array — token không được export ra ngoài.
- Không có `@EventPattern()` hay `@MessagePattern()` handler — service không consume message.

> **RabbitMQ được setup nhưng CHƯA được sử dụng.** Đây là infrastructure được chuẩn bị sẵn nhưng không có event nào được phát ra từ service này hiện tại.

### 8.2 Ranh Giới Sự Kiện Thực Tế (gRPC)

Giao tiếp đồng bộ với `user-service` qua gRPC là cơ chế "sự kiện" duy nhất đang hoạt động:
- `CreateAccountSaga` → gRPC `UserService.createUserProfile()` → gRPC `UserService.deleteUserProfile()` (compensation)

---

## 9. Luồng Xử Lý Đồng Bộ và Bất Đồng Bộ

### 9.1 Luồng Đăng Ký (`POST /api/v1/auth/register`)

```
HTTP Request
  └─► AuthenticationController.register()
      └─► CreateAccountSaga.execute()
          ├─[sync gRPC]─► user-service: createUserProfile()
          │                  └─► trả về { id, username, email, status }
          └─► RegisterUseCase.execute()
              ├─► Account.baseEntity() [domain validation]
              ├─► passwordHasher.hash() [bcrypt, CPU-intensive]
              └─► unitOfWork.runInTransaction()
                  └─► accountRepository.insertAccount() [PostgreSQL]
                      └─► account.create với role hardcoded 'USER'
HTTP Response ◄── AuthMapper.toResponseDto()
```

### 9.2 Luồng Đăng Nhập (`POST /api/v1/auth/login`)

```
HTTP Request
  └─► LoginUseCase.execute()
      ├─► accountRepository.findByEmail() [PostgreSQL]
      ├─► account.getStatus().isLocked() [domain check]
      ├─► passwordHasher.compare() [bcrypt]
      ├─[nếu sai mật khẩu]─► failedLoginTracker.incrementAndGet() [Redis pipeline]
      │    └─[nếu >= 5 lần]─► accountRepository.updateStatusById() [PostgreSQL]
      ├─► roleRepository.findManyRoleAndPermissionById() [PostgreSQL JOIN]
      ├─► jwtAuth.generateTokenPair() [RS256, 2 token parallel]
      └─► refreshTokenRepository.insertRefreshToken() [PostgreSQL + hash]
HTTP Response ◄── Set-Cookie(accessToken, refreshToken)
```

### 9.3 Luồng Refresh Token (`POST /api/v1/auth/refresh`)

```
HTTP Request (cookie: refreshToken)
  └─► RefreshTokenUseCase.execute()
      ├─► jwtService.verifyToken() [RS256 verify]
      ├─► cryptoService.hash(token) [SHA-256]
      ├─► refreshTokenRepository.findByToken() [PostgreSQL]
      ├─► accountRepository.findById() [PostgreSQL]
      ├─► account.getStatus().isLocked() [domain check]
      ├─► hasRefreshToken.isReuse() [domain check - token reuse detection]
      │    └─[nếu reuse]─► unitOfWork: revokeAllForUser() [PostgreSQL]
      ├─► roleRepository.findManyRoleAndPermissionById() [PostgreSQL]
      ├─► jwtService.generateTokenPair() [RS256]
      └─► refreshTokenRepository.updateTokenAndTokensUsedByToken() [PostgreSQL]
HTTP Response ◄── Set-Cookie(accessToken mới, refreshToken mới)
```

### 9.4 Luồng Đăng Xuất (`POST /api/v1/auth/logout`)

```
HTTP Request (cookie: accessToken + refreshToken)
  └─► LogoutUseCase.execute()
      ├─► cryptoService.hash(refreshToken) [SHA-256]
      ├─► refreshTokenRepository.deleteByToken() [PostgreSQL]
      ├─► jwtAuthentication.getExpAndJti(accessToken) [JWT decode - KHÔNG verify!]
      └─► blacklist.insertToken(jti, accessToken, ttl) [Redis SET với TTL]
HTTP Response ◄── clearCookie(accessToken, refreshToken)
```

### 9.5 Luồng Xác Thực Token (JwtStrategy.validate())

```
HTTP Request (cookie: accessToken)
  └─► JwtStrategy.validate()
      ├─► jwtFromRequest: req.cookies.accessToken [đọc từ cookie]
      ├─► [Passport] verify signature RS256 [implicit]
      ├─► redis.get(`blacklist-access-token:${payload.sub}`) [Redis GET]
      │    ⚠ Key dùng `sub` (accountId) thay vì `jti` (token ID)
      └─► return { sub, roles, permissions }
```

### 9.6 Tính Chất Đồng Bộ/Bất Đồng Bộ

| Luồng | Tính chất |
|---|---|
| Compensation trong `CreateAccountSaga` | Bất đồng bộ theo nghĩa `await`, nhưng tuần tự |
| Redis cache write trong `CacheService.getOrSet()` | Fire-and-forget: `.catch(() => {})` |
| `RabbitMQPublisherAdaptor.publish()` | Thiết kế async nhưng **blocking** vì dùng `lastValueFrom()` |
| `JwtAuthentication.generateTokenPair()` | Parallel: `Promise.all([signAsync, signAsync])` |

---

## 10. Các Vi Phạm Tiềm Ẩn về Kiến Trúc

### 10.1 Vi Phạm Layer Boundaries

| # | Vi Phạm | Vị Trí | Mức Độ |
|---|---|---|---|
| V1 | `AuthExceptionFilter` import trực tiếp `Prisma.*Error` từ `@generated/prisma/client` — Presentation biết về Prisma | `presentation/filters/authExceptions.filter.ts:19` | 🔴 High |
| V2 | `JwtStrategy` (Infrastructure) inject `RedisService` trực tiếp thay vì qua Port interface | `infrastructure/auth/jwt.strategy.ts:9` | 🟡 Medium |
| V3 | `RefreshTokenRepository` inject `IDataHasher` (Application Port) — Infrastructure phụ thuộc Application | `infrastructure/repositories/refreshToken.repository.ts:6-8` | 🟡 Medium |
| V4 | `JwksController` import trực tiếp `JwksService` (Infrastructure class) | `presentation/controllers/jwks.controller.ts:2` | 🟢 Low |
| V5 | `IFailedLoginTracker` đặt trong `domain/ports/` nhưng implementation dùng Redis và TTL lấy từ JWT config | `domain/ports/failedLoginTracker.interface.ts` | 🟡 Medium |

### 10.2 Vi Phạm Business Logic

| # | Vi Phạm | Vị Trí | Mức Độ |
|---|---|---|---|
| V6 | Role 'USER' được hardcode trong `AccountRepository.insertAccount()` — business rule rò rỉ vào Infrastructure | `infrastructure/repositories/account.repository.ts:102` | 🔴 High |
| V7 | `Permission.defaultPermission()` trả về `('READ', 'ANIME_DATA')` hardcode — domain entity biết về application-specific resource | `domain/entities/authorization/permission.entity.ts:40-44` | 🟡 Medium |
| V8 | `AccountStatus.active()` trả về `VERIFIED` — tài khoản mới tạo đã là VERIFIED, mâu thuẫn với trạng thái `EMAIL_UNVERIFIED` đã định nghĩa | `domain/value-objects/accountStatus.vo.ts:25-27` | 🔴 High |
| V9 | `Account.getRole()` trả về `RoleId[]` nhưng Login/RefreshToken đều phải gọi thêm `IRoleRepository` — domain entity không hoàn chỉnh | `domain/entities/account/account.entity.ts:95-97` | 🟡 Medium |

### 10.3 Vi Phạm Consistency / Transaction

| # | Vi Phạm | Vị Trí | Mức Độ |
|---|---|---|---|
| V10 | **KEY MISMATCH trong blacklist:** `BlacklistTokenRepository` dùng `jti` làm key, nhưng `JwtStrategy.validate()` dùng `payload.sub` làm key — blacklist KHÔNG BAO GIỜ được kích hoạt | `blacklistToken.repository.ts:14` vs `jwt.strategy.ts:29` | 🔴 Critical |
| V11 | `LoginUseCase`: `insertRefreshToken` và `updateStatusById` không trong cùng transaction | `application/useCases/login/login.usecase.ts:83-141` | 🔴 High |
| V12 | `LogoutUseCase`: Xóa refresh token (Postgres) và add blacklist (Redis) không atomic | `application/useCases/logout/logout.usecase.ts` | 🟡 Medium |
| V13 | `RefreshTokenUseCase`: Nhánh token reuse có `return err()` bên trong `runInTransaction()` nhưng code sau đó vẫn tiếp tục thực thi (thiếu `return await`) | `application/useCases/refreshToken/refreshToken.usecase.ts:76-84` | 🔴 High |

### 10.4 Vi Phạm Config / Security

| # | Vi Phạm | Vị Trí | Mức Độ |
|---|---|---|---|
| V14 | gRPC URL hardcode `localhost:5002` trong module | `modules/gRpc.module.ts:16` | 🔴 High |
| V15 | RabbitMQ URL hardcode `amqp://localhost:5672` trong module | `modules/rabbitMQ.module.ts:13` | 🔴 High |
| V16 | Cookie `secure: false` trong production code | `presentation/controllers/authentication.controller.ts:106,114` | 🟡 Medium |
| V17 | `RabbitMQModule` không có `exports` array — `MESSAGE_PUBLISHER_TOKEN` không export được | `modules/rabbitMQ.module.ts` | 🟡 Medium |
| V18 | JWT access token audience hardcode `['user-service', 'anime-service']` | `infrastructure/services/jwt.service.ts:41` | 🟢 Low |
| V19 | `RedisFailedLoginTracker` lấy expiry từ `jwt.accessTokenExpiresIn` thay vì config riêng cho failed login | `infrastructure/services/redisFailedLoginTracker.service.ts:16-18` | 🟢 Low |

---

## 11. Tóm Tắt Phụ Thuộc Giữa Các Service

```
                    +---------------------------------+
                    |        auth-service             |
                    |  CreateAccountSaga              |
                    +---------------+-----------------+
                                    |
                              gRPC (sync)
                                    |
                                    v
                    +---------------------------------+
                    |         user-service            |
                    |  UserService.createUserProfile()|
                    |  UserService.deleteUserProfile()|
                    +---------------------------------+

auth-service   ----> RabbitMQ auth_queue  (setup nhưng chưa dùng)
auth-service   ----> PostgreSQL (riêng)   [auth DB]
auth-service   ----> Redis (riêng)        [session/cache/blacklist]
```

**Token flow với downstream services:**
```
auth-service phát hành JWT (RS256)
    |
    +-- user-service    consume token (audience: 'user-service')
    +-- anime-service   consume token (audience: 'anime-service')
    +-- search-service  (chưa có audience được cấu hình)

GET /.well-known/jwks.json  <-- downstream services tự verify token
```

---

## 12. Điểm Mạnh Của Kiến Trúc Hiện Tại

1. **Dependency Inversion được áp dụng tốt** — Domain hoàn toàn độc lập với framework và infrastructure.
2. **Factory methods trả về `Result<T, AppError>`** — Error handling explicit, không dùng exception-as-control-flow trong domain.
3. **Value Objects bảo vệ invariants** — `Password` enforce format mạnh, `AccountStatus` là immutable state machine.
4. **`PrismaTransaction` + `AsyncLocalStorage`** — Elegant approach để propagate transaction context mà không cần pass explicit xuống call stack.
5. **Token rotation pattern** — `RefreshToken.isReuse()` detect và respond với revocation toàn bộ session (security measure tốt).
6. **JWKS endpoint** — Cho phép downstream services verify JWT mà không cần gọi auth-service, giảm dependency runtime.
7. **Saga compensation** — `CreateAccountSaga` có cơ chế rollback thủ công rõ ràng.

---

## 13. Bảng Ưu Tiên Vi Phạm

| Mức độ | Số lượng | Danh sách |
|---|---|---|
| 🔴 Critical | 1 | V10 (Blacklist key mismatch — logout không hoạt động đúng) |
| 🔴 High | 7 | V1, V6, V8, V11, V13, V14, V15 |
| 🟡 Medium | 7 | V2, V3, V5, V7, V9, V12, V16, V17 |
| 🟢 Low | 3 | V4, V18, V19 |

---

*Tài liệu này là phân tích kiến trúc thuần túy. Không có thay đổi nào được thực hiện với source code.*
