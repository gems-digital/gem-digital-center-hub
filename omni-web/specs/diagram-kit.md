# Diagram kit

Mỗi hình trả lời **một câu hỏi**. Không viết được câu hỏi thì đừng vẽ. Hình nào không sinh ra test nào thì xem lại.

## Chọn loại nào

| Mã | Câu hỏi | Dạng | Khi nào |
|---|---|---|---|
| A | Hệ thống nói chuyện với ai, ranh giới ở đâu? | Context/container dạng `flowchart` | Một bản cho cả hệ thống; feature chỉ vẽ delta khi thêm actor, hệ ngoài, container |
| B | Ai làm bước nào, chuyển cho ai? | `sequenceDiagram` với `actor` (hoặc bảng Bước · Ai · Làm gì · Chuyển cho ai) | ≥ 2 người/hệ thống, có chuyển qua lại |
| B' | Luồng một chiều qua vài bước | `flowchart LR` | Chỉ khi luồng **không quay lại** actor đã gặp |
| C | Thông điệp nào đi giữa các thành phần, lỗi ở đâu? | Sequence + `alt` | Qua ranh giới web→api→DB hoặc hệ ngoài |
| D | Có những trạng thái nào, chuyển bằng gì? | `stateDiagram-v2` + **bảng trạng thái** | Entity có status, hoặc UI có ≥ 3 trạng thái |
| E | Dữ liệu nào mới hoặc đổi? | `erDiagram` delta (≤ ~7 entity) | Đổi `schema.prisma` |
| F | Từ màn hình này đi được tới đâu, kể cả rỗng/lỗi? | Screen flow (`flowchart LR`) | ≥ 3 màn hình hoặc trạng thái UI |
| G | Tổ hợp điều kiện nào cho kết quả nào? | **Bảng quyết định** | ≥ 2 điều kiện kết hợp |
| H | Thay đổi này đụng những gì đang có? | Blast radius (kèm bảng impact, không thay bảng) | Tuỳ chọn, khi ≥ 4 hạng mục bị đụng **và** `impact.md` còn chỗ trong 60 dòng; bảng impact là bắt buộc, hình thì không |
| I | Field X đi qua những lớp nào? | Field lineage (`flowchart LR`) | Field xuyên Prisma → DTO → Zod → UI |

**Không dùng:** use case diagram, class diagram, C4 Component, cây component, cây thư mục, DFD (trừ khi review
dữ liệu cá nhân). Mỗi nhánh `alt`, mỗi cột bảng quyết định, mỗi ô bảng trạng thái (trừ "—") là **ít nhất một test**.

## Bảng màu

Chép các dòng cần dùng vào cuối `flowchart` / `stateDiagram-v2`. Comment `%%` phải đứng **riêng một dòng**
(đặt cuối dòng `classDef` thì Mermaid báo lỗi parse). `color:` giữ chữ đọc được khi GitHub ở dark mode.

```text
%% Bảng màu Omni Gem: new = mới · chg = sửa · risk = rủi ro regression · same = có sẵn/không đụng
classDef new  fill:#dff5e3,stroke:#1a7f37,stroke-width:2px,color:#1f2328
classDef chg  fill:#fff4d6,stroke:#9a6700,stroke-width:2px,color:#1f2328
classDef risk fill:#ffebee,stroke:#c62828,stroke-width:2px,color:#1f2328
classDef same fill:#f5f5f5,stroke:#999,stroke-dasharray:3 3,color:#1f2328
```

Màu không bao giờ là tín hiệu duy nhất: nhãn luôn có chữ "(mới)" / "(sửa)". `sequenceDiagram` không có `classDef`:
bọc message mới trong `rect rgb(223,245,227)`. `erDiagram`: ghi "(mới)" trong nhãn quan hệ hoặc comment thuộc tính.

## Mẫu

**B — Ai làm gì, chuyển cho ai** (nhánh `alt` là thông tin thật, không phải hai nhánh cùng một đích)

```mermaid
sequenceDiagram
  autonumber
  actor K as Khách
  participant W as omnigem-web
  participant M as Messenger
  actor N as Nhân viên
  K->>W: Chạm "Nhắn qua Messenger"
  rect rgb(223,245,227)
    W->>M: Mở m.me/handle?ref=VB-001 (mới)
  end
  alt Hội thoại mới với Page
    M->>N: Tin nhắn kèm ref = VB-001
  else Đã từng nhắn Page
    M->>N: Tin nhắn, không có ref
  end
```

**D — State + bảng trạng thái** (hình để nhìn tổng thể, bảng để viết test)

