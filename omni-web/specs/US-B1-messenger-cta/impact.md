# Impact — US-B1

## Thay đổi
Khách trên trang chi tiết sẽ mở Messenger kèm mã sản phẩm; hôm nay chỉ có lối liên hệ chung, không mang mã.

| Hôm nay (code) | Sau khi làm (AC) | Việc phải làm |
|---|---|---|
| Chỉ có widget nổi, link chung | Trang chi tiết có nút riêng mang mã (AC-B1-01, 04, 05) | Thêm nút, dùng lại `buildMessengerUrl` |
| Trang chi tiết chưa tồn tại | Có (US-A3a) | Chờ US-A3a (Q-B1-1) |
| Khách không thấy mã SP cạnh lối liên hệ | Có dòng mã (AC-B1-06) | Thêm MSG-CONTACT-HINT |
| Widget nổi hiện ở mọi trang | Tuỳ Q-B1-4 | Có thể sửa `app/layout.tsx` |

## Hạng mục bị đụng
| Hạng mục | Phần tử | T/S/X | `repo:path:symbol` | Cách xác định | Rủi ro | Kiểm bằng |
|---|---|---|---|---|---|---|
| Route | `/products/[slug]` | T (bởi US-A3a) | web:app/(marketing)/ — chưa có `products/` | `ls app/(marketing)` → `collections`, `page.tsx` | **Phụ thuộc chặn** | — |
| Component | Nút + dòng mã | T | web:components/product/ | cấu trúc thư mục | Accessible name sai | RTL, khớp tên bằng regex (AGENTS.md) |
| Logic thuần | Dựng URL có `ref` | dùng lại | web:lib/config/facebook.ts:buildMessengerUrl | đọc file; test "(US-B1)" có sẵn | Viết hàm trùng | unit AC-B1-01, 02 |
| Feature có sẵn | Widget nổi | S nếu Q-B1-4 | web:app/layout.tsx · web:components/funnel/ContactFloatingWidget.tsx | `rg buildMessengerUrl` → 3 nơi gọi | Gắn nhầm `ref` vào link chung | AC-B1-03 + `e2e/layout.spec.ts` |
| Feature có sẵn | Trạng thái rỗng /collections | không sửa, dùng chung hàm | web:components/collections/EmptyStateFunnel.tsx | `rg buildMessengerUrl` | Đổi chữ ký hàm làm vỡ | test CollectionsBoard có sẵn |
| Câu chữ MSG | CTA, HINT | T | — | README | — | AC-B1-06 |
| Analytics | `click_contact` | ? | chưa có hạ tầng | `rg "gtag\|dataLayer"` = 0 | Q-B1-3 | — |
| Config | Kênh liên hệ | ? | api: chưa có `SiteConfig` | `rg SiteConfig api/prisma/schema.prisma` → chỉ trong comment | Q-B1-2 | — |
| Tài liệu hub | PRD US-B1, EPIC-A-TASKS §4.3 | S | hub:omni-web/prd/PRD.md · hub:omni-web/tasks/epic-a-task-breakdown.md | đọc | Đọc nhầm Zalo; làm trùng ở lát 3c | trả lời Q-B1-1 |

**Đã kiểm, không đụng:** API endpoint (`products.public.controller.ts` chỉ có danh sách và featured; endpoint chi
tiết thuộc US-A3a) · Contract (`code` đã có ở `api:…/product-summary.dto.ts` và `web:lib/schemas/product.ts`) ·
Prisma (`Product.code @unique`) · Seed/fixtures (VB-001…VB-006 có sẵn) · Env (`FACEBOOK_PAGE_HANDLE` ở
`web:lib/config/env.ts`) · Cache (link tĩnh) · SEO (link thường, không đổi meta/sitemap/JSON-LD) · Dữ liệu cá nhân
(web không thu gì; Messenger là bên nhận đã nêu ở ADR-002) · CMS và quyền (không đụng) · Business rule có sẵn: lọc,
giá (không đổi).

## Phạm vi test lại
- Tự động: `npx vitest related --run lib/config/facebook.ts components/funnel/ContactFloatingWidget.tsx app/layout.tsx`
  · e2e: `e2e/layout.spec.ts` (thêm `/products/vong-mat-sieu-u` vào danh sách trang khi có)
- Theo nghiệp vụ: test của US-A2 (trạng thái rỗng /collections cũng gọi `buildMessengerUrl`)
- Ngoài code: nghiệm thu tay với tài khoản Facebook chưa từng nhắn Page (dòng 2 của "Cách nghiệm thu")

## Phụ thuộc
- US-A3a (trang chi tiết) phải có trước. Lát 3c của Epic A trùng phạm vi (Q-B1-1).
- Không có vấn đề tương thích ngược: chưa có URL trang chi tiết nào được index.
