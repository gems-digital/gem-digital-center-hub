# F-faq-chatbot — Hỏi AI: trả lời FAQ niềm tin (api + web BFF)

<!-- feature-id khớp phần "ID" trong INDEX.md -->

PR 3/3 (`ask-ai-panel`) của US-D2. PR 1 (api) tả `/pii/chat`; PR 2 thêm web BFF `POST /api/chat`
(trần 5 câu/khách, giới hạn theo IP, chặn thân request quá lớn, tắt theo biến môi trường). PR này
thêm nút "Hỏi AI" ở widget nổi, khung chat `AskAiPanel` và lối Messenger `ref=hoi-ai` trên mọi phản
hồi của bot — US-D2 ship đủ cả ba PR.

GH-47 (sau US-D2) thêm cờ môi trường `FEATURE_ASK_AI`: production giữ chat tắt cho tới khi
`BR-PRIVACY-05`/US-H1 (chính sách riêng tư tả AI) ship, dù các biến `OMNIGEM_API_URL`,
`OMNIGEM_PII_TOKEN`, `CHAT_COOKIE_SECRET` đã có sẵn cho US-C1.

## Hành vi hiện tại

### api (PR 1, không đổi ở PR này)

- `POST /pii/chat { question }` nhận câu hỏi, trả `{ kind, text? }`. `kind` là `answer` (kèm `text`),
  `out_of_scope` hoặc `callback` (không `text`).
- Bề mặt PII có token riêng (`x-pii-token`), tách khỏi token public của catalog; chưa cấu hình
  `PII_API_TOKEN` thì mọi `/pii/*` đều 401, kể cả khi gửi đúng token public.
- `question` rỗng (sau khi cắt khoảng trắng) hoặc dài hơn 500 ký tự → 400.
- Dịch vụ AI chưa cấu hình (thiếu `GEMINI_API_KEY`/`GEMINI_MODEL`), model lỗi, quá `AI_TIMEOUT_MS` hay trả
  sai định dạng → cùng một 503.
- Vượt `CHAT_DAILY_CAP` request có token hợp lệ trong 24 giờ (đếm chung mọi khách, kể cả request bị 400/503)
  → 429. Đây là trần tổng chi phí phía api, **không phải** giới hạn 5 câu/khách của BR-CHAT-04 (web).
- Model chỉ nhận câu hỏi của khách và MSG-CHAT-FAQ, không nhận dữ liệu sản phẩm hay thông tin định danh.
- Không nơi nào ghi log câu hỏi, câu trả lời hay lỗi của SDK AI (lỗi có thể echo lại prompt).

### web BFF `POST /api/chat` (PR 2, mới)

- Chat tắt theo môi trường: cần cờ `FEATURE_ASK_AI` đúng chuỗi `"true"` (giá trị khác, kể cả
  `"TRUE"`/`"1"`/`"yes"`/rỗng, đều tính là tắt) **và** đủ cả ba biến `OMNIGEM_API_URL`,
  `OMNIGEM_PII_TOKEN`, `CHAT_COOKIE_SECRET` — thiếu một trong bốn thì mọi request vào `/api/chat`
  nhận 404, không đọc thân request, không đặt cookie quota. Cờ phải cùng giá trị ở lúc build và lúc
  chạy: nút "Hỏi AI" nằm trong shell được prerender ở build time, còn `/api/chat` đọc cờ theo từng
  request runtime.
- Thứ tự kiểm tra là thứ tự chi phí: thân request quá 4 KB trong lúc đang đọc → 413 (`reason:
  "too_long"`), không đợi đọc hết rồi mới từ chối; câu hỏi rỗng hoặc trên 500 ký tự → 400
  (`reason: "empty"`/`"too_long"`); vượt giới hạn theo IP hoặc gọi api lỗi/timeout/trả sai định dạng
  → 502 (`kind: "error"`); đã hỏi đủ 5 câu hôm nay → 429 (`kind: "limit"`); mọi bước trên đều không
  chạm tới api, không tính vào quota.
