# Impact — US-I1

## Thay đổi [B] [PO] [Dev]
Khách sẽ đọc được bài kiến thức ở `/blog` mà hôm nay menu "Kiến thức đá" dẫn tới trang 404.

| Hôm nay (code / F-*) | Sau khi làm (AC) | Việc phải làm |
|---|---|---|
| Menu "Kiến thức đá" trỏ `/blog`, trang chưa có → 404 | Danh sách bài, bài mới nhất trước (AC-I1-01, 02) | Route mới; bài là file trong repo web |
| Không có trang bài nào | Mỗi bài đã xuất bản có trang riêng, cuối bài có lối đi tiếp (AC-I1-03..06) | Route `[slug]`, nạp và kiểm bài, khối cuối bài |
| Sitemap có 2 địa chỉ | Có `/blog` và mọi bài đã xuất bản, có metadata, OpenGraph (AC-I1-07..09) | Mở rộng sitemap, metadata từng bài |

## Hạng mục bị đụng [B] [Dev]
| Hạng mục | Phần tử | T/S/X | `repo:path:symbol` | Cách xác định | Rủi ro | Kiểm bằng |
|---|---|---|---|---|---|---|
| Business rule | BR-BLOG-01..06; BR-CONTACT-02 | T; dùng lại | hub `omni-web/system/business-rules.md` | đọc catalogue: chưa có vùng BLOG | thấp | AC-I1-01..10 |
| Route/màn hình | `/blog` (`blog/page.tsx`), `/blog/[slug]` | T | `web:app/(marketing)` | `ls app`: chỉ `page.tsx`, `collections` | trung bình: 404 với `cacheComponents` (Q-I1-5) | AC-I1-01..05 |
| Route/màn hình | kiểm slug `/blog/*` trước khi stream để trả 404 thật (Q-I1-5), file `proxy.ts` | T | `web:app` (chưa có `proxy.ts`, `middleware.ts`) | `ls proxy.ts middleware.ts`: không có | trung bình: Proxy chạy trên mọi request khớp matcher | AC-I1-03, 05 |
| Route/màn hình | lối vào: `NAV_LINKS` "Kiến thức đá" | dùng lại | `web:components/layout/Header.tsx:NAV_LINKS` | `rg -n '"/blog"'` (l.17) | thấp: chưa test href | AC-I1-01 |
| Component/logic thuần | nạp bài: lọc nháp, xếp theo ngày, tìm theo slug | T | `web:lib/content` (cạnh `product-sort.ts:sortProducts`) | chưa có code bài viết | thấp | AC-I1-01..05, 10 |
| Component/logic thuần | dựng thân bài từ markdown, mục lục từ mục cấp 2, bảng tác giả trong code | T | `web:lib/content` | chưa có code bài viết | trung bình: dependency mới (`solution.md`) | AC-I1-04, 12 |
| Component/logic thuần | định dạng ngày đăng | T | `web:lib/utils/formatters.ts:formatVnd` (cùng file) | `rg "Intl.DateTimeFormat|toLocaleDateString"` = 0 | thấp: múi giờ | AC-I1-04 |
| Component/logic thuần | `ArticleCard` (thẻ bài), `ArticleBody` (thân bài + mục lục) | T | `web:components` (thư mục mới `components/blog/`) | `ls components`: chưa có `blog` | thấp | AC-I1-01, 04, 12 |
| Component/logic thuần | đường dẫn, nút | dùng lại | `web:components/layout/Breadcrumb.tsx:Breadcrumb` · `web:components/ui/Button/Button.variants.ts:buttonVariants` | /collections dùng cùng mẫu | thấp | test Breadcrumb có sẵn |
| Seed/fixtures | `makeArticle` qua schema frontmatter | T | `web:lib/content/__fixtures__/products.ts:makeProduct` (mẫu) | AGENTS.md: fixture đi qua schema runtime | thấp | AC-I1-01..10 |
| SEO (meta, sitemap, JSON-LD) | thêm `/blog` và các bài vào sitemap | S | `web:app/sitemap.ts:sitemap` | đọc file: 2 dòng, chưa test | thấp | AC-I1-07 |
| SEO (meta, sitemap, JSON-LD) | metadata, OpenGraph từng bài | T | `web:app/layout.tsx:metadata` (template "%s \| OmniGem", OG không có url) | đọc file | thấp | AC-I1-08, 09 |
| SEO (meta, sitemap, JSON-LD) | JSON-LD `Article`, `publisher` trỏ `ORGANIZATION_ID` | T | `web:components/seo/BreadcrumbJsonLd.tsx:BreadcrumbJsonLd` (mẫu) · `web:lib/config/site.ts:ORGANIZATION_ID` | đọc file | thấp | AC-I1-13, 14 |
| Hệ ngoài (Messenger, Cloudinary…) | lối Messenger cuối bài | dùng lại | `web:lib/config/facebook.ts:buildMessengerUrl` | đọc file | thấp | AC-I1-06 |
| Câu chữ MSG | MSG-BLOG-TITLE, META, CTA, EMPTY | T | `web:app/not-found.tsx:NotFound` (mẫu câu chữ trong trang) | không có câu nào cho blog | chờ PO | AC-I1-01, 06, 10 |
| Tài liệu hub | story map, INDEX; `features/F-*` sau ship | S | hub `omni-web/product/story-map.md`, `INDEX.md` | đọc file | thấp | hub gate |

**Đã kiểm, không đụng:** Feature có sẵn (`features/` chỉ có README, _TEMPLATE) · API endpoint (bài là file trong repo
web, `solution.md`) · Contract DTO⇄Zod (`lib/schemas` chỉ mirror product, collection; schema frontmatter là của web) ·
Prisma/migration (không lưu bài ở database) · Màn hình nhập liệu CMS (chưa có CMS; US-I4) · Role/quyền (trang công
khai) · Config/SiteConfig/env (dùng lại `SITE`, `env.FACEBOOK_PAGE_HANDLE`) · Cache tag
(`web:lib/content/cache-tags.ts:CACHE_TAGS` chỉ cho dữ liệu api; bài cố định lúc build) · Analytics
(`rg "gtag|dataLayer"` = 0) · Dữ liệu cá nhân/consent (không form)

## Phạm vi test lại [B] [Test] [Dev]
- Tự động: `npx vitest related --run app/sitemap.ts lib/utils/formatters.ts lib/config/facebook.ts`
  · e2e: `e2e/layout.spec.ts` (thêm `/blog` và một trang bài vào `PAGES`)
- Theo nghiệp vụ: `rg -l "AC-A2-\d{2}\b" -g '*.test.*' -g '*.spec.*'` (/collections là đích của lối đi tiếp)
- Phụ thuộc không qua import: thư mục bài viết (nội dung, không import) → AC-I1-10 cho trường hợp rỗng; `NEXT_PUBLIC_SITE_URL` → AC-I1-07

## Phụ thuộc [B]
- Story map: PR `docs/us-i1-story-map` (gộp US-I2) merge trước hoặc cùng spec này.
- Q-I1-5 chung gốc với Q-A3a-10: TL trả lời một lần cho cả hai.
- US-I3, US-I4 xây trên định dạng bài của story này; US-I4 sẽ chuyển bài sang api (đổi nguồn, giữ địa chỉ `/blog/<slug>`).
