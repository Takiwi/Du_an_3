# Search Service (`search-service`)

## 1. Vai trò trong hệ thống
`search-service` cung cấp khả năng tìm kiếm toàn văn (full-text search), lọc đa tiêu chí và sắp xếp danh sách Anime thông qua **Elasticsearch**. Dữ liệu index được đồng bộ theo thời gian thực từ `anime-service` qua RabbitMQ Topic Exchange (`anime.topic`).

---

## 2. Chức năng chính

### REST API (`/api/v1`)
- `GET /api/v1/anime/search` *(Public — được `api-gateway` nhận diện riêng sang `search` qua `/anime/search`)*:
  - **Tìm kiếm từ khóa:** `title` (Elasticsearch `match` trên tên anime).
  - **Đa bộ lọc:** `author` (`string[]` hoặc chuỗi phân tách bởi dấu phẩy), `studio`, `categories`, `season` (`Spring` | `Summer` | `Fall` | `Winter`), `releaseYear` ($\ge 1900$), `status` (`COMING_SOON` | `CURRENT_SHOWING` | `COMPLETED`), `type` (`TV_SHOW` | `MOVIE` | `OVE` | `SPECIAL`).
  - **Phân trang & Sắp xếp:** `page` (mặc định `1`), `limit` (mặc định `10`, tối đa `100`), `sort` (`newest` | `oldest` | `popular` | `rating`, dùng `id` làm tie-breaker).
  - **Response DTO:** `AnimeListResponseDto` (kèm `PaginationDto`) và đầy đủ schema lỗi `400` (`INVALID_PAGE`, `INVALID_LIMIT`, `INVALID_RELEASE_YEAR`, `VALIDATION_ERROR`).

### Đồng bộ Elasticsearch (RabbitMQ Consumer)
- Khi khởi động (`AnimeService.onModuleInit`), tự động kiểm tra và tạo index `ANIME_INDEX` cùng mapping (`id: keyword`, `title: text + keyword`, `authors/studios/categories/status/type/season: keyword`, `releaseDate: date`, `rating: float`, `views: integer`).
- Lắng nghe `search.anime.main` (bind `anime.topic` — Retry 5s → 30s → 5m → DLQ):
  - `anime.created`: Index tài liệu anime mới.
  - `anime.updated`: Cập nhật tài liệu anime hiện có.
  - `anime.deleted`: Xóa tài liệu anime khỏi Elasticsearch.

---

## 3. Cơ sở dữ liệu & Hạ tầng

`search-service` **không sử dụng PostgreSQL/Redis** mà dùng **Elasticsearch (`9200`)** làm search projection store (read model) đồng bộ bất đồng bộ từ `anime-service`.

### Cấu trúc Index Elasticsearch (`ANIME_INDEX`, mặc định `animes`)

| Trường | Kiểu Elasticsearch | Ghi chú |
| :--- | :--- | :--- |
| `id` | `keyword` | Document ID của Anime |
| `title` | `text` + `keyword` (sub-field) | Full-text search trên `title` và exact/sort trên `title.keyword` |
| `authors` | `keyword` | Danh sách tác giả (lọc chính xác theo mảng keyword) |
| `studios` | `keyword` | Danh sách studio |
| `categories` | `keyword` | Danh sách thể loại |
| `releaseDate` | `date` | Ngày phát hành (lọc theo năm & sort `newest`/`oldest`) |
| `status` | `keyword` | `COMING_SOON`, `CURRENT_SHOWING`, `COMPLETED` |
| `type` | `keyword` | `TV_SHOW`, `MOVIE`, `OVE`, `SPECIAL` |
| `season` | `keyword` | `Spring`, `Summer`, `Fall`, `Winter` |
| `rating` | `float` | Điểm đánh giá (sort `rating`) |
| `views` | `integer` | Lượt xem (sort `popular`) |

---

## 4. Biến môi trường (`.env`)

Xem mẫu tại [`.env.example`](.env.example).

| Biến | Bắt buộc | Mặc định / Ví dụ | Mô tả |
| :--- | :---: | :--- | :--- |
| `PORT` | Không | `3004` | Cổng HTTP của `search-service` |
| `NODE_ENV` | Có | `dev` / `production` | Môi trường chạy |
| `ELASTICSEARCH_NODE` | Có | `http://localhost:9200` | URL kết nối tới Elasticsearch node |
| `ANIME_INDEX` | Có | `animes` | Tên index lưu trữ anime trên Elasticsearch |
| `RABBITMQ_USER` | Có | `guest` | Username RabbitMQ |
| `RABBITMQ_PASS` | Có | `guest` | Password RabbitMQ |
| `RABBITMQ_HOST` | Có | `localhost` | Host RabbitMQ |
| `RABBITMQ_PORT` | Có | `5672` | Port AMQP RabbitMQ |
| `RABBITMQ_VHOST` | Có | `/` | Virtual host RabbitMQ |

---

## 5. Lệnh thường dùng

```bash
# Bật Elasticsearch (port 9200)
docker compose -f docker/docker-compose.elasticsearch.yml up -d

# Chạy dev / build / xuất OpenAPI
pnpm --filter search-service run start:dev
pnpm --filter search-service run build
pnpm --filter search-service run openapi
```
