# INDEX — mục lục tri thức (luôn nạp)

## Cách dùng

Đây là mục lục pointer, không phải nội dung: mỗi dòng chỉ trỏ tới tài liệu
thật, agent chỉ mở link khi liên quan tới việc đang làm. Hai loại tài liệu:
**Dự định** (`prd`, `adr`, `story`, `design`, `tasks`, `glossary`, `guide` — brief, ADR, story map và spec
là ý định có ngày, không coi là hiện trạng) và
**Hiện trạng** (`feature`, `omni-web/features/*.md` và `omni-web/system/*.md` — mô tả code đang chạy).
Dòng mới do `hub-scribe` thêm qua PR hub có người duyệt, không tự gieo hàng loạt.

Feature mới (story large) viết theo `omni-web/specs/_templates/README.md`: một folder
`omni-web/specs/US-<ID>-<slug>/` với `README.md` (cái gì, rule, ví dụ = AC) và `impact.md` (đụng gì trong
code). Story có folder spec thì cột Tài liệu trỏ vào folder đó.

| ID | Loại | Tiêu đề | Tài liệu | Code |
| --- | --- | --- | --- | --- |
| BRIEF | prd | OmniGem Gallery — brief: là gì, cho ai, không làm gì | omni-web/product/brief.md | |
| STORY-MAP | tasks | Story map: danh sách story, trạng thái, ranh giới | omni-web/product/story-map.md | |
| DoD | tasks | Definition of Done chung | omni-web/product/dod.md | |
| US-A1 | story | Trang chủ (đã ship) | omni-web/product/story-map.md#epic-a--duyệt-và-khám-phá-sản-phẩm | web:app/(marketing)/page.tsx |
| US-A2 | story | Duyệt & lọc /collections (đã ship) | omni-web/product/story-map.md#epic-a--duyệt-và-khám-phá-sản-phẩm | web:app/(marketing)/collections |
| US-A3a | story | Trang chi tiết sản phẩm: thông tin, giá, SEO, 404 (có spec, đã duyệt) | omni-web/specs/US-A3a-product-detail/ | |
| US-A3 | story | Chi tiết sản phẩm: 3b gallery + hợp mệnh, 3c liên hệ (chưa làm) | omni-web/product/story-map.md#epic-a--duyệt-và-khám-phá-sản-phẩm | |
| US-A4 | story | Brand & Certification (chưa làm) | omni-web/product/story-map.md#epic-a--duyệt-và-khám-phá-sản-phẩm | |
| US-D2 | story | Hỏi AI: trả lời FAQ niềm tin, luôn có lối Messenger (đã ship) | omni-web/specs/US-D2-faq-chatbot/ | web:components/funnel/AskAiPanel.tsx |
| US-H1 | story | Trang chính sách quyền riêng tư và thông tin hộ kinh doanh (đã ship) | omni-web/specs/US-H1-privacy-policy/ | |
| US-I1 | story | Blog: danh sách bài và trang bài (đã ship; gộp US-I2) | omni-web/specs/US-I1-blog/ | web:app/(marketing)/blog/[slug]/page.tsx |
| ADR-001 | adr | Backend topology: một `omnigem-api` gộp + RBAC | omni-web/design/adr/ADR-001-backend-topology.md | |
| ADR-002 | adr | Messenger-first & cấu hình động `SiteConfig` | omni-web/design/adr/ADR-002-contact-channel-and-dynamic-config.md | web:lib/config/facebook.ts |
| ADR-003 | adr | Chatbot "Hỏi AI": Gemini trả phí, gọi từ api, không lưu nội dung | omni-web/design/adr/ADR-003-chatbot-ai-provider.md | |
| BUSINESS-RULES | feature | Business rules đang chạy (BR-ID, code hiện thực, test giữ) | omni-web/system/business-rules.md | |
| CONTEXT | feature | Context hệ thống + ai chạm DB (ADR-001) | omni-web/system/context.md | |
| SPEC-STD | guide | Chuẩn tài liệu feature (spec, impact, giao diện, diagram kit, UI kit) | omni-web/specs/_templates/README.md | |
| DESIGN-SYSTEM | design | Omni Gem Design System (Artifact, sinh một chiều từ code, chỉ đọc; xin quyền xem: TL) — quy ước dùng: omni-web/specs/ui-kit.md | https://claude.ai/artifact/1iGXHV7ao483d38tivLYwn | web:styles/tokens.css, web:lib/config/fonts.ts, web:components |
| glossary-web | glossary | Glossary (thuật ngữ web) | | web:docs/glossary.md |
| contract-dto | design | DTO là nguồn chuẩn của Zod schema web | | api:src/modules/content/catalog/products/dto, api:src/modules/content/catalog/collections/dto |

## Tính năng (hiện trạng)

| ID | Loại | Tiêu đề | Tài liệu | Code |
| --- | --- | --- | --- | --- |
| F-blog | feature | Blog kiến thức đá — trang bài, danh sách `/blog` và sitemap (US-I1) | omni-web/features/F-blog.md | web:app/(marketing)/blog/[slug]/page.tsx |
| F-faq-chatbot | feature | Hỏi AI: trả lời FAQ niềm tin, api `/pii/chat` + web BFF `/api/chat` + khung chat web (US-D2, PR 3/3) | omni-web/features/F-faq-chatbot.md | web:components/funnel/AskAiPanel.tsx |
| F-privacy | feature | Chính sách quyền riêng tư & thông tin hộ kinh doanh, kiểm phát hành production (US-H1) | omni-web/features/F-privacy.md | web:app/(marketing)/chinh-sach-quyen-rieng-tu/page.tsx |
| F-product-detail | feature | Trang chi tiết sản phẩm: api `GET /public/products/:slug` (US-A3a, PR 1/5; trang web chưa code) | omni-web/features/F-product-detail.md | api:src/modules/content/catalog/products/controllers/products.public.controller.ts |
