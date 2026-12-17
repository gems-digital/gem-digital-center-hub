# Solution — US-D2

## Câu hỏi thiết kế & phương án [B]
**Câu hỏi 1:** Câu hỏi của khách đi đường nào tới dịch vụ AI?

| Phương án | Ưu | Nhược | Chọn? |
|---|---|---|---|
| A — Route Handler ở web (BFF, server-only) → endpoint chat ở bề mặt PII của omnigem-api → dịch vụ AI; không lưu nội dung | Đúng ADR-001 (`/api/chat` là BFF tới PII); khoá AI, giới hạn lượt, chọn model ở một chỗ; US-D3 lưu lead trên cùng đường | Hai repo, hai lần deploy; guard PII và endpoint có body đầu tiên của api | chọn |
| B — Route Handler ở web gọi thẳng dịch vụ AI | Một repo, ít việc nhất | Trái ADR-001; giới hạn lượt và khoá AI nằm ở web; US-D3 phải dời sang api | loại |
| C — Không dùng AI: câu hỏi gợi ý cố định, câu trả lời cố định ở web | Không chi phí, không câu bịa, không gửi dữ liệu ra ngoài | Khách không gõ câu hỏi riêng được; nút "Hỏi AI" thành tên sai | loại |

**Câu hỏi 2:** Chọn và đổi model thế nào? (Q-D2-6: hạn mức miễn phí Gemini 10u, Claude 200u; phải đổi model dễ)

| Phương án | Ưu | Nhược | Chọn? |
|---|---|---|---|
| P1 — Một interface nhà cung cấp ở api, model chọn bằng cấu hình (env); đổi tay | Đơn giản, dễ test, chi phí đoán được | Hết hạn mức hay lỗi thì bot báo MSG-CHAT-ERROR tới khi người đổi | chọn |
| P2 — P1 cộng thứ tự dự phòng: model đầu lỗi hoặc hết hạn mức thì app tự sang model sau | Bot ít khi tắt | Hai model trả lời khác giọng; mỗi model phải qua bộ câu hỏi mẫu | loại ở bản đầu |
| P3 — Model chạy local + vector search | Không phí theo lượt, dữ liệu không ra nước ngoài | Cần máy chạy model, chất lượng tiếng Việt chưa biết; MSG-CHAT-FAQ chỉ vài mục, đưa cả bộ vào ngữ cảnh được nên vector search chưa cần | loại ở bản đầu |
| P4 — Câu hỏi khớp một mục mẫu của MSG-CHAT-FAQ thì trả thẳng câu mẫu, không gọi model; câu không khớp mới gọi model (P1–P3). Ý của Leonard, 2026-12-16 | Câu hay gặp không tốn phí, đúng nguyên văn PO duyệt | Thêm bước so khớp (cách so khớp: chọn khi làm P4); khớp nhầm thì trả sai mục | để sau: cân nhắc khi đo được chi phí |

Chốt (Leonard, TL, 2026-12-17): A + P1; model mặc định là **Gemini bản trả phí** qua API key, đổi model bằng env.

Cách giữ BR-CHAT-01, 02, 06: api gửi cho model **chỉ** MSG-CHAT-FAQ làm ngữ cảnh, kèm yêu cầu trả một dấu hiệu riêng
khi câu hỏi ngoài phạm vi hoặc khách muốn được gọi lại; api đổi dấu hiệu thành MSG-CHAT-OUT-OF-SCOPE / MSG-CHAT-CALLBACK.
Lối Messenger (BR-CHAT-03) do web gắn vào **mọi** phản hồi. Nhận diện khách để đếm lượt (BR-CHAT-04): cookie ẩn danh httpOnly do BFF đặt, hết hạn sau một ngày; không dùng IP (TL, 2026-12-17).

Việc đã chốt là KHÔNG làm: không lưu nội dung chat, kể cả log (BR-CHAT-05) · không gọi model từ trình duyệt · không đưa dữ liệu sản phẩm (giá, mã giấy) vào ngữ cảnh · không streaming ở bản đầu.

## [Sequence] Khách hỏi một câu [B nếu qua ranh giới]
**Câu hỏi:** Một câu hỏi đi qua những thành phần nào, và khách thấy gì ở mỗi nhánh lỗi?

```mermaid
sequenceDiagram
  autonumber
  actor K as Khách
  participant W as omnigem-web (Route Handler)
  participant A as omnigem-api (chat, PII)
  participant AI as Dịch vụ AI
  K->>W: Gửi câu hỏi
  rect rgb(223,245,227)
    W->>A: Chuyển câu hỏi, server-to-server (mới)
  end
  alt Câu rỗng hoặc quá dài
    A-->>W: 400
    W-->>K: Không gửi, hoặc MSG-CHAT-TOO-LONG
  else Quá số câu cho phép (BR-CHAT-04)
    A-->>W: 429
    W-->>K: MSG-CHAT-LIMIT + lối Messenger
  else Hợp lệ
    rect rgb(223,245,227)
      A->>AI: Câu hỏi + MSG-CHAT-FAQ (mới)
    end
    alt Trả lời trong bộ FAQ
      AI-->>A: Câu trả lời
      A-->>W: Câu trả lời
      W-->>K: Câu trả lời + lối Messenger
    else Ngoài phạm vi hoặc muốn được gọi lại
      AI-->>A: Dấu hiệu tương ứng
      A-->>W: ngoài phạm vi / gọi lại
      W-->>K: MSG-CHAT-OUT-OF-SCOPE hoặc MSG-CHAT-CALLBACK + lối Messenger
    else Dịch vụ AI lỗi, quá thời gian hoặc hết hạn mức
      AI--xA: Lỗi
      A-->>W: 503
      W-->>K: MSG-CHAT-ERROR + lối Messenger
    end
  end
```

*Chú thích:* khối xanh = mới. Mỗi nhánh `alt` là ít nhất một test (AC-D2-01…09) với model giả.

## Contract [T]
Endpoint chat mới ở api `/pii/chat` (TL, 2026-12-17) và schema ở `web:lib/schemas`; chưa có: contract-check chạy ở plan.

## ADR [T]
Chọn model và gửi nội dung khách gõ ra nước ngoài là quyết định khó đảo ngược (Nghị định 13/2023): cần
[ADR-003](../../design/adr/ADR-003-chatbot-ai-provider.md), do Leonard viết, AI soạn nháp. Bản miễn phí của Gemini API có thể dùng nội dung để
cải thiện sản phẩm, nên chọn bản trả phí; ADR-003 trích điều khoản hiện hành, MSG-CHAT-NOTICE phải khớp (TL, 2026-12-17).

## Chuyển đổi / rollout [T]
Api deploy trước web; thiếu khoá model thì nút "Hỏi AI" giữ như hôm nay (TL, 2026-12-17); bật khi bộ câu hỏi mẫu chạy sạch.
