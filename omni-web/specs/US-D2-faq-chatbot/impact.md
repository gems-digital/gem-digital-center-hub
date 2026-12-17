# Impact — US-D2

## Thay đổi [B] [PO] [Dev]
Khách sẽ hỏi được câu niềm tin cơ bản và nhận trả lời ngay trên web, mà hôm nay nút "Hỏi AI" bấm không ra gì.

| Hôm nay (code / F-*) | Sau khi làm (AC) | Việc phải làm |
|---|---|---|
| Nút "Hỏi AI" ở widget nổi cố ý không nối | Mở khung chat, hỏi được (AC-D2-01, 02) | Khung chat, nối nút, đường gửi câu hỏi tới dịch vụ AI |
| Cam kết chỉ có trên trang chủ, trong đó "giấy từng món" sai (Q-D2-9) | Bot chỉ nói cam kết trong MSG-CHAT-FAQ, không nói mọi món có giấy (AC-D2-02, 05, 06) | Bộ câu trả lời nguồn ở api, làm ngữ cảnh cho AI |
| Không có endpoint nhận dữ liệu khách nào | Câu hỏi đi qua web tới api rồi dịch vụ AI (`solution.md`) | Route Handler ở web, module chat và guard ở api |
| Lỗi chỉ có ở trang 404 | Bot lỗi vẫn có lối Messenger (AC-D2-07) | Trạng thái lỗi, hết lượt trong khung chat |

## Hạng mục bị đụng [B] [Dev]
| Hạng mục | Phần tử | T/S/X | `repo:path:symbol` | Cách xác định | Rủi ro | Kiểm bằng |
|---|---|---|---|---|---|---|
| Business rule | BR-CONTACT-06: `ref=hoi-ai` (mới); `buildMessengerUrl` dùng lại | T | `web:lib/config/facebook.ts:buildMessengerUrl` | đọc file: hàm đã nhận `ref` (BR-CONTACT-05) | lỡ gắn `ref` vào nút nổi | AC-D2-08; `facebook.test.ts` (README) |
| Câu chữ MSG | MSG-CHAT-FAQ, nguồn trả lời (mới) | T | `api:src/modules` | Q-D2-2; seed không có FAQ | bot nói khác trang chủ (Q-D2-9) | AC-D2-02, 05 |
| Route/màn hình | Route Handler chat (BFF, mới) | T | `web:app` | `ls app/api` → không có | `cacheComponents: true`: route phải dynamic | AC-D2-01…07 |
| Component/logic thuần | Nút "Hỏi AI" | S | `web:components/funnel/ContactFloatingWidget.tsx:ContactFloatingWidget` | đọc file: comment "inert on purpose" | widget Messenger | `ContactFloatingWidget.test.tsx` |
| Component/logic thuần | Khung chat `AskAiPanel` (mới) | T | `web:components/funnel` | `rg -i chat components` → chỉ comment | cuộn ngang ở 360 px | `e2e/layout.spec.ts` |
| Component/logic thuần | Logic gắn lối Messenger, kiểm câu nhập (mới) | T | `web:lib` | AGENTS.md: logic thuần test trực tiếp | — | AC-D2-07, 08 |
| API endpoint | Module chat ở bề mặt PII (mới), đăng ký module | T · S | `api:src/modules` · `api:src/app.module.ts:AppModule` | `find src -type f`: chỉ có `content` | lẫn ranh giới content ↔ PII (ADR-001) | e2e mới |
| API endpoint | Swagger chỉ khai báo bề mặt public | S | `api:src/main.ts:setupDocs` | đọc file | thấp | — |
| Contract DTO⇄Zod | Request/response chat, endpoint đầu tiên có body | T | `api:src/common/pipes/zod-validation.pipe.ts:ZodValidationPipe` (dùng lại) · `web:lib/schemas` | AGENTS.md api: "No endpoint takes a body yet" | lệch web ↔ api | `contract-check` ở plan |
| Role/quyền | Guard cho bề mặt PII (mới) | T | `api:src/common/guards` (cạnh `PublicTokenGuard`) | đọc file: chỉ có một guard | dùng nhầm token public | e2e 401 mới |
| Config/SiteConfig/env | Khoá dịch vụ AI, token PII, giới hạn lượt | T | `api:src/config/env.ts:envSchema` · `web:lib/config/env.ts:schema` | đọc file | lộ khoá ra trình duyệt | env chỉ ở server (`server-only`) |
| Dữ liệu cá nhân/consent | Nội dung khách gõ | T | `api:src/modules` (Q-D2-1) | brief; `rg -i consent` web/api → không có | vi phạm Nghị định 13/2023 | Q-D2-1 trước khi bật |
| Câu chữ MSG | MSG-CHAT-* (mới) | T | `web:components/funnel` | README mục Thông điệp | — | AC-D2-03, 04, 06, 07 |
| Hệ ngoài | Dịch vụ AI, đổi được nhà cung cấp (Q-D2-6), chưa cài SDK nào | T | `api:src/modules` | `package.json` web và api: không có SDK AI | chi phí, độ trễ, câu bịa | bộ câu hỏi mẫu cho mỗi nhà cung cấp trước khi bật |
| Hệ ngoài | Messenger `m.me` | dùng lại | `web:lib/config/facebook.ts:buildMessengerUrl` | đọc file | — | AC-D2-08 |
| Tài liệu hub | BR-CHAT vào `system/business-rules.md`, `features/F-chatbot` mới, ADR dịch vụ AI | T | — | INDEX chỉ có F-blog; `web:docs/decisions.md` nhắc ADR-0003 chưa viết | — | hub gate |

**Đã kiểm, không đụng:** Feature có sẵn (INDEX chỉ có F-blog, không liên quan) · Prisma/migration (chưa lưu nội dung
chat; BR-CHAT-05 không lưu; model local + vector search lưu vector thì thành T, xem `solution.md`) · Seed/fixtures (`prisma/seed.ts` chỉ có loại, sản phẩm) ·
Màn hình nhập liệu CMS (chưa có React-Admin) · Cache tag (trả lời theo từng câu; `web:lib/content/cache-tags.ts:CACHE_TAGS`
chỉ có catalog) · Analytics (`rg "gtag|dataLayer"` = 0) · SEO (`web:app/robots.ts` đã chặn `/api/`, không trang mới)

## Phạm vi test lại [B] [Test] [Dev]
- Tự động: `npx vitest related --run components/funnel/ContactFloatingWidget.tsx components/home/TrustBar.tsx app/layout.tsx`
  · e2e: `e2e/layout.spec.ts` · api: `npm run test:e2e` (guard public không đổi)
- Theo nghiệp vụ: `rg -l "AC-(A2|I1)-\d{2}\b" -g '*.test.*' -g '*.spec.*'` (trang có widget nổi)
- Phụ thuộc không qua import: env khoá AI và token PII ở cả hai repo → kiểm tay trên preview; chất lượng câu trả lời
  → bộ câu hỏi mẫu của AC-D2-01…06 chạy với dịch vụ thật trước khi bật

## Phụ thuộc [B]
- Q-D2-1 có thể đòi US-H1 (trang chính sách) và US-H2 (bản ghi đồng ý) xong trước.
- Câu trả lời về giấy kiểm định chờ Q-A4-4 / Q-A3a-3 (mọi sản phẩm có giấy hay không).
- Api deploy trước web: web gọi endpoint chat mới.
