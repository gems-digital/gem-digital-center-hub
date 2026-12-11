# US-A3a — Xem đủ thông tin một sản phẩm trước khi hỏi mua
Trạng thái: nháp
Epic: A — Duyệt và khám phá sản phẩm · PO: chưa gán · Dev: chưa gán · Feature liên quan: chưa có `features/F-*`
Story map: `omni-web/product/story-map.md` (Epic A) · Ranh giới: gallery, hợp mệnh là US-A3b; lối liên hệ là US-B1/US-A3c

## Vấn đề [B] [PO]
Đề xuất của người soạn; PO xác nhận hoặc sửa. Người soạn viết từ hiện trạng code và nhóm "khách mua quà" của brief.
Chị Hà muốn mua quà, lướt /collections trên điện thoại và chạm vào "Vòng mật siêu ú" (VB-001) để xem kỹ hơn. Chị
gặp ngay trang "Không tìm thấy trang này": mọi card ở Home và /collections đều dẫn tới `/products/[slug]`, nhưng
trang đó chưa có. Trên điện thoại card chỉ có ảnh, tên, giá và nhãn "Có kiểm định"; muốn biết xuất xứ, kích thước,
giấy kiểm định thì chị phải nhắn hỏi. Google cũng không có trang nào cho từng sản phẩm (sitemap chỉ có 2 địa chỉ).

## Kết quả & cách đo [B] [PO]
Đề xuất của người soạn; PO xác nhận hoặc sửa.
Khách mở được trang của từng sản phẩm đang bán và đọc thông số, xuất xứ, chứng nhận, giá mà không phải nhắn hỏi.
Đo bằng: không còn card nào dẫn tới 404 (e2e chạm từng card ở /collections) · Google Search Console: số trang
`/products/*` được index sau ‹cần PO: sau bao nhiêu tuần, đạt bao nhiêu phần trăm số sản phẩm công khai›. Chưa có event: `rg "gtag|dataLayer"` = 0.

## Không làm [B] [PO]
Đề xuất của người soạn; PO xác nhận hoặc sửa.
- Không gallery nhiều ảnh, không zoom, không video: US-A3b. Trang này chỉ có ảnh cover (Q-A3a-6).
- Không khối hợp mệnh theo năm sinh: US-A3b.
- Không nút liên hệ kèm mã sản phẩm, không social proof, không event analytics: US-B1, US-A3c. Widget nổi giữ nguyên.
- Không nút "Hỏi AI" hoạt động: chatbot là Epic D.
- Không "sản phẩm liên quan", không gợi ý thêm.
- Không màn hình nhập thông số, xuất xứ: CMS là US-F1; dữ liệu mới vào bằng seed.

## Hành vi giữ nguyên [B] [Test] [Dev]
- Card dẫn tới trang chi tiết theo slug
  → `web:components/product/ProductCard.test.tsx › ProductCard › links the whole card to the product detail route`
- Giá trên card không đổi → `web:components/product/ProductCard.test.tsx › honours contactForPrice even when a price exists`
  và `web:components/product/ProductCard.test.tsx › falls back to the contact label when there is no price`
- Trang 404 có hai lối ra → `web:app/not-found.test.tsx › points each CTA at the route it is meant to reach`
- Đường dẫn "Trang chủ / …" sinh BreadcrumbList từ cùng một trail
  → `web:components/layout/Breadcrumb.test.tsx › emits BreadcrumbList markup from the same trail it renders`
- Api không bao giờ trả sản phẩm chưa publish → `api:test/products.public.e2e-spec.ts › never returns unpublished products`
  (chỉ gọi endpoint danh sách; endpoint mới giữ BR-CAT-01 bằng AC-A3a-03)
- Nhóm nổi bật không đổi khi thêm route `:slug` (BR-CAT-03)
  → `api:test/products.public.e2e-spec.ts › never returns unpublished or non-featured products`
- Địa chỉ `/products/*` không khớp hôm nay trả HTTP 404 thật: chưa có test, giữ bằng AC-A3a-02 (mã HTTP: Q-A3a-10).
- Loại đã ẩn thì sản phẩm không mang loại đó
  → `api:src/modules/content/catalog/products/products.mapper.spec.ts › hides the category of an unpublished collection`
- Widget Messenger nổi vẫn mở hội thoại không kèm mã
  → `web:components/funnel/ContactFloatingWidget.test.tsx › opens a real Messenger thread instead of going nowhere`
- Sitemap vẫn có Home và /collections: chưa có test, giữ bằng AC-A3a-10.

