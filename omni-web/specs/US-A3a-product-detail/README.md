# US-A3a — Xem đủ thông tin một sản phẩm trước khi hỏi mua
Trạng thái: đã duyệt (PR hub #12)
Epic: A — Duyệt và khám phá sản phẩm · PO: chưa gán · Dev: chưa gán · Feature liên quan: chưa có `features/F-*`
Story map: `omni-web/product/story-map.md` (Epic A) · Ranh giới: gallery, hợp mệnh là US-A3b; lối liên hệ là US-B1/US-A3c

## Vấn đề [B] [PO]
Người soạn viết từ hiện trạng code và nhóm "khách mua quà" của brief; PO xác nhận 2026-12-15.
Chị Hà muốn mua quà, lướt /collections trên điện thoại và chạm vào "Vòng mật siêu ú" (VB-001) để xem kỹ hơn. Chị
gặp ngay trang "Không tìm thấy trang này": mọi card ở Home và /collections đều dẫn tới `/products/[slug]`, nhưng
trang đó chưa có. Trên điện thoại card chỉ có ảnh, tên, giá và nhãn "Có kiểm định"; muốn biết số đo, chất đá,
giấy kiểm định thì chị phải nhắn hỏi. Google cũng không có trang nào cho từng sản phẩm: sitemap có Home, /collections, /blog và các bài viết, chưa có trang sản phẩm nào.

## Kết quả & cách đo [B] [PO]
Khách mở được trang của từng sản phẩm đang bán và đọc thông số, chứng nhận, giá mà không phải nhắn hỏi.
Đo bằng: không còn card nào dẫn tới 404 (e2e chạm từng card ở /collections) · Google Search Console: số trang
`/products/*` được index sau 4 tuần đạt 80% số sản phẩm công khai. Chưa có event: `rg "gtag|dataLayer"` = 0.

## Không làm [B] [PO]
- Không gallery nhiều ảnh, không zoom, không video, không khối hợp mệnh theo năm sinh: US-A3b. Trang này chỉ có ảnh cover (Q-A3a-6).
- Không nút liên hệ kèm mã sản phẩm, không social proof, không event analytics: US-B1, US-A3c. Widget nổi giữ nguyên.
- Không nút "Hỏi AI" hoạt động: chatbot là Epic D.
- Không "sản phẩm liên quan", không gợi ý thêm.
- Không màn hình nhập thông số: CMS là US-F1; dữ liệu mới vào bằng seed.
- Không hiện xuất xứ: PO bỏ khỏi story này (2026-12-15); dòng US-A3a của story map cần sửa.
- Không ảnh giấy kiểm định, không lối "Xem giấy": US-A4 (trang chứng nhận).
- Mã SP hiện ở vùng 5 (MSG-DETAIL-CODE) thay cho BR-CONTACT-04/MSG-CONTACT-HINT của nháp US-B1: không hiện mã lần hai cạnh nút liên hệ.

## Hành vi giữ nguyên [B] [Test] [Dev]
- Card dẫn tới trang chi tiết theo slug → `web:components/product/ProductCard.test.tsx › links the whole card to the product detail route`
- Giá trên card không đổi → `web:components/product/ProductCard.test.tsx › honours contactForPrice even when a price exists` và `› falls back to the contact label when there is no price`
- Trang 404 có hai lối ra → `web:app/not-found.test.tsx › points each CTA at the route it is meant to reach`
- Đường dẫn sinh BreadcrumbList từ cùng một trail → `web:components/layout/Breadcrumb.test.tsx › emits BreadcrumbList markup from the same trail it renders`
- Api không trả SP chưa publish → `api:test/products.public.e2e-spec.ts › never returns unpublished products` (endpoint mới giữ BR-CAT-01 bằng AC-A3a-03)
- Nhóm nổi bật không đổi khi thêm route `:slug` (BR-CAT-03) → `api:test/products.public.e2e-spec.ts › never returns unpublished or non-featured products`
- Loại đã ẩn thì SP không mang loại đó → `api:src/modules/content/catalog/products/products.mapper.spec.ts › hides the category of an unpublished collection`
- Widget Messenger nổi vẫn mở hội thoại không kèm mã → `web:components/funnel/ContactFloatingWidget.test.tsx › opens a real Messenger thread instead of going nowhere`
- Card không lộ cột nội bộ, kể cả `certificationRef` → `api:src/modules/content/catalog/products/products.mapper.spec.ts › toProductSummary › never leaks internal columns` (mã giấy chỉ ra ở DTO chi tiết mới, không thêm vào `toProductSummary`)
- Địa chỉ `/products/*` không khớp hôm nay trả HTTP 404 thật: chưa có test, giữ bằng AC-A3a-02.
- Sitemap giữ Home, /collections, /blog và mọi bài đã publish → `web:app/sitemap.test.ts › AC-I1-07: lists /blog and every published article, no draft`, `› lists each address once`, `› sets no lastModified, so the sitemap stays prerenderable` (entry sản phẩm cũng không đặt `lastModified`)
- **Đổi có chủ đích**: `web:app/sitemap.test.ts › still lists /blog when no article is published` dùng `toEqual` khớp mảng chính xác; AC-A3a-10 thêm URL sản phẩm nên test này chuyển sang `arrayContaining`.

## Màn hình [T: có UI] [PO] [Dev]
![Trang chi tiết VB-001, mobile 390 px (bản nháp trên canvas)](ui/Main.png)
Chi tiết: [ui.md](ui.md) — 8 artboard (7 mobile, 1 desktop), 14 vùng đánh số, bảng Component; canvas
https://claude.ai/artifact/2TifqNGAqETvoEJD246HYV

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

*Chú thích:* xanh = mới; xám nét đứt = có sẵn, không đổi. Nhánh api lỗi nằm ở sequence của `solution.md`, không vẽ lại ở đây: BR-DETAIL-06, AC-A3a-13.

## Rules [B] [PO] [Dev]
| ID | Phát biểu (1 câu, không nhắc UI) | Lý do / nguồn | Trạng thái |
|---|---|---|---|
| BR-CAT-01 | Áp vào trang chi tiết: sản phẩm `published = false` không có trang chi tiết. | `omni-web/system/business-rules.md` | có sẵn |
| BR-CAT-02 | Áp vào trang chi tiết: loại đã ẩn không xuất hiện trên trang của sản phẩm. | `omni-web/system/business-rules.md` | có sẵn |
| BR-PRICE-01 | Áp vào trang chi tiết: giá hay "Liên hệ để biết giá" theo đúng bảng quyết định đã có. | `omni-web/system/business-rules.md` | có sẵn |
| BR-DETAIL-01 | Mỗi sản phẩm công khai có một trang chi tiết riêng, tìm bằng `slug` của nó. | Story map US-A3a; card đã trỏ tới `/products/[slug]` | đề xuất |
| BR-DETAIL-02 | Trang chi tiết cho biết loại đá, loại sản phẩm, màu sắc, tình trạng kiểm định và số đo theo loại sản phẩm — Vòng tay: bản rộng, độ dày, ni tay · Dây hạt: kích thước hạt, số hạt, chiều dài, kiểu đeo · Nhẫn: ni nhẫn, bản rộng, độ dày · Mặt dây: dài, rộng, trọng lượng. | Story map US-A3a; PO 2026-12-15, 16, 17 | đề xuất |
| BR-DETAIL-03 | Sản phẩm có giấy kiểm định cho biết số giấy và trung tâm cấp; sản phẩm không có giấy nói rõ là không kèm giấy. | Story map US-A3a; PO 2026-12-15 | đề xuất |
| BR-DETAIL-04 | Trang chi tiết của mọi sản phẩm công khai được khai báo cho máy tìm kiếm. | Story map US-A3a ("SEO"); brief: crawler đọc được | đề xuất |
| BR-DETAIL-05 | Sản phẩm không kèm giấy kiểm định được cho khách biết là có thể kiểm định theo yêu cầu và phụ phí tính riêng. | PO 2026-12-16 | đề xuất |
| BR-DETAIL-06 | Khi không lấy được dữ liệu của một sản phẩm vì trục trặc kỹ thuật, hệ thống không trả lời rằng sản phẩm không tồn tại. | `product/dod.md` (không ngõ cụt); PO + TL 2026-12-16 | đề xuất |
| BR-DETAIL-07 | Thông tin về giấy kiểm định không hứa rằng mọi sản phẩm đều có giấy. | PO 2026-12-16; 6/15 SP công khai không có giấy | đề xuất |

## Ví dụ = Acceptance criteria [B] [PO] [Test] [Dev]
Giá trị lấy từ `api:prisma/seed.ts`; hàng ghi "fixture" là `makeProduct` sửa một field. Mock (`web:lib/content/mock-adapter.ts`,
`CONTENT_SOURCE` mặc định) bỏ hẳn VB-010, nên AC-A3a-03 và phần "không có" của AC-A3a-10 chỉ chứng minh được ở e2e api.

| AC-ID | Rule | Bối cảnh | Đầu vào | Kết quả mong đợi |
|---|---|---|---|---|
| AC-A3a-01 | BR-DETAIL-01 | VB-001 công khai | `/products/vong-mat-sieu-u` | trang của "Vòng mật siêu ú" (thông tin khác: AC-A3a-08) |
| AC-A3a-02 | BR-DETAIL-01 (âm) | không sản phẩm nào có slug này | `/products/khong-ton-tai` | "Không tìm thấy trang này", noindex, hai lối ra "Về trang chủ" và "Xem tất cả sản phẩm"; HTTP 404 thật |
| AC-A3a-03 | BR-CAT-01 (âm) | VB-010 `published = false` | `/products/vong-ngoc-ban-nhap` | như AC-A3a-02 |
| AC-A3a-04 | BR-CAT-02 (âm) | fixture: VB-001 với `collection = null` (loại đã ẩn) | `/products/vong-mat-sieu-u` | trang hiện bình thường; phần nội dung sản phẩm (ngoài header, footer) không có chữ "Vòng tay". Chỉ có nghĩa cùng AC-A3a-11 |
| AC-A3a-05 | BR-PRICE-01 | VB-001, `priceVnd = 890000`, `contactForPrice = null` | `/products/vong-mat-sieu-u` | giá "890.000₫" |
| AC-A3a-06 | BR-PRICE-01 (âm) | VB-008, `priceVnd = 3200000`, `contactForPrice = true` | `/products/vong-ngoc-ga-den-hoa-bay` | "Liên hệ để biết giá"; chữ hiển thị trên trang không có "3.200.000" (dữ liệu ẩn gửi xuống trình duyệt: Q-A3a-11) |
| AC-A3a-07 | BR-PRICE-01 (âm) | fixture: VB-001 với `priceVnd = null` | `/products/vong-mat-sieu-u` | "Liên hệ để biết giá" |
| AC-A3a-08 | BR-DETAIL-02 | VB-001, loại "Vòng tay" | `/products/vong-mat-sieu-u` | khối "Thông số" có đúng các dòng Loại đá ("Ngọc mật"), Loại sản phẩm ("Vòng tay"), Bản rộng, Độ dày, Màu sắc, Ni tay, Kiểm định; dòng chưa có dữ liệu hiện "—"; không có dòng Kích thước hạt |
| AC-A3a-09 | BR-DETAIL-03, BR-DETAIL-05 | VB-001 có `certificationRef = LAB-0001`, VB-002 không có | hai trang của VB-001, VB-002 | VB-001: "Giấy kiểm định số LAB-0001" kèm tên trung tâm; VB-002: "Không kèm giấy kiểm định" kèm MSG-CERT-ONDEMAND. Không trang nào có lối "Xem giấy" |
| AC-A3a-10 | BR-DETAIL-04 | catalog seed | `/sitemap.xml` | có `https://omnigem.vn`, `/collections`, `/blog`, `/products/vong-mat-sieu-u`; không có `/products/vong-ngoc-ban-nhap`; không entry nào đặt `lastModified` |
| AC-A3a-11 | BR-CAT-02 | VB-001, loại "Vòng tay" đang công khai | `/products/vong-mat-sieu-u` | khối "Thông số" có dòng Loại sản phẩm = "Vòng tay" |
| AC-A3a-12 | BR-DETAIL-07 | Home hứa mọi món đều có giấy, nhưng 6/15 SP công khai không có | Trang chủ | khối kiểm định hiện MSG-HOME-CERT, không còn câu hứa mọi món đều có giấy |
| AC-A3a-14 | BR-DETAIL-02 | DH-101 "Dây hạt ngọc nephrite 108 hạt", loại "Dây hạt" | `/products/day-hat-ngoc-nephrite-108` | khối "Thông số" có Kích thước hạt, Số hạt, Chiều dài, Kiểu đeo; **không** có Ni tay, Bản rộng, Độ dày |
| AC-A3a-13 | BR-DETAIL-06 | fixture: api trả 5xx hoặc quá `TIMEOUT_MS` (2 s) | `/products/vong-mat-sieu-u` | trang hiện MSG-ERROR-API; mã HTTP **không phải 404**; hai lối ra "Thử lại" và "Xem tất cả sản phẩm" |
| — | BR-DETAIL-01 (biên) | slug viết hoa | `/products/VONG-MAT-SIEU-U` | Q-A3a-8. Tạm giữ hành vi hiện có (404), không viết test mới |

## Thông điệp [T: có chữ hiển thị] [PO]
| MSG-ID | Câu chữ (PO duyệt) | Hiện ở đâu |
|---|---|---|
| MSG-PRICE-CONTACT | Liên hệ để biết giá (có sẵn ở `web:lib/utils/formatters.ts:priceLabel`, không đổi) | khối giá |
| MSG-DETAIL-LABELS | Thông số · Loại đá · Loại sản phẩm · Bản rộng · Độ dày · Ni tay · Kích thước hạt · Số hạt · Ni nhẫn · Kích thước · Trọng lượng · Màu sắc · Kiểm định | khối thông tin |
| MSG-DETAIL-EMPTY | — (dấu gạch ngang, không ẩn dòng) | khối thông tin |
| MSG-DETAIL-CODE | Mã sản phẩm: {code} | ngay trên tên SP (vùng 5) |
| MSG-CERT-BADGE | Có kiểm định (đúng chữ của `web:components/product/ProductCard.tsx`, không đổi) | badge trên ảnh cover |
| MSG-CERT-HAS | Giấy kiểm định số {ref} · {trung tâm} | thẻ chứng nhận |
| MSG-CERT-NONE | Không kèm giấy kiểm định | thẻ chứng nhận |
| MSG-CERT-ONDEMAND | Cần giấy kiểm định? Cửa hàng mang đi kiểm định theo yêu cầu, phụ phí tính riêng — nhắn tin để biết chi phí. | thẻ chứng nhận, SP không giấy |
| MSG-HOME-CERT | h2: "Giấy kiểm định: có sẵn, hoặc kiểm định theo yêu cầu" · đoạn: "Nhiều sản phẩm đã có giấy kiểm định của [Tên trung tâm kiểm định], mã trên giấy khớp mã sản phẩm trên web — bạn đối chiếu được ngay khi nhận hàng. Món chưa có giấy, cửa hàng mang đi kiểm định khi bạn yêu cầu, phụ phí kiểm định tính riêng." · chú thích ảnh: "Ảnh giấy kiểm định của một sản phẩm thực tế. Sản phẩm nào có sẵn giấy được ghi rõ ở trang chi tiết." | khối kiểm định ở Home |
| MSG-ERROR-API | "Chưa tải được sản phẩm" · "Trang đang gặp trục trặc kỹ thuật, không phải sản phẩm bị gỡ. Bạn thử lại sau giây lát, hoặc nhắn tin để nhân viên gửi thông tin sản phẩm." · nút "Thử lại" và "Xem tất cả sản phẩm" | trang lỗi api |

## Cách nghiệm thu [B] [PO]
| Mở đâu | Làm gì | Thấy gì |
|---|---|---|
| Trang chủ, trên điện thoại | Chạm card "Vòng mật siêu ú" | Trang của sản phẩm đó: tên, giá 890.000₫, thông tin và chứng nhận như AC-A3a-08, 09 |
| /collections | Chạm "Vòng ngọc phỉ thuý gà đen hoa bay" | "Liên hệ để biết giá", trên trang không thấy con số giá nào |
| Gõ `omnigem.vn/products/khong-ton-tai` | Chạm "Xem tất cả sản phẩm" | Trang "Không tìm thấy trang này", rồi về /collections |
| `omnigem.vn/sitemap.xml` | Tìm "vong-mat-sieu-u" | Có địa chỉ trang của sản phẩm đó |

## Câu hỏi mở [B]
| ID | Câu hỏi (rút gọn) | Owner | Chặn? | Tạm thời | Trả lời |
|---|---|---|---|---|---|
| Q-A3a-1 | Thông số gồm gì, theo loại SP hay không, dòng trống xử lý sao | PO | **Có** | — | 2026-12-15: theo loại SP, xem bảng Thông số theo loại; dòng trống ghi "—"; có hiện loại đá và loại SP |
| Q-A3a-2 | Xuất xứ ghi thế nào; ai đưa giá trị thật cho seed | PO | **Có** | — | 2026-12-15: bỏ xuất xứ khỏi story; giá trị thật của cột mới do phía api cấp (Q-A3a-15) |
| Q-A3a-3 | Khách thấy gì về giấy kiểm định; SP không giấy thì sao | PO | **Có** | — | 2026-12-15: số giấy + tên trung tâm; không giấy → MSG-CERT-NONE + MSG-CERT-ONDEMAND; không có lối "Xem giấy" (US-A4); sửa câu hứa ở Home |
| Q-A3a-4 | SEO của story này gồm gì, phần nào để US-E1 | PO + TL | **Có** | — | 2026-12-15: sitemap, title/description, một H1, BreadcrumbList; Product JSON-LD để US-E1 |
| Q-A3a-5 | Api lỗi hoặc chậm thì khách thấy gì | PO + TL | **Có** | — | 2026-12-16: không trả 404; câu chữ ở MSG-ERROR-API; BR-DETAIL-06, AC-A3a-13 |
| Q-A3a-6 | Chỉ ảnh cover, mệnh hiện bằng chữ — đúng không | PO | Không | ảnh cover qua `ProductCover`, mệnh hiện bằng chữ ở mọi cỡ màn hình | 2026-12-15: đúng; gallery và hợp mệnh là US-A3b |
| Q-A3a-7 | Meta description lấy từ đâu khi `Product` chưa có cột mô tả | PO | Không | `SITE.description` của root layout | Tạm: `SITE.description` của root layout |
| Q-A3a-8 | Slug viết hoa hoặc có khoảng trắng | PO | Không | 404 như hôm nay, không viết test mới | Tạm: 404 như hôm nay, không viết test mới |
| Q-A3a-9 | Ngưỡng `SiteConfig.price_contact_threshold_vnd` chưa có trong code | TL | Không | giữ BR-PRICE-01 như code hiện tại | Tạm: giữ BR-PRICE-01 như code hiện tại |
| Q-A3a-10 | 404 thật hay 200 + noindex với `cacheComponents` | TL | **Có** | — | 2026-12-15: 404 thật; kiểm slug trước khi shell stream |
| Q-A3a-11 | Giá giấu có phải vắng khỏi mọi dữ liệu gửi xuống trình duyệt | PO + TL | **Có** | — | 2026-12-15: story này giữ BR-PRICE-01 như hôm nay; bỏ `priceVnd` khỏi payload của /collections + api là issue riêng |
| Q-A3a-12 | Story nào hiện mã sản phẩm trên trang chi tiết | PO | **Có** | — | 2026-12-15: US-A3a hiện mã (vùng 5, MSG-DETAIL-CODE); US-B1 chỉ dùng mã để điền tin nhắn |
| Q-A3a-13 | Thông số của Nhẫn, Mặt dây; dây hạt có số hạt không | PO | **Có** | — | 2026-12-16 và 17: xem bảng Thông số theo loại |
| Q-A3a-14 | Câu nào thay câu hứa về giấy kiểm định ở Home | PO | **Có** | — | 2026-12-16: MSG-HOME-CERT, sửa cả ba câu của `CertificationSection`; BR-DETAIL-07, AC-A3a-12 |
| Q-A3a-15 | Ai nhập giá trị thật cho 13 cột mới của 16 SP seed, và khi nào | TL + api | Không | artboard để chỗ trống chờ seed; chặn bước “chờ duyệt” của giao diện | Tạm: artboard để chỗ trống chờ seed, seed điền khi api cấp; chặn bước "chờ duyệt" của giao diện |
| Q-A3a-16 | Cấm slug `featured` thực thi ở đâu | TL | Không | route `featured` khai trước `:slug`, seed không có slug này | 2026-12-17: validate ở api khi nhập dữ liệu |

Không áp dụng: Bảng quyết định — bộ dòng theo loại SP đã nằm trong phát biểu BR-DETAIL-02 · Quyền — không đổi vai trò, endpoint mới dùng lại token public · Dữ liệu nhập — không có form; CMS là US-F1

## Changelog
| Ngày | Đổi gì | PR hub | Ai duyệt |
|---|---|---|---|
| 2026-12-17 | Lô trả lời của PO; thêm BR-DETAIL-05/06/07, AC-A3a-12/13/14, MSG mới; bỏ xuất xứ (story map sửa ở PR riêng, phải merge trước hoặc cùng lúc) | #12 | PO + TL |
