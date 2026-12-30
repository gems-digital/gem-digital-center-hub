# F-category-nav — Menu danh mục ở Header/Footer lấy từ catalog

<!-- feature-id khớp phần "ID" trong INDEX.md -->

GH-57 (issue, không có spec). Trước đó Header và Footer liệt kê bốn loại bằng tay (`Nhẫn`,
`Vòng tay`, `Dây hạt`, `Mặt dây`) — một loại bị ẩn hoặc đổi tên không bao giờ hết trong hai nơi này.
Nay cả hai đọc chung danh sách layout đọc một lần từ catalog.

## Hành vi hiện tại

- Nav desktop và mobile của Header, cùng cột "Sản phẩm" của Footer, liệt kê đúng các loại
  `GET /public/collections` trả về (chỉ loại đã publish, theo `sortOrder` rồi `name` — cùng thứ tự
  dải chip ở `/collections`), gắn link `/collections?category=<slug>`.
- Một loại không còn sản phẩm nào (`productCount = 0`) không xuất hiện ở hai menu này, dù dải chip
  ở `/collections` vẫn hiện nó. `productCount` chỉ dùng để quyết có/không, menu không hiện số.
- Không đọc được danh sách loại (api lỗi lúc chạy) hoặc không loại nào còn sản phẩm (rỗng, hoặc toàn
  `productCount = 0`) → cả hai menu hiện đúng một link "Sản phẩm" → `/collections`, không bao giờ quay
  lại danh sách bốn loại cũ.
- Header và Footer không tự đọc catalog: `RootLayout` đọc một lần (`loadCategoryNav`) và truyền
  xuống bằng prop `categoryLinks`, nên hai nơi không thể lệch danh sách nhau.
- Lỗi đọc catalog lúc build (`next build`) làm hỏng cả bản build, như `/collections` và
  `FeaturedGrid`; lỗi lúc chạy (runtime, sau khi đã build) chỉ ghi log server và menu xuống còn một
  link, trang vẫn render.
- `FooterNavColumn` nhận diện mỗi link bằng `href` (không phải `label`): tên loại tới từ catalog và
  không chắc duy nhất, chỉ slug mới duy nhất.

## Luật nghiệp vụ

- BR-CAT-02 (vùng CAT, `business-rules.md`): một loại ẩn (`published = false`) được coi như không
  tồn tại ở mọi nơi — đây là nơi hiện thực thứ hai của rule đó (Header/Footer), thêm vào nơi hiện thực
  đã có ở api.
- BR-CAT-04 (vùng CAT, mới ở PR này — xem `business-rules.md`): một menu (Header, Footer) không liệt
  kê loại không còn sản phẩm nào, khác dải chip lọc vẫn hiện; không đọc được danh sách loại hoặc
  không loại nào còn sản phẩm thì menu xuống một link chung tới `/collections`.

## Thông điệp đang hiển thị

| MSG-ID | câu chữ | ở đâu |
|---|---|---|
| MSG-CATEGORY-NAV-FALLBACK | Sản phẩm | nav desktop/mobile của Header, cột "Sản phẩm" của Footer — khi không đọc được danh mục hoặc không loại nào còn sản phẩm (`CATEGORY_NAV_FALLBACK`) |

## Test giữ hành vi

`rg -n "GH-57\b" -g '*.test.*'`

- `web:lib/content/category-nav.test.ts › links each category to its /collections filter, labelled with its current name`
- `web:lib/content/category-nav.test.ts › keeps the order the api returns, rather than sorting by name or count`
- `web:lib/content/category-nav.test.ts › leaves out a category with no product`
- `web:lib/content/category-nav.test.ts › falls back to one link to /collections when the categories could not be read`
- `web:lib/content/category-nav.test.ts › falls back too when no category has a product, so the menu always leads to the catalog`
- `web:lib/content/load-category-nav.test.ts › builds the menu from the published categories the api returns`
- `web:lib/content/load-category-nav.test.ts › degrades to the single catalog link at runtime, and logs it`
- `web:lib/content/load-category-nav.test.ts › rethrows at build time, so a broken api cannot ship a menu without categories`
- `web:components/layout/Header.test.tsx › lists the categories it is given in both navs, then the fixed links`
- `web:components/layout/Header.test.tsx › shows the single catalog link in place of the categories when they could not be read`
- `web:components/layout/Footer.test.tsx › lists the categories it is given under Sản phẩm, not a fixed four`
- `web:components/layout/Footer.test.tsx › shows the single catalog link when the categories could not be read`

## Vì sao

- Danh sách bốn loại từng viết tay ở hai nơi (Header, Footer) nên ẩn hoặc đổi tên một loại ở api
  không bao giờ tới được UI — đây là lý do mở issue #57 (`progress.md`).
- `productCount = 0` chỉ loại khỏi menu, không khỏi dải chip `/collections`: PO quyết một menu link
  tới danh sách rỗng đọc như hỏng, còn dải chip vẫn cần cho người đang lọc thấy loại đó tồn tại
  (`decisions.md`, dòng không gắn `[→ F]` nhưng ghi quyết định PO 2026-12-30 trong issue #57 "Quyết
  định PO").
- Lỗi đọc catalog được bắt ngoài phạm vi `"use cache"` (`getCachedCollections`), như
  `getCachedFeaturedProducts`: để lỗi lọt vào trong sẽ cache luôn một menu rỗng.
- Toàn bộ route qua `RootLayout` nay mang `cacheLife("catalog")` (30 phút revalidate, 1 ngày
  expire) thay vì hồ sơ riêng từng route trước đó — hệ quả trực tiếp của việc menu phải đổi theo
  catalog mà không cần deploy lại; nội dung blog/chính sách bên trong vẫn cache "max" nên chỉ tốn
  thêm một lần đọc `getCachedCollections` đã cache khi trang dựng lại (`decisions.md`).

## Lệch so với dự định

- Không có spec cho issue này; hành vi khớp đúng những gì issue #57 và quyết định PO yêu cầu, không
  có PRD/ADR nào mô tả trước để so lệch.

## Tham chiếu code

- `web:lib/content/category-nav.ts:categoryNavLinks`
- `web:lib/content/load-category-nav.ts:loadCategoryNav`
- `web:app/layout.tsx:RootLayout`
- `web:components/layout/Header.tsx:Header`
- `web:components/layout/Footer.tsx:Footer`
- `web:components/layout/FooterNavColumn.tsx:FooterNavColumn`
- `web:lib/content/cached.ts:getCachedCollections`
- `api:src/modules/content/catalog/collections/controllers/collections.public.controller.ts:CollectionsPublicController`

## verified-at

web@e96a075 · api@c5463fa