## Màn hình [T: có UI] [PO] [Dev]
Chưa có ảnh: trang `/products/[slug]` chưa tồn tại, và hub lẫn repo web chưa có artboard cho trang này (Q-A3a-6).
Vị trí (đề xuất): mobile một cột — ảnh cover, tên, giá, khối thông tin (mã: Q-A3a-12); desktop hai cột, ảnh bên trái ·
Dạng: trang mới, có đường dẫn "Trang chủ / Sản phẩm / tên sản phẩm" như /collections · Dùng lại:
`web:components/product/ProductCover.tsx`, `web:components/layout/Breadcrumb.tsx`, `web:lib/utils/formatters.ts:priceLabel`

## Luồng [T: ≥ 2 bước có người hoặc hệ thống khác] [Dev]
### [Screen flow] Từ card tới trang chi tiết
**Câu hỏi:** Khách đi được tới đâu từ một card, kể cả khi địa chỉ sai?

```mermaid
flowchart LR
  H["Home"]:::same -->|"chạm card"| D["Trang chi tiết (mới)"]:::new
  C["/collections"]:::same -->|"chạm card"| D
  U["Địa chỉ gõ tay, link cũ"]:::same --> Q{"slug khớp SP công khai?"}
  Q -->|"có"| D
  Q -->|"không, hoặc chưa publish"| N["404 có lối ra (có sẵn)"]:::same
  N -->|"Về trang chủ"| H
  N -->|"Xem tất cả sản phẩm"| C
  D -->|"widget nổi (có sẵn)"| M["Messenger"]:::same
  classDef new  fill:#dff5e3,stroke:#1a7f37,stroke-width:2px,color:#1f2328
  classDef same fill:#f5f5f5,stroke:#999,stroke-dasharray:3 3,color:#1f2328
```

*Chú thích:* xanh = mới; xám nét đứt = có sẵn, không đổi. Trang lỗi khi api sập là Q-A3a-5, chưa vẽ.

## Rules [B] [PO] [Dev]
| ID | Phát biểu (1 câu, không nhắc UI) | Lý do / nguồn | Trạng thái |
|---|---|---|---|
| BR-CAT-01 | Áp vào trang chi tiết: sản phẩm `published = false` không có trang chi tiết. | `omni-web/system/business-rules.md` | có sẵn |
| BR-CAT-02 | Áp vào trang chi tiết: loại đã ẩn không xuất hiện trên trang của sản phẩm. | `omni-web/system/business-rules.md` | có sẵn |
| BR-PRICE-01 | Áp vào trang chi tiết: giá hay "Liên hệ để biết giá" theo đúng bảng quyết định đã có. | `omni-web/system/business-rules.md` | có sẵn |
| BR-DETAIL-01 | Mỗi sản phẩm công khai có một trang chi tiết riêng, tìm bằng `slug` của nó. | Story map US-A3a; card đã trỏ tới `/products/[slug]` | đề xuất |
| BR-DETAIL-02 | Trang chi tiết cho biết ‹cần PO: danh sách thông tin, vd kích thước, trọng lượng, xuất xứ (Q-A3a-1, Q-A3a-2)›. | Story map US-A3a; brief: khách sưu tầm cần nguồn gốc | đề xuất |
| BR-DETAIL-03 | ‹cần PO: sản phẩm có chứng nhận thì khách thấy gì về chứng nhận đó (Q-A3a-3)›. | Story map US-A3a; brief: khách mua quà cần chứng nhận | đề xuất |
| BR-DETAIL-04 | Trang chi tiết của mọi sản phẩm công khai được khai báo cho máy tìm kiếm. | Story map US-A3a ("SEO"); brief: crawler đọc được | đề xuất |

## Ví dụ = Acceptance criteria [B] [PO] [Test] [Dev]
Giá trị lấy từ `api:prisma/seed.ts`; hàng ghi "fixture" là `makeProduct` sửa một field. Mock (`web:lib/content/mock-adapter.ts`,
`CONTENT_SOURCE` mặc định) bỏ hẳn VB-010, nên AC-A3a-03 và phần "không có" của AC-A3a-10 chỉ chứng minh được ở e2e api.

