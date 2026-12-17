# F-faq-chatbot — Hỏi AI: trả lời FAQ niềm tin (api)

<!-- feature-id khớp phần "ID" trong INDEX.md -->

PR 1/3 của US-D2 (api). Phần web — khung chat, nút "Hỏi AI", BFF `/api/chat`, trần 5 câu/khách, link
Messenger `ref=hoi-ai` — chưa làm, sẽ tới ở PR 2 (`ai-chat-bff`) và PR 3 (`ask-ai-panel`); tài liệu này chỉ
tả phần api đã chạy.

## Hành vi hiện tại

- `POST /pii/chat { question }` nhận câu hỏi, trả `{ kind, text? }`. `kind` là `answer` (kèm `text`),
  `out_of_scope` hoặc `callback` (không `text`).
- Bề mặt PII có token riêng (`x-pii-token`), tách khỏi token public của catalog; chưa cấu hình
  `PII_API_TOKEN` thì mọi `/pii/*` đều 401, kể cả khi gửi đúng token public.
- `question` rỗng (sau khi cắt khoảng trắng) hoặc dài hơn 500 ký tự → 400.
- Dịch vụ AI chưa cấu hình (thiếu `GEMINI_API_KEY`/`GEMINI_MODEL`), model lỗi, quá `AI_TIMEOUT_MS` hay trả
  sai định dạng → cùng một 503.
- Vượt `CHAT_DAILY_CAP` request có token hợp lệ trong 24 giờ (đếm chung mọi khách, kể cả request bị 400/503)
  → 429. Đây là trần tổng chi phí phía api, **không phải** giới hạn 5 câu/khách của BR-CHAT-04 (web, chưa
  làm).
- Model chỉ nhận câu hỏi của khách và MSG-CHAT-FAQ, không nhận dữ liệu sản phẩm hay thông tin định danh.
- Không nơi nào ghi log câu hỏi, câu trả lời hay lỗi của SDK AI (lỗi có thể echo lại prompt).

## Luật nghiệp vụ

- BR-CHAT-01, BR-CHAT-02: xem `omni-web/system/business-rules.md` (vùng CHAT) — đã chuyển vào đây ở PR
  này.
- BR-CHAT-06: khách muốn được gọi lại nhận `kind: callback` — xem business-rules.md.
- 429 là trần tổng `CHAT_DAILY_CAP` (mặc định 500) của api, không gắn với khách cụ thể; trần 5 câu/khách
  (BR-CHAT-04) sẽ nằm ở web BFF, chưa build.
- `AI_TIMEOUT_MS` mặc định 15000 ms.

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

## Lệch so với dự định

- Spec AC-D2-07/BR-CHAT-03 nói "mọi phản hồi kèm lối Messenger" và BR-CONTACT-06 (`ref=hoi-ai`): api hôm
  nay chỉ trả 503, không có link Messenger nào — lối Messenger là web (panel), chưa build. BR-CHAT-03 và
  BR-CONTACT-06 giữ nguyên `đề xuất` ở spec vì phần hiện thực (nút, link) là web PR 2/3, dù spec-ship đánh
  dấu "shippedHere" từ test api (quyết định phạm vi của Leonard, `decisions.md` 06:54).
- Spec AC-D2-10/BR-CHAT-04 (5 câu/khách) không phải là 429 của api: 429 ở đây là `CHAT_DAILY_CAP`, trần
  tổng chi phí, đếm chung mọi khách — nghĩa khác hẳn. BR-CHAT-04 giữ `đề xuất`.
- Spec AC-D2-09/BR-CHAT-05 ("web và api không lưu nội dung") đã đúng ở nửa api, nhưng BR-CHAT-05 nói cả
  web lẫn api; nửa web (BFF không ghi log, cookie ẩn danh) chưa build, nên BR-CHAT-05 giữ `đề xuất` cho tới
  PR 2.
- `GEMINI_MODEL` cụ thể chưa chốt; bộ nhớ cap trong RAM chỉ đúng khi api chạy một instance (đúng hiện nay)
  — nếu scale ngang, `CHAT_DAILY_CAP` sẽ không còn là trần thật.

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

## verified-at

api@d77fd68
