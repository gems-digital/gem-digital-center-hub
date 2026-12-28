# Business rules — hiện trạng

Danh mục rule nghiệp vụ **đang chạy trong code hôm nay** (as-built), không phải ý định. Mỗi rule có: ID, một câu
phát biểu không nhắc UI, lý do / nguồn, chỗ hiện thực (`repo:path:symbol`) và test đang giữ nó (`file › tên test`).

- **Chỉ đổi qua hub gate** (`/omni-gem-sdlc:hub-update`, PR hub có người duyệt). Rule mới nằm ở README của spec với
  trạng thái `đề xuất`; chỉ chuyển vào đây **sau khi ship**, kèm test. Spec trích rule có sẵn bằng ID, trạng thái
  `có sẵn`, không chép lại câu.
- Code và test là nguồn chân lý: file này lệch code thì **nêu trong PR hub** để TL/PO quyết sửa rule hay mở issue sửa
  code; scribe không tự sửa phát biểu rule có sẵn.
- Rule bỏ không xoá: chuyển nguyên dòng (giữ ID, giữ **Đối chiếu**) xuống bảng `## Đã bỏ` cuối file, cột cuối ghi
  `bỏ vì <lý do>` hoặc `thay bởi <BR mới> (<US-…>)`. Vùng mới thêm **trên** `## Đã bỏ`.
- Rule mới thay rule cũ: ô Lý do / nguồn của rule `đề xuất` trong README spec ghi token `[thay BR-<VÙNG>-nn]`; rule cũ
  xuống `## Đã bỏ` trong chính PR hub chuyển rule mới vào (khi rule mới ship).
- ID `BR-<VÙNG>-nn` không tái sử dụng, kể cả ID dưới `## Đã bỏ` (`omni-web/specs/_templates/README.md`, mục ID và
  truy vết).
- Cột **Đối chiếu** là mốc theo từng dòng (`web@<sha> · api@<sha>`, chỉ repo mà dòng trích): `hub-scribe` ghi khi chuyển
  rule vào, `omni-task drift` dùng nó để biết code ở dòng đó đổi từ khi đối chiếu chưa. Tên field theo
  `web:docs/glossary.md`.

Vùng: **CAT** catalog công khai · **FIL** lọc /collections · **SORT** thứ tự · **PRICE** giá · **DETAIL** chi
tiết sản phẩm · **CONTACT** lối liên hệ · **BLOG** kiến thức đá · **CHAT** hỏi AI · **SELLER** thông tin hộ kinh
doanh · **PRIVACY** chính sách quyền riêng tư.

## CAT — catalog công khai

| ID | Phát biểu | Lý do / nguồn | Hiện thực | Test giữ | Đối chiếu |
|---|---|---|---|---|---|
| BR-CAT-01 | Sản phẩm có `published = false` không bao giờ có mặt trong dữ liệu công khai, kể cả trong số đếm của loại. | Bản nháp chưa sẵn sàng bán; `schema.prisma` (`published`) | `api:src/modules/content/catalog/products/products.repository.ts:ProductsRepository` · `api:src/modules/content/catalog/collections/collections.repository.ts:CollectionsRepository` | `api:test/products.public.e2e-spec.ts › never returns unpublished products` · `api:test/collections.public.e2e-spec.ts › counts only published products` | `api@0e3fa5f` |
| BR-CAT-02 | Một loại có `published = false` được coi như không có loại: sản phẩm của nó vẫn công khai nhưng không mang loại đó. | Ẩn một loại phải ẩn nó ở mọi nơi, nếu không sản phẩm mang nhãn loại mà không lọc ra được | `api:src/modules/content/catalog/products/products.mapper.ts:toCollectionRef` | `api:src/modules/content/catalog/products/products.mapper.spec.ts › hides the category of an unpublished collection` | `api@0e3fa5f` |
| BR-CAT-03 | Nhóm sản phẩm nổi bật chỉ gồm sản phẩm đã publish **và** có `featured = true`. | US-A1 | `api:src/modules/content/catalog/products/products.repository.ts:findFeatured` | `api:test/products.public.e2e-spec.ts › never returns unpublished or non-featured products` · `web:lib/content/mock-adapter.test.ts › filters on featured rather than slicing the catalog` | `web@793bcd3` · `api@0e3fa5f` |

