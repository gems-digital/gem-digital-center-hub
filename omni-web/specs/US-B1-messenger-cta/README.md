# US-B1 — Nhắn Messenger về đúng sản phẩm đang xem
Trạng thái: nháp (AI soạn, chờ PO + tech lead) · Epic: B — Phễu liên hệ · PO: <chưa gán> · Dev: <chưa gán>
Feature liên quan: widget liên hệ nổi, trạng thái rỗng /collections (chưa có `features/F-*`)
Story map: `omni-web/product/story-map.md` (Epic B) · Kênh: Messenger-first theo ADR-002 (bản PRD cũ ghi Zalo)

## Vấn đề [PO]
Chị Lan xem chiếc "Vòng mật siêu ú" (VB-001) trên điện thoại. Muốn hỏi thêm, chị bấm nút Messenger nổi ở góc màn
hình, rồi phải gõ lại "cái vòng màu mật giá 890k". Nhân viên phải hỏi lại là vòng nào; mất 2–3 tin nhắn, có khách
bỏ đi giữa chừng.

## Kết quả & cách đo [PO]
- Từ trang chi tiết, khách mở Messenger bằng một chạm và nhân viên biết đang hỏi sản phẩm nào.
  Đo bằng: sau 2 tuần, nhân viên inbox đếm trong 20 hội thoại mới có bao nhiêu hội thoại mở đầu đã có mã SP.
  (Đo bằng event: xem Q-B1-3.)

## Không làm [PO]
<!-- Đề xuất của người soạn; PO xác nhận hoặc sửa. -->
- Không làm Zalo (ADR-002: bật sau khi có doanh thu).
- Không nhúng Messenger Chat plugin, không tạo lead tự động từ tin nhắn (ADR-002: P3/P4, cần Meta app review).
- Không đổi lối liên hệ chung ở Home và /collections.
- Không làm nút "Hỏi AI" trên trang chi tiết (chatbot là Epic D).
- Màn hình không được hứa "nhân viên đã thấy mã của bạn": Meta chỉ gửi `ref` cho hội thoại **mới**.

## Hành vi giữ nguyên [Test] [Dev]
- Widget nổi dẫn tới `m.me/<handle>` không có `ref`
  → `web:components/funnel/ContactFloatingWidget.test.tsx › opens a real Messenger thread instead of going nowhere`
  và `web:lib/config/facebook.test.ts › builds a bare deep link when there is no product`
- Trạng thái rỗng /collections gửi `ref` lấy từ mô tả bộ lọc
  → `web:components/collections/CollectionsBoard.test.tsx › offers Messenger and a way back instead of an empty grid`
- Mã có dấu cách được mã hoá `%20`, không thành `+` → `web:lib/config/facebook.test.ts › encodes a space as %20, not +`

## Màn hình [PO] [Dev]
Chưa có ảnh: trang `/products/[slug]` chưa tồn tại (US-A3a). Khi có, chụp trang và khoanh vùng nút.
Vị trí đề xuất: ngay dưới khối giá, nằm trong màn hình đầu tiên trên mobile (theo US-A3 AC2) · Dạng: nút chính +
một dòng chữ nhỏ có mã SP · Dùng lại: `web:lib/config/facebook.ts:buildMessengerUrl`, `web:components/icons/MessengerIcon`

## Luồng [Dev]
### [Sequence] Liên hệ từ trang chi tiết
**Câu hỏi:** Khách chạm nút thì đi tới đâu, và nhân viên nhận được gì?

```mermaid
sequenceDiagram
  autonumber
  actor K as Khách
  participant W as omnigem-web
  participant M as Messenger
  actor N as Nhân viên
  K->>W: Chạm "Nhắn Messenger về sản phẩm này"
  rect rgb(223,245,227)
    W->>M: Mở m.me/omnigem.vn?ref=VB-001 (mới)
  end
  alt Khách chưa từng nhắn Page
    M->>N: Hội thoại mới kèm ref = VB-001
  else Khách đã có hội thoại với Page
    M->>N: Tin nhắn không có ref
    Note over K,N: Khách tự gửi mã nhờ dòng "Mã sản phẩm" (BR-CONTACT-04)
  end
  N-->>K: Tư vấn đúng sản phẩm
```

*Chú thích:* khối nền xanh là phần mới. Nhánh `alt` thứ hai là lý do cần BR-CONTACT-04.

## Rules [PO] [Dev]
| ID | Phát biểu | Lý do / nguồn | Trạng thái |
|---|---|---|---|
| BR-CONTACT-01 | Lối liên hệ đặt trong ngữ cảnh một sản phẩm mang mã sản phẩm đó làm `ref`. | ADR-002 | có sẵn (`buildMessengerUrl`, chưa có nơi gọi kèm mã) |
| BR-CONTACT-02 | Lối liên hệ chung, không gắn ngữ cảnh, không mang `ref`. | ADR-002 | có sẵn (`app/layout.tsx`) |
| BR-CONTACT-03 | Mọi sản phẩm đang hiển thị công khai đều có lối liên hệ, kể cả khi không hiện giá. | "Không ngõ cụt" (`product/dod.md`) | đề xuất |
| BR-CONTACT-04 | Mã sản phẩm hiển thị cho khách đọc được, ngay cạnh lối liên hệ. | Meta chỉ gửi `ref` cho hội thoại mới | đề xuất |