- Trần 5 câu/khách (BR-CHAT-04) đếm bằng cookie `omnigem_chat`, ký HMAC-SHA256 bằng
  `CHAT_COOKIE_SECRET`, theo ngày giờ Việt Nam (Asia/Ho_Chi_Minh); cookie thiếu, sai chữ ký, sai ngày
  hay bị sửa đều đọc thành 0 câu đã hỏi — khách xoá cookie được quota mới, không bị phạt nặng hơn.
  Quota chỉ tăng khi api trả 200 (kể cả `out_of_scope`/`callback`, vì vẫn tốn một lượt gọi model);
  lỗi, timeout hay bị BFF từ chối trước đó đều không tính.
- Giới hạn riêng theo IP: tối đa 30 câu/giờ/IP, theo dõi tối đa 10 000 IP cùng lúc trong bộ nhớ của
  một instance; IP mới khi đã đủ 10 000 bị từ chối thay vì phá vỡ giới hạn. Địa chỉ IP lấy từ mục đầu
  tiên của `x-forwarded-for`, chỉ đúng khi proxy phía trước ghi đè header này (Vercel); sau một proxy
  nối thêm vào header (nginx, hầu hết load balancer) giá trị đầu tiên là do client tự gửi.
- Gọi `omnigem-api /pii/chat` với timeout 16 giây (1 giây nới hơn `AI_TIMEOUT_MS` 15 giây của api, để
  503 của api luôn về trước khi BFF tự cắt); mọi lỗi mạng, status khác 200, body không đúng hợp đồng
  đều quy về `kind: "error"` (502), không log câu hỏi hay nội dung lỗi.
- Không nơi nào trong BFF ghi log câu hỏi hay câu trả lời (BR-CHAT-05, nửa web).

### web UI `AskAiPanel` (PR 3, mới)

- Nút "Hỏi AI" của widget nổi mở `AskAiPanel` chỉ khi chat bật theo môi trường (`chatEnabled`);
  tắt thì nút **không được render** (`ContactFloatingWidget`) — khác với bản trước GH-47, nút khi
  đó vẫn giữ dáng nhưng không bấm được. Chỉ còn nút Messenger ở widget nổi.
- Nút "Chưa biết mệnh? Hỏi AI theo ngày sinh" của `ElementPicker` (trang chủ, md trở lên) cũng ẩn
  hoàn toàn khi `chatEnabled` tắt, qua prop `askAiEnabled` trang chủ truyền vào; bật thì nút vẫn là
  chỗ giữ chỗ không bấm được, chờ US-D1.
- Dưới 768 px, khung chiếm toàn màn hình: `dialog` `aria-modal="true"`, focus bẫy trong khung, phần
  còn lại của trang (kể cả widget nổi) mang `inert`. Từ 768 px, khung nổi 400×640 px (tối đa
  `100dvh − 164px`) phía trên widget, không modal: Esc đóng được dù focus đang ở trang.
  Đóng bằng X hoặc Esc trả focus về nút "Hỏi AI" khi focus trước đó ở trong khung.
- Khung được portal vào `<body>`, mount một lần khi mở lần đầu rồi chỉ ẩn/hiện — hội thoại và
  trạng thái hết lượt giữ nguyên suốt phiên xem trang.
- Mọi phản hồi của bot (trả lời, ngoài phạm vi, lỗi, hết lượt, muốn gọi lại) đều kèm một lối
  Messenger mang `ref=hoi-ai` (`buildContactUrls`, `CHAT_MESSENGER_REF`); nút Messenger nổi của
  widget vẫn là link chung, không `ref` (BR-CONTACT-02).
- Không ô nào của khung ghi log hay lưu nội dung khách gõ phía client; hội thoại chỉ tồn tại trong
  state của component, mất khi tải lại trang (BR-CHAT-05, nửa web UI).

## Luật nghiệp vụ