## FIL — lọc /collections

Lọc chạy ở web trên toàn bộ catalog đã tải (`getCachedCatalog`); api có bộ lọc loại riêng, cùng luật, cho các nơi
gọi theo `?collection=`.

| ID | Phát biểu | Lý do / nguồn | Hiện thực | Test giữ | Đối chiếu |
|---|---|---|---|---|---|
| BR-FIL-01 | Kết quả lọc là **giao** của loại, mệnh và khung giá; tiêu chí vắng hoặc để trống không giới hạn gì. | US-A2 AC1, AC2 | `web:lib/content/collection-filter.ts:filterProducts` | `web:lib/content/collection-filter.test.ts › intersects the two filters rather than unioning them` · `web:lib/content/collection-filter.test.ts › returns the whole catalog, in order, when neither filter is set` · `web:lib/content/collection-filter.test.ts › filterProducts, by budget › intersects with the other two filters` | `web@793bcd3` |
| BR-FIL-02 | Giá trị lọc không khớp loại, mệnh hay khung giá nào cho danh sách **rỗng**, không bao giờ cho toàn bộ catalog. | Lọc "mở" khi sai khiến khách tưởng bộ lọc hỏng; US-A2 AC3 | `web:lib/content/collection-filter.ts:filterProducts` · `api:src/modules/content/catalog/products/dto/products-query.dto.ts:toCollectionFilter` | `web:lib/content/collection-filter.test.ts › fails closed on a filter nothing can match, instead of showing everything` · `web:lib/content/collection-filter.test.ts › fails closed on a band that does not exist` · `api:test/products.public.e2e-spec.ts › returns an empty list for an unknown collection` | `web@793bcd3` · `api@0e3fa5f` |
| BR-FIL-03 | Giá trị lọc so khớp sau khi bỏ khoảng trắng hai đầu và không phân biệt hoa thường. | Link chia sẻ / gõ tay vẫn đúng; web và api phải cùng một cách | `web:lib/content/collection-filter.ts:normalizeCollectionSlug` · `api:src/modules/content/catalog/products/dto/products-query.dto.ts:toCollectionFilter` | `web:lib/content/collection-filter.test.ts › trims and lowercases, like the API's own query DTO` · `api:src/modules/content/catalog/products/dto/products-query.dto.spec.ts › accepts a well-formed slug, trimmed and lowercased` | `web@793bcd3` · `api@0e3fa5f` |
| BR-FIL-04 | Khung giá tính **cả hai đầu** (`minVnd ≤ priceVnd ≤ maxVnd`); hai khung kề nhau không chung biên. | Đọc đúng như nhãn ("500k – 1 triệu" gồm 1.000.000₫); một giá chỉ thuộc một khung | `web:lib/content/budgets.ts:BUDGET_BANDS` · `web:lib/content/collection-filter.ts:inBand` | `web:lib/content/collection-filter.test.ts › reads a band's lower bound as inclusive too` · `web:lib/content/collection-filter.test.ts › reads a band's upper bound as inclusive, the way its label does` | `web@793bcd3` |
| BR-FIL-05 | Sản phẩm không công bố giá (xem BR-PRICE-01) không thuộc khung giá nào. | Lọc theo ngân sách không được trả lời bằng "liên hệ để biết giá", và không được lộ khoảng giá đang giấu | `web:lib/content/collection-filter.ts:inBand` | `web:lib/content/collection-filter.test.ts › puts a product with no price in no band at all` · `web:lib/content/collection-filter.test.ts › excludes a product that withholds its price even though it has one` | `web@793bcd3` |
| BR-FIL-06 | Sản phẩm không thuộc loại nào chỉ xuất hiện khi không lọc theo loại ("Tất cả"), và không được tính vào số đếm của loại nào. | `collection` nullable: sản phẩm nháp, chưa gán loại (`schema.prisma`) | `web:lib/content/collection-filter.ts:filterProducts` · `web:lib/content/collection-filter.ts:countByCategory` | `web:lib/content/collection-filter.test.ts › excludes a product with no category from every category filter` · `web:lib/content/collection-filter.test.ts › leaves a product with no category out, since it counts under Tất cả` | `web@793bcd3` |

