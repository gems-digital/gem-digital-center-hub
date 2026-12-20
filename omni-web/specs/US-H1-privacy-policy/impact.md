# Impact — US-H1

## Thay đổi [B] [PO] [Dev]
Khách sẽ đọc được chính sách quyền riêng tư từ mọi trang mà hôm nay link footer trỏ `#`; production chỉ chạy những gì
bản chính sách đang hiệu lực mô tả.

| Hôm nay (code / F-*) | Sau khi làm (AC) | Việc phải làm |
|---|---|---|
| Footer "Chính sách quyền riêng tư" trỏ `#` | Mở trang chính sách từ mọi trang (AC-H1-01) | trang mới, sửa link footer |
| Khung Hỏi AI nói "gửi tới dịch vụ AI" nhưng không nói là ai | Có link tới chính sách (AC-H1-02) | thêm link cạnh MSG-CHAT-NOTICE |
| Không đâu nêu máy chủ, Meta nhận dữ liệu | Trang nêu bên nhận, xử lý ngoài Việt Nam nếu có (AC-H1-03) | nội dung do chủ hộ duyệt |
| Không có phiên bản chính sách | Trang có mã phiên bản, ngày hiệu lực (AC-H1-04) | frontmatter hoặc bảng (`solution.md`) |
| Hỏi AI bật ngầm khi đủ 3 env (`chatEnabled`); tắt thì nút "Hỏi AI" vẫn hiện, bấm không được | Production không gửi câu hỏi khi chính sách chưa mô tả (AC-H1-06, 07) | cờ `FEATURE_ASK_AI` ở web#47, merge trước production (`solution.md`) |

**Dữ liệu web production thu hoặc gửi đi khi Hỏi AI tắt** (nguồn cho bản đầu, BR-PRIVACY-04): nhật ký truy cập của
máy chủ (Contabo Singapore, 14 ngày) · chạm lối Messenger thì sang Meta · ảnh Cloudinary do server tải, trình duyệt không
gọi · font tự host. Cookie `omnigem_chat` chỉ đặt khi `/api/chat` trả lời (`web:app/api/chat/route.ts:POST`), nên không có.
Không có localStorage, script bên thứ ba, analytics hay form lead. **Khi bật Hỏi AI** (bản sau): thêm cookie
`omnigem_chat`, IP trong bộ nhớ 1 giờ, câu hỏi gửi qua api tới Google Gemini.