- BR-CHAT-01, BR-CHAT-02, BR-CHAT-03, BR-CHAT-04, BR-CHAT-05, BR-CHAT-06, BR-CONTACT-06: xem
  `omni-web/system/business-rules.md` (vùng CHAT, CONTACT). BR-CHAT-03, BR-CHAT-05 và BR-CONTACT-06
  chuyển vào đó ở PR này.
- 429 của api là trần tổng `CHAT_DAILY_CAP` (mặc định 500), không gắn với khách cụ thể — khác hẳn 429
  của BFF, là trần 5 câu/khách/ngày (BR-CHAT-04).
- `AI_TIMEOUT_MS` (api) mặc định 15000 ms; BFF chờ api 16000 ms.

## Thông điệp đang hiển thị

| MSG-ID | câu chữ | ở đâu |
|---|---|---|
| MSG-CHAT-FAQ | (1) Đá thật: Đá và ngọc OmniGem bán là đá tự nhiên. Bạn được xem hàng rồi mới trả tiền. · (2) Giấy kiểm định: Món nào có giấy kiểm định thì thẻ sản phẩm ghi "Có kiểm định". Món giá thấp thường không kèm giấy, vì phí kiểm định khoảng 200–300 nghìn đồng. · (3) Đổi trả: Đổi trong 7 ngày nếu lỗi từ nhà sản xuất. Bạn được kiểm tra hàng khi nhận rồi mới trả tiền. · (4) Bảo hành: Xâu lại dây và đánh bóng miễn phí trọn đời. | nguồn duy nhất bot dùng để trả lời (`src/modules/pii/chat/chat-faq.ts:CHAT_FAQ`) |
| MSG-CHAT-ENTRY | Hỏi AI | lối vào (widget nổi), tiêu đề khung chat |
| MSG-CHAT-WELCOME | Chào bạn, mình là trợ lý AI của OmniGem. Mình trả lời nhanh các câu về đá thật, giấy kiểm định và đổi trả. Cần tư vấn chọn món, bạn nhắn nhân viên qua Messenger nhé. | bong bóng bot đầu tiên |
| MSG-CHAT-NOTICE | Đừng gõ tên, số điện thoại vào đây. Câu hỏi được gửi tới dịch vụ AI để trả lời, OmniGem không lưu lại. | đầu khung chat, trước ô nhập — chữ hiển thị bỏ ghi chú trong ngoặc của spec, xem "Lệch so với dự định"; ngay dưới câu này (US-H1 PR 2) là link riêng MSG-PRIVACY-LINK tới `/chinh-sach-quyen-rieng-tu`, mở tab mới, không đổi câu chữ của MSG-CHAT-NOTICE (xem `omni-web/features/F-privacy.md`) |
| MSG-CHAT-INPUT | Hỏi về giấy kiểm định, đổi trả… | placeholder ô nhập |
| MSG-CHAT-WAITING | OmniGem đang trả lời | trạng thái đang chờ trả lời (`aria-live="polite"`) |
| MSG-CHAT-OUT-OF-SCOPE | Mình chỉ trả lời được về đá thật, giấy kiểm định và đổi trả. Câu này bạn nhắn nhân viên OmniGem để được tư vấn nhé. | thay câu trả lời khi ngoài phạm vi |
| MSG-CHAT-ERROR | Trợ lý AI đang bận, chưa trả lời được. Bạn nhắn nhân viên OmniGem qua Messenger nhé. | thay câu trả lời khi api lỗi/timeout |
| MSG-CHAT-CALLBACK | Mình không lưu số điện thoại. Bạn nhắn OmniGem qua Messenger, nhân viên sẽ liên hệ lại với bạn. | thay câu trả lời khi khách muốn gọi lại |
| MSG-CHAT-LIMIT | Hôm nay bạn đã hỏi đủ 5 câu. Cần hỏi thêm, bạn nhắn nhân viên OmniGem qua Messenger nhé. | thay câu trả lời khi hết lượt |
| MSG-CHAT-LIMIT-INPUT | Đã hết lượt hỏi hôm nay | ô nhập khi hết lượt |
| MSG-CHAT-TOO-LONG | Câu hỏi dài quá, bạn rút gọn dưới 500 ký tự nhé. | dưới ô nhập, `role="alert"` |