Khung giá hiện có (`BUDGET_BANDS`): `duoi-500k` 0–499.999 · `500k-1tr` 500.000–1.000.000 · `1-3tr`
1.000.001–3.000.000 · `3-5tr` 3.000.001–5.000.000 (VND). Trên 5 triệu chỉ thấy khi không lọc ngân sách.

## SORT — thứ tự

| ID | Phát biểu | Lý do / nguồn | Hiện thực | Test giữ | Đối chiếu |
|---|---|---|---|---|---|
| BR-SORT-01 | Thứ tự mặc định là thứ tự do người quản lý xếp: `sortOrder` tăng dần, cùng `sortOrder` thì mới tạo trước. | Catalog được giám tuyển; web không tự sắp lại | `api:src/modules/content/catalog/products/products.repository.ts:ProductsRepository` · `web:lib/content/product-sort.ts:sortProducts` | `web:lib/content/product-sort.test.ts › leaves the curated order alone for the default` · `api:test/products.public.e2e-spec.ts › honours limit and keeps the curated sortOrder` | `web@793bcd3` · `api@0e3fa5f` |
| BR-SORT-02 | Khi sắp theo giá, sản phẩm không công bố giá luôn đứng cuối ở cả hai chiều, giữ thứ tự mặc định giữa chúng. | Không mở đầu "giá thấp → cao" bằng sản phẩm không có giá | `web:lib/content/product-sort.ts:sortProducts` | `web:lib/content/product-sort.test.ts › keeps a product with no price last in both directions` · `web:lib/content/product-sort.test.ts › keeps the curated order among equal prices` | `web@793bcd3` |
| BR-SORT-03 | Kiểu sắp xếp không nhận ra được thay bằng thứ tự mặc định (khác lọc: không trả rỗng). | Không có "không sản phẩm nào khớp thứ tự này" | `web:lib/content/product-sort.ts:normalizeSortSlug` | `web:lib/content/product-sort.test.ts › falls back to the curated order, rather than failing closed` | `web@793bcd3` |

## PRICE — giá

| ID | Phát biểu | Lý do / nguồn | Hiện thực | Test giữ | Đối chiếu |
|---|---|---|---|---|---|
| BR-PRICE-01 | Giá chỉ được công bố khi `contactForPrice` không phải `true` **và** `priceVnd` có số; mọi trường hợp khác hiện "Liên hệ để biết giá". | ADR-002 (giá có thể giấu theo từng sản phẩm) | `web:lib/utils/formatters.ts:priceLabel` | `web:components/product/ProductCard.test.tsx › shows the formatted price when the product has one` · `web:components/product/ProductCard.test.tsx › falls back to the contact label when there is no price` · `web:components/product/ProductCard.test.tsx › honours contactForPrice even when a price exists` | `web@65c7acc` |

### [Bảng quyết định] BR-PRICE-01
**Câu hỏi:** Tổ hợp `contactForPrice` × `priceVnd` nào thì công bố giá?

| Điều kiện ↓ / Cột → | R1 | R2 | R3 |
|---|---|---|---|
| `contactForPrice` | `true` | `false` hoặc `null` | `false` hoặc `null` |
| `priceVnd` | bất kỳ | `null` | có số |
| **Kết quả** | "Liên hệ để biết giá" | "Liên hệ để biết giá" | giá VND (vd `890.000₫`) |

Chưa có trong code: ngưỡng `SiteConfig` cho `contactForPrice = null` (ADR-002) — hôm nay `null` xử lý như `false`.
Khoảng trống test: BR-PRICE-01 chỉ được giữ qua component, chưa có test trực tiếp cho `priceLabel`.

## DETAIL — chi tiết sản phẩm

Chỉ phần api của US-A3a (PR 1/5) đã ship; BR-DETAIL-01/04/06/07 còn ở spec (`đề xuất`), chưa có AC test
chạy trong PR này nên chưa chuyển vào đây — xem `omni-web/features/F-product-detail.md`.

