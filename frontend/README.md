# Frontend (`frontend` — AnimeWaifu)

## 1. Vai trò trong hệ thống
`frontend` là ứng dụng web giao diện người dùng (Next.js App Router) của nền tảng xem anime **AnimeWaifu**. Ứng dụng kết nối với hệ thống 6 microservice phía backend thông qua `api-gateway` (`NEXT_PUBLIC_API_URL`) để cung cấp trải nghiệm duyệt phim, tìm kiếm, xem video HLS, tương tác cá nhân và trang quản trị.

---

## 2. Công nghệ chính

| Thành phần | Công nghệ / Phiên bản |
| :--- | :--- |
| **Framework** | Next.js `16.3.3` (App Router), React `19.2.8`, TypeScript `^5` |
| **UI & Styling** | Material UI (`@mui/material` `^9.4.0`), Tailwind CSS `^4`, `embla-carousel-react`, `notistack` |
| **Data Fetching & State** | TanStack Query (`@tanstack/react-query` `^5.102.8`), Axios (`^1.20.0`) với `withCredentials: true` |
| **Form & Validation** | React Hook Form (`^7.87.0`), Zod (`^4.5.4`) |
| **Video Streaming** | `hls.js` (`^1.7.4`) + `@aws-sdk/cloudfront-signer` |
| **API Codegen** | Orval (`^8.27.0`) sinh React Query hooks + Zod schemas từ 6 file OpenAPI (`swaggers/`) |
| **Fonts** | `Be Vietnam Pro` & `Inter` (qua `next/font/google`) |

---

## 3. Cấu trúc thư mục & Chức năng

### Các trang giao diện (`src/app/`)
| Route | Thư mục / File | Chức năng |
| :--- | :--- | :--- |
| `/` | `src/app/page.tsx` | Trang chủ: Hero Banner, tiếp tục xem (`ContinueWatching`), carousel mới cập nhật, bảng xếp hạng anime, anime yêu thích, bình luận |
| `/login` | `src/app/(auth-layout)/login/` | Đăng nhập tài khoản |
| `/register` | `src/app/(auth-layout)/register/` | Đăng ký tài khoản mới |
| `/anime/[id]` | `src/app/anime/[id]/` | Trang chi tiết anime: thông tin, danh sách tập, đánh giá điểm (`RatingDialog`), anime liên quan |
| `/watch/[animeId]/[episodeNumber]` | `src/app/watch/[animeId]/[episodeNumber]/` | Trình phát video HLS (`hls.js` + `customHlsLoader`), chọn tập, thông tin tập & bình luận |
| `/search` | `src/app/search/` | Tìm kiếm và lọc anime |
| `/genres` | `src/app/genres/` | Duyệt anime theo thể loại |
| `/seasons` | `src/app/seasons/` | Duyệt anime theo mùa phát hành |
| `/top` | `src/app/top/` | Bảng xếp hạng Top Anime (`TopRankPodium`, `TopRankTable`) |
| `/types` | `src/app/types/` | Lọc anime theo định dạng (TV, Movie, OVA...) |
| `/profile` | `src/app/profile/` | Trang cá nhân: tổng quan, lịch sử xem, bookmark, chọn avatar và cài đặt tài khoản |
| `/admin` | `src/app/admin/` | Bảng điều khiển quản trị: tổng quan, quản lý Anime, Tập phim, Người dùng và Hệ thống |

### Next.js Route Handlers (`src/app/api/`)
- `GET /api/v1/play/[id]` (`src/app/api/v1/play/[id]/route.ts`): Tạo Signed URL CloudFront (thời hạn 3 giờ) cho `hls/<mediaAssetId>/master.m3u8` phục vụ phát thử/fallback cục bộ.
- `GET /api/stream/[...path]` (`src/app/api/stream/[...path]/route.ts`): Proxy HLS manifest & segments qua đường dẫn `/api/stream/...` kèm header `Range` và CORS tới CloudFront (dùng trong `customHlsLoader.ts`).
- `GET /api/stream-proxy` (`src/app/api/stream-proxy/route.ts`): Proxy theo tham số `?url=` (chỉ cho phép domain CloudFront cấu hình sẵn).