## Test giữ hành vi

`rg -n "AC-D2-\d{2}\b" -g '*.test.*' -g '*.spec.*' -g '*-spec.*'`

- `api:src/modules/pii/chat/chat-faq.spec.ts › AC-D2-02: the certification item never claims every piece has a certificate`
- `api:src/modules/pii/chat/chat-prompt.spec.ts › AC-D2-01: gives the model every MSG-CHAT-FAQ item and nothing else`
- `api:src/modules/pii/chat/chat-prompt.spec.ts › AC-D2-05: forbids promises beyond MSG-CHAT-FAQ`
- `api:src/modules/pii/chat/chat-reply.spec.ts › AC-D2-03: maps an out-of-scope reply to kind out_of_scope without model text`
- `api:src/modules/pii/chat/chat-reply.spec.ts › AC-D2-04: drops whatever the model wrote, a price included, when the reply is out of scope`
- `api:src/modules/pii/chat/chat-reply.spec.ts › AC-D2-09: maps a callback reply to kind callback without model text`
- `api:test/chat.pii.e2e-spec.ts › AC-D2-06: answers out_of_scope when the model flags a discount question`
- `api:test/chat.pii.e2e-spec.ts › AC-D2-07: answers 503 when the model fails or exceeds the timeout`
- `api:test/chat.pii.e2e-spec.ts › writes nothing the customer typed to stdout or stderr`
- `api:test/chat.pii.e2e-spec.ts › answers 429 past the cap, and a request without the token does not count`
- `web:lib/chat/quota.test.ts › AC-D2-10: allows the fifth question of the day and refuses the sixth`
- `web:app/api/chat/route.test.ts › AC-D2-10: answers kind limit on the sixth question without calling the api`
- `web:app/api/chat/route.test.ts › AC-D2-07: answers kind error when the api fails or times out`
- `web:app/api/chat/route.test.ts › refuses a body over 4 KB with 413 too_long, without calling the api`
- `web:app/api/chat/route.test.ts › answers kind error on the 31st request in an hour from one IP, without calling the api`
- `web:app/api/chat/route.test.ts › answers 404 and calls nothing when the chat is not configured`
- `web:app/api/chat/route.test.ts › logs nothing, on success or failure` (BR-CHAT-05, nửa web)
- `web:lib/chat/read-body.test.ts` (413 khi thân request vượt 4 KB trong lúc đọc)
- `web:lib/chat/ip-limit.test.ts` (giới hạn theo IP, trần 10 000 IP theo dõi)
- `web:components/funnel/AskAiPanel.test.tsx › AC-D2-07: shows MSG-CHAT-ERROR with a Messenger link carrying ref=hoi-ai`
- `web:components/funnel/AskAiPanel.test.tsx › AC-D2-09: shows MSG-CHAT-CALLBACK with the Messenger button`
- `web:components/funnel/ContactFloatingWidget.test.tsx › AC-D2-08: keeps the floating Messenger button without ref`
- `web:lib/config/facebook.test.ts › CHAT_MESSENGER_REF › AC-D2-08: builds the chat Messenger link with ref=hoi-ai`
- `web:lib/config/facebook.test.ts › buildContactUrls › AC-D2-08: gives the floating button the bare link and the chat its ref=hoi-ai link`
- `api:test/chat.pii.e2e-spec.ts › AC-D2-07: answers 503 when the model fails or exceeds the timeout`
- `api:src/modules/pii/chat/chat-reply.spec.ts › AC-D2-09: maps a callback reply to kind callback without model text`
- `web:components/funnel/AskAiLauncher.test.tsx` (mở/đóng khung, focus về nút, `inert` dưới 768 px)
- `web:components/funnel/ask-ai-chat.test.ts` (ánh xạ câu hỏi/trả lời, không ghi log)
- `web:lib/config/env.test.ts › chatEnabled › AC-H1-06: is off when the chat variables are all set but FEATURE_ASK_AI is not` (và `is off when FEATURE_ASK_AI is %j`, GH-47)
- `web:components/funnel/ContactFloatingWidget.test.tsx › ContactFloatingWidget › AC-H1-06: renders no Hỏi AI button when the chat is off, only Messenger` (GH-47)
- `web:components/home/ElementPicker.test.tsx › ElementPicker › AC-H1-06: renders no Hỏi AI button when the chat is off` (GH-47)
- `web:app/api/chat/route.test.ts › POST /api/chat — switched off › AC-H1-06: sets no cookie when the chat is off` (GH-47)

