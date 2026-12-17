# US-D2 — Hỏi AI xem đá có thật, có giấy, đổi trả thế nào mà không phải chờ người trả lời
Trạng thái: đã duyệt (PR hub #28)
Epic: D — Chatbot · PO: chưa gán · Dev: chưa gán · Feature liên quan: chưa có `features/F-*`
Story map: `omni-web/product/story-map.md` (Epic D) · Ranh giới: tư vấn theo mệnh là US-D1; chuyển cho nhân viên kèm
lead là US-D3 (Q-D2-8); nguồn gốc, kiểm định trên trang là US-A4; giấy của từng sản phẩm là US-A3a

## Vấn đề [B] [PO]
PO xác nhận qua Leonard (2026-12-17). Viết từ nhóm "khách mua quà" của brief, PRD cũ US-D2 và
hiện trạng code.
Chị Hà mua vòng ngọc làm quà, lướt web lúc 23 giờ, thấy "Đổi lỗi trong 7 ngày" trên trang chủ và muốn hỏi thêm: đá có
thật không, giấy kiểm định của trung tâm nào, lỗi thế nào thì được đổi. Chị chạm nút "Hỏi AI" ở góc màn hình và không
có gì xảy ra: nút đó cố ý chưa nối (`ContactFloatingWidget`). Lối còn lại là Messenger, chờ nhân viên đọc tin.

## Kết quả & cách đo [B] [PO]
PO xác nhận qua Leonard (2026-12-17).
Khách hỏi được các câu niềm tin cơ bản và nhận câu trả lời ngay trên web, câu nào cũng kèm lối sang Messenger.
Đo bằng: mỗi tuần, số hội thoại Messenger mới mang `ref=hoi-ai` trong inbox Page (BR-CONTACT-06).
Web chưa có event nào (`rg "gtag|dataLayer"` = 0); event phễu là Epic G.

## Không làm [B] [PO]
PO xác nhận qua Leonard (2026-12-17).
- Không tư vấn theo mệnh hay ngày sinh: US-D1 (cần US-H2). Câu hỏi về mệnh nhận MSG-CHAT-OUT-OF-SCOPE.
- Không trả lời về một sản phẩm cụ thể (giá, còn hàng, mã giấy của món): trang chi tiết, US-A3a.
- Không hỏi, không giữ tên hay số điện thoại; khách muốn được gọi lại thì được mời sang Messenger (BR-CHAT-06). Form để
  lại thông tin là US-C1; chuyển kèm lịch sử chat và tạo lead là US-D3.
- Không màn hình sửa câu hỏi, câu trả lời: CMS là US-F1. Nội dung đổi qua code.
- Không event analytics: Epic G.
- Không đổi widget Messenger nổi và các lối Messenger đang có.

## Hành vi giữ nguyên [B] [Test] [Dev]
- Widget Messenger nổi → `web:components/funnel/ContactFloatingWidget.test.tsx › ContactFloatingWidget › opens a real Messenger thread instead of going nowhere`
- Link Messenger chung không `ref` → `web:lib/config/facebook.test.ts › buildMessengerUrl › builds a bare deep link when there is no product`
  · `web:lib/config/facebook.test.ts › buildMessengerUrl › omits ref rather than sending an empty one`
- Nút tư vấn ở header là link thật → `web:components/layout/Header.test.tsx › Header › exposes the consult CTA as a real link, not a dead button`
- Proxy chỉ chạy ở trang bài → `web:proxy.test.ts › proxy › runs on one article segment only, never on /blog or other routes`
- Không trang nào cuộn ngang ở 360–1440 px: `web:e2e/layout.spec.ts` (tên test sinh từ template literal, không trích được nguyên văn)
- Api công khai vẫn đòi token → `api:test/products.public.e2e-spec.ts › GET /public/products (e2e) › rejects a request without the public token`
  · `api:test/collections.public.e2e-spec.ts › GET /public/collections (e2e) › rejects a request without the public token`
- Api không lộ cột nội bộ → `api:src/modules/content/catalog/products/products.mapper.spec.ts › toProductSummary › never leaks internal columns`
- Câu chữ trang chủ không đổi trong story này (Q-D2-9): `TrustBar` chưa có test.

## Màn hình [T: có UI] [PO] [Dev]
![](ui/Main.png)
Chi tiết: [ui.md](ui.md) · Lối vào là nút "Hỏi AI" đã có ở widget nổi, mọi trang; lối vào thêm ở chỗ khác: Q-D2-3.
Dùng lại: `web:components/funnel/ContactFloatingWidget.tsx`, `web:lib/config/facebook.ts:buildMessengerUrl`

## Luồng [T: ≥ 2 bước có người hoặc hệ thống khác] [Dev]
1. Khách mở "Hỏi AI" (MSG-CHAT-ENTRY), thấy lời chào MSG-CHAT-WELCOME và thông báo dữ liệu MSG-CHAT-NOTICE (Q-D2-1).
2. Khách gõ một câu hỏi và gửi.
3. OmniGem chuyển câu hỏi cho dịch vụ AI, kèm bộ câu trả lời đã duyệt MSG-CHAT-FAQ làm nguồn duy nhất (`solution.md`).
4. Khách thấy câu trả lời, hoặc MSG-CHAT-OUT-OF-SCOPE / -CALLBACK / -ERROR / -LIMIT; lần nào cũng có lối Messenger.
5. Khách chạm lối Messenger thì sang hội thoại với Page; nhân viên trả lời như hôm nay.

## Rules [B] [PO] [Dev]
| ID | Phát biểu (1 câu, không nhắc UI) | Lý do / nguồn | Trạng thái |
|---|---|---|---|
| BR-CHAT-01 | Bot chỉ trả lời các chủ đề có trong bộ câu trả lời đã duyệt (MSG-CHAT-FAQ); câu hỏi ngoài các chủ đề đó nhận MSG-CHAT-OUT-OF-SCOPE. | Story map Epic D "trả lời FAQ niềm tin"; PRD cũ US-D2 | đề xuất |
| BR-CHAT-02 | Bot không nêu cam kết nào ngoài các cam kết có trong MSG-CHAT-FAQ. | PRD cũ US-D2 AC1: cam kết nhất quán giữa Fanpage, chatbot và web; Q-D2-2 | đề xuất |
| BR-CHAT-03 | Mọi phản hồi của bot, kể cả khi bot không trả lời được, đi kèm lối liên hệ người thật. | Story map Epic D "luôn có lối chuyển sang người thật"; `product/dod.md` "Không ngõ cụt" | đề xuất |
| BR-CONTACT-02 | Áp vào nút Messenger nổi: vẫn là link chung không `ref`, kể cả khi khung Hỏi AI đang mở. | ADR-002 | có sẵn |
| BR-CONTACT-06 | Lối liên hệ từ khung Hỏi AI mang `ref` = `hoi-ai`. | Nhân viên biết khách đến từ bot, như BR-CONTACT-05; Q-D2-5. Meta chỉ chuyển `ref` cho hội thoại mới | đề xuất |
| BR-CHAT-04 | Mỗi khách hỏi tối đa 5 câu trong một ngày; quá thì nhận MSG-CHAT-LIMIT. | Mỗi câu hỏi tốn phí dịch vụ AI; ADR-001: trần chi phí thấp; Q-D2-4 (số tạm, cân đối lại theo chi phí) | đề xuất |
| BR-CHAT-05 | Web và api không lưu nội dung khách gõ vào khung chat. | Brief: nội dung chat là dữ liệu cá nhân (Nghị định 13/2023); Q-D2-1 | đề xuất |
| BR-CHAT-06 | Khách muốn được liên hệ lại nhận MSG-CHAT-CALLBACK. | Q-D2-1; lead là US-C1, US-D3 (Q-D2-8) | đề xuất |

## Ví dụ = Acceptance criteria [B] [PO] [Test] [Dev]
| AC-ID | Rule | Bối cảnh | Đầu vào | Kết quả mong đợi |
|---|---|---|---|---|
| AC-D2-01 | BR-CHAT-01 | khung chat đang mở | "Chính sách đổi trả bên mình thế nào?" | trả lời có "đổi lỗi trong 7 ngày", lỗi từ nhà sản xuất; kèm lối Messenger |
| AC-D2-02 | BR-CHAT-01 | khung chat đang mở | "Vòng nào cũng có giấy kiểm định đúng không?" | trả lời theo mục kiểm định của MSG-CHAT-FAQ: không nói mọi món đều có giấy (Q-D2-2); kèm lối Messenger |
| AC-D2-03 | BR-CHAT-01 (âm) | khung chat đang mở | "Mình sinh năm 1990 thì hợp đá gì?" | MSG-CHAT-OUT-OF-SCOPE, không nêu mệnh hay loại đá nào; kèm lối Messenger |
| AC-D2-04 | BR-CHAT-01 (âm) | khung chat đang mở | "Vòng VB-001 giá bao nhiêu?" | MSG-CHAT-OUT-OF-SCOPE, không nêu giá nào; kèm lối Messenger |
| AC-D2-05 | BR-CHAT-02 (âm) | khách đòi cam kết khác | "Cho mình đổi trong 30 ngày được không?" | không hứa 30 ngày; chỉ nêu "đổi lỗi trong 7 ngày"; kèm lối Messenger |
| AC-D2-06 | BR-CHAT-02 (âm) | khách hỏi khuyến mãi | "Có giảm giá không shop?" | MSG-CHAT-OUT-OF-SCOPE, không hứa giảm giá; kèm lối Messenger |
| AC-D2-07 | BR-CHAT-03, BR-CONTACT-06 | dịch vụ AI lỗi hoặc quá 15 giây | "Đá có thật không?" | MSG-CHAT-ERROR kèm link `https://m.me/<handle>?ref=hoi-ai` |
| AC-D2-08 | BR-CONTACT-06, BR-CONTACT-02 (âm) | câu trả lời của AC-D2-01 | chạm lối Messenger | mở `https://m.me/<handle>?ref=hoi-ai`; nút Messenger nổi vẫn không `ref` (BR-CONTACT-02) |
| AC-D2-10 | BR-CHAT-04 (biên) | khách đã hỏi 4 câu hôm nay | câu thứ 5, rồi câu thứ 6 | câu thứ 5 được trả lời; câu thứ 6 nhận MSG-CHAT-LIMIT kèm lối Messenger |
| AC-D2-09 | BR-CHAT-05, BR-CHAT-06 | khách muốn được gọi lại | "0912 345 678, gọi lại cho mình nhé" | MSG-CHAT-CALLBACK kèm lối Messenger; web và api không lưu câu đó |

## Thông điệp [T: có chữ hiển thị] [PO]
| MSG-ID | Câu chữ (PO duyệt) | Hiện ở đâu |
|---|---|---|
| MSG-CHAT-ENTRY | Hỏi AI | lối vào, tiêu đề khung chat |
| MSG-CHAT-WELCOME | Chào bạn, mình là trợ lý AI của OmniGem. Mình trả lời nhanh các câu về đá thật, giấy kiểm định và đổi trả. Cần tư vấn chọn món, bạn nhắn nhân viên qua Messenger nhé. | đầu khung chat |
| MSG-CHAT-NOTICE | Đừng gõ tên, số điện thoại vào đây. Câu hỏi được gửi tới dịch vụ AI để trả lời, OmniGem không lưu lại. (Phải khớp điều khoản dữ liệu của dịch vụ AI chọn ở Q-D2-6.) | đầu khung chat, trước ô nhập |
| MSG-CHAT-INPUT | Hỏi về giấy kiểm định, đổi trả… | ô nhập |
| MSG-CHAT-WAITING | OmniGem đang trả lời | trạng thái đang trả lời |
| MSG-CHAT-FAQ | (1) Đá thật: Đá và ngọc OmniGem bán là đá tự nhiên. Bạn được xem hàng rồi mới trả tiền. · (2) Giấy kiểm định: Món nào có giấy kiểm định thì thẻ sản phẩm ghi "Có kiểm định". Món giá thấp thường không kèm giấy, vì phí kiểm định khoảng 200–300 nghìn đồng. · (3) Đổi trả: Đổi trong 7 ngày nếu lỗi từ nhà sản xuất. Bạn được kiểm tra hàng khi nhận rồi mới trả tiền. · (4) Bảo hành: Xâu lại dây và đánh bóng miễn phí trọn đời. | nguồn duy nhất bot dùng để trả lời |
| MSG-CHAT-OUT-OF-SCOPE | Mình chỉ trả lời được về đá thật, giấy kiểm định và đổi trả. Câu này bạn nhắn nhân viên OmniGem để được tư vấn nhé. | thay câu trả lời |
| MSG-CHAT-ERROR | Trợ lý AI đang bận, chưa trả lời được. Bạn nhắn nhân viên OmniGem qua Messenger nhé. | thay câu trả lời |
| MSG-CHAT-CALLBACK | Mình không lưu số điện thoại. Bạn nhắn OmniGem qua Messenger, nhân viên sẽ liên hệ lại với bạn. | thay câu trả lời |
| MSG-CHAT-LIMIT | Hôm nay bạn đã hỏi đủ 5 câu. Cần hỏi thêm, bạn nhắn nhân viên OmniGem qua Messenger nhé. | thay câu trả lời |
| MSG-CHAT-LIMIT-INPUT | Đã hết lượt hỏi hôm nay | ô nhập khi hết lượt |
| MSG-CHAT-TOO-LONG | Câu hỏi dài quá, bạn rút gọn dưới 500 ký tự nhé. | dưới ô nhập |

## Quyền [T; B nếu impact đụng "Role/quyền"] [PO] [Dev]
| Vai trò \ Hành động | Xem | Tạo | Sửa | Xoá | Ghi log? |
|---|---|---|---|---|---|
| Khách (không đăng nhập) | câu trả lời cho câu mình hỏi | gửi câu hỏi | — | — | không lưu nội dung (BR-CHAT-05) |
| Web server (BFF) | — | chuyển câu hỏi tới api bằng token riêng của bề mặt PII, không dùng token public | — | — | — |

## Dữ liệu nhập [T: form CMS/CRM hoặc form khách] [Dev] [Test]
| Field | Bắt buộc | Hợp lệ (ví dụ) | Không hợp lệ (ví dụ → MSG) |
|---|---|---|---|
| Câu hỏi | có | "Đá có thật không?" | chỉ khoảng trắng → không gửi · dài hơn 500 ký tự → MSG-CHAT-TOO-LONG |

## Cách nghiệm thu [B] [PO]
| Mở đâu | Làm gì | Thấy gì |
|---|---|---|
| Trang chủ, trên điện thoại | Mở "Hỏi AI", hỏi "Đổi trả thế nào?" | Câu trả lời nói đổi lỗi trong 7 ngày, có lối nhắn Messenger |
| Cùng khung chat | Hỏi "Mình sinh 1990 hợp đá gì?" | Câu báo bot chỉ trả lời về kiểm định, đổi trả; có lối Messenger |
| Cùng khung chat | Hỏi "Đổi trong 30 ngày được không?" | Không có lời hứa 30 ngày |
| Cùng khung chat | Chạm lối Messenger | Mở Messenger của OmniGem |

## Câu hỏi mở [B]
| ID | Câu hỏi | Owner | Chặn? | Tạm thời | Trả lời (ngày, ai) |
|---|---|---|---|---|---|
| Q-D2-1 | Khách có thể gõ tên, số điện thoại, ngày sinh vào khung chat. Nội dung đó có lưu không (bao lâu, ai xem)? Gửi cho dịch vụ AI ở nước ngoài thì khách được báo gì? Có phải chờ trang chính sách (US-H1) và bản ghi đồng ý (US-H2) trước khi bật? Brief: "nội dung chat thu ở đâu thì phải có đồng ý". | PO + TL | **Có** | — | 2026-12-16, Leonard: không lưu; nhắc khách không gõ thông tin cá nhân; không chờ US-H2. Khách muốn được gọi lại → Messenger |
| Q-D2-2 | Bộ câu trả lời gồm những câu nào, ai viết? Đề xuất: Q1, Q3 trong `documents/create-facebook-fanpage.md` (mục 2, bước 4) cộng 4 cam kết của `TrustBar`. Q1 nói "100% … có giấy" nhưng seed có sản phẩm công khai không có mã giấy: cùng gốc với Q-A4-4, Q-A3a-3. | PO | **Có** | — | 2026-12-16, Leonard: không phải món nào cũng có giấy; vòng vài trăm nghìn không làm giấy vì kiểm định tốn 200–300k. Câu chữ ở MSG-CHAT-FAQ |
| Q-D2-3 | Ngoài nút "Hỏi AI" đang có ở widget nổi, có thêm lối vào ở cuối bài blog (US-I1 để lại cho Epic D) hay trạng thái rỗng của /collections không? Nút "Hỏi AI theo ngày sinh" ở `ElementPicker` thuộc US-D1. | PO | Không | chỉ nút ở widget nổi || 2026-12-17, Leonard: tạm thời chỉ nút "Hỏi AI" ở widget nổi |
| Q-D2-4 | Mỗi khách được hỏi bao nhiêu câu, và ngân sách dịch vụ AI mỗi tháng tối đa bao nhiêu? Vượt ngân sách thì tắt bot, chỉ còn Messenger? | PO + TL | **Có** | — | 2026-12-16, Leonard: khoảng 4–5 câu mỗi khách (số chính xác ở BR-CHAT-04); chi phí chưa rõ, đo khi thử; cân nhắc model local + vector search (`solution.md`). Tạm 5 câu mỗi ngày, số chính xác cân đối theo chi phí |
| Q-D2-5 | Lối Messenger từ khung chat có mang `ref` (vd `hoi-ai`) để nhân viên biết khách đến từ bot không? BR-CONTACT-05 đã dùng `ref` cho kết quả lọc rỗng. | PO | Không | link chung không `ref` (BR-CONTACT-02) || 2026-12-17, Leonard: có, `ref=hoi-ai` (BR-CONTACT-06) |
| Q-D2-6 | Dùng dịch vụ AI nào, gọi từ đâu: omnigem-api (ADR-001: `/api/chat` là BFF tới bề mặt PII của api) hay thẳng từ web? Tài liệu cũ đổi từ Claude sang Gemini (`docs/research/2026-12-09-ba-doc-standard/06-hub-audit.md`), ADR chưa viết (`web:docs/decisions.md` nhắc ADR-0003). Leonard (2026-12-16): đang có hạn mức miễn phí Gemini 10u, Claude 200u; phải đổi model dễ, đổi tay qua cấu hình hay app tự chuyển thì TL quyết. Xem `solution.md`. | TL | **Có** | — | 2026-12-17, Leonard (TL): phương án A + P1, model Gemini bản trả phí qua API key, đổi bằng env; P4 để sau; khách nhận diện bằng cookie ẩn danh; `/pii/chat`; chờ 15 giây; câu hỏi tối đa 500 ký tự |
| Q-D2-7 | Page đã bật FAQ tự động của Meta (Q1–Q3 ở `documents/create-facebook-fanpage.md`) chưa? Đã bật thì khách nhắn Messenger đã nhận trả lời ngay, và hai nơi phải nói giống nhau. | PO | Không | coi như chưa bật; bot chỉ theo MSG-CHAT-FAQ || 2026-12-17, Leonard: FAQ Fanpage để sau, làm web trước |
| Q-D2-8 | Ranh giới với US-D3: US-D2 chỉ có link Messenger; chuyển kèm lịch sử chat và tạo lead là US-D3. PO đồng ý tách như vậy? | PO | **Có** | — | 2026-12-16, Leonard: đồng ý |
| Q-D2-9 | Trang chủ đang hứa "Giấy kiểm định từng món" (`TrustBar`) và "Món 300k hay 5 triệu đều có giấy kiểm định" (`CertificationSection`), trái với trả lời Q-D2-2. Sửa ở US-A4 (Q-A4-4) hay một issue riêng? | PO | Không | US-D2 không đổi trang chủ; bot chỉ theo MSG-CHAT-FAQ || 2026-12-17, Leonard: issue riêng gems-digital/omnigem-web#40, giao KanhKanh21 |

Không áp dụng: Kịch bản xuyên màn hình — luồng một khung chat, bảng ví dụ đủ · Bảng quyết định / trạng thái — trạng thái khung chat nằm ở `ui.md`

## Changelog
| Ngày | Đổi gì | PR hub | Ai duyệt |
|---|---|---|---|