| ID | Phát biểu | Lý do / nguồn | Hiện thực | Test giữ | Đối chiếu |
|---|---|---|---|---|---|
| BR-DETAIL-02 | Trang chi tiết cho biết loại đá, loại sản phẩm, màu sắc, tình trạng kiểm định và số đo theo loại sản phẩm — Vòng tay: bản rộng, độ dày, ni tay · Dây hạt: kích thước hạt, số hạt, chiều dài, kiểu đeo · Nhẫn: ni nhẫn, bản rộng, độ dày · Mặt dây: dài, rộng, trọng lượng. | Story map US-A3a; PO 2026-12-15, 16, 17; US-A3a | `api:src/modules/content/catalog/products/products.mapper.ts:toProductDetail` | `api:test/products.public.e2e-spec.ts › AC-A3a-08: carries the bracelet measurements the detail page prints` · `api:test/products.public.e2e-spec.ts › AC-A3a-14: carries the bead-strand measurements and no wrist size` | `api@77bc882` |
| BR-DETAIL-03 | Sản phẩm có giấy kiểm định cho biết số giấy và trung tâm cấp; sản phẩm không có giấy nói rõ là không kèm giấy. | Story map US-A3a; PO 2026-12-15; US-A3a | `api:src/modules/content/catalog/products/products.mapper.ts:toProductDetail` | `api:test/products.public.e2e-spec.ts › AC-A3a-09: reports the certificate number and lab, or neither` | `api@77bc882` |
| BR-DETAIL-05 | Sản phẩm không kèm giấy kiểm định được cho khách biết là có thể kiểm định theo yêu cầu và phụ phí tính riêng. | PO 2026-12-16; US-A3a | `api:src/modules/content/catalog/products/products.mapper.ts:toProductDetail` | `api:test/products.public.e2e-spec.ts › AC-A3a-09: reports the certificate number and lab, or neither` | `api@77bc882` |

Ghi chú: BR-DETAIL-05 phần "cho khách biết" (câu MSG-CERT-ONDEMAND) chưa có ở trang web (PR 5, chưa
code) — api mới trả `hasCertification: false` để web hiển thị câu đó khi được build.

## CONTACT — lối liên hệ (Messenger, ADR-002)

| ID | Phát biểu | Lý do / nguồn | Hiện thực | Test giữ | Đối chiếu |
|---|---|---|---|---|---|
| BR-CONTACT-01 | Lối liên hệ đặt trong ngữ cảnh một sản phẩm mang mã sản phẩm (`code`) làm `ref`. | ADR-002; nhân viên biết khách hỏi sản phẩm nào | `web:lib/config/facebook.ts:buildMessengerUrl` | `web:lib/config/facebook.test.ts › carries the product code as ref (US-B1)` · `web:lib/config/facebook.test.ts › encodes a space as %20, not +` | `web@99a72bf` |
| BR-CONTACT-02 | Lối liên hệ chung, không gắn ngữ cảnh, không mang `ref`. | ADR-002 | `web:app/layout.tsx:RootLayout` · `web:lib/config/facebook.ts:buildMessengerUrl` | `web:components/funnel/ContactFloatingWidget.test.tsx › opens a real Messenger thread instead of going nowhere` · `web:lib/config/facebook.test.ts › builds a bare deep link when there is no product` · `web:lib/config/facebook.test.ts › omits ref rather than sending an empty one` | `web@99a72bf` |
| BR-CONTACT-05 | Lối liên hệ từ một kết quả lọc rỗng mang tiêu chí lọc làm `ref`, chỉ gồm ký tự Meta cho phép. | US-A2 AC3; "Không ngõ cụt" (`product/dod.md`) | `web:components/collections/EmptyStateFunnel.tsx:EmptyStateFunnel` · `web:lib/config/facebook.ts:toMessengerRef` | `web:components/collections/CollectionsBoard.test.tsx › offers Messenger and a way back instead of an empty grid` · `web:lib/config/facebook.test.ts › folds Vietnamese prose into the charset Meta documents for ref` | `web@99a72bf` |
| BR-CONTACT-06 | Lối liên hệ từ khung Hỏi AI mang `ref` = `hoi-ai`. | Nhân viên biết khách đến từ bot, như BR-CONTACT-05; Q-D2-5. Meta chỉ chuyển `ref` cho hội thoại mới | `web:lib/config/facebook.ts:buildContactUrls` | `web:lib/config/facebook.test.ts › CHAT_MESSENGER_REF › AC-D2-08: builds the chat Messenger link with ref=hoi-ai` · `web:lib/config/facebook.test.ts › buildContactUrls › AC-D2-08: gives the floating button the bare link and the chat its ref=hoi-ai link` · `web:components/funnel/ContactFloatingWidget.test.tsx › AC-D2-08: keeps the floating Messenger button without ref` · `api:test/chat.pii.e2e-spec.ts › AC-D2-07: answers 503 when the model fails or exceeds the timeout` | `web@99a72bf` · `api@47cd203` |