| AC-ID | Rule | Bối cảnh | Đầu vào | Kết quả mong đợi |
|---|---|---|---|---|
| AC-A3a-01 | BR-DETAIL-01 | VB-001 công khai | `/products/vong-mat-sieu-u` | trang của "Vòng mật siêu ú" (thông tin khác: AC-A3a-08) |
| AC-A3a-02 | BR-DETAIL-01 (âm) | không sản phẩm nào có slug này | `/products/khong-ton-tai` | "Không tìm thấy trang này", noindex, hai lối ra "Về trang chủ" và "Xem tất cả sản phẩm"; mã HTTP ‹cần TL: 404 thật hay 200 + noindex (Q-A3a-10)› |
| AC-A3a-03 | BR-CAT-01 (âm) | VB-010 `published = false` | `/products/vong-ngoc-ban-nhap` | như AC-A3a-02 |
| AC-A3a-04 | BR-CAT-02 (âm) | fixture: VB-001 với `collection = null` (loại đã ẩn) | `/products/vong-mat-sieu-u` | trang hiện bình thường; phần nội dung sản phẩm (ngoài header, footer) không có chữ "Vòng tay". Chỉ có nghĩa cùng AC-A3a-11 |
| AC-A3a-05 | BR-PRICE-01 | VB-001, `priceVnd = 890000`, `contactForPrice = null` | `/products/vong-mat-sieu-u` | giá "890.000₫" |
| AC-A3a-06 | BR-PRICE-01 (âm) | VB-008, `priceVnd = 3200000`, `contactForPrice = true` | `/products/vong-ngoc-ga-den-hoa-bay` | "Liên hệ để biết giá"; chữ hiển thị trên trang không có "3.200.000" (dữ liệu ẩn gửi xuống trình duyệt: Q-A3a-11) |
| AC-A3a-07 | BR-PRICE-01 (âm) | fixture: VB-001 với `priceVnd = null` | `/products/vong-mat-sieu-u` | "Liên hệ để biết giá" |
| AC-A3a-08 | BR-DETAIL-02 | VB-001 | `/products/vong-mat-sieu-u` | ‹cần PO: giá trị thật của từng thông tin của VB-001 (Q-A3a-1, Q-A3a-2)› |
| AC-A3a-09 | BR-DETAIL-03 | VB-001 có `certificationRef = LAB-0001`, VB-002 không có | hai trang của VB-001, VB-002 | ‹cần PO: mỗi trang cho thấy gì (Q-A3a-3)› |
| AC-A3a-10 | BR-DETAIL-04 | catalog seed | `/sitemap.xml` | có `https://omnigem.vn`, `/collections`, `/products/vong-mat-sieu-u`; không có `/products/vong-ngoc-ban-nhap` |
| AC-A3a-11 | BR-CAT-02 | VB-001, loại "Vòng tay" đang công khai | `/products/vong-mat-sieu-u` | ‹cần PO: trang có cho biết loại "Vòng tay" không, và ở đâu (Q-A3a-1)› |
| — | BR-DETAIL-01 (biên) | slug viết hoa | `/products/VONG-MAT-SIEU-U` | Q-A3a-8. Tạm giữ hành vi hiện có (404), không viết test mới |

## Thông điệp [T: có chữ hiển thị] [PO]
| MSG-ID | Câu chữ (PO duyệt) | Hiện ở đâu |
|---|---|---|
| MSG-PRICE-CONTACT | Liên hệ để biết giá (có sẵn ở `web:lib/utils/formatters.ts:priceLabel`, không đổi) | khối giá |
| MSG-DETAIL-LABELS | ‹cần PO: nhãn của từng dòng thông tin, vd "Xuất xứ"› | khối thông tin |
| MSG-DETAIL-EMPTY | ‹cần PO: chữ cho dòng chưa có dữ liệu, hay ẩn hẳn dòng đó (Q-A3a-1)› | khối thông tin |

## Cách nghiệm thu [B] [PO]
| Mở đâu | Làm gì | Thấy gì |
|---|---|---|
| Trang chủ, trên điện thoại | Chạm card "Vòng mật siêu ú" | Trang của sản phẩm đó: tên, giá 890.000₫, thông tin và chứng nhận như AC-A3a-08, 09 |
| /collections | Chạm "Vòng ngọc phỉ thuý gà đen hoa bay" | "Liên hệ để biết giá", trên trang không thấy con số giá nào |
| Gõ `omnigem.vn/products/khong-ton-tai` | Chạm "Xem tất cả sản phẩm" | Trang "Không tìm thấy trang này", rồi về /collections |
| `omnigem.vn/sitemap.xml` | Tìm "vong-mat-sieu-u" | Có địa chỉ trang của sản phẩm đó |