## Hạng mục bị đụng [B] [Dev]
| Hạng mục | Phần tử | T/S/X | `repo:path:symbol` | Cách xác định | Rủi ro | Kiểm bằng |
|---|---|---|---|---|---|---|
| Feature có sẵn | F-faq-chatbot (khung chat có link chính sách); F-privacy mới | S / T | `web:components/funnel/AskAiPanel.tsx:AskAiPanel` | đọc F-doc | — | hub-update |
| Business rule | vùng PRIVACY mới (BR-PRIVACY-01…05), vùng SELLER mới (BR-SELLER-01) | T | `web:components/layout/Footer.tsx:FOOTER_COLUMNS` | `rg "BR-PRIVACY|BR-SELLER"` = 0 | — | AC-H1-01…08 |
| Config/SiteConfig/env | Tên, địa chỉ, MST, số đăng ký, liên hệ của bên kiểm soát dữ liệu (env mới, server-only) | T | `web:lib/config/env.ts:schema` | Q-H1-5: điền khi deploy | thiếu ở production (Q-H1-9) | test env + AC-H1-04 |
| Config/SiteConfig/env | cờ Hỏi AI tách khỏi `chatEnabled` (hôm nay suy từ 3 env); ẩn nút khi tắt — **làm ở web#47** | S | `web:lib/config/env.ts:chatEnabled` · `web:components/funnel/ContactFloatingWidget.tsx` | đọc file; US-C1 sẽ cần `OMNIGEM_PII_TOKEN` và vô tình bật chat | bật nhầm ở production | AC của web#47 + AC-H1-06 |
| Route/màn hình | trang chính sách (URL: Q-H1-4) | T | `web:app/(marketing)/page.tsx:Home` (thư mục cha) | `find app`; `proxy.ts` chỉ khớp `/blog/:slug` | — | test trang mới |
| Component/logic thuần | link footer; khối thông tin hộ kinh doanh | S | `web:components/layout/Footer.tsx:FOOTER_COLUMNS` | đọc file; footer render ở `app/layout.tsx:RootLayout` | Footer chưa có test; env server-only phải truyền từ layout | AC-H1-01, AC-H1-08 |
| Component/logic thuần | link trong khung chat | S | `web:components/funnel/AskAiPanel.tsx:AskAiPanel` | đọc file | link đặt trong `<p>` thông báo làm vỡ test khớp nguyên văn | AC-H1-02 |
| Component/logic thuần | render markdown | dùng lại | `web:lib/content/blog/markdown.ts:renderMarkdown` | đọc file; loader `load.ts:readSources` gắn cứng `content/blog` | kéo theo schema bài blog (`cover`, `author`) | test loader mới |
| SEO | sitemap thêm trang; metadata mặc định (index) | S | `web:app/sitemap.ts:sitemap` | đọc file và test | test khớp nguyên mảng phải sửa | sitemap.test |
| Dữ liệu cá nhân/consent | mô tả, không thu thêm | S | `web:lib/chat/quota.ts:QUOTA_COOKIE` · `web:lib/chat/ip-limit.ts:createIpLimiter` · `web:lib/chat/api-client.ts:askApi` | đọc file; `rg "localStorage\|document.cookie\|next/script"` = 0 | chính sách nói khác code | AC-H1-03 |
| Câu chữ MSG | MSG-PRIVACY-*, MSG-CHAT-NOTICE | T / S | `web:components/funnel/ask-ai-copy.ts` | đọc file | — | test AskAiPanel |
| Tài liệu hub | business-rules (vùng PRIVACY), F-privacy, INDEX, story map; ADR-002 ghi "đã khai báo Pixel ở Privacy Policy" nhưng code không có Pixel | S / T | `omni-web/design/adr/ADR-002-contact-channel-and-dynamic-config.md` | đọc ADR | ADR nói sai hiện trạng | hub-update |

**Đã kiểm, không đụng:** API endpoint (`rg -i "privacy|policy_version" src prisma` ở api = 0; phương án A) · Contract DTO⇄Zod (nội dung tĩnh; `lib/schemas` chỉ có `chat.ts`) · Prisma/migration (phương án A; `schema.prisma` chỉ `Product`, `Collection`) · Seed/fixtures (không dữ liệu mới) · Role/quyền (trang công khai, không gọi api) · Màn hình nhập liệu CMS (chưa có
admin; US-F1) · Cache tag
(`lib/content/cache-tags.ts` chỉ cho sản phẩm, danh mục; nội dung tĩnh theo `cacheLife("max")` như blog) ·
Analytics (`rg "gtag|dataLayer"` = 0) · Hệ ngoài (trang không gọi dịch vụ nào lúc chạy) · Hosting (chore riêng, Phụ thuộc)

## Phạm vi test lại [B] [Test] [Dev]
- Tự động: `npx vitest related --run components/layout/Footer.tsx components/funnel/AskAiPanel.tsx app/sitemap.ts` · e2e: `e2e/layout.spec.ts` (thêm trang mới vào `PAGES`)
- Theo nghiệp vụ: `rg -l "AC-(D2|I1)-\d{2}\b" -g '*.test.*' -g '*.spec.*'`
- Phụ thuộc không qua import: nội dung chính sách phải khớp code (cookie, IP, Gemini) → kiểm tay khi đổi `lib/chat`

## Phụ thuộc [B]
Không story nào phải xong trước để viết code. Production cần web#47 (cờ Hỏi AI) và chore chuyển hosting sang Contabo (GitHub issue, chưa tạo):
`web:app/robots.ts` coi thiếu `VERCEL_ENV` là production nên staging trên Contabo sẽ bị index; `web:lib/chat/ip-limit.ts:clientIp`
tin `x-forwarded-for` đầu tiên, sai sau nginx (`.env.example` đã cảnh báo), phải sửa trước khi bật Hỏi AI.
US-H2 (bản ghi đồng ý) và US-C1, US-D1, US-D3 cần trang này và mã phiên bản của nó.