- BR-CONTACT-01 mới có ở hàm: hôm nay **chưa** nơi nào gọi kèm mã (trang chi tiết là US-A3a, nút là US-B1).
- BR-CONTACT-03, 04 đã được spec US-B1 dùng cho rule `đề xuất` (chưa ship) nên bỏ trống ở đây.
- Meta chỉ chuyển `ref` vào inbox cho hội thoại **mới**: `ref` là gợi ý cho nhân viên, không phải lời hứa với khách.

## BLOG — kiến thức đá

| ID | Phát biểu | Lý do / nguồn | Hiện thực | Test giữ | Đối chiếu |
|---|---|---|---|---|---|
| BR-BLOG-01 | Chỉ bài đã xuất bản có mặt trong danh sách, trong sitemap và có trang riêng; bài nháp thì không. | PRD cũ US-I1 AC1, US-I4 AC1; US-I1 | `web:proxy.ts:proxy` · `web:lib/content/blog/articles.ts:isPublished` · `web:lib/content/blog/cached.ts:getPublishedArticles` | `web:proxy.test.ts › AC-I1-03: answers 404 for a draft article` · `web:app/(marketing)/blog/page.test.tsx › AC-I1-02: leaves a draft out of the list` · `web:app/sitemap.test.ts › AC-I1-07: lists /blog and every published article, no draft` | `web@99a72bf` |
| BR-BLOG-02 | Danh sách xếp bài có ngày đăng mới nhất trước. | PRD cũ US-I1 AC1; US-I1 | `web:lib/content/blog/articles.ts:sortNewestFirst` | `web:lib/content/blog/articles.test.ts › sortNewestFirst › puts the newest publication date first (BR-BLOG-02)` · `web:app/(marketing)/blog/page.test.tsx › AC-I1-01: lists published articles newest first, each card linking to its article` | `web@4068e72` |
| BR-BLOG-03 | Mỗi bài đã xuất bản có một địa chỉ cố định theo `slug` của nó. | PRD cũ US-E2 AC1 ("URL ổn định"); header đã trỏ `/blog`; US-I1 | `web:app/(marketing)/blog/[slug]/page.tsx:ArticlePage` · `web:lib/content/blog/articles.ts:findPublished` | `web:app/(marketing)/blog/[slug]/page.test.tsx › AC-I1-04: renders the article with trail, dates, author, cover and body` · `web:components/blog/ArticleBody.test.tsx › AC-I1-12: shows a table of contents only from three sections up` · `web:e2e/blog.spec.ts › AC-I1-05: an unknown article slug returns a real 404` | `web@2735048` |
| BR-BLOG-04 | Mỗi bài có lối đi tiếp tới sản phẩm và tới Messenger. | PRD cũ US-I2 AC3; "Không ngõ cụt" (`product/dod.md`); US-I1 | `web:app/(marketing)/blog/[slug]/page.tsx:ArticlePage` | `web:app/(marketing)/blog/[slug]/page.test.tsx › AC-I1-06: ends with links to /collections and a Messenger thread without ref` | `web@ddf11a4` |
| BR-BLOG-05 | Danh sách và mọi bài đã xuất bản được khai báo cho máy tìm kiếm. | PRD cũ US-I1 AC3, US-E2 AC1; brief: crawler đọc được; US-I1 | `web:app/(marketing)/blog/[slug]/page.tsx:generateMetadata` · `web:app/sitemap.ts:sitemap` | `web:app/(marketing)/blog/[slug]/page.test.tsx › AC-I1-08: takes its title and description from the article` · `web:app/sitemap.test.ts › AC-I1-07: lists /blog and every published article, no draft` | `web@99a72bf` |
| BR-BLOG-06 | Bài chia sẻ lên mạng xã hội hiện tiêu đề, mô tả và ảnh của chính bài đó. | PRD cũ US-I2 AC4; US-I1 | `web:app/(marketing)/blog/[slug]/page.tsx:generateMetadata` | `web:app/(marketing)/blog/[slug]/page.test.tsx › AC-I1-09: shares with the article's own OpenGraph image, type and url` | `web@ddf11a4` |
| BR-BLOG-07 | Ngày đăng, ngày cập nhật và tác giả khai báo cho máy tìm kiếm trùng với những gì khách thấy trên trang bài. | Google Search Central: publication-dates, structured-data/article; Q-I1-8; US-I1 | `web:components/seo/ArticleJsonLd.tsx:ArticleJsonLd` | `web:app/(marketing)/blog/[slug]/page.test.tsx › AC-I1-11: shows no updated line when the article was never updated` · `web:components/seo/ArticleJsonLd.test.tsx › AC-I1-13: describes the article with the dates and author shown on the page` · `web:components/seo/ArticleJsonLd.test.tsx › AC-I1-14: gives no later dateModified for an article never updated` | `web@65c7acc` |