## Vì sao

- Token PII tách khỏi token public (`PiiTokenGuard`, không dùng `PublicTokenGuard`): một token public bị lộ
  không bao giờ chạm được bề mặt PII (ADR-001).
- `PII_API_TOKEN` để tuỳ chọn thay vì bắt buộc: bắt buộc sẽ làm `.env` cũ của dev và e2e hiện có không khởi
  động được; thiếu thì `isValidPiiToken` luôn trả `false` nên bề mặt vẫn đóng mặc định
  (`decisions.md` 06:28, `[→ F]`).
- Guard chạy trước validate và trước cap (`PiiTokenGuard, ChatCapGuard`): request không token không tính
  vào `CHAT_DAILY_CAP`.
- Không log gì liên quan nội dung khách gõ: nội dung chat là dữ liệu cá nhân (Nghị định 13/2023, BR-CHAT-05
  — chưa chuyển vào business-rules.md ở PR này, xem mục "Lệch"); test e2e bắt cả `stdout`/`stderr`, không
  chỉ review bằng mắt (`decisions.md` 06:37, `[→ F]`).
- Env rỗng (`KEY=""`) được coi là unset (`optional()` trong `env.ts`): `.env.example` copy nguyên văn vẫn
  boot được (`L-API-empty-env-is-unset`).
- Trần 5 câu/khách đếm bằng cookie ký HMAC thay vì lưu trạng thái ở server, không store nào cả: khách
  xoá cookie được quota mới (ADR-003 chấp nhận đánh đổi này — Leonard chọn) (`decisions.md`, `[→ F]`).
- Gemini gọi qua một interface nhà cung cấp (strategy pattern), mỗi SDK một class: thêm nhà cung cấp
  khác sau này không đụng vào `chat.service` (`decisions.md`, `[→ F]`).
- Thêm giới hạn 30 câu/giờ/IP ở BFF song song với trần `CHAT_DAILY_CAP` của api: quota theo cookie dễ
  bị xoá bỏ qua, và mỗi lượt gọi đều tốn tiền Gemini; cả hai giới hạn đều trả cùng MSG-CHAT-ERROR nên
  spec không đổi (`decisions.md`, `[→ F]`).
- Không có idempotency key trên `/pii/chat`: endpoint không ghi gì, và panel (PR 3) khoá nút gửi trong
  lúc chờ, nên một lần gửi lại chỉ tốn thêm một lượt gọi model (`decisions.md`, `[→ F]`).
- Quota chỉ tăng khi api trả 200 (`answer`/`out_of_scope`/`callback`); lỗi, timeout hay bị BFF từ chối
  trước api đều không tính — khách không mất câu hỏi vì một lần api sập (`decisions.md`, `[→ F]`).
- BFF chờ api 16 giây, không phải 15 giây: nới một giây để 503 của chính api luôn về trước khi BFF tự
  cắt kết nối, đúng ý phần Rủi ro của kế hoạch (`decisions.md`, `[→ F]`).
