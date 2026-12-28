# F-product-detail — Trang chi tiết sản phẩm

<!-- feature-id khớp phần "ID" trong INDEX.md -->

## Hành vi hiện tại

**Chỉ PR 1/5 của US-A3a đã xong (api). PR 2–5 (trang web thật) chưa bắt đầu — khách bấm vào card sản
phẩm hôm nay vẫn gặp trang "Không tìm thấy trang này" như trước khi story này bắt đầu.**

Những gì đã chạy thật ở api: `omnigem-api` có thêm bề mặt công khai `GET /public/products/:slug`
(sau `x-public-token`), trả chi tiết một sản phẩm đã publish theo `slug`:

- Slug khớp đúng định dạng và thuộc một sản phẩm đã `published = true` → 200, DTO chi tiết đủ các cột
  đo lường, màu sắc, giấy kiểm định.
- Slug đúng định dạng nhưng không sản phẩm nào công khai mang slug đó (kể cả sản phẩm tồn tại nhưng
  `published = false`) → 404, cùng thông điệp lỗi như slug không tồn tại (không lộ bản nháp).
- Slug sai định dạng (kể cả chỉ khác ở chữ hoa, có khoảng trắng, NUL byte, dài quá 64 ký tự, gạch đôi)
  → **400**, không phải 404.
- Chuỗi `featured` bị từ chối ở tầng validate slug nên luôn rơi vào route `GET /public/products/featured`
  đã có, không bao giờ bị hiểu nhầm thành một sản phẩm.
- DTO chi tiết không lộ cột nội bộ (`id`, `published`, `sortOrder`, timestamp, `collectionId`, `media`
  thô); card tóm tắt (`toProductSummary`) không đổi, vẫn không có `certificationRef`.

## Luật nghiệp vụ

- BR-DETAIL-02, BR-DETAIL-03, BR-DETAIL-05 (xem `omni-web/system/business-rules.md`, vùng DETAIL):
  DTO chi tiết trả đủ cột đo lường theo loại sản phẩm, trả số giấy kiểm định + tên trung tâm khi có,
  và trả rõ "không có" khi sản phẩm không có giấy.
- BR-DETAIL-01, 04, 06, 07 còn ở trạng thái "đề xuất" trong spec (`omni-web/specs/US-A3a-product-detail/README.md`):
  chưa có AC test nào của các rule này chạy trong PR này (các AC tương ứng thuộc PR 2–5 ở web), nên
  không chuyển vào catalogue trong PR này.

## Thông điệp đang hiển thị

Chưa có thông điệp nào của story này hiển thị cho khách: toàn bộ MSG-DETAIL-*, MSG-CERT-* nằm ở trang
web của PR 2/3 (chưa code). Thông điệp lỗi api hôm nay là cơ chế HTTP (400/404), không có chữ hiển thị
cho người dùng cuối ở tầng này.

## Test giữ hành vi

`rg -n "AC-A3a-(03|08|09|14)" api/test/products.public.e2e-spec.ts` (chạy trong `omnigem-api`)

- `api:test/products.public.e2e-spec.ts › AC-A3a-03: never returns an unpublished product by slug`
- `api:test/products.public.e2e-spec.ts › AC-A3a-08: carries the bracelet measurements the detail page prints`
- `api:test/products.public.e2e-spec.ts › AC-A3a-09: reports the certificate number and lab, or neither`
- `api:test/products.public.e2e-spec.ts › AC-A3a-14: carries the bead-strand measurements and no wrist size`
- `api:test/products.public.e2e-spec.ts › answers 400 for a malformed slug instead of reaching the database`
- `api:test/products.public.e2e-spec.ts › still serves the featured group, not a product lookup`
- `api:src/modules/content/catalog/products/dto/product-slug.dto.spec.ts` (ca biên của `productSlugSchema`)

## Vì sao

- Slug sai định dạng trả 400 chứ không 404: `productSlugSchema` cố ý không chuẩn hoá gì (không trim,
  không lowercase) để giữ đúng hành vi 404 hôm nay cho `/products/VONG-MAT-SIEU-U` (Q-A3a-8) — chuẩn
  hoá sẽ biến slug viết hoa thành địa chỉ thứ hai của cùng một trang.
- `featured` bị cấm làm slug sản phẩm vì `@Get('featured')` và `@Get(':slug')` dùng chung một đường dẫn;
  không cấm thì một sản phẩm mang slug `featured` sẽ không bao giờ mở được (Q-A3a-16).
- 13 cột đo lường mới đều `Float?` (riêng `beadCount`, `ringSize` là `Int?`) chứ không `Int?` như kế
  hoạch web ban đầu ghi: số đo thật như bản rộng 8.5 mm bị ép `Int` sẽ làm tròn mất.
- `certificationLab` trong seed dùng chung một chuỗi `'Trung tâm kiểm định đá quý'` cho mọi sản phẩm có
  giấy, không đặt tên một trung tâm cụ thể: spec vẫn để placeholder `[Tên trung tâm kiểm định]` ở
  MSG-HOME-CERT, tức PO chưa chốt tên trung tâm thật. Đây là điểm còn chờ PO, không phải lỗi của PR này.
- Giá trị đo lường trong seed (16 sản phẩm) là dữ liệu mẫu hợp lý để demo và để e2e ghim, không phải số
  đo của hàng thật; cửa hàng phải sửa trước khi bán.

## Lệch so với dự định

- BR-DETAIL-01 (biên): spec tạm chốt (Q-A3a-8) "slug viết hoa giữ hành vi 404 hôm nay, không viết test
  mới"; code làm chặt hơn — slug sai định dạng (gồm cả viết hoa) trả **400** ở tầng api, không phải 404;
  web (PR 2–3, chưa code) phải coi mọi 4xx (400 lẫn 404) là "slug không có trang" để vẫn hiện 404 thật
  cho khách, chỉ 5xx/timeout mới là MSG-ERROR-API (BR-DETAIL-06).
- Kế hoạch web (bước 9, đã duyệt trước) ghi 13 cột đo lường ép kiểu `Int`; code ở PR này dùng `Float?`
  cho 11/13 cột (xem "Vì sao"). Kế hoạch web phải sửa lại trước khi PR 2 của web bắt đầu.
- `certificationLab` seed dùng tên chung, chưa khớp tên thật mà MSG-HOME-CERT sẽ cần — chờ PO.

## Tham chiếu code

- api:src/modules/content/catalog/products/controllers/products.public.controller.ts:ProductsPublicController
- api:src/modules/content/catalog/products/products.mapper.ts:toProductDetail
- api:src/modules/content/catalog/products/dto/product-slug.dto.ts:productSlugSchema
- api:prisma/seed.ts

## verified-at

api@77bc882
