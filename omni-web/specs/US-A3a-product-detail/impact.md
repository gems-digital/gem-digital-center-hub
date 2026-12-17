# Impact — US-A3a

## Thay đổi [B] [PO] [Dev]
Khách sẽ mở được trang riêng của từng sản phẩm mà hôm nay mọi card ở Home và /collections dẫn tới trang 404.

| Hôm nay (code / F-*) | Sau khi làm (AC) | Việc phải làm |
|---|---|---|
| Card trỏ tới `/products/[slug]`, route chưa có → 404 | Trang chi tiết; slug sai, SP chưa publish → 404 có lối ra (AC-A3a-01, 02, 03) | Route mới ở web, endpoint mới ở api |
| Chưa có cột số đo, màu sắc, tên trung tâm kiểm định; mã chứng nhận chỉ nằm trong DB | Trang có thông số theo loại SP và tình trạng kiểm định (AC-A3a-08, 09) | Migration + seed (giá trị thật do api cung cấp, Q-A3a-2); bộ cột đủ bốn loại SP theo Q-A3a-13 |
| Giá chỉ hiện trên card; giá giấu vẫn có trong dữ liệu api và RSC payload của /collections | Giá trên trang; giá giấu không hiện (AC-A3a-05, 06, 07) | Dùng lại `priceLabel`; dữ liệu ẩn theo Q-A3a-11 |
| Sitemap có Home, /collections, /blog và các bài viết | Có thêm mọi sản phẩm công khai (AC-A3a-10) | Sửa sitemap |

## Hạng mục bị đụng [B] [Dev]
| Hạng mục | Phần tử | T/S/X | `repo:path:symbol` | Cách xác định | Rủi ro | Kiểm bằng |
|---|---|---|---|---|---|---|
| Route/màn hình | `error.tsx` của route (Client Component, `reset()`) | T | `web:app/(marketing)/` → `products/[slug]/error.tsx` | `solution.md`: api 5xx hay quá `TIMEOUT_MS` thì ném lỗi, không `notFound()` — `error.tsx` bắt lỗi đó | thiếu nó thì lỗi api rơi vào error boundary mặc định, thành ngõ cụt | AC-A3a-13 |
| Route/màn hình | trang `/products/[slug]` | T | `web:components/product/ProductCard.tsx:/products/` | `app/` chưa có thư mục `products`; card, e2e đã dùng địa chỉ này | `notFound()` gọi sau khi shell đã stream thì HTTP 200 (Q-A3a-10) | AC-A3a-01, 02 |
| Component/logic thuần | ảnh cover, đường dẫn, giá | dùng lại | `web:components/product/ProductCover.tsx:ProductCover` · `web:components/layout/Breadcrumb.tsx:Breadcrumb` · `web:lib/utils/formatters.ts:priceLabel` | đọc file | `ProductCover` dùng `fill`: khung cha phải có kích thước (CLS) | test component |
| Component/logic thuần | `getProductBySlug` trên repository và 2 adapter | S | `web:lib/content/ContentRepository.ts:ContentRepository` · `web:lib/content/api-adapter.ts:apiContentRepository` · `web:lib/content/mock-adapter.ts:mockContentRepository` | đọc file; `ContentRepository.ts` là hot file | mock và api trả khác nhau cho slug sai | `api-adapter.test.ts`, `mock-adapter.test.ts` |
| Business rule | BR-CAT-01 | S | `api:src/modules/content/catalog/products/products.repository.ts:findMany` | `where: { published: true }` nằm trong từng query, không dùng chung | query theo slug quên lặp lại filter này | AC-A3a-03 (e2e api) |
| Business rule | BR-CAT-02, BR-PRICE-01 | dùng lại | `api:src/modules/content/catalog/products/products.mapper.ts:toCollectionRef` · `web:lib/utils/formatters.ts:priceLabel` | `system/business-rules.md`, đọc code | mapper trả `priceVnd` cả khi `contactForPrice = true` (Q-A3a-11) | AC-A3a-04, 06, 11 |
| API endpoint | `GET /public/products/:slug` | T | `api:src/modules/content/catalog/products/controllers/products.public.controller.ts:ProductsPublicController` | đọc file: chỉ có `featured` và list | `:slug` khai trước `featured` sẽ nuốt route; SP có slug `featured` không mở được | e2e api mới, e2e `featured` có sẵn |
| Contract DTO⇄Zod | DTO chi tiết ↔ schema Zod chi tiết | T | `api:src/modules/content/catalog/products/dto/product-summary.dto.ts:ProductSummaryDto` · `web:lib/schemas/product.ts:productSummarySchema` | đọc file; dòng "DTO contracts" ở `web:docs/decisions.md` | hai bên lệch field | contract-check ở plan |
| Prisma/migration | `Product`: 13 cột mới — bản rộng, độ dày, ni tay, kích thước hạt, số hạt, chiều dài, kiểu đeo, ni nhẫn, dài, rộng, trọng lượng, màu sắc, tên trung tâm kiểm định | T | `api:prisma/schema.prisma:model Product` | đọc schema: chỉ có `jadeType`, `certificationRef` | bộ cột khác nhau theo loại SP (Q-A3a-13); cột nào cũng nullable vì dòng thiếu dữ liệu hiện "—" | migration chạy trên seed |
| Seed/fixtures | 16 SP seed, bản mock, `makeProduct` | S | `api:prisma/seed.ts:bracelets` · `web:lib/content/mock-adapter.ts:MOCK_PRODUCTS` · `web:lib/content/__fixtures__/products.ts:makeProduct` | seed ghi "mock phải mirror" | mock lệch seed | `mock-adapter.test.ts` |
| Cache tag | tag theo sản phẩm | dùng lại | `web:lib/content/cache-tags.ts:CACHE_TAGS` · `web:lib/content/cached.ts:getCachedCatalog` | `rg "CACHE_TAGS.product"`: chỉ featured dùng | chưa có webhook: trang cũ tối đa 30' | — |
| SEO (meta, sitemap, JSON-LD) | sitemap, metadata trang, Product JSON-LD | S | `web:app/sitemap.ts:sitemap` · `web:app/layout.tsx:metadata` · `web:components/seo/BreadcrumbJsonLd.tsx:BreadcrumbJsonLd` | đọc file; `updatedAt` có ở schema, chưa có ở DTO ("slice 3a" trong comment là US-F1) | sitemap đọc `getCachedCatalog` dừng ở 100 SP; Product JSON-LD để US-E1 (Q-A3a-4) | AC-A3a-10, Rich Results Test |
| Câu chữ MSG | giá "liên hệ", chữ 404, nhãn thông số, chữ chứng nhận | dùng lại | `web:lib/utils/formatters.ts:priceLabel` · `web:app/not-found.tsx:NotFound` | đọc file | MSG-HOME-CERT và MSG-ERROR-API đã duyệt 2026-12-16 | AC-A3a-08, 09 |
| Component/logic thuần | ba câu hứa về giấy kiểm định ở Home (artboard `Home-kiem-dinh`) (h2, đoạn văn, chú thích ảnh) | S | `web:components/home/CertificationSection.tsx:CertificationSection` | PO chọn sửa câu ở Home (Q-A3a-3, Q-A3a-14); 6/15 SP công khai không có giấy | đụng trang đã ship của US-A1 | AC-A3a-12 |
| Hệ ngoài | Cloudinary (ảnh cover) | dùng lại | `web:lib/content/media.ts:coverImageSrc` | đọc file | — | `ProductCard.test.tsx` |
| Tài liệu hub | F-* mới, BR-DETAIL, endpoint mới | S | `hub:omni-web/system/business-rules.md` · `hub:omni-web/system/context.md` | sau ship, qua hub gate | — | `hub-update` |