- Thân request bị giới hạn 4 KB ngay trong lúc đang đọc (413, `too_long`), không đợi đọc hết rồi mới
  từ chối: đề xuất của frontend-dev, Leonard chấp nhận, sau khi review phát hiện một body lớn từng bị
  parse trước khi bị từ chối (`decisions.md`, `[→ F]`).
- Bộ đếm theo IP giới hạn tối đa 10 000 IP theo dõi cùng lúc; một IP mới khi đã đầy bị từ chối thay vì
  phá vỡ giới hạn bộ nhớ — review phát hiện M1: `x-forwarded-for` giả mạo có thể làm map phình không
  giới hạn (`decisions.md`, `[→ F]`).
- Giới hạn theo IP chỉ tin mục đầu tiên của `x-forwarded-for`, đúng khi phía trước là proxy ghi đè
  header (Vercel); review M1 ghi chú điều này ở `clientIp` và `.env.example` để không triển khai sai
  sau một load balancer khác (`decisions.md`, `[→ F]`).
- `AskAiPanel` được portal vào `<body>`, mount một lần khi mở lần đầu rồi chỉ ẩn/hiện, không unmount:
  phần còn lại của trang có thể làm `inert` khi khung là modal, và hội thoại cùng trạng thái hết
  lượt giữ nguyên suốt phiên xem trang (`decisions.md`, `[→ F]`).
- Sau một `too_long` từ server, câu hỏi rời khỏi nhật ký và quay lại ô nhập kèm MSG-CHAT-TOO-LONG:
  khách rút gọn câu thay vì gõ lại từ đầu (`decisions.md`, `[→ F]`).
- Esc trên desktop chỉ trả focus về nút "Hỏi AI" khi focus trước đó đang ở trong khung: khách đã
  chuyển sang đọc trang giữ nguyên vị trí đang đọc (`decisions.md`, `[→ F]`).
- MSG-CHAT-TOO-LONG dùng token màu mới `--color-danger` (`#b42318`, 6.6:1 trên trắng, 6.0:1 trên
  `--color-bg`) thay vì `text-ink`: hệ thống thiết kế chưa có màu lỗi, TL (Leonard) quyết 2026-12-18 thêm
  một token thay vì PO tự chọn màu ở review — trả lời câu `[→ ADR?]` còn mở của PR 3 (`decisions.md`,
  `[→ F]`).
- `FEATURE_ASK_AI` (GH-47) là cờ riêng, tách khỏi ba biến bí mật của chat: `OMNIGEM_PII_TOKEN` và
  các biến khác US-C1 cũng cần, nên một môi trường đã có đủ bí mật (ví dụ để chuẩn bị US-C1) vẫn có
  thể giữ "Hỏi AI" tắt cho tới khi chính sách riêng tư mô tả AI (BR-PRIVACY-05, US-H1 giải pháp mục
  E) (`decisions.md`, GH-47).
- Quy tắc "Hỏi AI có bật hay không" (cờ + 3 biến chat) chuyển vào một hàm thuần dùng chung
  `web:lib/config/chat-flag.ts:chatEnabledFrom` (US-H1 PR 2): `env.ts` (giá trị đã parse) và
  `instrumentation.ts`/`deploy-check.ts` (đọc `process.env` thô lúc `next start`) phải đồng ý cùng
  một quy tắc, không lệch nhau giữa hai nơi gọi.
- BR-PRIVACY-05 (production chỉ bật một tính năng thu dữ liệu khi chính sách đã mô tả nó có hiệu
  lực) giờ được máy kiểm ở cả `next build` và `next start`
  (`web:lib/config/deploy-check.ts:deployConfigProblems`, US-H1 PR 2, xem
  `omni-web/features/F-privacy.md`), không chỉ dựa vào cờ `FEATURE_ASK_AI` như bản GH-47 trước đó.

## Lệch so với dự định

- Spec AC-D2-10/BR-CHAT-04 (5 câu/khách) đã đúng ở web BFF từ PR 2: BR-CHAT-04 chuyển vào
  `business-rules.md` ở PR đó. 429 của api vẫn là chuyện khác (`CHAT_DAILY_CAP`, trần tổng chi phí,
  đếm chung mọi khách) — không đổi so với PR 1.