## Ví dụ = Acceptance criteria [PO] [Test] [Dev]
Handle Page trong ví dụ: `omnigem.vn`. VB-001 lấy từ seed; hai hàng có `priceVnd`/`contactForPrice` khác seed là fixture.

| AC-ID | Rule | Bối cảnh | Đầu vào | Kết quả mong đợi |
|---|---|---|---|---|
| AC-B1-01 | 01 | Trang chi tiết | mã `VB-001` | link `https://m.me/omnigem.vn?ref=VB-001`, mở tab mới |
| AC-B1-02 | 01 (biên) | Trang chi tiết | mã rỗng `""` | link `https://m.me/omnigem.vn`, không có `?ref=` |
| AC-B1-03 | 02 (âm) | Home, /collections | widget nổi | link `https://m.me/omnigem.vn`, không có `?ref=` |
| AC-B1-04 | 03 | Trang chi tiết, `contactForPrice = true` | mã `VB-010` | giá hiện "Liên hệ để biết giá"; lối liên hệ vẫn có, `ref=VB-010` |
| AC-B1-05 | 03 | Trang chi tiết, `priceVnd = null` | mã `VB-011` | giá hiện "Liên hệ để biết giá"; lối liên hệ vẫn có, `ref=VB-011` |
| AC-B1-06 | 04 | Trang chi tiết | mã `VB-001` | hiện đúng MSG-CONTACT-HINT với "VB-001" |
| — | 01 (biên) | Trang chi tiết | mã `VB 001` | Q-B1-5. Tạm giữ hành vi hiện có (`ref=VB%20001`), không viết test mới |

## Thông điệp [PO]
| MSG-ID | Câu chữ (PO duyệt) | Hiện ở đâu |
|---|---|---|
| MSG-CONTACT-CTA | Nhắn Messenger về sản phẩm này | nút |
| MSG-CONTACT-HINT | Mã sản phẩm: {code} — gửi kèm mã khi nhắn để được tư vấn nhanh hơn | dòng chữ dưới nút |

## Cách nghiệm thu [PO]
| Mở đâu | Làm gì | Thấy gì |
|---|---|---|
| `/products/vong-mat-sieu-u` trên điện thoại | Chạm "Nhắn Messenger về sản phẩm này" | Messenger mở hội thoại với Page; dưới nút có "Mã sản phẩm: VB-001" |
| Cùng trang, bằng một tài khoản Facebook chưa từng nhắn Page | Chạm nút, gửi "xin chào" | Nhân viên thấy hội thoại kèm mã VB-001 trong inbox |
| Trang chủ | Chạm nút Messenger nổi | Messenger mở, không kèm mã |

## Câu hỏi mở
| ID | Câu hỏi | Owner | Chặn? | Tạm thời | Trả lời (ngày, ai) |
|---|---|---|---|---|---|
| Q-B1-1 | US-A3c trong story map (lối liên hệ trên trang chi tiết, resolver, analytics) đã gồm đúng nút này. Gộp US-B1 vào US-A3c, hay bỏ phần lối liên hệ khỏi US-A3c và làm theo spec này? Dù chọn cách nào, US-B1 cần trang chi tiết (US-A3a) có trước. | PO + TL | **Có** | — | |
| Q-B1-2 | ADR-002 và lát 3c muốn `ContactChannelResolver` đọc `SiteConfig.primary_contact_channel`, nhưng api chưa có `SiteConfig`. B1 dùng thẳng Messenger như widget hiện nay, còn resolver làm khi bật Zalo? | TL | **Có** | — | |
| Q-B1-3 | Web chưa có analytics lẫn consent analytics (`rg "gtag\|dataLayer\|Consent"` = 0). Event `click_contact { channel, productId }` làm trong B1 hay story riêng của Epic G? | PO | **Có** | — | |
| Q-B1-4 | Trang chi tiết sẽ có hai lối Messenger: nút mới (có mã) và widget nổi (không mã). Ẩn widget ở trang chi tiết, hay giữ cả hai? | PO | **Có** | — | |
| Q-B1-5 | Mã SP có giới hạn ký tự (`[A-Z0-9-]`) không? Hiện mã chỉ đến từ seed; CMS chưa có form sản phẩm. | PO | Không | giữ mã hoá `%20` | |

Không áp dụng: Bảng quyết định (mỗi rule một điều kiện) · Quyền (không đụng CMS) · Dữ liệu nhập (không có form)
