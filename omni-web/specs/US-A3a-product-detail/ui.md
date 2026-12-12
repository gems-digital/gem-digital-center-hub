# Giao diện — US-A3a

Canvas: https://claude.ai/artifact/2TifqNGAqETvoEJD246HYV · Phiên bản duyệt: chưa (nháp) · DS: https://claude.ai/artifact/1iGXHV7ao483d38tivLYwn @ web:793bcd3

## Trạng thái [B] [PO] [Dev] [Test]
| Artboard | Viewport | Trạng thái | AC | Đích (route · dữ liệu) |
|---|---|---|---|---|
| [Main](https://claude.ai/artifact/2TifqNGAqETvoEJD246HYV#artboard-Main) | 390 | mặc định | AC-A3a-01, 05, 08, 09, 11 | `/products/vong-mat-sieu-u` · VB-001: Ngọc mật, 890.000₫, LAB-0001, Mộc, loại Vòng tay |
| [Desktop](https://claude.ai/artifact/2TifqNGAqETvoEJD246HYV#artboard-Desktop) | 1440 | mặc định, hai cột | AC-A3a-01, 05, 08, 09, 11 | `/products/vong-mat-sieu-u` · VB-001 |
| [State-gia-an](https://claude.ai/artifact/2TifqNGAqETvoEJD246HYV#artboard-State-gia-an) | 390 | giấu giá | AC-A3a-06, 07 | `/products/vong-ngoc-ga-den-hoa-bay` · VB-008, `contactForPrice = true`; AC-A3a-07 (`priceVnd = null`) ra cùng chữ |
| [State-khong-chung-nhan](https://claude.ai/artifact/2TifqNGAqETvoEJD246HYV#artboard-State-khong-chung-nhan) | 390 | không chứng nhận | AC-A3a-09 | `/products/vong-ma-nao-hong` · VB-002: Mã não, 390.000₫, Hoả |
| [State-thieu-thong-tin](https://claude.ai/artifact/2TifqNGAqETvoEJD246HYV#artboard-State-thieu-thong-tin) | 390 | thiếu thông tin, không ảnh | AC-A3a-08 | `/products/vong-ngoc-chua-len-ke` · VB-009: Ngọc nephrite, 600.000₫, `media = []`, Thuỷ |
| [State-404](https://claude.ai/artifact/2TifqNGAqETvoEJD246HYV#artboard-State-404) | 390 | slug sai → 404 | AC-A3a-02, 03 | `/products/khong-ton-tai` (VB-010 chưa publish: `/products/vong-ngoc-ban-nhap`) |
| [State-api-loi](https://claude.ai/artifact/2TifqNGAqETvoEJD246HYV#artboard-State-api-loi) | 390 | api lỗi | — (Q-A3a-5, chưa có AC) | fixture: api trả 5xx hoặc quá 2 s |

AC không vẽ: AC-A3a-04 — chỉ khác Main ở vùng 9 (không có dòng loại sản phẩm), ghi ở mục Responsive & a11y · AC-A3a-10 — sitemap, không có màn hình

## Vùng [B] [PO] [Dev]
| # | Vùng | Nội dung | Nguồn | BR/AC | MSG |
|---|---|---|---|---|---|
| 1 | Header | logo, tìm kiếm, menu (mobile); nav + "Nhắn tin tư vấn" (desktop) | `Header` có sẵn, không đổi | — | — |
| 2 | Đường dẫn | Trang chủ / Sản phẩm / tên SP; mục cuối `aria-current="page"` | `Breadcrumb` + `BreadcrumbJsonLd`, trail tới `/collections` và `name` | AC-A3a-01 | — |
| 3 | Ảnh cover | vuông, bo 14 px (mobile) / 16 px (desktop); media rỗng → nền tile + ImageOff | `media[0]` qua `ProductCover` (chỉ cover: Q-A3a-6) | — | — |
| 4 | Tên SP | h1 Lora 600, 26 px (mobile) / 40 px (desktop) | `name` | AC-A3a-01 | — |
| 5 | Mã SP | "Mã sản phẩm: VB-001", khung nét đứt = chưa chắc có ở trang này | `code`; chữ "Mã sản phẩm:" từ nháp US-B1 (Q-A3a-12) | — | — |
| 6 | Mệnh | chấm màu + tên, 13 px, mọi cỡ màn hình | `menhTags` → `ELEMENT_MAP`, màu `--color-element-*` (Q-A3a-6) | — | — |
| 7 | Giá | 24 px (mobile) / 28 px (desktop), đậm 700 | `priceVnd`, `contactForPrice` qua `priceLabel` | BR-PRICE-01, AC-A3a-05, 06, 07 | MSG-PRICE-CONTACT |
| 8 | Chứng nhận | có giấy: ShieldCheck + "Có kiểm định" (nhãn của card) + chi tiết; không giấy: khung nét đứt | `hasCertification`; chi tiết ‹cần PO: khách thấy gì về giấy, SP không giấy thì ghi gì (Q-A3a-3)› | BR-DETAIL-03, AC-A3a-09 | — |
| 9 | Khối thông tin | dòng nhãn / giá trị trong ô trắng bo 16 px | `jadeType`, `collection.name`, cột mới cho xuất xứ và thông số (Q-A3a-1, Q-A3a-2) | BR-DETAIL-02, BR-CAT-02, AC-A3a-04, 08, 11 | MSG-DETAIL-LABELS, MSG-DETAIL-EMPTY |
| 10 | Widget liên hệ nổi | "Hỏi AI" (không hoạt động) + nút Messenger 56 px, cố định góc dưới phải | `ContactFloatingWidget` có sẵn | — | — |
| 11 | Footer | có sẵn, không đổi | `Footer` | — | — |
| 12 | Trang 404 | "404", "Không tìm thấy trang này", "Về trang chủ", "Xem tất cả sản phẩm"; noindex | `app/not-found.tsx` có sẵn (mã HTTP: Q-A3a-10) | BR-DETAIL-01, BR-CAT-01, AC-A3a-02, 03 | — |
| 13 | Trang lỗi api | khung người vẽ đề xuất: biểu tượng, tiêu đề, một câu, nút thử lại, "Xem tất cả sản phẩm" | ‹cần PO: tiêu đề, câu giải thích, nhãn nút (Q-A3a-5)› | — | — |

## Component [B] [Dev]
| Component | Dùng | `repo:path:symbol` |
|---|---|---|
| trang /products/[slug] | mới | `web:app/(marketing)/` (impact: Route/màn hình, T) |
| `Header` · `Footer` | dùng lại | `web:components/layout/Header.tsx:Header` · `web:components/layout/Footer.tsx:Footer` |
| `Breadcrumb` · `BreadcrumbJsonLd` | dùng lại | `web:components/layout/Breadcrumb.tsx:Breadcrumb` · `web:components/seo/BreadcrumbJsonLd.tsx:BreadcrumbJsonLd` |
| `ProductCover` | dùng lại | `web:components/product/ProductCover.tsx:ProductCover` |
| `priceLabel` · `ELEMENT_MAP` | dùng lại | `web:lib/utils/formatters.ts:priceLabel` · `web:lib/content/elements.ts:ELEMENT_MAP` |
| `ContactFloatingWidget` | dùng lại | `web:components/funnel/ContactFloatingWidget.tsx:ContactFloatingWidget` |
| trang 404 | dùng lại | `web:app/not-found.tsx:NotFound` |

## Responsive & a11y [B] [Dev] [Test]
- [Responsive] Mobile một cột theo thứ tự vùng 2–9; desktop hai cột, ảnh bên trái. Desktop chỉ vẽ trạng thái mặc định: trạng thái khác giữ bố cục, chỉ đổi vùng 3, 7, 8, 9.
- [Responsive] Tên dài (VB-008) làm đường dẫn xuống dòng, như `Breadcrumb` hôm nay.
- [Hành vi] AC-A3a-04: sản phẩm có loại đã ẩn thì vùng 9 không có dòng loại sản phẩm; mọi vùng khác như Main.
- [A11y] Tên SP là h1 duy nhất của trang; ảnh cover giữ `alt=""` như `ProductCover` hôm nay vì tên đã ở h1.
- [A11y] Widget nổi (vùng 10) cố định góc dưới phải không được che chỗ đang focus (WCAG 2.4.11); bản vẽ đặt nó cuối trang để không che chữ.
- [A11y] Nút tìm kiếm và menu ở Header vẽ vùng chạm 44×44; code hôm nay chỉ có icon 24 px, ngoài phạm vi story này.