## Câu hỏi mở [B]
| ID | Câu hỏi | Owner | Chặn? | Tạm thời | Trả lời (ngày, ai) |
|---|---|---|---|---|---|
| Q-A3a-1 | "Thông số" gồm những gì (kích thước, trọng lượng, cỡ hạt, ni nhẫn, số hạt…)? Khác nhau theo loại (nhẫn có ni, dây hạt có số hạt) không? Dòng chưa có dữ liệu thì ẩn hay ghi chữ? Có hiện loại đá (`jadeType`, vd "Ngọc mật") và loại sản phẩm (vd "Vòng tay") không? Hôm nay `Product` chỉ có `jadeType`, chưa nơi nào hiện nó; mọi trường khác là cột mới. | PO | **Có** | — | |
| Q-A3a-2 | Xuất xứ ghi thế nào (nước, vùng mỏ; chữ tự do hay danh sách cố định)? Ai đưa giá trị thật cho 16 sản phẩm seed? | PO | **Có** | — | |
| Q-A3a-3 | Chứng nhận: khách thấy gì — nhãn "Có kiểm định" như card, mã giấy (`certificationRef`, vd LAB-0001), tên lab, ảnh giấy? Hôm nay api giấu mã, chỉ trả `hasCertification`. Home có câu soạn sẵn (chưa hiện) hứa "Mỗi món có giấy riêng, xem ở trang chi tiết sản phẩm", và tiêu đề đang hiện hứa "Món 300k hay 5 triệu đều có giấy kiểm định" (`web:components/home/CertificationSection.tsx`), trong khi 6/15 SP công khai không có giấy (VB-002, VB-007, VB-009, NH-102, DH-102, MD-102). Trang VB-002 cho thấy gì, hay sửa câu ở Home? Phần nào thuộc US-A4 (trang chứng nhận)? | PO | **Có** | — | |
| Q-A3a-4 | "SEO" của story này gồm gì, phần nào để US-E1 (dữ liệu có cấu trúc, metadata)? Nếu có Product JSON-LD: sản phẩm giấu giá không có `offers`, nên Rich Results Test có thể không cho kết quả đặc biệt, mà DoD đòi JSON-LD hợp lệ. | PO + TL | **Có** | — | |
| Q-A3a-5 | Api lỗi hoặc chậm khi khách mở trang chi tiết thì khách thấy gì? Không được là 404 (Google sẽ gỡ trang), và DoD cấm ngõ cụt; web chưa có trang lỗi riêng. | PO + TL | **Có** | — | |
| Q-A3a-6 | Story này chỉ có ảnh cover, mệnh hiện bằng chữ như card, không artboard riêng — đúng không? | PO | Không | ảnh cover qua `ProductCover`; mệnh hiện bằng chữ ở mọi cỡ màn hình (card ẩn mệnh dưới `md`); bố cục theo /collections | |
| Q-A3a-7 | Mô tả cho Google (meta description) lấy từ đâu? `Product` chưa có cột mô tả. | PO | Không | dùng `SITE.description`, mặc định của root layout (/collections hôm nay có câu riêng) | |
| Q-A3a-8 | Slug viết hoa hoặc có khoảng trắng: 404, hay chuyển về slug đúng? | PO | Không | 404, như hôm nay | |
| Q-A3a-9 | Ngưỡng `SiteConfig.price_contact_threshold_vnd` (ADR-002) chưa có trong code. Story này giữ `contactForPrice = null` như `false`? | TL | Không | giữ BR-PRICE-01 như code hiện tại | |
| Q-A3a-10 | Slug sai phải trả HTTP 404 thật, hay chấp nhận trang 404 với mã 200 + noindex (soft 404)? Với `cacheComponents: true`, shell stream ra là mã đã là 200 (`web:node_modules/next/dist/docs/app/api-reference/file-conventions/loading.md`). Nếu cần 404 thật: kiểm slug ở đâu, trước khi shell stream? | TL | **Có** | — | |
| Q-A3a-11 | Giá giấu phải vắng khỏi mọi dữ liệu gửi xuống trình duyệt (RSC payload, JSON-LD), hay chỉ khỏi chữ hiển thị như BR-PRICE-01 hôm nay? Hôm nay api vẫn trả `priceVnd` khi `contactForPrice = true`, và /collections đã gửi 3200000 của VB-008 trong RSC payload. Nếu vắng mọi nơi: sửa cả /collections ở story nào, hay issue riêng? | PO + TL | **Có** | — | |
| Q-A3a-12 | Story nào hiện mã sản phẩm (vd `VB-001`) trên trang chi tiết: story này hay US-B1 (spec US-B1 nháp có "Mã sản phẩm: VB-001" dưới nút)? Story map chưa chốt. | PO | **Có** | — | |

Không áp dụng: Bảng quyết định — BR-PRICE-01 đã có bảng ở `system/business-rules.md`, các rule mới một điều kiện · Quyền — không đổi vai trò, endpoint mới dùng lại token public · Dữ liệu nhập — không có form; CMS là US-F1

## Changelog
| Ngày | Đổi gì | PR hub | Ai duyệt |
|---|---|---|---|
