# Giao diện — US-A3a

Không còn ô chờ dữ liệu: PR 1/5 (api) đã ship 13 cột chi tiết và điền seed (`api@77bc882`), nên artboard dùng số thật của seed. Q-A3a-15 hết chặn bước "chờ duyệt".

Canvas: https://claude.ai/artifact/2TifqNGAqETvoEJD246HYV (v23, 2026-12-29) · Phiên bản duyệt: chưa (nháp) · DS: https://claude.ai/artifact/1iGXHV7ao483d38tivLYwn @ web:793bcd3

Ảnh trong `ui/` chụp từ v23 ngày 2026-12-29, đủ 8 artboard (`Home-kiem-dinh.png` là ảnh mới, trước đây chưa export).

## Trạng thái [B] [PO] [Dev] [Test]
| Artboard | Viewport | Trạng thái | AC | Đích (route · dữ liệu) |
|---|---|---|---|---|
| [Main](https://claude.ai/artifact/2TifqNGAqETvoEJD246HYV#artboard-Main) | 390 | mặc định | AC-A3a-01, 05, 08, 09, 11 | `/products/vong-mat-sieu-u` · VB-001: Ngọc mật, 890.000₫, LAB-0001, Mộc, loại Vòng tay |
| [Desktop](https://claude.ai/artifact/2TifqNGAqETvoEJD246HYV#artboard-Desktop) | 1440 | mặc định, hai cột | AC-A3a-01, 05, 08, 09, 11 | `/products/vong-mat-sieu-u` · VB-001 |
| [State-gia-an](https://claude.ai/artifact/2TifqNGAqETvoEJD246HYV#artboard-State-gia-an) | 390 | giấu giá | AC-A3a-06, 07 | `/products/vong-ngoc-ga-den-hoa-bay` · VB-008, `contactForPrice = true`; AC-A3a-07 (`priceVnd = null`) ra cùng chữ |
| [State-khong-chung-nhan](https://claude.ai/artifact/2TifqNGAqETvoEJD246HYV#artboard-State-khong-chung-nhan) | 390 | không chứng nhận | AC-A3a-09 | `/products/vong-ma-nao-hong` · VB-002: Mã não, 390.000₫, Hoả |
| [State-thieu-thong-tin](https://claude.ai/artifact/2TifqNGAqETvoEJD246HYV#artboard-State-thieu-thong-tin) | 390 | thiếu thông tin, không ảnh | AC-A3a-08 | `/products/vong-ngoc-chua-len-ke` · VB-009: Ngọc nephrite, 600.000₫, `media = []`, Thuỷ |
| [State-404](https://claude.ai/artifact/2TifqNGAqETvoEJD246HYV#artboard-State-404) | 390 | slug sai → 404 | AC-A3a-02, 03 | `/products/khong-ton-tai` (VB-010 chưa publish: `/products/vong-ngoc-ban-nhap`) |
| [State-api-loi](https://claude.ai/artifact/2TifqNGAqETvoEJD246HYV#artboard-State-api-loi) | 390 | api lỗi | AC-A3a-13 | fixture: api trả 5xx hoặc quá `TIMEOUT_MS` |
| [Home-kiem-dinh](https://claude.ai/artifact/2TifqNGAqETvoEJD246HYV#artboard-Home-kiem-dinh) | 390 | khối kiểm định ở Home (màn hình US-A1) | AC-A3a-12 | `/` · khối `CertificationSection` |

AC không vẽ: AC-A3a-04 — chỉ khác Main ở vùng 9 (không có dòng loại sản phẩm), ghi ở mục Responsive & a11y · AC-A3a-10 — sitemap, không có màn hình · AC-A3a-14 — DH-101 chỉ khác Main ở các dòng của vùng 9, bộ dòng ghi ở BR-DETAIL-02

## Vùng [B] [PO] [Dev]
| # | Vùng | Nội dung | Nguồn | BR/AC | MSG |
|---|---|---|---|---|---|
| 1 | Header | logo, tìm kiếm, menu (mobile); nav + "Nhắn tin tư vấn" (desktop) | `Header` có sẵn, không đổi | — | — |
| 2 | Đường dẫn | Trang chủ / Sản phẩm / tên SP; mục cuối `aria-current="page"` | `Breadcrumb` + `BreadcrumbJsonLd`, trail tới `/collections` và `name` | AC-A3a-01 | — |
| 3 | Ảnh cover | vuông, bo 14 px (mobile) / 16 px (desktop); badge MSG-CERT-BADGE góc trên trái khi có giấy; media rỗng → nền `--color-tile` + icon `ImageOff` (`aria-hidden`, không có chữ) | `media[0]` qua `ProductCover` (chỉ cover: Q-A3a-6); badge theo `certificationRef` | BR-DETAIL-03 | MSG-CERT-BADGE |
| 4 | Tên SP | h1 Lora 600, 26 px (mobile) / 40 px (desktop) | `name` | AC-A3a-01 | — |
| 5 | Mã SP | "Mã sản phẩm: VB-001", 13 px, ngay trên tên SP | `code`; US-A3a hiện mã (Q-A3a-12), US-B1 chỉ dùng mã để điền tin nhắn | AC-A3a-01 | MSG-DETAIL-CODE |
| 6 | Mệnh | chấm màu + tên, 13 px, mọi cỡ màn hình | `menhTags` → `ELEMENT_MAP`, màu `--color-element-*` (Q-A3a-6) | — | — |
| 7 | Giá | 24 px (mobile) / 28 px (desktop), đậm 700 | `priceVnd`, `contactForPrice` qua `priceLabel` | BR-PRICE-01, AC-A3a-05, 06, 07 | MSG-PRICE-CONTACT |
| 8 | Chứng nhận | có giấy: ShieldCheck + "Giấy kiểm định số LAB-0001" + tên trung tâm; không giấy: "Không kèm giấy kiểm định" + lời mời kiểm định theo yêu cầu. Không có lối "Xem giấy" (US-A4) | `certificationRef` + `certificationLab` (seed: "Trung tâm kiểm định đá quý") | BR-DETAIL-03, BR-DETAIL-05, AC-A3a-09 | MSG-CERT-HAS, MSG-CERT-NONE, MSG-CERT-ONDEMAND |
| 9 | Khối "Thông số" (tiêu đề là `h2`, `dl` có `aria-labelledby`) | dòng nhãn / giá trị trong ô trắng bo 16 px; thứ tự theo AC-A3a-08 — loại đá, loại sản phẩm, số đo theo loại SP (BR-DETAIL-02), màu sắc, ni tay, kiểm định; dòng thiếu dữ liệu hiện "—"; dòng Kiểm định dùng dạng ngắn "Có giấy — LAB-0001" / "Không kèm" | `jadeType`, `collection.name`, `widthMm`, `thicknessMm`, `color`, `wristSizeCm` (hiện bằng **cm**, không phải mm) | BR-DETAIL-02, BR-CAT-02, AC-A3a-04, 08, 11 | MSG-DETAIL-LABELS, MSG-DETAIL-EMPTY |
| 10 | Widget liên hệ nổi | "Hỏi AI" (không hoạt động) + nút Messenger 56 px, cố định góc dưới phải | `ContactFloatingWidget` có sẵn | — | — |
| 11 | Footer | có sẵn, không đổi | `Footer` | — | — |
| 12 | Trang 404 | "404", "Không tìm thấy trang này", "Về trang chủ", "Xem tất cả sản phẩm"; noindex | `app/not-found.tsx` có sẵn (mã HTTP: Q-A3a-10) | BR-DETAIL-01, BR-CAT-01, AC-A3a-02, 03 | — |
| 13 | Trang lỗi api | biểu tượng, tiêu đề "Chưa tải được sản phẩm", một câu giải thích, nút "Thử lại" và "Xem tất cả sản phẩm" | `error.tsx` mới (Client Component, `reset()`); không trả 404 | BR-DETAIL-01 (biên), AC-A3a-13 | MSG-ERROR-API |
| 14 | Khối kiểm định ở Home | h2 + đoạn văn + nút "Cách đọc giấy kiểm định" + ảnh giấy mẫu kèm chú thích ảnh (câu thứ ba của MSG-HOME-CERT); chỉ đổi câu chữ, giữ bố cục | `CertificationSection` có sẵn (màn hình US-A1) | BR-DETAIL-03, BR-DETAIL-05, AC-A3a-12 | MSG-HOME-CERT |

## Component [B] [Dev]
| Component | Dùng | `repo:path:symbol` |
|---|---|---|
| trang /products/[slug] | mới | `web:app/(marketing)/` (impact: Route/màn hình, T) |
| `Header` · `Footer` | dùng lại | `web:components/layout/Header.tsx:Header` · `web:components/layout/Footer.tsx:Footer` |
| `Breadcrumb` · `BreadcrumbJsonLd` | dùng lại | `web:components/layout/Breadcrumb.tsx:Breadcrumb` · `web:components/seo/BreadcrumbJsonLd.tsx:BreadcrumbJsonLd` |
| `ProductCover` | dùng lại | `web:components/product/ProductCover.tsx:ProductCover` |
| `priceLabel` · `ELEMENT_MAP` | dùng lại | `web:lib/utils/formatters.ts:priceLabel` · `web:lib/content/elements.ts:ELEMENT_MAP` |
| `ContactFloatingWidget` | dùng lại | `web:components/funnel/ContactFloatingWidget.tsx:ContactFloatingWidget` |
| `error.tsx` của route | mới | `web:app/(marketing)/` → `products/[slug]/error.tsx` (Client Component, `reset()`) |
| `CertificationSection` | sửa câu chữ | `web:components/home/CertificationSection.tsx:CertificationSection` |
| trang 404 | dùng lại | `web:app/not-found.tsx:NotFound` |

## Responsive & a11y [B] [Dev] [Test]
- [Responsive] Mobile một cột, thứ tự khối: 2 đường dẫn · 3 ảnh · 5 mã · 4 tên · 7 giá · 6 mệnh · 8 chứng nhận · 9 thông số; dưới 360 px cột nhãn của vùng 9 (112 px) co lại để cột giá trị không hẹp hơn 160 px, reflow 320 px không cuộn ngang.
- [Responsive] Tên dài (VB-008) làm đường dẫn xuống dòng, như `Breadcrumb` hôm nay.
- [Hành vi] AC-A3a-04: sản phẩm có loại đã ẩn thì vùng 9 không có dòng loại sản phẩm; mọi vùng khác như Main.
- [A11y] Tên SP là h1 duy nhất của trang; ảnh cover giữ `alt=""` như `ProductCover` hôm nay vì tên đã ở h1.
- [A11y] Widget nổi (vùng 10) cố định góc dưới phải: footer cần `padding-bottom` ≥ 80 px để nút không che dòng địa chỉ và không che chỗ đang focus (WCAG 2.4.11).
- [A11y] Nút tìm kiếm và menu ở Header vẽ vùng chạm 44×44; code hôm nay chỉ có icon 24 px, ngoài phạm vi story này.