## CHAT — hỏi AI

US-D2 ship đủ ba PR (api `/pii/chat`, web BFF `/api/chat`, khung chat `AskAiPanel` ở web).

| ID | Phát biểu | Lý do / nguồn | Hiện thực | Test giữ | Đối chiếu |
|---|---|---|---|---|---|
| BR-CHAT-01 | Bot chỉ trả lời các chủ đề có trong bộ câu trả lời đã duyệt (MSG-CHAT-FAQ); câu hỏi ngoài các chủ đề đó nhận MSG-CHAT-OUT-OF-SCOPE. | Story map Epic D "trả lời FAQ niềm tin"; PRD cũ US-D2; US-D2 | `api:src/modules/pii/chat/chat-prompt.ts:buildChatPrompt` · `api:src/modules/pii/chat/chat-reply.ts:toChatResponse` | `api:src/modules/pii/chat/chat-faq.spec.ts › AC-D2-02: the certification item never claims every piece has a certificate` · `api:src/modules/pii/chat/chat-prompt.spec.ts › AC-D2-01: gives the model every MSG-CHAT-FAQ item and nothing else` · `api:src/modules/pii/chat/chat-reply.spec.ts › AC-D2-03: maps an out-of-scope reply to kind out_of_scope without model text` · `api:src/modules/pii/chat/chat-reply.spec.ts › AC-D2-04: drops whatever the model wrote, a price included, when the reply is out of scope` | `api@d77fd68` |
| BR-CHAT-02 | Bot không nêu cam kết nào ngoài các cam kết có trong MSG-CHAT-FAQ. | PRD cũ US-D2 AC1: cam kết nhất quán giữa Fanpage, chatbot và web; Q-D2-2; US-D2 | `api:src/modules/pii/chat/chat-prompt.ts:buildChatPrompt` | `api:src/modules/pii/chat/chat-prompt.spec.ts › AC-D2-05: forbids promises beyond MSG-CHAT-FAQ` · `api:test/chat.pii.e2e-spec.ts › AC-D2-06: answers out_of_scope when the model flags a discount question` | `api@d77fd68` |
| BR-CHAT-03 | Mọi phản hồi của bot, kể cả khi bot không trả lời được, đi kèm lối liên hệ người thật. | Story map Epic D "luôn có lối chuyển sang người thật"; `product/dod.md` "Không ngõ cụt" | `web:components/funnel/AskAiPanel.tsx:AskAiPanel` | `web:components/funnel/AskAiPanel.test.tsx › AC-D2-07: shows MSG-CHAT-ERROR with a Messenger link carrying ref=hoi-ai` · `web:app/api/chat/route.test.ts › AC-D2-07: answers kind error when the api fails or times out` · `api:test/chat.pii.e2e-spec.ts › AC-D2-07: answers 503 when the model fails or exceeds the timeout` | `web@99a72bf` · `api@47cd203` |
| BR-CHAT-04 | Mỗi khách hỏi tối đa 5 câu trong một ngày; quá thì nhận MSG-CHAT-LIMIT. | Mỗi câu hỏi tốn phí dịch vụ AI; ADR-001: trần chi phí thấp; Q-D2-4 (số tạm, cân đối lại theo chi phí); US-D2 | `web:lib/chat/quota.ts` · `web:app/api/chat/route.ts:POST` | `web:lib/chat/quota.test.ts › AC-D2-10: allows the fifth question of the day and refuses the sixth` · `web:app/api/chat/route.test.ts › AC-D2-10: answers kind limit on the sixth question without calling the api` | `web@99a72bf` |
| BR-CHAT-05 | Web và api không lưu nội dung khách gõ vào khung chat. | Brief: nội dung chat là dữ liệu cá nhân (Nghị định 13/2023); Q-D2-1 | `web:components/funnel/AskAiPanel.tsx:AskAiPanel` · `api:src/modules/pii/chat/chat-reply.ts:toChatResponse` | `web:components/funnel/AskAiPanel.test.tsx › AC-D2-09: shows MSG-CHAT-CALLBACK with the Messenger button` · `api:src/modules/pii/chat/chat-reply.spec.ts › AC-D2-09: maps a callback reply to kind callback without model text` · `web:app/api/chat/route.test.ts › logs nothing, on success or failure` | `web@99a72bf` · `api@47cd203` |
| BR-CHAT-06 | Khách muốn được liên hệ lại nhận MSG-CHAT-CALLBACK. | Q-D2-1; lead là US-C1, US-D3 (Q-D2-8); US-D2 | `api:src/modules/pii/chat/chat-reply.ts:toChatResponse` | `api:src/modules/pii/chat/chat-reply.spec.ts › AC-D2-09: maps a callback reply to kind callback without model text` | `api@d77fd68` |

