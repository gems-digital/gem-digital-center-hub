# US-H1 — Đọc được OmniGem làm gì với thông tin của mình trước khi gửi
Trạng thái: nháp
Epic: H — Dữ liệu cá nhân · PO: chưa gán · Dev: chưa gán · Feature liên quan: `features/F-faq-chatbot.md`
Story map: `omni-web/product/story-map.md` (Epic H) · Ranh giới: bản ghi đồng ý là US-H2; kênh xem, sửa, xoá dữ liệu là
US-H3; đồng ý cho analytics là Epic G · Căn cứ và nghiên cứu pháp lý: `documents/phap-ly/bao-cao-bvdlcn-2026-12.md` (PR hub #33)

## Vấn đề [B] [PO]
Đề xuất của người soạn; PO xác nhận hoặc sửa. Viết từ PRD cũ US-H1, ADR-002, ADR-003, báo cáo pháp lý và hiện trạng code.
Chị Hà chạm "Chính sách quyền riêng tư" ở footer và không có gì xảy ra: link là `#` (`web:components/layout/Footer.tsx`).
Không trang nào nói web ghi gì về chị, ai giữ, và việc bấm "Nhắn tin" đưa chị sang Meta (ADR-002).
Hỏi AI (ADR-003) và form tư vấn (US-C1) gửi hoặc lưu dữ liệu cá nhân, nên chỉ bật ở production khi đã có bản chính sách
mô tả chúng (BR-PRIVACY-05). US-H2, US-C1, US-D1 và US-D3 đều cần một bản chính sách có mã phiên bản để trỏ tới.

## Kết quả & cách đo [B] [PO]
Đề xuất của người soạn; PO xác nhận hoặc sửa.
Khách đọc được, từ mọi trang, OmniGem thu gì, để làm gì, gửi cho ai và liên hệ ai về dữ liệu của mình.
Đo bằng: không còn link chính sách nào trỏ `#` (`rg 'href: "#"' components/layout/Footer.tsx`) · production không gọi
`/api/chat` được khi bản chính sách đang hiệu lực chưa mô tả Hỏi AI (AC-H1-06) · chủ hộ duyệt nội dung (Q-H1-1).

## Không làm [B] [PO]
Đề xuất của người soạn; PO xác nhận hoặc sửa.
- Không làm cờ bật, tắt Hỏi AI: web#47 (phải merge trước production). Không bật Hỏi AI ở production; bản chính sách mô tả Hỏi AI (Google Gemini) là phiên bản sau, cùng các điều kiện ở
  mục 7 báo cáo pháp lý (hồ sơ chuyển dữ liệu ra nước ngoài, câu chữ theo Luật AI).
- Không thu, không lưu đồng ý (ô đồng ý, bản ghi đồng ý): US-H2. Không form lead: US-C1, cũng sau cờ tắt.
- Không kênh để khách xem, sửa, xoá dữ liệu: US-H3. Trang chỉ nêu các quyền và một cách liên hệ (Q-H1-5).
- Không banner cookie, không đồng ý cho analytics: Epic G.
- Không lập, không nộp hồ sơ gửi cơ quan nhà nước: việc pháp lý ngoài web (Q-H1-6).
- Không chuyển hosting sang Contabo trong story này: `robots.ts` (đọc `VERCEL_ENV`) và `clientIp` (tin `x-forwarded-for`
  đầu tiên) là chore riêng (Phụ thuộc trong `impact.md`).
- Không màn hình sửa chính sách: CMS là US-F1. Nội dung đổi qua code. Các link `#` khác ở footer giữ nguyên.

## Hành vi giữ nguyên [B] [Test] [Dev]
- Hỏi AI bật thì khung vẫn hiện nguyên văn MSG-CHAT-NOTICE → `web:components/funnel/AskAiPanel.test.tsx › AskAiPanel › is a dialog named Hỏi AI with the welcome, the notice and a close button`
- Thiếu cấu hình chat thì `/api/chat` trả 404 → `web:app/api/chat/route.test.ts › POST /api/chat — switched off › answers 404 and calls nothing when the chat is not configured`
- Proxy chỉ chạy ở trang bài → `web:proxy.test.ts › proxy › runs on one article segment only, never on /blog or other routes`
- Sitemap vẫn có /blog và mọi bài đã xuất bản, mỗi địa chỉ một lần → `web:app/sitemap.test.ts › sitemap › AC-I1-07: lists /blog and every published article, no draft`
  · `web:app/sitemap.test.ts › sitemap › lists each address once`
- Trang 404 giữ các lối ra → `web:app/not-found.test.tsx › NotFound › points each CTA at the route it is meant to reach`
- Không trang nào cuộn ngang ở 360–1440 px: `web:e2e/layout.spec.ts` (tên test sinh từ template literal, không trích được nguyên văn)
- Footer chưa có test: link mới giữ bằng AC-H1-01.

## Màn hình [T: có UI] [PO] [Dev]
Chưa có ảnh: trang chưa tồn tại; vẽ bằng `/omni-gem-sdlc:ui start US-H1`.
Vị trí: trang mới `/chinh-sach-quyen-rieng-tu` (Q-H1-4), link từ footer mọi trang và từ MSG-CHAT-NOTICE khi Hỏi AI bật;
khối thông tin hộ kinh doanh ở footer mọi trang (Q-H1-11).
Dùng lại: `web:components/layout/Footer.tsx`, `web:components/funnel/ask-ai-copy.ts`

## Rules [B] [PO] [Dev]
| ID | Phát biểu (1 câu, không nhắc UI) | Lý do / nguồn | Trạng thái |
|---|---|---|---|
| BR-PRIVACY-01 | Chính sách quyền riêng tư công khai, mở được từ mọi trang và từ mọi nơi thu hoặc gửi đi dữ liệu cá nhân. | PRD cũ US-H1 AC1; Luật 91/2025 Đ9 k2 | đề xuất |
| BR-PRIVACY-02 | Chính sách nêu dữ liệu nào được thu, để làm gì, bên nào nhận, và việc xử lý diễn ra ngoài Việt Nam nếu có. | PRD cũ US-H1 AC2; NĐ 356/2025; báo cáo pháp lý mục 3 | đề xuất |
| BR-PRIVACY-03 | Mỗi bản chính sách có mã phiên bản và ngày hiệu lực; biết được khách đã thấy bản nào. | PRD cũ US-H2 AC1; ADR-001 `privacy_policy_version` | đề xuất |
| BR-PRIVACY-04 | Chính sách chỉ mô tả dữ liệu mà web production đang thu ở thời điểm bản đó có hiệu lực. | Q-H1-2 | đề xuất |
| BR-PRIVACY-05 | Một tính năng thu hoặc gửi đi dữ liệu cá nhân chỉ bật ở production khi bản chính sách mô tả nó đã có hiệu lực. | Leonard 2026-12-20 | đề xuất |
| BR-SELLER-01 | Mọi trang công khai tên, địa chỉ, mã số thuế, số đăng ký kinh doanh và cách liên hệ của hộ kinh doanh bán hàng. | Luật TMĐT 122/2025 Đ11; NĐ 248/2026 Đ4; Q-H1-11 | đề xuất |

## Ví dụ = Acceptance criteria [B] [PO] [Test] [Dev]
| AC-ID | Rule | Bối cảnh | Đầu vào | Kết quả mong đợi |
|---|---|---|---|---|
| AC-H1-01 | BR-PRIVACY-01 | trang chủ, /collections, một bài blog, trang 404 | chạm "Chính sách quyền riêng tư" ở footer | mở trang chính sách; không trang nào còn link `#` cho mục này |
| AC-H1-02 | BR-PRIVACY-01 | môi trường bật Hỏi AI, khung đang mở | đọc thông báo dữ liệu (MSG-CHAT-NOTICE) | có link tới trang chính sách |
| AC-H1-03 | BR-PRIVACY-02 | trang chính sách bản đầu | đọc mục bên nhận | nêu nhà cung cấp máy chủ và nơi đặt (Q-H1-8), Meta khi khách sang Messenger, và việc xử lý ở ngoài Việt Nam nếu có |
| AC-H1-04 | BR-PRIVACY-03 | trang chính sách | mở trang | thấy mã phiên bản và ngày hiệu lực |
| AC-H1-05 | BR-PRIVACY-04 (âm) | trang chính sách bản đầu | đọc mục dữ liệu thu | có nhật ký truy cập máy chủ; không nhắc câu hỏi Hỏi AI, Google, cookie `omnigem_chat`, tên, SĐT, ngày sinh |
| AC-H1-06 | BR-PRIVACY-05 (âm) | production, bản chính sách hiệu lực chưa mô tả Hỏi AI | gửi `POST /api/chat`; mở bất kỳ trang nào | 404, không gọi api, không đặt cookie; không có nút "Hỏi AI" (cờ `FEATURE_ASK_AI`, web#47) |
| AC-H1-07 | BR-PRIVACY-05 (âm) | build production, cấu hình bật Hỏi AI, bản chính sách chưa mô tả Hỏi AI | chạy build | build và khởi động báo lỗi nêu tên cờ và mã phiên bản chính sách, như khi thiếu `FACEBOOK_PAGE_HANDLE` (phương án F) |
| AC-H1-08 | BR-SELLER-01 | trang chủ, một trang sản phẩm, trang chính sách | cuộn xuống footer | thấy tên hộ kinh doanh, địa chỉ, MST, số đăng ký, SĐT, email (đọc từ env, Q-H1-9) |

## Thông điệp [T: có chữ hiển thị] [PO]
| MSG-ID | Câu chữ (PO duyệt) | Hiện ở đâu |
|---|---|---|
| MSG-PRIVACY-LINK | Chính sách quyền riêng tư | footer (câu chữ đang có ở `Footer.tsx`), link trong khung chat |
| MSG-PRIVACY-BODY | Khung dưới đây; câu chữ do chủ hộ duyệt (Q-H1-1) | trang chính sách |
| MSG-SELLER-INFO | ‹cần PO: nhãn các dòng, gợi ý "Hộ kinh doanh · Địa chỉ · Mã số thuế · Giấy ĐKKD số · Điện thoại · Email"› | footer mọi trang |
| MSG-CHAT-NOTICE | Giữ câu đã ship, thêm link MSG-PRIVACY-LINK; câu chữ theo Luật AI đổi ở bản bật Hỏi AI | đầu khung Hỏi AI (đã ship ở F-faq-chatbot) |

### Khung MSG-PRIVACY-BODY (bản đầu, Hỏi AI và form tắt)
Sự thật lấy từ code và báo cáo pháp lý (có nguồn); lời văn do chủ hộ duyệt. Đầu trang: tóm tắt 5–7 dòng (báo cáo 6a).
1. **Bên kiểm soát dữ liệu:** tên hộ kinh doanh, địa chỉ, mã số thuế, số đăng ký, cách liên hệ, đọc từ env (Q-H1-5, Q-H1-9).
2. **Dữ liệu web thu:** nhật ký truy cập của máy chủ (IP, thời điểm, trang xem, trình duyệt); không cookie, không
   analytics, không form. Bấm "Nhắn tin" thì khách rời web sang Messenger.
3. **Để làm gì:** vận hành web, chống tấn công và tìm lỗi.
4. **Bên nhận và nơi xử lý:** nhà cung cấp máy chủ Contabo, đặt tại Singapore (Q-H1-8), tức xử lý ngoài Việt Nam.
   Bấm "Nhắn tin" là rời web: cuộc trò chuyện diễn ra trên Messenger theo chính sách của Meta.
5. **Lưu bao lâu:** nhật ký truy cập 14 ngày rồi xoá (Q-H1-10).
6. **Quyền của khách:** theo Luật 91/2025 Đ4 k1 và thời hạn phản hồi theo NĐ 356/2025 Đ5 (báo cáo 6a); bản đầu chỉ nêu
   cách liên hệ ở mục 1, kênh đầy đủ là US-H3.
7. **Bảo mật và khiếu nại:** web chạy qua HTTPS; máy chủ chỉ mở cổng web; web không lưu dữ liệu khách ngoài nhật ký
   truy cập. Khiếu nại hoặc yêu cầu về dữ liệu gửi qua SĐT, email ở mục 1; phản hồi trong 02 ngày làm việc (NĐ 356/2025 Đ5; NĐ 248/2026 Đ5).
8. **Không làm:** không bán dữ liệu, không quảng cáo theo hành vi, không analytics hay pixel.
9. **Phiên bản:** mã phiên bản, ngày hiệu lực; tính năng mới thu dữ liệu (Hỏi AI, form tư vấn) ra bản mới trước khi bật (BR-PRIVACY-05).

## Cách nghiệm thu [B] [PO]
| Mở đâu | Làm gì | Thấy gì |
|---|---|---|
| Trang chủ production, trên điện thoại | Cuộn xuống footer, chạm "Chính sách quyền riêng tư" | Trang chính sách, có phiên bản và ngày hiệu lực |
| Cùng trang | Đọc mục bên nhận dữ liệu | Nhà cung cấp máy chủ và Meta (Messenger); không nhắc Google hay Hỏi AI |
| Bất kỳ trang production nào | Tìm cách hỏi AI | Không gửi được câu hỏi nào (AC-H1-06) |
| Bất kỳ trang nào | Cuộn xuống footer | Tên, địa chỉ, MST, số đăng ký, SĐT, email của hộ kinh doanh |

## Câu hỏi mở [B]
| ID | Câu hỏi | Owner | Chặn? | Tạm thời | Trả lời (ngày, ai) |
|---|---|---|---|---|---|
| Q-H1-1 | Căn cứ là Luật 91/2025 và NĐ 356/2025, xử phạt NĐ 330/2026 (NĐ 13/2023 hết hiệu lực từ 01/01/2026; báo cáo pháp lý mục 2). Ai duyệt nội dung: chủ hộ dựa trên báo cáo, hay cần luật sư? | PO | **Có** | — | 2026-12-20, Leonard: chủ hộ duyệt, dựa trên báo cáo pháp lý (PR hub #33) |
| Q-H1-2 | Chính sách mô tả dữ liệu web đang thu hay cả dữ liệu sắp thu? | PO | **Có** | — | 2026-12-19, Leonard: chỉ mô tả cái đang chạy (BR-PRIVACY-04) |
| Q-H1-3 | Nội dung và phiên bản lưu ở đâu? Xem `solution.md`. | TL | **Có** | — | 2026-12-19, Leonard (TL): file markdown trước (phương án A) |
| Q-H1-4 | URL trang và có vào sitemap không? | PO | Không | `/chinh-sach-quyen-rieng-tu`, có trong sitemap | 2026-12-19, Leonard: đồng ý `/chinh-sach-quyen-rieng-tu`, có trong sitemap |
| Q-H1-5 | Bên kiểm soát dữ liệu là ai, khách liên hệ về dữ liệu qua đâu? | PO | **Có** | — | 2026-12-19, Leonard: hộ kinh doanh có cửa hàng; tên, địa chỉ, liên hệ đặt ở env, điền khi deploy (Q-H1-9) |
| Q-H1-6 | Hồ sơ đánh giá tác động (DPIA) và hồ sơ chuyển dữ liệu ra nước ngoài (CTIA): ai làm, hạn nào? Báo cáo: hộ kinh doanh miễn DPIA; CTIA cho Gemini chưa rõ có được miễn. | PO | Không | ngoài US-H1; lập CTIA trước khi bật Hỏi AI | |
| Q-H1-7 | Tắt Hỏi AI ở production tới khi có chính sách mô tả nó? | PO + TL | Không | cờ Hỏi AI tắt ở production | 2026-12-20, Leonard: Hỏi AI và form lead sau cờ, tắt ở production tới khi xong privacy (BR-PRIVACY-05) |
| Q-H1-8 | Hosting chuyển sang Contabo: đặt ở vùng nào? Hay VPS đặt tại Việt Nam để không có luồng dữ liệu ra nước ngoài (báo cáo 6c, Luật ANM)? | TL | **Có** | — | 2026-12-20, Leonard: không dùng Vercel; Contabo đặt tại Singapore |
| Q-H1-9 | Thiếu env thông tin bên kiểm soát dữ liệu thì build production báo lỗi, dev và preview hiện chữ giữ chỗ? | TL | Không | dev hiện chữ giữ chỗ; production chưa deploy | |
| Q-H1-10 | Nhật ký truy cập trên máy chủ tự quản giữ bao lâu? Tối thiểu hoá đòi ngắn; NĐ 333/2026 Đ20 k3 có thể đòi ≥ 12 tháng (báo cáo, câu hỏi pháp lý 11). | TL | **Có** | — | 2026-12-20, Leonard: 14 ngày |
| Q-H1-11 | Khối thông tin hộ kinh doanh (tên, địa chỉ, MST, số đăng ký, liên hệ) ở footer mọi trang (Luật TMĐT 122/2025 Đ11; NĐ 248/2026 Đ4): làm trong US-H1 hay story riêng, cùng chặn production? | PO | **Có** | — | 2026-12-20, Leonard: gộp vào US-H1 (BR-SELLER-01) |

Không áp dụng: Luồng — một trang đọc, không có bước của người hay hệ thống khác · Kịch bản xuyên màn hình — bảng ví dụ đủ · Bảng quyết định / trạng thái — trang tĩnh, không trạng thái · Quyền — trang công khai, không vai trò · Dữ liệu nhập — không có form

## Changelog
| Ngày | Đổi gì | PR hub | Ai duyệt |
|---|---|---|---|