**Đã kiểm, không đụng:** Feature có sẵn (chưa có `features/F-*`) · Màn hình nhập liệu CMS (chưa có, US-F1; dữ liệu mới vào
bằng seed) · Role/quyền (endpoint mới dùng lại `PublicTokenGuard`) · Config/SiteConfig/env (dùng lại `SITE.url`;
`rg "price_contact_threshold"` ở web = 0, xem Q-A3a-9) · Analytics (`rg "gtag|dataLayer"` = 0) · Dữ liệu cá nhân/consent
(trang không thu dữ liệu; năm sinh là US-A3b)

## Phạm vi test lại [B] [Test] [Dev]
- Tự động: `npx vitest related --run lib/schemas/product.ts lib/content/ContentRepository.ts lib/content/api-adapter.ts lib/content/mock-adapter.ts app/sitemap.ts`
  · api: `test/products.public.e2e-spec.ts`, `products.mapper.spec.ts` · e2e: `e2e/sort-select.spec.ts` (đọc href của card)
- Theo nghiệp vụ: chưa test nào mang AC-ID (US-A1, A2 ship trước chuẩn): `rg -l "AC-A[12]-\d{2}\b" -g '*.test.*'` = 0;
  dựa vào các test ở "Hành vi giữ nguyên" của README
- Phụ thuộc không qua import: `CONTENT_SOURCE` mock/api phải cùng kết quả · `NEXT_PUBLIC_SITE_URL` đóng băng lúc build
  (sitemap) → kiểm tay `sitemap.xml` trên preview

## Phụ thuộc [B]
- US-B1 và US-A3c cần story này trước (story map). Ranh giới SEO với US-E1 chốt ở Q-A3a-4.
- Api (migration, endpoint) deploy trước web khi `CONTENT_SOURCE=api`; mock là mặc định nên web làm được trước.
- Địa chỉ `/products/[slug]` đã nằm trên mọi card: slug thành URL lâu dài, đổi slug sau này cần redirect (chưa có).
