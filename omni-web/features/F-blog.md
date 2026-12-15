# F-blog — Blog kiến thức đá

<!-- feature-id khớp phần "ID" trong INDEX.md -->

## Hành vi hiện tại

PR 1 của US-I1 ship trang bài riêng `/blog/<slug>`, đọc từ các file markdown trong
`content/blog/*.md` (hai bài mẫu). Danh sách `/blog`, trạng thái rỗng và `sitemap.xml`
chưa ship — xem "Lệch so với dự định".

- Một slug không công khai (nháp hoặc không tồn tại) trả thẳng HTTP 404 — trang
  "Không tìm thấy trang này" với hai lối ra — nhờ `proxy.ts` chặn trước khi route
  render, vì `cacheComponents: true` khiến `notFound()` trong trang chỉ còn thêm
  `noindex` chứ không đổi mã trạng thái (quyết định ở `decisions.md` PR1).
- Một bài đã xuất bản hiện: breadcrumb "Trang chủ / Kiến thức đá / <tên bài>" (lối
  `/blog` vẫn 404 cho tới khi PR 2 merge, chấp nhận theo kế hoạch), tiêu đề, ngày
  đăng (và ngày cập nhật nếu có), tác giả "Đội ngũ OmniGem", ảnh bìa, mục lục (khi
  có từ 3 mục cấp 2), thân bài, khối cuối bài dẫn tới sản phẩm và Messenger.
- Trang bài khai `<title>`, mô tả, canonical và OpenGraph (kiểu `article`, ảnh bìa
  riêng) lấy từ frontmatter của bài, không dùng mô tả mặc định của site.
- Dữ liệu có cấu trúc `Article` (JSON-LD) đi kèm mỗi bài, cùng ngày và tác giả với
  những gì trang in ra.

## Luật nghiệp vụ

- BR-BLOG-01 (một phần: trang riêng), BR-BLOG-03, BR-BLOG-04, BR-BLOG-05 (một phần:
  OpenGraph của trang bài), BR-BLOG-06, BR-BLOG-07 — xem `omni-web/system/business-rules.md`
  vùng BLOG.
- BR-CONTACT-02 áp dụng ở khối cuối bài: lối Messenger không mang `ref`.

## Thông điệp đang hiển thị

| MSG-ID | câu chữ | ở đâu |
|---|---|---|
| MSG-BLOG-TITLE | Kiến thức đá | mục breadcrumb trỏ `/blog` trên trang bài (tiêu đề cấp 1 và tab của `/blog` ship ở PR 2) |
| MSG-BLOG-CTA | "Tìm món hợp với bạn" · "Xem sản phẩm" · "Nhắn tin tư vấn" | khối cuối mỗi bài |
| MSG-BLOG-DATE | "Đăng ngày 01/12/2026" · " · Cập nhật 12/12/2026" | dòng ngày đầu bài |
| MSG-BLOG-TOC | Nội dung bài | đầu bài, khi có từ 3 mục cấp 2 |

## Test giữ hành vi

`rg -n "AC-I1-\d{2}\b" -g '*.test.*' -g '*.spec.*' -g '*-spec.*'`

- `web:proxy.test.ts › AC-I1-03: answers 404 for a draft article`
- `web:e2e/blog.spec.ts › AC-I1-05: an unknown article slug returns a real 404`
- `web:app/(marketing)/blog/[slug]/page.test.tsx › AC-I1-04: renders the article with trail, dates, author, cover and body`
- `web:app/(marketing)/blog/[slug]/page.test.tsx › AC-I1-06: ends with links to /collections and a Messenger thread without ref`
- `web:app/(marketing)/blog/[slug]/page.test.tsx › AC-I1-08: takes its title and description from the article`
- `web:app/(marketing)/blog/[slug]/page.test.tsx › AC-I1-09: shares with the article's own OpenGraph image, type and url`
- `web:app/(marketing)/blog/[slug]/page.test.tsx › AC-I1-11: shows no updated line when the article was never updated`
- `web:components/blog/ArticleBody.test.tsx › AC-I1-12: shows a table of contents only from three sections up`
- `web:components/seo/ArticleJsonLd.test.tsx › AC-I1-13: describes the article with the dates and author shown on the page`
- `web:components/seo/ArticleJsonLd.test.tsx › AC-I1-14: gives no later dateModified for an article never updated`

## Vì sao

- 404 thật cho slug không công khai chạy ở `proxy.ts`, không ở trang: với
  `cacheComponents: true` cái shell được render trước và mã trạng thái đã là 200,
  `notFound()` trong trang chỉ thêm `noindex` (docs Next `loading.md`, mục "Status
  codes"; Q-I1-5). Proxy đọc cùng danh sách slug công khai mà trang dùng để build.
- Bài viết lưu bằng file markdown trong repo, không ở database hay CMS (đã chốt
  2026-12-13: "không lưu bài ở api hay database"); khoanh vùng US-I4 (tự xuất bản)
  và US-F1 (CMS) cho sau.
- Mục lục chỉ hiện từ 3 mục cấp 2 (`TOC_MIN_SECTIONS`): một bài ngắn đọc hết trong
  một lần lướt, mục lục chỉ thêm việc.
- Lối Messenger cuối bài không mang `ref` (BR-CONTACT-02): bài không gắn với một
  sản phẩm cụ thể, "Xem sản phẩm" trỏ `/collections` chung (tạm thời, chờ Q-I1-4).

## Lệch so với dự định

- BR-BLOG-01 nói "danh sách, sitemap và trang riêng" cho bài đã xuất bản, nhưng PR
  này chỉ ship phần trang riêng (404 cho bài nháp/không tồn tại qua `proxy.ts`).
  Phần danh sách và sitemap ship ở PR 2 của US-I1 (`/blog`, `app/sitemap.ts`), theo
  đúng thứ tự trong `plan.md` (trang bài trước để PR 2 không tạo link chết).
- BR-BLOG-05 nói "danh sách và mọi bài … khai báo cho máy tìm kiếm"; PR này chỉ
  ship phần metadata/OpenGraph của trang bài. Sitemap (`app/sitemap.ts` thêm
  `/blog` và các bài) ship ở PR 2.
- Menu "Kiến thức đá" (`components/layout/Header.tsx`) đã trỏ `/blog` từ trước;
  cho tới khi PR 2 merge, bấm vào đó vẫn ra 404 — rủi ro đã ghi nhận và chấp nhận
  trong `plan.md`.
- `ArticleJsonLd` đặt ở `components/seo/` thay vì `components/blog/` như
  `plan.md` bước 7 dự kiến, theo quy ước repo đặt JSON-LD cạnh nhau
  (`BreadcrumbJsonLd`) — quyết định lúc review, `decisions.md`.

## Tham chiếu code

- `web:proxy.ts:proxy`
- `web:app/(marketing)/blog/[slug]/page.tsx:ArticlePage`
- `web:components/blog/ArticleBody.tsx:ArticleBody`
- `web:components/seo/ArticleJsonLd.tsx:ArticleJsonLd`
- `web:lib/content/blog/articles.ts:isPublished`
- `web:lib/content/blog/articles.ts:findPublished`
- `web:lib/content/blog/articles.ts:tableOfContents`
- `web:lib/content/blog/load.ts:listPublishedSlugsSync`
- `web:lib/utils/formatters.ts:formatViDate`

## verified-at

web@ddf11a4