- MSG-CHAT-NOTICE: spec ghi "Đừng gõ tên, số điện thoại vào đây. Câu hỏi được gửi tới dịch vụ AI để
  trả lời, OmniGem không lưu lại. (Phải khớp điều khoản dữ liệu của dịch vụ AI chọn ở Q-D2-6.)";
  code (`ask-ai-copy.ts`) bỏ câu trong ngoặc — đó là ghi chú cho đội chọn dịch vụ AI, không phải chữ
  hiển thị cho khách, và các PNG đã duyệt không vẽ câu này (`decisions.md`, `[→ F]`).
- `GEMINI_MODEL` cụ thể chưa chốt; bộ nhớ cap trong RAM (cả `CHAT_DAILY_CAP` của api lẫn giới hạn
  IP của BFF) chỉ đúng khi mỗi bên chạy một instance (đúng hiện nay) — nếu scale ngang, cả hai không
  còn là trần thật.
- Rollout US-D2 (`solution.md:80`, và dòng 28/52 cũ của tài liệu này) ghi nút "Hỏi AI" khi chat tắt
  giữ nguyên dáng nhưng không bấm được, "để khớp canvas". GH-47 đổi thành ẩn hẳn nút (widget nổi và
  `ElementPicker`) khi tắt: BR-PRIVACY-05/AC-H1-06 của US-H1 (đã duyệt) đòi production không có lối
  vào AI nào cả — một nút chết vẫn là một lối vào, dù không làm gì (`decisions.md`, GH-47).

## Tham chiếu code

- `api:src/common/guards/pii-token.guard.ts:PiiTokenGuard`
- `api:src/common/guards/pii-token.guard.ts:isValidPiiToken`
- `api:src/modules/pii/chat/chat.service.ts:ChatService.ask`
- `api:src/modules/pii/chat/chat-faq.ts:CHAT_FAQ`
- `api:src/modules/pii/chat/chat-prompt.ts:buildChatPrompt`
- `api:src/modules/pii/chat/chat-reply.ts:toChatResponse`
- `api:src/modules/pii/chat/chat-cap.guard.ts:ChatCapGuard`
- `api:src/modules/pii/chat/providers/ai-provider.factory.ts:createAiProvider`
- `api:src/modules/pii/chat/controllers/chat.pii.controller.ts:ChatPiiController`
- `api:src/config/env.ts:envSchema`
- `web:app/api/chat/route.ts:POST`
- `web:lib/chat/quota.ts:readQuota`
- `web:lib/chat/quota.ts:nextQuotaCookie`
- `web:lib/chat/quota.ts:hasQuestionLeft`
- `web:lib/chat/ip-limit.ts:createIpLimiter`
- `web:lib/chat/ip-limit.ts:clientIp`
- `web:lib/chat/read-body.ts:readCappedJson`
- `web:lib/chat/question.ts:checkQuestion`
- `web:lib/chat/api-client.ts:askApi`
- `web:lib/config/env.ts:chatEnabled`
- `web:lib/config/chat-flag.ts:chatEnabledFrom`
- `web:lib/config/deploy-check.ts:deployConfigProblems`
- `web:components/home/ElementPicker.tsx:ElementPicker`
- `web:app/(marketing)/page.tsx:Home`
- `web:components/funnel/AskAiPanel.tsx:AskAiPanel`
- `web:components/funnel/AskAiLauncher.tsx:AskAiLauncher`
- `web:components/funnel/ask-ai-chat.ts:askChat`
- `web:components/funnel/ask-ai-copy.ts`
- `web:components/funnel/ContactFloatingWidget.tsx:ContactFloatingWidget`
- `web:lib/config/facebook.ts:buildContactUrls`
- `web:app/layout.tsx:RootLayout`
- `web:styles/tokens.css`

## verified-at

web@efb2791 · api@fad9d35