### Thư mục hỗ trợ khác (`src/`)
- `src/components/` & `src/components/ui/`: Thành phần giao diện dùng chung (`Header`, `Search`, `PosterCard`, `RankItem`, `Badge`, `Button`, `Input`, `Logo`, `CommentItem`, `useNotify`...).
- `src/libs/axios/axios-instance.ts`: Khởi tạo Axios instance (`baseURL: process.env.NEXT_PUBLIC_API_URL`, `withCredentials: true`) và hàm `customInstance` làm mutator cho Orval.
- `src/libs/context/auth.context.tsx`: `AuthProvider` quản lý trạng thái đăng nhập (`localStorage` + cookie `accessToken`) cho UI.
- `src/libs/utils/`: Tiện ích xử lý lỗi API (`api-error.util.ts`) và parse response (`parseResponse.util.ts`).
- `src/app/ThemeRegistry.tsx` & `src/themes/theme.ts`: Cấu hình MUI Theme, `QueryClientProvider`, `SnackbarProvider` (`notistack`) và `AuthProvider`.
- `src/contracts/`: Các contract dữ liệu frontend (`anime`, `comment`, `user-interaction`).
- `src/generated/` & `swaggers/`: Mã TypeScript, React Query hooks và Zod schemas được Orval tự động sinh từ `swaggers/*.openapi.json`.

---

## 4. Đồng bộ API với Backend (Orval Codegen)

Cấu hình nằm tại [`orval.config.ts`](orval.config.ts). Orval đọc 6 file OpenAPI trong `swaggers/` (xuất từ các service backend) để sinh client vào `src/generated/`:

| Service | File OpenAPI đầu vào | Thư mục code sinh ra |
| :--- | :--- | :--- |
| `auth` | `swaggers/auth.openapi.json` | `src/generated/auth` & `src/generated/auth/zod` |
| `anime` | `swaggers/anime.openapi.json` | `src/generated/anime` & `src/generated/anime/zod` |
| `user` | `swaggers/user.openapi.json` | `src/generated/user` & `src/generated/user/zod` |
| `search` | `swaggers/search.openapi.json` | `src/generated/search` & `src/generated/search/zod` |
| `media` | `swaggers/media.openapi.json` | `src/generated/media` & `src/generated/media/zod` |
| `stream` | `swaggers/stream.openapi.json` | `src/generated/stream` & `src/generated/stream/zod` |

Khi backend cập nhật DTO hoặc endpoint, cần xuất lại `openapi` ở service tương ứng, copy vào `swaggers/` rồi chạy `pnpm gen:api`.

---

## 5. Biến môi trường (`.env` / `.env.local`)

| Biến | Bắt buộc | Mặc định / Ví dụ | Mô tả |
| :--- | :---: | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | Có | `http://localhost:3007` | Base URL của `api-gateway` dùng cho Axios client (`src/libs/axios/axios-instance.ts`) |
| `CLOUDFRONT_DOMAIN` | Không | `d31hqr84vlcjuz.cloudfront.net` | Domain CloudFront dùng trong Route Handlers `/api/v1/play/[id]` và `/api/stream/[...path]` |
| `CLOUDFRONT_KEY_ID` | Không | `K1V3XY9GULJSTD` | Key Pair ID của CloudFront để ký URL trong Route Handler `/api/v1/play/[id]` |
| `CLOUDFRONT_PRIVATE_KEY_B64` | Khi dùng `/api/v1/play/[id]` | — | Private Key CloudFront mã hóa dạng Base64 dùng ký URL trong Next.js API Route |

> **Lưu ý cấu hình ảnh (`next.config.ts`):** `images.remotePatterns` hiện cho phép load ảnh từ hostname `d31hqr84vlcjuz.cloudfront.net`. Nếu đổi sang domain CloudFront khác, cần cập nhật lại [`next.config.ts`](next.config.ts).

---

## 6. Lệnh thường dùng

```bash
# Cài dependencies (từ thư mục frontend/ hoặc root monorepo)
pnpm install

# Chạy development server (mặc định http://localhost:3000)
pnpm dev

# Sinh lại API hooks & Zod schemas từ swaggers/*.openapi.json
pnpm gen:api

# Kiểm tra lint / Build & chạy production
pnpm lint
pnpm build
pnpm start
```
