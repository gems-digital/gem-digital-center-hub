# F-blog — Blog kiến thức đá

<!-- feature-id khớp phần "ID" trong INDEX.md -->

## Hành vi hiện tại

US-I1 ship trang bài riêng `/blog/<slug>`, danh sách `/blog` và `sitemap.xml`, đọc
từ các file markdown trong `content/blog/*.md` (hai bài mẫu).

- Một slug không công khai (nháp hoặc không tồn tại) trả thẳng HTTP 404 — trang
  "Không tìm thấy trang này" với hai lối ra — nhờ `proxy.ts` chặn trước khi route
  render, vì `cacheComponents: true` khiến `notFound()` trong trang chỉ còn thêm
  `noindex` chứ không đổi mã trạng thái (quyết định ở `decisions.md` PR1).
- Một bài đã xuất bản hiện: breadcrumb "Trang chủ / Kiến thức đá / <tên bài>", tiêu
  đề, ngày đăng (và ngày cập nhật nếu có), tác giả "Đội ngũ OmniGem", ảnh bìa, mục
  lục (khi có từ 3 mục cấp 2), thân bài, khối cuối bài dẫn tới sản phẩm và
  Messenger.
- Trang bài khai `<title>`, mô tả, canonical và OpenGraph (kiểu `article`, ảnh bìa
  riêng) lấy từ frontmatter của bài, không dùng mô tả mặc định của site.
- Dữ liệu có cấu trúc `Article` (JSON-LD) đi kèm mỗi bài, cùng ngày và tác giả với
  những gì trang in ra; `datePublished`/`dateModified` ghi giờ và múi giờ Việt
  Nam (`YYYY-MM-DDT00:00:00+07:00`), vì Google Rich Results Test báo ngày trần
  (không giờ, không múi giờ) là không hợp lệ.
- `/blog` liệt kê mọi bài đã xuất bản, mới nhất trước (bài cùng ngày đăng thì xếp
  theo slug); mỗi thẻ có ảnh bìa, ngày đăng, tiêu đề, đoạn trích (mô tả của bài),
  chạm bất kỳ đâu trên thẻ cũng mở bài. Không bài nào đã xuất bản thì hiện trạng
  thái rỗng thay vì danh sách trống.
- `sitemap.xml` có `/blog` (kể cả khi chưa bài nào xuất bản) và địa chỉ của mọi
  bài đã xuất bản, bên cạnh trang chủ và `/collections`; không có bài nháp.
- Menu "Kiến thức đá" (`components/layout/Header.tsx`) trỏ `/blog` và từ nay luôn
  tới danh sách, không còn 404.

## Luật nghiệp vụ

- BR-BLOG-01, BR-BLOG-02, BR-BLOG-03, BR-BLOG-04, BR-BLOG-05, BR-BLOG-06,
  BR-BLOG-07 — xem `omni-web/system/business-rules.md` vùng BLOG.
- BR-CONTACT-02 áp dụng ở khối cuối bài: lối Messenger không mang `ref`.
- Danh sách không phân trang: một trang hiện mọi bài (Q-I1-3, chưa chốt ngưỡng).

## Thông điệp đang hiển thị

| MSG-ID | câu chữ | ở đâu |
|---|---|---|
| MSG-BLOG-TITLE | Kiến thức đá | breadcrumb trỏ `/blog` trên trang bài; tiêu đề cấp 1, tab trình duyệt và breadcrumb của `/blog` |
| MSG-BLOG-META | Kinh nghiệm chọn, đo size và phân biệt ngọc, đá tự nhiên thật, do OmniGem chia sẻ. | thẻ mô tả `/blog` |
| MSG-BLOG-CTA | "Tìm món hợp với bạn" · "Xem sản phẩm" · "Nhắn tin tư vấn" | khối cuối mỗi bài |
| MSG-BLOG-EMPTY | Bài viết đang được chuẩn bị. Trong lúc chờ, bạn xem sản phẩm của OmniGem nhé. · nút "Xem sản phẩm" | `/blog` khi chưa bài nào xuất bản |
| MSG-BLOG-DATE | "Đăng ngày 01/12/2026" · " · Cập nhật 12/12/2026" | dòng ngày đầu bài, dòng ngày trên mỗi thẻ danh sách |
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
- `web:app/(marketing)/blog/page.test.tsx › AC-I1-01: lists published articles newest first, each card linking to its article`
- `web:app/(marketing)/blog/page.test.tsx › AC-I1-02: leaves a draft out of the list`
- `web:app/(marketing)/blog/page.test.tsx › AC-I1-10: offers the way to products when no article is published`
- `web:app/sitemap.test.ts › AC-I1-07: lists /blog and every published article, no draft`
- `web:lib/content/blog/articles.test.ts › sortNewestFirst › puts the newest publication date first (BR-BLOG-02)`
- `web:e2e/blog.spec.ts › the menu leads to the list, and a tap anywhere on a card opens the article`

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
- Bài cùng ngày đăng xếp theo slug (`sortNewestFirst`), không theo thứ tự file hệ
  thống liệt kê: kết quả không phụ thuộc vào cách `readdir` trả về.
- `sitemap.xml` không đặt `lastModified` cho bất cứ mục nào: đọc giờ hiện tại lúc
  prerender không ổn định dưới `cacheComponents`; một `updatedAt` thật sẽ tới từ
  `omnigem-api` sau (US khác, chưa định).
- Danh sách không phân trang (chưa chốt ngưỡng, Q-I1-3): một trang hiện mọi bài.

## Lệch so với dự định

- `ArticleJsonLd` đặt ở `components/seo/` thay vì `components/blog/` như
  `plan.md` bước 7 dự kiến, theo quy ước repo đặt JSON-LD cạnh nhau
  (`BreadcrumbJsonLd`) — quyết định lúc review, `decisions.md`.
- Hai bài mẫu sống đang có cùng `publishedAt` 2026-12-15 (`content/blog/*.md`):
  thứ tự hiện tại trên `/blog` là theo tie-break slug
  (`cach-do-size-vong-tay` trước `cach-phan-biet-ngoc-that`), không phải theo
  ngày khác nhau như fixture của test dùng — PO cần biết lúc nghiệm thu
  (`decisions.md` PR2) nếu muốn thứ tự khác, bằng cách sửa ngày trong frontmatter.

## Tham chiếu code

- `web:proxy.ts:proxy`
- `web:app/(marketing)/blog/[slug]/page.tsx:ArticlePage`
- `web:components/blog/ArticleBody.tsx:ArticleBody`
- `web:components/seo/ArticleJsonLd.tsx:ArticleJsonLd`
- `web:lib/content/blog/articles.ts:isPublished`
- `web:lib/content/blog/articles.ts:findPublished`
- `web:lib/content/blog/articles.ts:tableOfContents`
- `web:lib/content/blog/load.ts:listPublishedSlugsSync`
- `web:lib/content/blog/cached.ts:getPublishedArticles`
- `web:lib/content/blog/articles.ts:sortNewestFirst`
- `web:lib/utils/formatters.ts:formatViDate`
- `web:lib/utils/formatters.ts:toVnStartOfDay`
- `web:app/(marketing)/blog/page.tsx:BlogPage`
- `web:components/blog/ArticleCard.tsx:ArticleCard`
- `web:app/sitemap.ts:sitemap`

## verified-at

web@b6016d3
