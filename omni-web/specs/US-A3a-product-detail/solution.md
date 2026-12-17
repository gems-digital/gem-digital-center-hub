# Solution — US-A3a

Trigger: qua ranh giới web↔api↔DB, thêm endpoint (contract) và đổi Prisma: 13 cột mới (Q-A3a-1, Q-A3a-13).
Các phương án dưới do người soạn nêu từ code; TL chọn phương án A (2026-12-15).

## Câu hỏi thiết kế & phương án [B]
**Câu hỏi:** Web lấy dữ liệu của một sản phẩm theo `slug` từ đâu, để trang chi tiết có thông tin mà card không cần?

| Phương án | Ưu | Nhược | Chọn? |
|---|---|---|---|
| A. Endpoint mới `GET /public/products/:slug` trả DTO chi tiết (field của `ProductSummaryDto`, `priceVnd` giữ như BR-PRICE-01 hôm nay (Q-A3a-11), + thông tin chi tiết); 404 khi không có sản phẩm công khai | Danh sách giữ nhẹ; api quyết 404 theo BR-CAT-01; cache theo `CACHE_TAGS.product` | Thêm một DTO và một schema Zod phải giữ khớp; route `:slug` đụng `featured` | **chọn** |
| B. Thêm field chi tiết vào `ProductSummaryDto`, web tìm slug trong `getCachedCatalog` | Không thêm endpoint | Mọi card tải thêm dữ liệu chi tiết; catalog chỉ lấy 100 SP (`DEFAULT_PRODUCT_LIMIT`), SP thứ 101 thành 404 | loại |
| C. Web đọc PostgreSQL trực tiếp | Ít bước mạng | Trái ADR-001: chỉ `omnigem-api` chạm DB | loại (ADR-001) |

Việc đã chốt là KHÔNG làm: web đọc DB trực tiếp (ADR-001). Người soạn không tự thêm việc nào khác vào đây.

Điểm phụ, nháp theo phương án A (TL xác nhận cùng lúc):
- `generateStaticParams` lấy slug từ `getCachedCatalog`. Next 16 với Cache Components buộc trả **≥ 1** slug
  (`web:node_modules/next/dist/docs/app/api-reference/functions/generate-static-params.md`): catalog rỗng làm build lỗi.
  SP ngoài 100 SP đầu render ở lần mở đầu; sitemap đọc cùng catalog thì cũng dừng ở 100 (BR-DETAIL-04).
- Dữ liệu cache như `getCachedCatalog`: `"use cache"`, `cacheLife("catalog")`, `cacheTag(CACHE_TAGS.product(slug))`.
  Kết quả "không có" cũng bị cache: SP vừa publish có thể 404 tới 30' khi chưa có webhook (US-F1).
- `notFound()` gọi trong một `Suspense` thì trang trả HTTP 200 kèm noindex; Q-A3a-10 chốt 404 thật: kiểm slug trước khi shell stream.
- Api 404 → `notFound()`; api 5xx hay quá 2s (`TIMEOUT_MS`) → ném lỗi, không `notFound()`, để api sập không làm Google
  gỡ trang. Lúc build thì ném lỗi như `CollectionsPage`. Khách thấy MSG-ERROR-API qua `error.tsx` (BR-DETAIL-06, AC-A3a-13).
- Route `featured` khai trước `:slug` trong `ProductsPublicController`; khi đó SP có slug `featured` không mở được:
  TL 2026-12-17: api validate khi nhập dữ liệu để không SP nào mang slug `featured` (Q-A3a-16).

## [Sequence] Trang chi tiết qua web → api → DB [B nếu qua ranh giới]
**Câu hỏi:** Trang chi tiết lấy dữ liệu qua những chặng nào, và mỗi kiểu lỗi thì khách nhận gì?

```mermaid
sequenceDiagram
  autonumber
  actor K as Khách
  participant W as omnigem-web
  participant A as omnigem-api
  participant D as PostgreSQL
  K->>W: GET /products/vong-mat-sieu-u
  rect rgb(223,245,227)
    W->>A: GET /public/products/vong-mat-sieu-u, x-public-token (mới)
    A->>D: Product theo slug, published = true
  end
  alt Có sản phẩm công khai
    A-->>W: 200, DTO chi tiết
    W-->>K: HTML, metadata, không Product JSON-LD, để US-E1 (cache 30')
  else Không có, hoặc published = false
    A-->>W: 404
    W-->>K: 404 có lối ra (AC-A3a-02, 03)
  else Api 5xx hoặc quá 2s
    A--xW: lỗi, timeout
    W-->>K: trang lỗi, không phải 404 (AC-A3a-13)
  end
```

*Chú thích:* khối nền xanh là chặng mới. Mỗi nhánh `alt` là ít nhất một test (web: adapter và page; api: e2e).

## [ERD] delta [T]
**Câu hỏi:** Bảng `Product` thêm hay công khai cột nào?

```mermaid
erDiagram
  Collection ||--o{ Product : "chứa (có sẵn)"
  Product {
    string slug "có sẵn, khoá tìm trang"
    string certificationRef "có sẵn, nay công khai (Q-A3a-3)"
    string certificationLab "mới, tên trung tâm, mỗi SP một giá trị"
    string mauSac_soDo "mới, màu sắc + 10 cột số đo nullable theo BR-DETAIL-02"
    string kieuDeo "mới, Dây hạt: đeo cổ / đeo tay / quấn nhiều vòng"
  }
```

## Contract [T]
Endpoint mới `GET /public/products/:slug` (DTO chi tiết ↔ schema Zod chi tiết, thêm vào dòng "DTO contracts" của
`web:docs/decisions.md`). Chưa chạy contract-check: cả hai bên chưa tồn tại; chạy ở bước plan, khi DTO đã viết.

## Chuyển đổi / rollout [T]
- Migration chỉ thêm cột nullable, như lần thêm `collectionId`: dữ liệu cũ không cần backfill; seed điền giá trị thật.
- Thứ tự: api (migration, seed, endpoint) trước; web với `CONTENT_SOURCE=mock` làm song song được, bật `api` sau.
- Không cần ADR: không đổi topology (ADR-001), endpoint mới nằm trên bề mặt public sẵn có.
