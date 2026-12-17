# F-faq-chatbot — Hỏi AI: trả lời FAQ niềm tin (api + web BFF)

<!-- feature-id khớp phần "ID" trong INDEX.md -->

PR 2/3 của US-D2. PR 1 (api) đã tả `/pii/chat`; PR này thêm web BFF `POST /api/chat` (trần 5
câu/khách, giới hạn theo IP, chặn thân request quá lớn, tắt theo biến môi trường). Khung chat hiện
trên trang, nút "Hỏi AI" và lối Messenger `ref=hoi-ai` — chưa làm, sẽ tới ở PR 3 (`ask-ai-panel`).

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

- Chat tắt theo môi trường: thiếu bất kỳ biến nào trong `OMNIGEM_API_URL`, `OMNIGEM_PII_TOKEN`,
  `CHAT_COOKIE_SECRET` → mọi request vào `/api/chat` nhận 404, không đọc thân request.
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

## Luật nghiệp vụ

- BR-CHAT-01, BR-CHAT-02, BR-CHAT-04, BR-CHAT-06: xem `omni-web/system/business-rules.md` (vùng CHAT).
  BR-CHAT-04 chuyển vào đó ở PR này.
- 429 của api là trần tổng `CHAT_DAILY_CAP` (mặc định 500), không gắn với khách cụ thể — khác hẳn 429
  của BFF, là trần 5 câu/khách/ngày (BR-CHAT-04).
- `AI_TIMEOUT_MS` (api) mặc định 15000 ms; BFF chờ api 16000 ms.
- BR-CHAT-03 (mọi phản hồi kèm lối Messenger) và BR-CONTACT-06 (`ref=hoi-ai`) chưa chuyển: PR này
  không hiện UI nào, lối Messenger là panel của PR 3.
- BR-CHAT-05 (web và api không lưu nội dung khách gõ): nửa api đã đúng từ PR 1; nửa web nay cũng đúng
  (route và api-client không log gì) nhưng rule gộp cả hai vế nên vẫn giữ `đề xuất` tới khi panel
  (PR 3) không còn chỗ nào log phía client.

## Thông điệp đang hiển thị

| MSG-ID | câu chữ | ở đâu |
|---|---|---|
| MSG-CHAT-FAQ | (1) Đá thật: Đá và ngọc OmniGem bán là đá tự nhiên. Bạn được xem hàng rồi mới trả tiền. · (2) Giấy kiểm định: Món nào có giấy kiểm định thì thẻ sản phẩm ghi "Có kiểm định". Món giá thấp thường không kèm giấy, vì phí kiểm định khoảng 200–300 nghìn đồng. · (3) Đổi trả: Đổi trong 7 ngày nếu lỗi từ nhà sản xuất. Bạn được kiểm tra hàng khi nhận rồi mới trả tiền. · (4) Bảo hành: Xâu lại dây và đánh bóng miễn phí trọn đời. | nguồn duy nhất bot dùng để trả lời (`src/modules/pii/chat/chat-faq.ts:CHAT_FAQ`) |

Các MSG khác của spec (MSG-CHAT-ENTRY, -WELCOME, -NOTICE, -INPUT, -WAITING, -OUT-OF-SCOPE, -ERROR,
-CALLBACK, -LIMIT, -LIMIT-INPUT, -TOO-LONG) là chữ hiển thị ở web, chưa build: giữ `đề xuất` ở spec.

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

## Lệch so với dự định

- Spec AC-D2-07/BR-CHAT-03 nói "mọi phản hồi kèm lối Messenger" và BR-CONTACT-06 (`ref=hoi-ai`): BFF
  hôm nay chỉ trả `{ kind: "error" }` (502), không có link Messenger nào — lối Messenger là nút của
  panel, PR 3. BR-CHAT-03 và BR-CONTACT-06 vẫn giữ `đề xuất` ở spec dù spec-ship đánh dấu
  "shippedHere" từ test web (quyết định phạm vi của Leonard: test AC-D2-07 ở PR này chỉ phủ
  `{kind:"error"}` của BFF, không phủ lối Messenger thật trên UI).
- Spec AC-D2-10/BR-CHAT-04 (5 câu/khách) nay đã đúng ở web BFF: BR-CHAT-04 chuyển vào
  `business-rules.md` ở PR này. 429 của api vẫn là chuyện khác (`CHAT_DAILY_CAP`, trần tổng chi phí,
  đếm chung mọi khách) — không đổi so với PR 1.
- Spec AC-D2-09/BR-CHAT-05 ("web và api không lưu nội dung"): nửa web nay cũng không log gì (route,
  api-client, ip-limit — xem Test giữ hành vi), nhưng rule gộp chung cả web lẫn api và panel (PR 3)
  là nơi khách thực sự gõ chữ; BR-CHAT-05 giữ `đề xuất` cho tới khi panel xong.
- `GEMINI_MODEL` cụ thể chưa chốt; bộ nhớ cap trong RAM (cả `CHAT_DAILY_CAP` của api lẫn giới hạn
  IP của BFF) chỉ đúng khi mỗi bên chạy một instance (đúng hiện nay) — nếu scale ngang, cả hai không
  còn là trần thật.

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

## verified-at

web@be89ffe · api@47cd203
