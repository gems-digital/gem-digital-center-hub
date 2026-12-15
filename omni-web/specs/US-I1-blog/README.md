# US-I1 — Đọc bài kiến thức về đá trước khi chọn mua
Trạng thái: đã duyệt (PR hub #19)
Epic: I — Blog · PO: chưa gán · Dev: chưa gán · Feature liên quan: chưa có `features/F-*`
Story map: `omni-web/product/story-map.md` (Epic I; US-I2 gộp vào đây, PR story map `docs/us-i1-story-map`) ·
Ranh giới: danh mục, bài liên quan là US-I3; tự xuất bản là US-I4; kế hoạch viết bài SEO là US-E2

## Vấn đề [B] [PO]
Viết từ hiện trạng code và ý của Leonard (2026-12-13): viết bài "cách đo vòng tay", "cách soi ngọc" để kéo khách về.
Chị Lan định mua vòng ngọc, chạm "Kiến thức đá" trên menu để xem cách chọn size thì gặp trang "Không tìm thấy trang
này": menu trỏ `/blog`, trang đó chưa có. Trên web không có nội dung nào ngoài catalog, sitemap chỉ có 2 địa chỉ,
nên người tìm "cách đo size vòng tay" trên Google không có đường nào tới OmniGem.

## Kết quả & cách đo [B] [PO]
Khách đọc được bài kiến thức trên web và từ bài đi tiếp tới sản phẩm hoặc Messenger.
Đo bằng: menu "Kiến thức đá" không còn dẫn tới 404 (e2e) · Google Search Console theo dõi lượt hiển thị của `/blog/*`,
chưa đặt mục tiêu. Lượt đi tiếp từ bài chưa đo được: chưa có analytics (Epic G).

## Không làm [B] [PO]
- Không danh mục, tag, trang lưu trữ theo danh mục, bài liên quan: US-I3.
- Không soạn, xem trước, hẹn giờ, gỡ bài mà không cần dev: US-I4, CMS US-F1. Bài đăng bằng commit vào repo web.
- Không lưu bài ở api hay database (đã chốt 2026-12-13, Leonard).
- Không tìm kiếm trong blog, bình luận, nút chia sẻ, đăng ký nhận bài.
- Không thời gian đọc, ảnh tác giả, dòng giới thiệu tác giả, trang tác giả (Q-I1-2, Q-I1-10).
- Không viết bài theo kế hoạch nội dung: US-E2 (Q-I1-1). Story này chỉ kèm 1–2 bài mẫu. Không nút "Hỏi AI" cuối bài: Epic D.

## Hành vi giữ nguyên [B] [Test] [Dev]
- Địa chỉ không có trang ra 404 có hai lối ra → `web:app/not-found.test.tsx › NotFound › points each CTA at the route it is meant to reach`
- Lối Messenger chung không mang `ref` (BR-CONTACT-02) → `web:lib/config/facebook.test.ts › buildMessengerUrl › builds a bare deep link when there is no product`
- Widget Messenger nổi → `web:components/funnel/ContactFloatingWidget.test.tsx › ContactFloatingWidget › opens a real Messenger thread instead of going nowhere`
- Đường dẫn "Trang chủ / …" sinh BreadcrumbList từ cùng một trail
  → `web:components/layout/Breadcrumb.test.tsx › Breadcrumb › emits BreadcrumbList markup from the same trail it renders`
- Nút tư vấn ở header là link thật → `web:components/layout/Header.test.tsx › Header › exposes the consult CTA as a real link, not a dead button`
- Sitemap vẫn có trang chủ và /collections: chưa có test, giữ bằng AC-I1-07.

## Màn hình [T: có UI] [PO] [Dev]
![Danh sách bài /blog, mobile 390 px (bản nháp trên canvas)](ui/Main.png)
Chi tiết: [ui.md](ui.md) — 6 artboard (4 mobile, 2 desktop), 13 vùng đánh số, canvas
https://claude.ai/artifact/TvYC9bqfo74jibYPLhYbT9 · Dùng lại: `web:components/layout/Breadcrumb.tsx`,
`web:components/ui/Button/Button.variants.ts:buttonVariants`, `web:lib/config/facebook.ts:buildMessengerUrl`

## Rules [B] [PO] [Dev]
| ID | Phát biểu (1 câu, không nhắc UI) | Lý do / nguồn | Trạng thái |
|---|---|---|---|
| BR-BLOG-01 | Chỉ bài đã xuất bản có mặt trong danh sách, trong sitemap và có trang riêng; bài nháp thì không. | PRD cũ US-I1 AC1, US-I4 AC1 (`git show 38c5256:omni-web/prd/PRD.md`) | đề xuất |
| BR-BLOG-02 | Danh sách xếp bài có ngày đăng mới nhất trước. | PRD cũ US-I1 AC1 | đề xuất |
| BR-BLOG-03 | Mỗi bài đã xuất bản có một địa chỉ cố định theo `slug` của nó. | PRD cũ US-E2 AC1 ("URL ổn định"); header đã trỏ `/blog` | đề xuất |
| BR-BLOG-04 | Mỗi bài có lối đi tiếp tới sản phẩm và tới Messenger. | PRD cũ US-I2 AC3; "Không ngõ cụt" (`product/dod.md`) | đề xuất |
| BR-CONTACT-02 | Áp vào cuối bài: lối Messenger là lối chung, không mang `ref` (Q-I1-6). | `omni-web/system/business-rules.md` | có sẵn |
| BR-BLOG-05 | Danh sách và mọi bài đã xuất bản được khai báo cho máy tìm kiếm. | PRD cũ US-I1 AC3, US-E2 AC1; brief: crawler đọc được | đề xuất |
| BR-BLOG-06 | Bài chia sẻ lên mạng xã hội hiện tiêu đề, mô tả và ảnh của chính bài đó. | PRD cũ US-I2 AC4 | đề xuất |
| BR-BLOG-07 | Ngày đăng, ngày cập nhật và tác giả khai báo cho máy tìm kiếm trùng với những gì khách thấy trên trang bài. | Google Search Central: publication-dates, structured-data/article; Q-I1-8 | đề xuất |

## Ví dụ = Acceptance criteria [B] [PO] [Test] [Dev]
Fixture: `cach-do-size-vong-tay` đăng 2026-12-01, cập nhật 2026-12-12, 4 mục cấp 2 · `cach-phan-biet-ngoc-that` đăng
2026-12-10, 2 mục cấp 2 · `ngoc-bich-hop-menh-gi` nháp. Hai bài đầu cũng là 2 bài mẫu ra mắt (Q-I1-1); bài nháp chỉ có trong fixture.

| AC-ID | Rule | Bối cảnh | Đầu vào | Kết quả mong đợi |
|---|---|---|---|---|
| AC-I1-01 | BR-BLOG-02 | 2 bài đã xuất bản | menu "Kiến thức đá" → `/blog` | "cach-phan-biet-ngoc-that" đứng trước "cach-do-size-vong-tay"; mỗi mục có ảnh bìa, tiêu đề, đoạn trích (mô tả của bài), ngày đăng; chạm chỗ nào trên mục cũng mở bài |
| AC-I1-02 | BR-BLOG-01 (âm) | `ngoc-bich-hop-menh-gi` là nháp | `/blog` | không có bài đó |
| AC-I1-03 | BR-BLOG-01 (âm) | như trên | `/blog/ngoc-bich-hop-menh-gi` | "Không tìm thấy trang này", hai lối ra "Về trang chủ", "Xem tất cả sản phẩm"; mã HTTP 404 (Q-I1-5) |
| AC-I1-04 | BR-BLOG-03 | bài đã xuất bản | `/blog/cach-do-size-vong-tay` | trang của bài: đường dẫn "Trang chủ / MSG-BLOG-TITLE / …", tiêu đề, ảnh bìa, ngày đăng và cập nhật (MSG-BLOG-DATE), tác giả "Đội ngũ OmniGem", toàn bộ nội dung |
| AC-I1-05 | BR-BLOG-03 (âm) | không bài nào có slug này | `/blog/khong-ton-tai` | như AC-I1-03 |
| AC-I1-06 | BR-BLOG-04, BR-CONTACT-02 | bài đã xuất bản | cuối `/blog/cach-do-size-vong-tay` | MSG-BLOG-CTA: "Xem sản phẩm" tới `/collections` (tạm thời, Q-I1-4) và "Nhắn tin tư vấn" tới `m.me/<page>` không `ref` |
| AC-I1-07 | BR-BLOG-05 | 2 bài đã xuất bản, 1 nháp | `/sitemap.xml` | có `/blog`, hai bài đã xuất bản; không có `ngoc-bich-hop-menh-gi`; vẫn có `https://omnigem.vn`, `/collections` |
| AC-I1-08 | BR-BLOG-05 | bài đã xuất bản | `/blog/cach-do-size-vong-tay` | tiêu đề "‹tiêu đề bài› \| OmniGem", mô tả lấy từ mô tả của bài, khác mô tả mặc định của site |
| AC-I1-09 | BR-BLOG-06 | bài có ảnh bìa | chia sẻ `/blog/cach-do-size-vong-tay` | thẻ OpenGraph: tiêu đề, mô tả, ảnh bìa của bài, kiểu `article`, url là địa chỉ bài |
| AC-I1-11 | BR-BLOG-07 (âm) | bài không có ngày cập nhật | `/blog/cach-phan-biet-ngoc-that` | chỉ có ngày đăng, không có dòng "cập nhật" |
| AC-I1-12 | BR-BLOG-03 (biên) | 4 mục cấp 2 · 2 mục cấp 2 | hai trang bài | `cach-do-size-vong-tay` có mục lục đầu bài, mỗi dòng nhảy tới mục đó; `cach-phan-biet-ngoc-that` không có mục lục (ngưỡng: từ 3 mục) |
| AC-I1-13 | BR-BLOG-07 | bài có ngày cập nhật | `/blog/cach-do-size-vong-tay` | dữ liệu có cấu trúc `Article`: tiêu đề, ảnh bìa, `datePublished` 2026-12-01, `dateModified` 2026-12-12, tác giả, nhà xuất bản là tổ chức OmniGem; ngày trùng ngày hiện trên trang |
| AC-I1-14 | BR-BLOG-07 (âm) | bài không có ngày cập nhật | `/blog/cach-phan-biet-ngoc-that` | `Article` không có `dateModified` khác `datePublished` |
| AC-I1-10 | BR-BLOG-01 (biên) | không bài nào đã xuất bản | `/blog` | MSG-BLOG-EMPTY, không lỗi build, `/sitemap.xml` vẫn có `/blog` |

## Thông điệp [T: có chữ hiển thị] [PO]
| MSG-ID | Câu chữ (PO duyệt) | Hiện ở đâu |
|---|---|---|
| MSG-BLOG-TITLE | Kiến thức đá | tiêu đề cấp 1 `/blog`, tab trình duyệt, đường dẫn |
| MSG-BLOG-META | Kinh nghiệm chọn, đo size và phân biệt ngọc, đá tự nhiên thật, do OmniGem chia sẻ. | thẻ mô tả `/blog` |
| MSG-BLOG-CTA | Tiêu đề "Tìm món hợp với bạn" · nút "Xem sản phẩm" · nút "Nhắn tin tư vấn" (Messenger) | cuối mỗi bài |
| MSG-BLOG-EMPTY | Bài viết đang được chuẩn bị. Trong lúc chờ, bạn xem sản phẩm của OmniGem nhé. · nút "Xem sản phẩm" | `/blog` khi rỗng |
| MSG-BLOG-DATE | "Đăng ngày 01/12/2026" · "Cập nhật 12/12/2026" (ngày/tháng/năm, giờ Việt Nam) | trang bài, mục trong danh sách |
| MSG-BLOG-TOC | Nội dung bài | đầu bài có từ 3 mục |

## Cách nghiệm thu [B] [PO]
| Mở đâu | Làm gì | Thấy gì |
|---|---|---|
| Trang chủ, trên điện thoại | Mở menu, chạm "Kiến thức đá" | Danh sách bài, bài mới nhất trên cùng |
| `/blog` | Chạm một bài | Trang bài đọc được trọn trên điện thoại; cuối bài có lối xem sản phẩm và nhắn Messenger |
| Zalo hoặc Facebook | Dán địa chỉ một bài | Khung xem trước có tiêu đề, ảnh bìa của bài |
| `omnigem.vn/sitemap.xml` | Tìm "blog" | Có `/blog` và mọi bài đã đăng |

## Câu hỏi mở [B]
| ID | Câu hỏi | Owner | Chặn? | Tạm thời | Trả lời (ngày, ai) |
|---|---|---|---|---|---|
| Q-I1-1 | Ra mắt với những bài nào, bao nhiêu bài, ai viết (vd "cách đo size vòng tay", "cách soi ngọc")? Viết bài thuộc story này hay US-E2? Không có bài thì menu dẫn tới trang rỗng (AC-I1-10). | PO | **Có** | — | 2026-12-13, Leonard: viết bài là US-E2; story này kèm 1–2 bài mẫu |
| Q-I1-2 | Danh sách và trang bài hiện gì: ảnh bìa, đoạn trích, ngày đăng, ngày cập nhật, tác giả, thời gian đọc, mục lục? PRD cũ liệt kê đủ cả, chưa ai chốt. | PO | **Có** | — | 2026-12-15, Leonard: theo đề xuất khảo sát: danh sách = ảnh bìa, tiêu đề, đoạn trích, ngày đăng; trang bài thêm đường dẫn, ngày cập nhật, tác giả và một dòng giới thiệu, mục lục khi từ 3 mục; không thời gian đọc, ảnh tác giả |
| Q-I1-3 | Bao nhiêu bài một trang danh sách thì phân trang? | PO | Không | một trang hiện mọi bài | |
| Q-I1-4 | Lối đi tiếp cuối bài tới `/collections` chung, hay tới bộ lọc, sản phẩm người viết chọn cho từng bài (vd bài đo vòng → `/collections?category=vong-tay`)? | PO | Không | `/collections` chung | |
| Q-I1-5 | Slug sai trả HTTP 404 thật, hay chấp nhận 200 + noindex (soft 404)? Với `cacheComponents: true`, slug không có trong `generateStaticParams` render lúc request và `notFound()` chỉ thêm noindex (`web:node_modules/next/dist/docs/app/api-reference/file-conventions/loading.md`). Cùng gốc với Q-A3a-10. | TL | **Có** | — | 2026-12-15, Leonard: 404 thật; trang "Không tìm thấy" có sẵn. Trang "đang bảo trì" chỉ cho lỗi hệ thống (Q-A3a-5) |
| Q-I1-6 | Lối Messenger cuối bài có mang slug bài làm `ref` để nhân viên biết khách đọc bài nào? Thành rule mới thay BR-CONTACT-02 ở đây. | PO | Không | không `ref` (BR-CONTACT-02) | |
| Q-I1-7 | Ảnh bìa, ảnh trong bài lưu ở Cloudinary như ảnh sản phẩm, hay file trong repo web? | TL | Không | file trong repo, như ảnh hero (`public/images`) | |
| Q-I1-8 | Dữ liệu có cấu trúc `Article` làm ở story này (PRD cũ US-I2 AC2) hay US-E1? | PO + TL | Không | đã trả lời, không cần | 2026-12-15, Leonard: làm ở story này (BR-BLOG-07) |
| Q-I1-10 | Tác giả của bài ghi thế nào: tên người thật hay "Đội ngũ OmniGem"? Dòng giới thiệu là gì? Link "Về OmniGem" chờ `/brand-story` (US-A4, đang tạm gác). | PO | Không | đã trả lời, không cần | 2026-12-15, Leonard: ghi "Đội ngũ OmniGem", không dòng giới thiệu, không link |
| Q-I1-9 | Hai bài mẫu do AI soạn: ai kiểm nội dung (số đo, cách phân biệt ngọc) trước khi lên web? Sai thì mất niềm tin, đúng điều web cần tạo. | PO | Không | AI soạn, PO đọc và duyệt trong PR web trước khi merge | |

Không áp dụng: Luồng — hai trang tĩnh, không bước nào qua người hay hệ khác · Bảng quyết định — rule mới đều một điều kiện · Quyền — trang công khai, không vai trò · Dữ liệu nhập — không form; bài viết bằng file

## Changelog
| Ngày | Đổi gì | PR hub | Ai duyệt |
|---|---|---|---|
