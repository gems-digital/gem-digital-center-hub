# Solution — US-H1

## Câu hỏi thiết kế & phương án [B]
**Câu hỏi:** Nội dung chính sách và phiên bản của nó (BR-PRIVACY-03) lưu ở đâu, để US-H2 ghi được "khách đã thấy bản
nào"? (Q-H1-3)

| Phương án | Ưu | Nhược | Chọn? |
|---|---|---|---|
| A — Markdown trong repo web (một file, frontmatter mang mã phiên bản và ngày hiệu lực), render như bài blog (F-blog) | Một repo, không Prisma, không contract; lịch sử phiên bản nằm trong git; US-H2 lưu mã phiên bản dạng chuỗi | Sửa nội dung phải qua dev và deploy (CMS là US-F1); api không tự biết mã phiên bản hợp lệ, US-H2 phải tin chuỗi web gửi | chọn |
| B — Bảng `privacy_policy_version` ở api (ADR-001 xếp nó vào bảng public), endpoint public, web đọc qua `ContentRepository` với cache tag | Đúng ADR-001; bản ghi đồng ý của US-H2 trỏ khoá ngoại tới phiên bản; CMS sửa được về sau | Hai repo, Prisma, migration, contract cho một trang ít khi đổi; chưa có CMS nên vẫn sửa qua seed hay migration | loại ở bản đầu; xem lại ở US-H2 |
| C — Viết thẳng câu chữ trong component TSX | Nhanh nhất | Không có mã phiên bản tách khỏi code; nội dung pháp lý lẫn vào markup; người không đọc code không duyệt được | loại |

Chốt (Leonard, TL, 2026-12-19): A. Thông tin bên kiểm soát dữ liệu đọc từ env lúc deploy, không ghi trong file markdown (Q-H1-5).
Cách ghép: frontmatter mang `version`, `effectiveDate`, `covers` (tính năng đã mô tả) và `summary` (R4, render bằng
`PolicySummary`). Thân bài có chỗ giữ `{{seller.*}}`; server thay bằng env trước `renderMarkdown`, nên mục 1 vẫn là
heading của thân bài và có trong mục lục của `ArticleBody`. Loader đọc một file riêng, không đi qua `content/blog`.

Việc đã chốt là KHÔNG làm: không lưu gì về người đọc trang · không script bên thứ ba trên trang chính sách · không
dịch sang tiếng Anh ở bản đầu.

**Câu hỏi 2:** Bật, tắt Hỏi AI (và form lead của US-C1) theo BR-PRIVACY-05 thế nào?

| Phương án | Ưu | Nhược | Chọn? |
|---|---|---|---|
| D — Giữ `chatEnabled` suy từ 3 env như hôm nay; production không đặt `CHAT_COOKIE_SECRET` | Không sửa code | Ngầm; US-C1 cần `OMNIGEM_PII_TOKEN`, ai đặt thêm secret là bật; không gắn với phiên bản chính sách | đề xuất loại |
| E — Cờ env riêng mỗi tính năng (`FEATURE_ASK_AI`, sau này `FEATURE_LEAD_FORM`), mặc định tắt; `chatEnabled` = cờ ∧ 3 env | Rõ ràng, đọc được trong cấu hình deploy; test được | Vẫn có thể bật khi chính sách chưa mô tả | chọn (Leonard 2026-12-20, web#47) |
| F — Như E, cộng frontmatter chính sách liệt kê tính năng đã mô tả (`covers: [hoi-ai]`); build production lỗi nếu cờ bật mà bản hiệu lực không liệt kê | BR-PRIVACY-05 do máy giữ (AC-H1-07) | Thêm một kiểm tra lúc build; frontmatter phải giữ đúng | chọn cùng E (Leonard 2026-12-20); làm trong US-H1 vì cần file chính sách |

Kiểm F chạy khi `DEPLOY_ENV=production` (web#48), trong `instrumentation.ts` `register()` để `next start` dừng, và gọi
lại lúc build. Staging, CI và dev bỏ qua. `FEATURE_ASK_AI` phải cùng giá trị ở build và lúc chạy.

## Chuyển đổi / rollout [T]
Phương án A: một PR web; ship cùng lúc trang và link footer, link trong khung chat (AC-H1-01, 02), để không có lúc link
trỏ tới trang chưa có. Production ra với cờ Hỏi AI tắt và bản chính sách đầu. Bật Hỏi AI về sau = bản chính sách mới
mô tả Gemini, hồ sơ CTIA, câu chữ MSG-CHAT-NOTICE theo Luật AI, sửa `clientIp` (báo cáo pháp lý mục 7), rồi mới bật cờ. Chọn B thì deploy api (bảng, endpoint, seed bản đầu) trước web.
Đổi sang B về sau (khi có US-F1): chép các phiên bản đã phát hành vào bảng, giữ nguyên mã phiên bản để bản ghi đồng ý
cũ vẫn trỏ đúng.
