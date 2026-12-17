# ADR-003 — Chatbot "Hỏi AI": Gemini bản trả phí, gọi từ omnigem-api, không lưu nội dung

Trạng thái: **ACCEPTED** — 2026-12-17 (duyệt khi merge PR hub #28, cùng spec US-D2).
Người quyết: Leonard (tech lead) + Product Owner (câu chữ cho khách).
Liên quan: `omni-web/specs/US-D2-faq-chatbot/` (README, `solution.md`); ADR-001 (topology, cô lập PII); ADR-002
(Messenger-first); `omni-web/product/brief.md` (dữ liệu cá nhân, Nghị định 13/2023).

## Bối cảnh

US-D2 nối nút "Hỏi AI" (đang có, chưa hoạt động) thành khung chat trả lời câu hỏi niềm tin (đá thật, giấy kiểm định,
đổi trả, bảo hành). Câu trả lời cần một model ngôn ngữ của bên thứ ba, nên câu khách gõ rời khỏi hệ thống của
OmniGem và được xử lý ở nước ngoài.

- Khách có thể gõ tên, số điện thoại, ngày sinh vào khung chat. Brief coi nội dung chat là dữ liệu cá nhân, phải có
  đồng ý nơi thu (Nghị định 13/2023); bản ghi đồng ý (US-H2) và trang chính sách (US-H1) chưa có.
- ADR-001 xếp chat vào bề mặt **PII** của `omnigem-api`; Route Handler `/api/chat` ở web chỉ là BFF chuyển tiếp.
- Đang có hạn mức miễn phí Gemini (10u) và Claude (200u). Bản miễn phí của Gemini API có thể dùng nội dung gửi lên để
  cải thiện sản phẩm của Google; bản trả phí thì không (phải đối chiếu lại điều khoản hiện hành trước khi bật).
- Chi phí theo lượt hỏi chưa đo được; phải đổi được model mà không viết lại code.

## Quyết định

1. **Đường đi:** trình duyệt → Route Handler BFF của web (server-only) → `omnigem-api` `/pii/chat` (guard riêng của bề
   mặt PII, không dùng token public) → Gemini. Trình duyệt không bao giờ gọi model trực tiếp; khoá API chỉ nằm ở api.
2. **Model:** **Gemini bản trả phí**, gọi bằng API key của tài khoản trả phí. Api giữ một interface nhà cung cấp; model
   đang dùng chọn bằng biến môi trường, đổi tay (không tự chuyển model khi lỗi ở bản đầu).
3. **Dữ liệu gửi đi tối thiểu:** chỉ câu hỏi của khách và bộ câu trả lời đã duyệt `MSG-CHAT-FAQ`. Không gửi định danh
   khách (cookie, IP), không gửi dữ liệu sản phẩm (giá, mã giấy).
4. **Không lưu:** web và api không lưu nội dung câu hỏi hay câu trả lời, kể cả trong log ứng dụng (BR-CHAT-05). Không
   có bảng Prisma nào cho chat ở US-D2.
5. **Giới hạn chi phí:** 5 câu mỗi khách mỗi ngày (BR-CHAT-04), đếm theo cookie ẩn danh httpOnly do BFF đặt, hết hạn
   sau một ngày; không dùng IP. Model không trả lời trong 15 giây thì khách nhận MSG-CHAT-ERROR kèm lối Messenger.
6. **Báo khách:** khung chat luôn hiện MSG-CHAT-NOTICE ("Đừng gõ tên, số điện thoại vào đây. Câu hỏi được gửi tới dịch
   vụ AI để trả lời, OmniGem không lưu lại."). Đổi nhà cung cấp hay gói dịch vụ thì câu này phải được xét lại.

## Phương án đã loại

| Phương án | Vì sao loại |
|---|---|
| Web gọi thẳng model | Trái ADR-001; khoá AI và giới hạn lượt nằm ở web; US-D3 (lưu lead) phải dời sang api |
| Không dùng AI, câu trả lời cố định | Khách không hỏi bằng lời của mình được; nút "Hỏi AI" thành tên sai |
| Gemini bản miễn phí | Nội dung có thể bị dùng để cải thiện sản phẩm Google; câu báo khách phải nói điều đó |
| Tự chuyển sang model dự phòng khi lỗi | Hai model trả lời khác giọng, phải kiểm cả hai; để sau khi có số liệu |
| Model chạy local + vector search | Cần máy chạy model, chất lượng tiếng Việt chưa biết; bộ FAQ chỉ 4 mục, chưa cần tìm kiếm |

## Hệ quả

- `omnigem-api` có bề mặt PII đầu tiên: module chat, guard riêng, endpoint đầu tiên nhận body. Env mới ở api: khoá
  Gemini, token PII; ở web: token PII. Thiếu khoá model ở môi trường nào thì nút "Hỏi AI" giữ như hôm nay ở đó.
- Google thành bên xử lý dữ liệu ở nước ngoài: trang chính sách quyền riêng tư (US-H1) phải liệt kê Google/Gemini cùng
  Messenger (ADR-002) trong danh sách bên nhận.
- Trước khi bật ở production: TL đọc lại điều khoản dữ liệu hiện hành của Gemini API bản trả phí và ghi link, ngày
  đọc vào `decisions.md` của task US-D2; chạy bộ câu hỏi mẫu (AC-D2-01…06) với model thật.
- Lưu nội dung chat, lead từ chat (US-D3) hay tư vấn theo ngày sinh (US-D1) cần ADR mới hoặc sửa ADR này, cùng
  bản ghi đồng ý của US-H2.

## Điều kiện xem lại

Chi phí thực tế vượt ngân sách PO đặt; chất lượng tiếng Việt của Gemini không qua bộ câu hỏi mẫu; điều khoản dữ liệu
của gói trả phí đổi; hoặc US-D3 cần lưu hội thoại.