## SELLER — thông tin hộ kinh doanh

| ID | Phát biểu | Lý do / nguồn | Hiện thực | Test giữ | Đối chiếu |
|---|---|---|---|---|---|
| BR-SELLER-01 | Mọi trang công khai tên, địa chỉ, mã số thuế, số, ngày và nơi cấp đăng ký kinh doanh, và cách liên hệ của hộ kinh doanh bán hàng. | Luật TMĐT 122/2025 Đ11; NĐ 248/2026 Đ4; Q-H1-11; US-H1 | `web:lib/config/seller.ts:sellerInfo` · `web:components/layout/Footer.tsx:Footer` · `web:lib/config/deploy-check.ts:deployConfigProblems` · `web:instrumentation.ts:register` | `web:components/layout/Footer.test.tsx › AC-H1-08: shows the household business name, tax id, registration, address, phone and email` · `web:instrumentation.test.ts › AC-H1-10: exits when production starts without the seller details` · `web:lib/config/deploy-check.test.ts › AC-H1-10: fails in production when a seller variable is missing, names it` · `web:lib/config/deploy-check.test.ts › AC-H1-10: fails when production starts a bundle built for staging` · `web:lib/config/env.test.ts › AC-H1-10: refuses to load in production when a seller variable is missing` | `web@99a72bf` |

- Giá trị là cấu hình hộ kinh doanh qua env (`SELLER_NAME`, `SELLER_TAX_ID`, `SELLER_REG_NO`, `SELLER_REG_DATE`,
  `SELLER_REG_PLACE`, `SELLER_ADDRESS`, `SELLER_PHONE`, `SELLER_EMAIL`), điền khi release; thiếu một biến thì hiện
  chữ giữ chỗ `[…]` (`web:lib/config/seller.ts:SELLER_VARS`) ở `DEPLOY_ENV` khác `production`, và chặn build/start
  khi `DEPLOY_ENV=production` (xem `omni-web/system/context.md`).
- Trang chính sách quyền riêng tư nêu lại cùng khối này ở mục 1, xem BR-PRIVACY-02 (vùng PRIVACY, đã ship).

## PRIVACY — chính sách quyền riêng tư