```mermaid
stateDiagram-v2
  direction LR
  [*] --> ChuaLoc: tải trang, có SP
  ChuaLoc --> DaLoc: chọn lọc, còn SP
  ChuaLoc --> Rong: chọn lọc, 0 SP
  DaLoc --> Rong: đổi lọc, 0 SP
  Rong --> DaLoc: nới lọc, có SP
  DaLoc --> ChuaLoc: xoá lọc
```

| Từ \ Sự kiện | chọn/đổi lọc, còn SP | chọn/đổi lọc, 0 SP | xoá lọc |
|---|---|---|---|
| ChuaLoc | DaLoc | Rong | — (nút ẩn khi chưa lọc) |
| DaLoc | DaLoc | Rong | ChuaLoc |
| Rong | DaLoc | = | ChuaLoc |

Ô: **tên trạng thái** = chuyển sang · **=** = giữ nguyên (vẫn là một test) · **—** = không thể xảy ra (không test).

**G — Bảng quyết định: hiển thị giá** (đúng `web:lib/utils/formatters.ts:priceLabel`)

| Điều kiện ↓ / Cột → | R1 | R2 | R3 |
|---|---|---|---|
| `contactForPrice` | `true` | `false` hoặc `null` | `false` hoặc `null` |
| `priceVnd` | bất kỳ | `null` | có số |
| **Hiển thị** | "Liên hệ để biết giá" | "Liên hệ để biết giá" | giá VND |

**H — Blast radius** (tuỳ chọn: chỉ vẽ khi `impact.md` còn chỗ trong ngân sách 60 dòng; thiếu chỗ thì bỏ hình, giữ bảng)

```mermaid
flowchart LR
  F["US-xx (mới)"]:::new --> R["BR-FIL-01 (sửa)"]:::chg
  F --> U["useFilter (sửa)"]:::chg
  U --> C["ProductCard: Home + Collections"]:::risk
  F -. "không đụng" .-> P[("schema.prisma")]:::same
  classDef new  fill:#dff5e3,stroke:#1a7f37,stroke-width:2px,color:#1f2328
  classDef chg  fill:#fff4d6,stroke:#9a6700,stroke-width:2px,color:#1f2328
  classDef risk fill:#ffebee,stroke:#c62828,stroke-width:2px,color:#1f2328
  classDef same fill:#f5f5f5,stroke:#999,stroke-dasharray:3 3,color:#1f2328
```

## Quy tắc phong cách

1. Heading `### [Loại] Phạm vi`, rồi dòng `**Câu hỏi:** …`, rồi hình. Chú thích ngay dưới nếu có màu hoặc nét đứt.
2. ≤ ~9 node, trần cứng 12. Vượt thì tách hình. `LR` cho luồng và thời gian, `TD` cho phân cấp.
3. Mũi tên một chiều, nhãn là động từ (không "uses"/"calls"); qua mạng thì ghi giao thức. Nhánh từ hình thoi
   luôn có nhãn và đi tới hai chỗ khác nhau.
4. Tên trong hình trùng tên trong code và glossary (`priceVnd`, `menhTags`, `Product.code`).
5. Chỉ vẽ delta. Hình đặt cạnh đoạn văn nó giải thích; không thư mục `diagrams/`, không đánh số D1–D20 xuyên file.
6. Mermaid native; không loại `-beta`, không `C4Context`. Xem preview GitHub trước khi merge.

## Checklist reviewer

- [ ] Có `[Loại] Phạm vi` và **Câu hỏi:**; hình trả lời đúng câu đó, đứng một mình vẫn hiểu
- [ ] Có chú thích nếu dùng màu / nét đứt; có chữ "(mới)/(sửa)"; tên trùng code và glossary
- [ ] ≤ 9–12 node; luồng quay lại actor đã gặp thì là sequence, không phải flowchart
- [ ] Sequence có `autonumber`, nhánh lỗi là `alt`; state có bảng, "=" và "—" đúng nghĩa
- [ ] Mỗi nhánh / cột / ô (trừ "—") ứng với ít nhất một AC hoặc test

## Khi Mermaid không đủ

Phác màn hình: Excalidraw (`.excalidraw.svg`) hoặc ảnh chụp khoanh vùng · BPMN thật: draw.io (`.drawio.svg`) ·
C4 nhiều view: Structurizr / C4-PlantUML (GitHub không render PlantUML — commit SVG) · ma trận lớn: CSV.
Luôn commit **file nguồn sửa được** cạnh ảnh.