| ID | Phát biểu | Lý do / nguồn | Hiện thực | Test giữ | Đối chiếu |
|---|---|---|---|---|---|
| BR-PRIVACY-01 | Chính sách quyền riêng tư công khai, mở được từ mọi trang và từ mọi nơi thu hoặc gửi đi dữ liệu cá nhân. | PRD cũ US-H1 AC1; Luật 91/2025 Đ9 k2; US-H1 | `web:components/layout/Footer.tsx:Footer` · `web:components/funnel/AskAiPanel.tsx:AskAiPanel` | `web:components/layout/Footer.test.tsx › AC-H1-01: links Chính sách quyền riêng tư to /chinh-sach-quyen-rieng-tu` · `web:components/funnel/AskAiPanel.test.tsx › AC-H1-02: links the privacy policy under the data notice, in a new tab` | `web@efb2791` |
| BR-PRIVACY-02 | Chính sách nêu dữ liệu nào được thu, để làm gì, bên nào nhận, giữ bao lâu, liên hệ ai, và việc xử lý diễn ra ngoài Việt Nam nếu có. | PRD cũ US-H1 AC2; NĐ 356/2025; báo cáo pháp lý mục 3; US-H1 | `web:lib/content/legal/policy.ts:readPrivacyPolicy` · `web:app/(marketing)/chinh-sach-quyen-rieng-tu/page.tsx:PrivacyPolicyPage` | `web:lib/content/legal/policy.test.ts › AC-H1-03: names Contabo in Singapore, Meta, the filter criteria and the 30-day Messenger retention` · `web:app/(marketing)/chinh-sach-quyen-rieng-tu/page.test.tsx › AC-H1-09: sections 1, 5, 6 and 7 carry the seller details, retention and the 2-working-day reply` | `web@efb2791` |
| BR-PRIVACY-03 | Mỗi bản chính sách có mã phiên bản và ngày hiệu lực; biết được khách đã thấy bản nào (vế sau làm ở US-H2). | PRD cũ US-H2 AC1; ADR-001 `privacy_policy_version`; US-H1 | `web:lib/content/legal/policy.ts:toPrivacyPolicy` · `web:app/(marketing)/chinh-sach-quyen-rieng-tu/page.tsx:PrivacyPolicyPage` | `web:app/(marketing)/chinh-sach-quyen-rieng-tu/page.test.tsx › AC-H1-04: shows the version and the effective date` | `web@efb2791` |
| BR-PRIVACY-04 | Chính sách chỉ mô tả dữ liệu OmniGem thu qua web và qua các lối web dẫn tới, đang chạy ở production lúc bản đó có hiệu lực. | Q-H1-2; US-H1 | `web:lib/content/legal/policy.ts:readPrivacyPolicy` | `web:lib/content/legal/policy.test.ts › AC-H1-05: describes no Hỏi AI, Google, omnigem_chat cookie or name, phone, birth date input` | `web@efb2791` |
| BR-PRIVACY-05 | Một tính năng thu hoặc gửi đi dữ liệu cá nhân chỉ bật ở production khi bản chính sách mô tả nó đã có hiệu lực. | Leonard 2026-12-20; US-H1 | `web:lib/config/deploy-check.ts:deployConfigProblems` · `web:lib/config/chat-flag.ts:chatEnabledFrom` | `web:lib/config/deploy-check.test.ts › AC-H1-07: fails in production when the chat is on and the policy does not cover hoi-ai` · `web:lib/config/env.test.ts › AC-H1-06: is off when the chat variables are all set but FEATURE_ASK_AI is not` · `web:components/funnel/ContactFloatingWidget.test.tsx › AC-H1-06: renders no Hỏi AI button when the chat is off, only Messenger` · `web:components/home/ElementPicker.test.tsx › AC-H1-06: renders no Hỏi AI button when the chat is off` · `web:app/api/chat/route.test.ts › AC-H1-06: sets no cookie when the chat is off` | `web@efb2791` |

- Mã phiên bản và ngày hiệu lực sống trong frontmatter của `content/legal/chinh-sach-quyen-rieng-tu.md`, để trống
  (`""`) tới khi chủ hộ duyệt câu chữ và điền lúc release (Q-H1-5); `next.config.ts` đọc frontmatter lúc build/dev
  và đóng băng `BUILD_POLICY_VERSION`/`_EFFECTIVE_DATE`/`_COVERS` vào bundle để `next start` kiểm đúng bản đang
  phục vụ (`web:lib/content/legal/policy-meta.ts:policyMetaFrom`).
- `DEPLOY_ENV=production` chặn build/start khi chính sách thiếu phiên bản hoặc ngày hiệu lực, và khi Hỏi AI bật
  (`FEATURE_ASK_AI` + 3 biến chat, `web:lib/config/chat-flag.ts:chatEnabledFrom`) mà `covers` chưa có `"hoi-ai"`;
  `next start` còn chặn khi Hỏi AI bật và ngày hiệu lực sau ngày hôm nay (giờ Việt Nam).

## Đã bỏ

| ID | Phát biểu | Lý do / nguồn | Hiện thực | Test giữ | Đối chiếu | Bỏ vì / thay bởi |
|---|---|---|---|---|---|---|
