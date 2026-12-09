# 10 — Chuẩn tài liệu BA cho Omni Gem (đề xuất, bản 2)

> Bản đề xuất để tech lead và PO duyệt. Tổng hợp từ 01–06, đã sửa theo phản biện 11 (xem Phụ lục).
> Phạm vi: hub `gem-digital-center-hub/omni-web/**`, áp dụng cho `omnigem-web`, `omnigem-api`, CMS/CRM.
> Trạng thái: **nháp (AI), chưa ai duyệt**. Chỉ thành chuẩn khi tech lead và PO approve PR hub.
> **Khi đưa vào hub (PR templates):** ID tài liệu hiện trạng dùng `F-<slug>` thay cho `FEAT-` để khớp plugin
> (`hub-scribe`); diagram kit nằm ở `omni-web/specs/diagram-kit.md`.
> Đã kiểm với code: web@5da9746 · api@0e3fa5f · hub@c2d6881 · plugin `omni-gem-sdlc` 0.1.0.
>
> File này là **bản lý do**, để lại trong thư mục research. Thứ đưa vào hub chỉ gồm:
> `specs/_templates/README.md` (≤ 80 dòng, "làm thế nào", lấy từ mục 2–3), hai template ở mục 4 (hướng dẫn nằm
> trong comment HTML), và `diagram-kit.md` (≤ 120 dòng, lấy từ mục 5).

## 0. TL;DR

1. Mỗi feature có **một folder** `omni-web/specs/US-<ID>-<slug>/` với **2 file**: `README.md` (feature là gì,
   rule, ví dụ = AC, ≤ 150 dòng) và `impact.md` (đụng gì trong code và feature có sẵn, ≤ 60 dòng).
   `solution.md` chỉ viết khi có trigger. Vượt ngân sách thì **cắt story**, không viết dài thêm.
2. Hub chỉ giữ **CÁI GÌ** (vấn đề, rule, ví dụ, AC) và **impact đã duyệt**. **LÀM THẾ NÀO** (chia PR, chọn loại test,
   contract) là việc của `research.md` / `plan.md` trong plugin, không chép lại ở hub.
3. Trung tâm là chuỗi **Rule (BR-) → bảng ví dụ, mỗi hàng là một AC (AC-) → test mang AC-ID**. Truy vết bằng `rg`.
4. **Một lần ký duy nhất** = approve PR hub: PO duyệt README, tech lead duyệt impact. Lần approve đó là Definition
   of Ready. Trước khi ship thì sửa thẳng tại chỗ (có changelog); CR chỉ dùng khi đổi hành vi **đã ship**.
5. Mỗi diagram trả lời **một câu hỏi**, Mermaid, chỉ vẽ phần thay đổi, bảng màu cố định. Tổ hợp điều kiện thì
   dùng **bảng**. Chuyển giao qua lại giữa nhiều người/hệ thống thì dùng **sequence**, không dùng flowchart.
6. Tài liệu sống viết tay chỉ có: `glossary.md`, `business-rules.md`, `features/FEAT-*`, và `context.md` (hầu như
   không đổi). Data dictionary, ERD, danh mục endpoint thì **sinh bằng script**.

---

## 1. Nguyên tắc

| # | Nguyên tắc | Hệ quả |
|---|---|---|
| P1 | **Mỗi sự thật nằm một chỗ.** Chọn loại thông tin (vì sao / làm được gì / hệ thống hành xử thế nào), không chọn loại tài liệu. | Luồng chính chỉ thể hiện một lần. Ví dụ và AC là cùng một bảng. Không chép lại thứ plugin đã ghi. |
| P2 | **Ngắn là luật.** README ≤ 150 dòng, impact ≤ 60. Quá khoảng 6 rule hoặc 10 AC thì cắt story. | Đo bằng số dòng, không đo bằng "đọc mất bao lâu". |
| P3 | **Dự định khác hiện trạng.** `specs/` là dự định. `features/FEAT-*` là hiện trạng, nguồn chân lý là code và test. | Agent đọc FEAT trước, spec sau. Không đưa rule *dự định* vào `business-rules.md` trước khi ship. |
| P4 | **Rule đi kèm ví dụ cụ thể (giá trị thật).** Mỗi rule có ≥ 1 ca âm; có thêm ca biên **khi** rule có ngưỡng, khoảng, định dạng hoặc độ dài. | Bảng ví dụ chép thẳng thành `it.each`. Không bịa ca biên cho rule không có biên. |
| P5 | **Bảng cho tổ hợp, hình cho thứ tự và chuyển giao.** Hình có dòng `Câu hỏi:`, chỉ vẽ delta, ≤ ~9 node. | Bỏ use case diagram, class diagram, cây component, cây thư mục. |
| P6 | **ID ổn định, con khai báo cha.** Chiều ngược sinh bằng `rg`. Test mang AC-ID. | Không có ma trận truy vết viết tay, không có cột "Dùng ở" viết tay. |
| P7 | **Impact có bằng chứng.** Hàng nào cũng có "Cách xác định". "Đã kiểm, không đụng" phải ghi ra; không ghi nghĩa là chưa kiểm. | Không có bằng chứng thì thành câu hỏi mở. |
| P8 | **AI soạn, người duyệt.** Nội dung AI viết mà chưa ai approve PR thì vẫn là nháp. | Một dòng trạng thái duy nhất, ở README. |
| P9 | **Câu hỏi mở là hàng rào.** Còn câu `Chặn = Có` thì không giao AI code. Gặp chỗ mơ hồ, AI dừng lại và thêm `Q-`. | Câu hỏi không chặn thì ghi luôn "tạm thời làm gì" (thường là: giữ hành vi hiện có). |
| P10 | **Chỉ viết điều code không tự nói được:** lý do, rule, ranh giới, việc không làm, hành vi phải giữ nguyên. | Muốn nhắc tới code thì trỏ `repo:path:symbol`, không chép nội dung. |

---

## 2. Vòng đời

### 2.1 Toàn cảnh

**Câu hỏi:** Một feature đi qua những bước nào, ai duyệt ở đâu, từ chỗ nào AI bắt đầu code?

```mermaid
flowchart LR
  I["Ý tưởng<br/>README: Vấn đề, Kết quả, Không làm"] --> B["Phân tích nghiệp vụ<br/>README: Rule, Ví dụ = AC"]
  B --> S["Phân tích hệ thống<br/>impact.md (AI nháp, có bằng chứng)"]
  S --> D["Solution<br/>chỉ khi có trigger"]
  D --> R{"Approve PR hub<br/>PO: README · TL: impact"}
  R -- "Chưa" --> B
  R -- "Duyệt = DoR" --> C["Plugin: task start → research<br/>→ plan → implement → PR"]
  C --> H["Hub gate<br/>FEAT-*, BR, glossary"]
  H -. "đầu vào cho impact lần sau" .-> S
```

*Chú thích:* hình thoi là lần duyệt duy nhất. Nét đứt là tri thức quay về, không phải bước việc.

Ba bước đầu thường gói trong **một buổi ngồi chung khoảng 45 phút** (PO + dev + người test) và một PR hub.
Riêng **epic** có thêm một cổng "Ý tưởng" trước: PO duyệt epic one-pager rồi mới tách story.

### 2.2 Từng bước

| Bước | Ra gì | Ai soạn | Xong khi |
|---|---|---|---|
| Ý tưởng | README: Vấn đề, Kết quả & cách đo, Không làm, Thời gian cho phép | PO; AI chỉ làm gọn câu chữ | Vấn đề kể bằng một câu chuyện cụ thể · ≥ 2 dòng "Không làm" · Có cách đo (số liệu, event, hoặc quan sát như "hỏi nhân viên inbox sau 2 tuần") |
| Nghiệp vụ | README: Rule, Ví dụ = AC, Màn hình, Thông điệp, Cách nghiệm thu | Dev dẫn buổi ngồi chung; AI được nháp ví dụ **từ rule đã có** | Mỗi rule một câu, không nhắc UI · Mỗi rule có ca âm (và ca biên nếu có ngưỡng) · Mọi câu hỏi có owner |
| Hệ thống | `impact.md` | AI research (`rg`, LSP), dev sửa | Hôm nay → Sau khi làm → Việc phải làm · Hàng bị đụng có bằng chứng · Có dòng "Đã kiểm, không đụng" · Hành vi giữ nguyên trỏ tới test |
| Solution | `solution.md` (+ ADR nếu khó đảo ngược) | Dev, AI nháp | Đã chọn phương án, ghi ≥ 1 phương án bị loại |
| Duyệt | PR hub được approve | — | Không còn Q chặn · PO approve README · tech lead approve impact |
| Code | Code, test, PR | Plugin `/omni-gem-sdlc:task` | DoD hiện có · mỗi AC có test mang AC-ID |
| Hub gate | FEAT cập nhật, BR chuyển vào catalog, glossary | `hub-update` nháp | FEAT có `verified-at` · "Lệch so với dự định" đã ghi · README chuyển "đã ship" |

### 2.3 Cỡ việc (khớp tiêu chí của plugin)

Plugin `task` đã chia **large** (đổi contract DTO/Zod, đổi Prisma/migration, thêm route hoặc feature mới, chạm > 1
repo) và **small** (còn lại). Chuẩn dùng **đúng tiêu chí đó**, không thêm cỡ thứ ba:

| | **small** (bug, chore, CR nhỏ) | **large** (feature) | **Epic** (nhiều story large) |
|---|---|---|---|
| README | Không. GitHub issue ≤ 20 dòng: vấn đề, 1–3 AC, "Không làm" | Bắt buộc | Epic one-pager ≤ 60 dòng (bảng story + lý do kinh doanh 3 dòng); mỗi story một README |
| impact.md | Không. 3 dòng "Đụng / Đã kiểm, không đụng / Giữ nguyên" trong PR body | Bắt buộc | Mỗi story một file; context delta ở cấp epic nếu thêm hệ |
| solution.md | Không | Khi có trigger (mục 4.3) | Thường có, kèm ADR |
| Duyệt | Review PR code là đủ | Approve PR hub | Duyệt one-pager + từng story |

### 2.4 Vai trong team nhỏ

| Vai trong chuẩn | Ai làm ở Omni Gem | Cách duyệt |
|---|---|---|
| PO | Chủ shop / người phụ trách kinh doanh | Đọc README đã render (GitHub mobile được) rồi approve. Không dùng GitHub: tech lead ghi vào PR `PO: Duyệt, qua Zalo, 2026-12-10` kèm ảnh chụp tin nhắn |
| Tech lead | Tech lead | Approve PR hub, phần `impact.md` |
| Người test | Một dev **không** code story đó; không có thì tech lead | Đọc bảng ví dụ = AC, góp ca âm/biên trong buổi ngồi chung |

### 2.5 AI được soạn gì, người phải quyết gì

| AI được soạn nháp (người vẫn đọc và sửa) | Chỉ người quyết |
|---|---|
| Ca âm, ca biên suy ra từ rule **đã có** | Vấn đề, mục tiêu, thời gian cho phép, ưu tiên |
| Các hàng impact **kèm bằng chứng**; phạm vi test lại | "Không làm"; hành vi phải giữ nguyên |
| Nháp diagram từ README và code | Phát biểu rule và **giá trị** của nó (ngưỡng, khung giá) |
| Data dictionary, ERD, danh mục endpoint (sinh bằng script) | Câu chữ hiển thị cho khách (MSG) |
| FEAT as-built sau merge (`hub-update`) | Trả lời mọi `Q-`; câu nào là chặn; cắt story; approve |

### 2.6 Thuật ngữ quy trình (chép vào `_templates/README.md`)

| Từ | Nghĩa |
|---|---|
| Rule (BR-) | Một câu mô tả điều nghiệp vụ luôn đúng, không nhắc tới giao diện |
| AC | Một hàng trong bảng ví dụ: với đầu vào này thì phải thấy kết quả này |
| Ca âm / ca biên | Ví dụ mà rule **không** áp dụng / ví dụ ở đúng ngưỡng |
| Impact | Bảng "đụng gì trong code và feature có sẵn", có bằng chứng |
| Hành vi giữ nguyên | Thứ đang chạy mà feature này **không được** làm đổi; mỗi dòng trỏ tới một test |
| FEAT | Tài liệu mô tả feature **như đang chạy**, sửa sau mỗi PR |
| Hub gate | Bước cập nhật FEAT/BR sau khi PR merge |
| Q chặn | Câu hỏi phải có người trả lời trước khi AI được code |
| Trigger solution | Có ít nhất một: qua ranh giới web↔api↔DB/hệ ngoài, đổi Prisma, đổi contract, ≥ 2 phương án |

---

## 3. Bộ tài liệu

### 3.1 Theo feature (dự định)

| File | Khi nào | Ngân sách | Trả lời |
|---|---|---|---|
| `README.md` | Mọi story large | ≤ 150 dòng | Feature là gì, vì sao, không làm gì, rule, ví dụ = AC, nghiệm thu thế nào |
| `impact.md` | Mọi story large | ≤ 60 dòng | Hôm nay khác sau khi làm ở đâu, đụng gì, phải giữ nguyên gì |
| `solution.md` | Có trigger | ≤ 80 dòng | Chọn phương án nào, vì sao; sequence qua ranh giới |
| `screen.png` / `.excalidraw.svg` | Có UI mới hoặc đổi | 1 ảnh | Thay đổi nằm ở đâu trên màn hình |

Chia PR, chọn loại test, bảng contract: **không** viết ở hub. Plugin đã làm trong `plan.md` (chia lát dọc, chiến lược
test theo AGENTS.md) và skill `contract-check`.

### 3.2 Toàn hệ thống

| Tài liệu | Loại | Nội dung | Cập nhật khi |
|---|---|---|---|
| `INDEX.md` (có sẵn) | viết tay | Mục lục theo ID; "Tính năng (hiện trạng)" | Hub gate |
| `system/glossary.md` | **viết tay** | Thuật ngữ, nghĩa, "Không dùng", tên trong code | Có từ mới hoặc tên lệch code |
| `system/business-rules.md` | **viết tay** | BR-ID, phát biểu, lý do/nguồn, `repo:path:symbol` hiện thực. **Chỉ rule đã ship.** Không có cột "Dùng ở" | Hub gate |
| `features/FEAT-*.md` (có template) | **viết tay** | Hành vi hiện tại, BR áp dụng, MSG đang hiển thị, test giữ hành vi, `verified-at` | Mỗi PR đổi hành vi |
| `system/context.md` | viết tay, hiếm đổi | 1 hình context, topology "ai chạm DB" từ ADR-001 | Thêm actor, hệ ngoài, container |
| `design/adr/` (có sẵn) | viết tay | Nygard, chỉ cho quyết định khó đảo ngược | Có quyết định như vậy |
| `system/data-dictionary.md` + ERD | **sinh** | Từ comment field trong `schema.prisma` | Script chạy ở hub gate khi có migration |
| `system/interfaces.md` | **sinh** | Endpoint (`@Controller/@Get…` ở api) ↔ schema Zod (`web:lib/schemas/*`) | Script chạy ở hub gate |
| `system/nfr.md`, `system/events.md` | viết tay | NFR theo "Chỉ số · Đo bằng · Mục tiêu · Mức chấp nhận"; event analytics | **Chỉ tạo** khi có con số / event **đầu tiên** |
| Ma trận quyền | — | Hoãn tới khi có CRM | — |

Nghĩa nghiệp vụ của field ("null nghĩa là gì", "ai sửa") nằm **cạnh field** trong `schema.prisma`. Schema hiện đã có
(`code … // used as ?ref= for Messenger`, `priceVnd … // null = price not set`), nhưng là comment `//` mà Prisma bỏ
qua. Đổi sang `///` thì generator mới đọc được (xem Quyết định mở #3).

Bổ sung cho `features/_TEMPLATE.md` (giữ nguyên các mục có sẵn):

```markdown
## Luật nghiệp vụ áp dụng   <!-- chỉ ID; phát biểu ở system/business-rules.md -->
## Thông điệp đang hiển thị <!-- MSG-ID | câu chữ | ở đâu — MSG sống ở đây sau khi ship -->
## Test giữ hành vi         <!-- `rg -n "AC-A2-\d{2}\b" -g '*.test.*' -g '*.spec.*'` -->
## Đổi tên AC (nếu có)      <!-- AC cũ → AC mới, khi đổi tên test cũ kiểu "(AC1)" -->
## verified-at              <!-- một dòng mỗi repo: omnigem-web@<sha> · omnigem-api@<sha> -->
```

### 3.3 Folder trong hub

```text
gem-digital-center-hub/
  INDEX.md
  omni-web/
    product/   brief.md (1 trang từ PRD) · story-map.md (bảng) · dod.md
    system/    context.md glossary.md business-rules.md   ← viết tay
               data-dictionary.md interfaces.md            ← sinh bằng script
    features/  FEAT-*.md  _TEMPLATE.md  README.md
    design/adr/
    specs/     _templates/ (README.md, feature-README.md, impact.md, solution.md)
               US-B1-messenger-cta/ README.md impact.md screen.png
    archive/chapter-forge/                                  ← PRD, UC, HLD, SD-*, task breakdown
```

---

## 4. Templates

Quy ước: **[B]** bắt buộc, **[T]** tuỳ chọn. Mục [T] không dùng thì xoá và ghi tên nó vào dòng "Không áp dụng" cuối
file, để reviewer biết là bỏ có chủ ý. Nhãn **[PO] [Test] [Dev]** sau heading cho biết ai cần đọc mục đó. PO chỉ cần
đọc các mục có [PO].

### 4.1 `README.md` — Feature (≤ 150 dòng)

````markdown
# US-<ID> — <Động từ + đối tượng, bằng lời của khách>
Trạng thái: nháp | chờ duyệt | đã duyệt (PR hub #n) | đã ship | thay bởi US-<…>
Epic: <…> · Thời gian cho phép: <n ngày> · PO: <tên> · Dev: <tên> · FEAT liên quan: FEAT-<…>

## Vấn đề                                    [B] [PO] (≤ 6)
<Một câu chuyện cụ thể: ai, đang làm gì, vướng ở đâu, hậu quả.>

## Kết quả & cách đo                         [B] [PO] (≤ 4)
- <Khách làm được X>. Đo bằng: <event / số liệu / quan sát cụ thể>.

## Không làm                                 [B] [PO] (≥ 2)
- <Ca dùng cố ý bỏ ngoài phạm vi, nêu cụ thể>

## Hành vi giữ nguyên                         [B] [Test] [Dev]
- <Điều đang chạy không được đổi> → `<file test> › <tên test>`, hoặc AC âm trong bảng ví dụ

## Màn hình                                   [T: có UI] [PO] [Dev] (1 ảnh)
![](screen.png)   <!-- ảnh chụp màn hình hiện tại, khoanh vùng thay đổi; hoặc .excalidraw.svg -->
Vị trí: <mobile …, desktop …> · Dạng: <nút / link / dòng chữ> · Dùng lại: `web:components/…`

## Luồng                                     [T: ≥ 2 bước có người hoặc hệ thống khác] [Dev]
### [Sequence] <phạm vi>
**Câu hỏi:** <…>
<!-- MỘT cách thể hiện: hoặc 1 hình theo diagram kit, hoặc 3–7 bước đánh số. Không cả hai. -->

## Rules                                      [B] [PO] [Dev] (≤ ~6)
| ID | Phát biểu (1 câu, không nhắc UI) | Lý do / nguồn | Trạng thái |
|---|---|---|---|
<!-- Trạng thái: "có sẵn" (đã ở business-rules.md, chỉ ghi ID) | "đề xuất" (rule mới; sang catalog ở hub gate) -->

## Ví dụ = Acceptance criteria                [B] [PO] [Test] [Dev] (≤ ~10 hàng)
| AC-ID | Rule | Bối cảnh | Đầu vào | Kết quả mong đợi |
|---|---|---|---|---|
<!-- Mỗi hàng là một AC, chép thẳng thành it.each. Ca âm ghi "(âm)", ca biên "(biên)".
     Ca chưa quyết: AC-ID = "—", ghi Q-ID và "tạm giữ hành vi hiện có, không viết test mới". -->

### Kịch bản xuyên màn hình                   [T] (1–3, Given/When/Then)
<!-- Chỉ cho luồng nhiều bước mà một hàng bảng không diễn tả được. Không "click", không tên component. -->

## Bảng quyết định / trạng thái              [T: ≥ 2 điều kiện kết hợp, hoặc có trạng thái] [Test] [Dev]
<!-- Các cột không được chồng lên nhau và phải phủ hết mọi tổ hợp. Theo diagram kit mục G / D. -->

## Thông điệp                                 [T: có chữ hiển thị] [PO]
| MSG-ID | Câu chữ (PO duyệt) | Hiện ở đâu |
|---|---|---|

## Quyền                                      [T; B nếu impact đụng "Role/quyền"] [PO] [Dev]
| Vai trò \ Hành động | Xem | Tạo | Sửa | Xoá | Ghi log? |
|---|---|---|---|---|---|

## Dữ liệu nhập                               [T: form CMS/CRM hoặc form khách] [Dev] [Test]
| Field | Bắt buộc | Hợp lệ (ví dụ) | Không hợp lệ (ví dụ → MSG) |
|---|---|---|---|

## Cách nghiệm thu                            [B] [PO]
| Mở đâu | Làm gì | Thấy gì |
|---|---|---|

## Câu hỏi mở                                 [B] (ghi "Không có" nếu hết)
| ID | Câu hỏi | Owner | Chặn? | Tạm thời | Trả lời (ngày, ai) |
|---|---|---|---|---|---|

Không áp dụng: <tên mục [T] đã bỏ — 1 lý do ngắn>

## Changelog                                  <!-- chỉ sau lần duyệt đầu -->
| Ngày | Đổi gì | PR hub | Ai duyệt |
|---|---|---|---|
````

Checklist khi review rule và AC: **một ý** (không "và/hoặc", "v.v."), **kiểm được** (không "nhanh", "đẹp",
"hợp lý", "hỗ trợ"), **có lý do**, **có ca âm**, **nói cái gì chứ không nói làm thế nào** (không "dropdown", "gọi API",
"dùng Redis"). Câu phủ định trên văn bản tự do ("không có câu nào hứa…") thì đổi thành "hiển thị đúng MSG-…".

### 4.2 `impact.md` (≤ 60 dòng)

````markdown
# Impact — US-<ID>
<!-- Không ghi status/sha ở đây: status ở README, sha baseline do plugin ghi vào task.json lúc task start. -->

## Thay đổi                                   [B] [PO] [Dev]
<Ai> sẽ <làm được gì> mà hôm nay <chưa làm được / đang làm khác>.

| Hôm nay (code / FEAT) | Sau khi làm (AC) | Việc phải làm |
|---|---|---|
<!-- 3–5 hàng. PO đọc được bảng này mà không cần hiểu cột repo:path:symbol bên dưới. -->

## Hạng mục bị đụng                           [B] [Dev] — chỉ liệt kê hạng mục CÓ đụng
| Hạng mục | Phần tử | Tạo / Sửa / Xoá | `repo:path:symbol` | Cách xác định | Rủi ro | Kiểm bằng |
|---|---|---|---|---|---|---|

**Đã kiểm, không đụng:** <hạng mục (bằng chứng)> · <…>
<!-- Danh sách hạng mục phải đi qua (mỗi cái nằm ở bảng trên HOẶC ở dòng này; thiếu = chưa kiểm):
     FEAT có sẵn · Business rule · Route/màn hình · Component/logic thuần · API endpoint · Contract DTO⇄Zod ·
     Prisma/migration · Seed/fixtures · Màn hình nhập liệu CMS (React-Admin) · Role/quyền · Config/SiteConfig/env ·
     Cache tag · Analytics · SEO (meta, sitemap, JSON-LD) · Dữ liệu cá nhân/consent (Nghị định 13/2023) ·
     Câu chữ MSG · Hệ ngoài (Messenger, Cloudinary…) · Tài liệu hub.
     Cách xác định: `rg "<field>"` ở 2 repo · LSP find-references · FEAT §Tham chiếu code · đọc schema.prisma -->

## Phạm vi test lại                           [B] [Test] [Dev]
- Tự động: `npx vitest related --run <file ở bảng trên>` · e2e: `e2e/<…>.spec.ts`
- Theo nghiệp vụ: `rg -l "AC-<story>-\d{2}\b" -g '*.test.*' -g '*.spec.*'` (story của FEAT bị đụng)
- Phụ thuộc không qua import (SiteConfig, env, dữ liệu): <…> → test hoặc kiểm tay

## Phụ thuộc                                  [B] (≤ 4)
- Story khác: … · Không tương thích ngược với: URL đã index, dữ liệu cũ, client cũ
````

"Hành vi giữ nguyên" và "Câu hỏi mở" **không** lặp ở impact: chúng nằm ở README. Phần "dự đoán khác thực tế" (DIS)
sau merge ghi ở FEAT "Lệch so với dự định", không ghi lại vào impact.

### 4.3 `solution.md` (≤ 80 dòng, chỉ khi có trigger)

Trigger (mục 2.6). Không có trigger thì không viết file này; quyết định nhỏ ghi một dòng trong `plan.md` của plugin.

````markdown
# Solution — US-<ID>

## Câu hỏi thiết kế & phương án               [B] (≤ 10)
| Phương án | Ưu | Nhược | Chọn? |
|---|---|---|---|
Việc đã chốt là KHÔNG làm: … <!-- chặn AI tự "sáng tạo" -->

## [Sequence] <phạm vi>                        [B nếu qua ranh giới] — mọi nhánh lỗi là `alt`
## [Context] / [ERD] delta                    [T] — theo diagram kit
## Contract                                    [T] — không chép bảng; ghi "chạy `contract-check`" + endpoint bị đổi
## ADR                                         [T] — khó đảo ngược (schema, contract, topology) → ADR-00n
## Chuyển đổi / rollout                        [T] — dữ liệu cũ, migration, flag
````

### 4.4 Sửa tài liệu

| Khi nào | Làm gì |
|---|---|
| **Trước khi ship** (kể cả lúc đang code) | Sửa thẳng tại chỗ qua PR hub có người approve, thêm **một** dòng Changelog. Git là lịch sử. Không gạch xoá, không bảng "Sửa đổi" bắt người đọc tự ghép |
| Đang code mà phát hiện README sai | AI dừng, thêm `Q-`; người trả lời; sửa README qua PR hub như trên |
| **Đổi hành vi đã ship** | CR = GitHub issue ≤ 20 dòng (đổi gì · vì sao · impact · ai duyệt). Đủ lớn thì thành story mới; nhỏ thì làm như small. FEAT sửa ở hub gate |

---

## 5. Diagram kit

### 5.1 Chọn loại nào

| Mã | Câu hỏi | Dạng | Khi nào |
|---|---|---|---|
| A | Hệ thống nói chuyện với ai, ranh giới ở đâu? | Context/container (C4 L1–L2) dạng `flowchart` | Một bản ở `system/context.md`; feature chỉ vẽ delta khi thêm actor, hệ ngoài, container |
| B | Ai làm bước nào, chuyển cho ai? | **`sequenceDiagram` với `actor`** (đọc như làn), hoặc bảng "Bước \| Ai \| Làm gì \| Chuyển cho ai" | ≥ 2 người/hệ thống và có chuyển qua lại |
| B' | Luồng một chiều qua vài bước | `flowchart LR` (có thể có `subgraph`) | Chỉ khi luồng **không quay lại** actor đã gặp |
| C | Thông điệp nào đi giữa các thành phần, lỗi ở đâu? | Sequence + `alt` | Qua ranh giới web→api→DB hoặc hệ ngoài |
| D | Có những trạng thái nào, chuyển bằng gì? | State + **bảng trạng thái** | Entity có status, hoặc UI có ≥ 3 trạng thái |
| E | Dữ liệu nào mới hoặc đổi? | ERD delta | Đổi `schema.prisma` |
| F | Từ màn hình này đi được tới đâu, kể cả rỗng/lỗi? | Screen flow | ≥ 3 màn hình hoặc trạng thái UI |
| G | Tổ hợp điều kiện nào cho kết quả nào? | **Bảng quyết định** | ≥ 2 điều kiện kết hợp |
| H | Thay đổi này đụng những gì đang có? | Blast radius (kèm bảng impact, không thay bảng) | ≥ 4 hạng mục bị đụng |
| I | Field X đi qua những lớp nào? | Field lineage | Field xuyên Prisma→DTO→Zod→UI |
| ✗ | — | **Không dùng:** use case diagram, class diagram, C4 Component, cây component/thư mục, DFD (trừ khi review dữ liệu cá nhân) | — |

Mỗi nhánh `alt`, mỗi cột bảng quyết định, mỗi ô bảng trạng thái (trừ ô "—") là **ít nhất một test**. Hình nào không
sinh ra test nào thì xem lại có cần vẽ không.

### 5.2 Bảng màu (chép nguyên khối này vào cuối mọi `flowchart` / `stateDiagram`)

```text
%% Bảng màu Omni Gem: new = mới · chg = sửa · risk = rủi ro regression · same = có sẵn/không đụng
classDef new  fill:#dff5e3,stroke:#1a7f37,stroke-width:2px,color:#1f2328
classDef chg  fill:#fff4d6,stroke:#9a6700,stroke-width:2px,color:#1f2328
classDef risk fill:#ffebee,stroke:#c62828,stroke-width:2px,color:#1f2328
classDef same fill:#f5f5f5,stroke:#999,stroke-dasharray:3 3,color:#1f2328
```

Comment `%%` luôn đứng **riêng một dòng**; đặt cuối dòng `classDef` thì Mermaid báo lỗi parse. `color:` giữ chữ tối
trên nền pastel khi GitHub ở dark mode. Màu không bao giờ là tín hiệu duy nhất: nhãn luôn có thêm chữ "(mới)" / "(sửa)".

| Loại hình | Đánh dấu phần mới / sửa |
|---|---|
| `flowchart`, `stateDiagram-v2` | `classDef` ở trên + chữ "(mới)/(sửa)" |
| `sequenceDiagram` (không hỗ trợ `classDef`) | Bọc message mới trong `rect rgb(223,245,227)` + chữ "(mới)" trong nhãn |
| `erDiagram` (hỗ trợ `classDef` tuỳ phiên bản) | Chữ "(mới)" trong nhãn quan hệ hoặc comment thuộc tính |

### 5.3 Snippet (đã render bằng `mmdc` 11.15.0; nội dung đã kiểm với code web@5da9746, api@0e3fa5f)

**A — Container delta**

```mermaid
flowchart LR
  khach["Khách hàng<br/>[Person]"]
  subgraph omni["Omni Gem Platform"]
    web["omnigem-web (sửa)<br/>[Next.js] showroom"]:::chg
    api["omnigem-api<br/>[NestJS + Prisma]"]:::same
    db[("PostgreSQL")]:::same
  end
  msg["Facebook Messenger<br/>[hệ ngoài]"]:::same
  khach -- "xem sản phẩm (HTTPS)" --> web
  web -- "đọc catalog (JSON/HTTPS)" --> api
  api -- "đọc/ghi (Prisma)" --> db
  web -- "mở m.me deep link (sửa)" --> msg
  %% Bảng màu Omni Gem: new = mới · chg = sửa · risk = rủi ro regression · same = có sẵn/không đụng
  classDef chg  fill:#fff4d6,stroke:#9a6700,stroke-width:2px,color:#1f2328
  classDef same fill:#f5f5f5,stroke:#999,stroke-dasharray:3 3,color:#1f2328
```

**B — Ai làm gì, chuyển cho ai** (sequence với `actor`; nhánh là thông tin thật, không phải hai nhánh cùng một đích)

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
    N-->>K: Tư vấn đúng sản phẩm
  else Đã từng nhắn Page
    M->>N: Tin nhắn, không có ref
    N-->>K: Hỏi lại mã, hoặc khách tự gửi mã
  end
```

**C — Sequence có nhánh lỗi**

```mermaid
sequenceDiagram
  autonumber
  actor K as Khách
  participant W as omnigem-web
  participant A as omnigem-api
  K->>W: Mở /collections?menh=moc
  W->>A: GET /public/products (cache "hours")
  alt API lỗi lúc runtime
    A--xW: 5xx / timeout
    W-->>K: Trang vẫn hiện, thiếu dữ liệu (fallback)
  else OK
    A-->>W: ProductSummary[] (DTO → Zod)
    W-->>K: Lưới đã lọc, hoặc trạng thái rỗng có lối ra
  end
```

**D — State + bảng trạng thái** (`/collections`; hình để nhìn tổng thể, bảng để viết test)

```mermaid
stateDiagram-v2
  direction LR
  [*] --> ChuaLoc: tải trang, có SP
  [*] --> Rong: tải trang, 0 SP
  ChuaLoc --> DaLoc: chọn lọc, còn SP
  ChuaLoc --> Rong: chọn lọc, 0 SP
  DaLoc --> DaLoc: đổi lọc, còn SP
  DaLoc --> Rong: đổi lọc, 0 SP
  Rong --> DaLoc: nới lọc, có SP
  DaLoc --> ChuaLoc: xoá lọc
  Rong --> ChuaLoc: xoá lọc, catalog có SP
```

*Chú thích:* `ChuaLoc` = chưa lọc, `DaLoc` = đã lọc, `Rong` = 0 sản phẩm (`EmptyStateFunnel`). Đổi sort không
đổi trạng thái nào, nên chỉ có ở bảng.

Ký hiệu trong ô: **tên trạng thái** = chuyển sang · **=** = giữ nguyên trạng thái (vẫn là một test) · **—** = không
thể xảy ra (không viết test).

| Từ \ Sự kiện | chọn/đổi lọc, còn SP | chọn/đổi lọc, 0 SP | đổi sort | xoá lọc |
|---|---|---|---|---|
| ChuaLoc | DaLoc | Rong | = | — (nút "Xoá" ẩn khi chưa lọc) |
| DaLoc | DaLoc | Rong | = | ChuaLoc |
| Rong | DaLoc | = | = | ChuaLoc; = nếu catalog 0 SP |

Nguồn: `web:components/collections/CollectionsBoard.tsx` (`onClearAll` chỉ có khi đang lọc; `visibleProducts.length`
quyết định lưới hay `EmptyStateFunnel`).

**E — ERD delta** (chỉ entity mới/đổi + hàng xóm trực tiếp, ≤ ~7 entity)

```mermaid
erDiagram
  COLLECTION |o--o{ PRODUCT : "phân loại (collectionId nullable)"
  PRODUCT {
    string code UK "dùng làm ref Messenger"
    int priceVnd "null = chưa có giá"
    boolean contactForPrice "null = chưa đặt, ADR-002"
  }
```

**F — Screen flow** (nhãn mũi tên là hành động của khách)

```mermaid
flowchart LR
  L["/collections"] -- "đổi bộ lọc" --> L
  L -- "0 kết quả" --> E["Trạng thái rỗng"]
  E -- "Xoá bộ lọc" --> L
  E -- "Nhắn Messenger" --> M["m.me (tab mới)"]
  L -- "chọn thẻ SP (US-A3a)" --> D["/products/[slug] (mới)"]:::new
  %% Bảng màu Omni Gem: new = mới · chg = sửa · risk = rủi ro regression · same = có sẵn/không đụng
  classDef new  fill:#dff5e3,stroke:#1a7f37,stroke-width:2px,color:#1f2328
```

**G — Bảng quyết định: hiển thị giá** (đúng với `web:lib/utils/formatters.ts:priceLabel`)

| Điều kiện ↓ / Cột → | R1 | R2 | R3 |
|---|---|---|---|
| `contactForPrice` | `true` | `false` hoặc `null` | `false` hoặc `null` |
| `priceVnd` | bất kỳ | `null` | có số |
| **Hiển thị** | "Liên hệ để biết giá" | "Liên hệ để biết giá" | giá VND (`formatVnd`) |

Các cột không chồng nhau và phủ hết mọi tổ hợp. Mỗi cột là một test. Ngưỡng `SiteConfig` của ADR-002 (giá ≥ ngưỡng thì
ẩn) **chưa có trong code**: nó sẽ là một cột mới, nhãn "dự định", trong README của story làm ngưỡng, và chỉ vào
`business-rules.md` sau khi ship.

**H — Blast radius**

```mermaid
flowchart LR
  F["US-xx (mới)"]:::new --> R["BR-FIL-01 (sửa)"]:::chg
  F --> U["useFilter (sửa)"]:::chg
  U --> C["ProductCard: dùng ở Home + Collections"]:::risk
  F -. "không đụng" .-> P[("schema.prisma")]:::same
  %% Bảng màu Omni Gem: new = mới · chg = sửa · risk = rủi ro regression · same = có sẵn/không đụng
  classDef new  fill:#dff5e3,stroke:#1a7f37,stroke-width:2px,color:#1f2328
  classDef chg  fill:#fff4d6,stroke:#9a6700,stroke-width:2px,color:#1f2328
  classDef risk fill:#ffebee,stroke:#c62828,stroke-width:2px,color:#1f2328
  classDef same fill:#f5f5f5,stroke:#999,stroke-dasharray:3 3,color:#1f2328
```

**I — Field lineage** (AI nháp từ `rg -l <field>` ở hai repo; người duyệt xác nhận từng mũi tên)

```mermaid
flowchart LR
  P["api: schema.prisma<br/>Product.priceVnd"] --> D["api: ProductSummaryDto"]
  D --> Z["web: lib/schemas/product.ts"]
  Z --> F["web: collection-filter.ts / budgets.ts"]
  Z --> X["web: formatters.ts priceLabel → ProductCard"]
  CFG["SiteConfig ngưỡng (ADR-002, dự định)<br/>phụ thuộc không qua import"] -.-> X
```

### 5.4 Quy tắc phong cách

1. **Nhãn và câu hỏi trước, hình sau.** Heading dạng `### [Loại] Phạm vi` (nhãn ngắn, ổn định, dùng để tham chiếu;
   không dựa vào anchor tự sinh có dấu), rồi dòng `**Câu hỏi:** …`. Không viết được câu hỏi thì đừng vẽ.
2. **Chú thích** ngay dưới hình nếu có màu, nét đứt, hình dạng đặc biệt. Màu chỉ theo 4 `classDef` chuẩn.
3. **≤ ~9 node**, trần cứng 12. Vượt thì tách hình.
4. **`LR`** cho luồng và thời gian, **`TD`** cho phân cấp.
5. **Mũi tên một chiều, nhãn là động từ;** qua mạng thì ghi giao thức. Không "uses"/"calls". Nhánh từ hình thoi luôn
   có nhãn và **đi tới hai chỗ khác nhau** (không thì bỏ hình thoi).
6. **Tên trong hình trùng tên trong code và glossary** (`priceVnd`, `menhTags`, `Product.code`).
7. **Chỉ vẽ delta.** Bức tranh toàn hệ thống chỉ có một bản ở `system/context.md`.
8. **Mermaid native**, không dùng loại `-beta`, không `C4Context`. CI chạy `mmdc`; vẫn xem preview GitHub trước khi
   merge vì GitHub có thể dùng Mermaid cũ hơn.
9. **Hình đặt cạnh đoạn văn nó giải thích.** Không có thư mục `diagrams/`, không đánh số D1–D20 xuyên file.

### 5.5 Checklist reviewer (dán vào PR hub)

- [ ] Có heading `[Loại] Phạm vi` và dòng **Câu hỏi:**; hình trả lời đúng câu đó
- [ ] Đứng một mình vẫn hiểu; có chú thích nếu dùng màu / nét đứt; có chữ "(mới)/(sửa)"
- [ ] Tên trùng code và glossary; mũi tên một chiều, nhãn động từ
- [ ] ≤ 9–12 node; không có đường chéo cắt nhau
- [ ] Luồng quay lại actor đã gặp → là sequence, không phải flowchart
- [ ] Sequence: `autonumber`, nhánh lỗi là `alt`. State: có bảng, ký hiệu "=" và "—" đúng nghĩa
- [ ] Mỗi nhánh / cột / ô (trừ "—") ứng với ít nhất một AC hoặc test

### 5.6 Khi Mermaid không đủ

| Nhu cầu | Công cụ | Lưu trong repo |
|---|---|---|
| Bản phác màn hình, wireflow | Excalidraw (hoặc ảnh chụp có khoanh vùng) | `.excalidraw.svg` (GitHub hiển thị, mở lại sửa được) hoặc PNG |
| BPMN thật (timer, message event, nhiều pool) | bpmn.io hoặc draw.io | `.bpmn` + `.svg`, hoặc `.drawio.svg` |
| C4 có legend/tag, nhiều view | Structurizr DSL hoặc C4-PlantUML | nguồn + SVG; **GitHub không render PlantUML** |
| Workshop, story map | Miro / Excalidraw | ảnh tổng + bản tóm tắt bằng bảng |
| Ma trận lớn | CSV | GitHub render CSV thành bảng |

Luôn commit **file nguồn chỉnh sửa được** đặt cạnh ảnh.

### 5.7 Diagram chapter-forge: giữ gì

| Diagram (nguồn) | Xử lý | Về đâu |
|---|---|---|
| Topology "ai chạm DB" (ADR-001, ASCII) | Giữ nguyên | ADR-001, chép vào `system/context.md` |
| Tổng quan use case (`use-cases.md` §4) | Đổi thành context L1 | `system/context.md` |
| Quyết định hiển thị giá (SD-epic-a D14) | Thay bằng bảng G (đúng code); phần ngưỡng giữ làm input "dự định" | FEAT giá / story ngưỡng |
| State bộ lọc Collections (SD-epic-a D9) | Thay bằng snippet D | `features/FEAT-collections-filter.md` |
| Điều hướng / sitemap (SD-epic-a D16) | Giữ | `system/context.md` |
| Publish → revalidate (SD-epic-a D5) | Đơn giản hoá theo `"use cache"`/`cacheLife` | FEAT liên quan |
| Route → endpoint (SD-epic-a D2, SD-bc D2) | Bỏ; `system/interfaces.md` sinh bằng script | — |
| ERD (SD-epic-a D3) | Bỏ; sinh từ `schema.prisma` | `system/data-dictionary.md` |
| Resolver kênh liên hệ (SD-bc D5), ContactCTA (D6) | Giữ, đơn giản hoá; ngưỡng ra bảng | input US-B* |
| Submit lead (SD-bc D9), LeadForm (D10), ghi consent + lead (D12) | Giữ | input US-C1 |
| Consent (SD-bc D11) | Thay bằng bảng quyết định | input US-C1 |
| Zoom gallery (SD-epic-a D13) | Giữ, đơn giản hoá khi làm US-A3 | input US-A3 |
| Còn lại (~35: cây UC con, cây component, cây thư mục, class TS, HLD 5 tầng) | Bỏ, nằm trong archive | — |

---

## 6. Truy vết

### 6.1 ID

| Tiền tố | Là gì | Định nghĩa ở | Ví dụ |
|---|---|---|---|
| `US-` | Story; tên folder spec; khớp `taskIdPattern` của plugin | `specs/US-…/README.md` | `US-B1`, `US-A3a` |
| `FEAT-` | Feature như đang chạy | `features/FEAT-<slug>.md` | `FEAT-collections-filter` |
| `BR-<VÙNG>-nn` | Rule. Đề xuất: ở README. Sau khi ship: ở `business-rules.md`, README chỉ còn ID | xem cột trái | `BR-CONTACT-01` |
| `AC-<story>-nn` | Acceptance criterion = một hàng ví dụ | README | `AC-B1-01`, `AC-A3a-02` |
| `ADR-00n` | Quyết định kiến trúc | `design/adr/` | `ADR-002` |
| phụ: `Q-<story>-n`, `MSG-<VÙNG>-<TÊN>`, `EV-<tên>` | Câu hỏi, thông điệp, event | README; MSG sau ship ở FEAT | `Q-B1-2`, `MSG-CONTACT-HINT` |

Luật: ID không tái sử dụng; bỏ thì ghi `deprecated`. Một ID chỉ **định nghĩa** ở một chỗ. **Grep luôn kèm dấu
gạch và biên từ:** `AC-B1-\d{2}\b` (vì `AC-A3` khớp cả `AC-A3a-…`, `AC-A1` khớp cả `AC-A10-…`). Trailer commit ghi
**đủ từng ID**: `Refs: US-B1, AC-B1-01, AC-B1-02` (không viết `01..04`). Test cũ kiểu `(AC1)`, `(US-B1)` chỉ đổi tên
khi file đó được chạm tới, và ghi bảng đổi tên trong FEAT.

### 6.2 Link được lưu ở đâu (con khai báo cha)

```mermaid
flowchart LR
  ADR["ADR-002"] --> BR["BR-CONTACT-01"]
  BR --> AC["AC-B1-01"]
  US["US-B1"] --> AC
  AC -. "it('AC-B1-01: …')" .-> TEST["lib/config/facebook.test.ts"]
  BR -. "// BR-CONTACT-01" .-> CODE["web: lib/config/facebook.ts<br/>buildMessengerUrl"]
  FEAT["FEAT-contact-messenger"] -. "Tham chiếu code" .-> CODE
```

*Chú thích:* nét liền là "suy ra từ" (con ghi ID cha). Nét đứt là ID xuất hiện trong code hoặc tên test.

| Quan hệ | Ghi ở đâu | Cú pháp |
|---|---|---|
| Suy ra từ | README: cột "Lý do / nguồn" của rule; cột "Rule" của bảng ví dụ | `BR-CONTACT-01` |
| Hiện thực | Code: **chỉ** ở chỗ hiện thực rule; FEAT "Tham chiếu code" | `// BR-CONTACT-01` · `web:path:symbol` |
| Kiểm | Tên test, cả Vitest và Playwright | `it("AC-B1-01: …")` |
| PR | Trailer commit / PR body | `Refs: US-B1, AC-B1-01, AC-B1-02` |

### 6.3 Chiều ngược sinh bằng lệnh

```bash
# AC nào trong README chưa có test?
rg -o "AC-B1-\d{2}\b" specs/US-B1-*/README.md | sort -u > want
rg -o --no-filename "AC-B1-\d{2}\b" -g '*.test.*' -g '*.spec.*' ../omnigem-web ../omnigem-api | sort -u > have
comm -23 want have
# Test nào bảo vệ rule lọc?
rg -l "BR-FIL-\d{2}\b" -g '*.test.*' -g '*.spec.*' ../omnigem-web
```

Lệnh chạy tay sẽ không ai chạy, nên đưa vào công cụ (mục 6.4). Thêm một kiểm tra **ID treo** trong CI của repo code
(checkout hub cạnh repo): mọi `BR-`/`AC-`/`ADR-` xuất hiện trong code hoặc test phải tồn tại trong hub. Đây là cách
chặn lỗi kiểu `web:lib/content/media.ts:4` đang trích "HLD B.5" không tồn tại.

### 6.4 Backlog plugin `omni-gem-sdlc` v0.2.0 (**dự kiến, chưa có**)

Plugin 0.1.0 **chưa** làm những việc dưới đây. Cho tới khi có v0.2.0, người chạy plugin tự làm bằng tay.

| Bước | Thay đổi đề xuất |
|---|---|
| `task start` | Đọc `specs/US-<ID>-*/README.md`; cảnh báo (không chặn cứng) nếu trạng thái chưa "đã duyệt" hoặc còn Q chặn; ghi sha hub vào `task.json` làm baseline |
| `research` | Khi có `impact.md` đã duyệt: `research.md` chỉ ghi **phần lệch so với impact** (≤ 15 dòng), không viết lại từ đầu |
| `plan` | Mỗi AC trong bảng ví dụ ánh xạ tới file test + tên `AC-…:`; lấy "Cách nghiệm thu" làm demo của từng PR |
| reviewer (`task open`) | Chạy script `want/have` ở 6.3; so diff với "Không làm" và "Hành vi giữ nguyên" |
| `hub-update` | Chuyển rule "đề xuất" sang `business-rules.md`; MSG sang FEAT; ghi DIS vào FEAT "Lệch so với dự định"; chạy script sinh data dictionary/interfaces |
| CI hub | `mmdc` trên mọi block mermaid; CI repo code: kiểm ID treo |

---

## 7. Chuyển tài liệu chapter-forge

Không xoá lịch sử. File cũ chuyển vào `omni-web/archive/chapter-forge/`, đầu file thêm banner:
`> Lịch sử (chapter-forge, <ngày>). Không phải hiện trạng. Phần còn hiệu lực đã chuyển sang: <link>.`
Mọi bước dưới đây qua PR hub có người duyệt. **Không tạo file rỗng** để template trỏ tới.

| Tài liệu (dòng) | Xử lý | Đích |
|---|---|---|
| `INDEX.md` (39) | Gộp 4 dòng UC-01..04 trỏ cùng anchor; trỏ PRD/HLD/SD sang archive; điền "Tính năng (hiện trạng)" | — |
| `ADR-001`, `ADR-002` | Giữ. ADR-002 bỏ mục "Reconcile PRD §1 — ĐÃ XỬ LÝ" | — |
| `features/_TEMPLATE.md` | Thêm các mục ở 3.2 | — |
| `PRD.md` (255) | `product/brief.md` 1 trang + `product/story-map.md` (bảng 27 story); consent/PII → input US-C1; NFR chỉ chuyển khi đã có số | `product/` |
| `use-cases.md` (390) | Sơ đồ §4 → `system/context.md`; phần còn lại vào archive | `system/` |
| `hld.md` (134) | Bảng render §A.2 → `context.md` (sửa theo `"use cache"`); 7 bước Luồng 1 → rule **khi** đã kiểm với code | `system/` |
| `solution-design-*` (≈ 1.840) | Giữ các hình theo 5.7; phần Epic B/C vào `specs/_backlog/epic-bc-input.md` (≤ 150 dòng, ghi "input chưa phân tích") | FEAT, `_backlog/` |
| `tasks/epic-a-task-breakdown.md` (155) | DoD §1 → `product/dod.md`; phần còn lại là lịch sử | `product/` |

Thứ tự, mỗi bước một PR hub nhỏ:
1. Duyệt chuẩn: `specs/_templates/` + `diagram-kit.md` + CI `mmdc`.
2. Archive kèm banner; sửa INDEX.
3. `system/business-rules.md`: **chỉ rule đã có trong code**, người đọc code rồi duyệt. Chắc chắn có: lọc là giao
   danh mục ∩ mệnh ∩ ngân sách; slug lạ cho danh sách rỗng; khung ngân sách tính cả hai đầu; SP chưa publish không
   ra public; SP không có danh mục chỉ hiện ở "Tất cả"; hiển thị giá theo bảng G. **Không** đưa ngưỡng SiteConfig vào.
4. `system/glossary.md` (Quyết định mở #3).
5. Script sinh `data-dictionary.md` + `interfaces.md` (sau khi đổi comment schema sang `///`).
6. FEAT cho phần đã ship (`FEAT-home`, `FEAT-collections-filter`), viết khi PR kế tiếp chạm vào.
7. Sửa comment code trỏ tới tài liệu không tồn tại (`media.ts:4` "HLD B.5").
8. PRD US-B1 vẫn ghi Zalo/`click_zalo`: README US-B1 **thay** story cũ (PRD đã vào archive), không cần CR vì chưa ship.

---

## 8. Worked example — US-B1 "Nhắn qua Messenger về sản phẩm này"

> Path, symbol và hành vi "có sẵn" đã kiểm với web@5da9746 ngày 2026-12-09. Rule mới, câu chữ, câu hỏi là
> **đề xuất chờ PO**. Đây là README rút gọn (khoảng 90 dòng khi viết đủ).

### 8.1 `specs/US-B1-messenger-cta/README.md`

````markdown
# US-B1 — Nhắn qua Messenger về sản phẩm đang xem
Trạng thái: chờ duyệt · Epic: B (phễu liên hệ) · Thời gian cho phép: 2 ngày · Nguồn: ADR-002
FEAT liên quan: FEAT-contact-messenger (chưa có doc), FEAT-collections-filter

## Vấn đề [PO]
Chị Lan xem vòng "VB-001" trên điện thoại, bấm nút Messenger nổi rồi phải gõ lại "cái vòng xanh 1tr2".
Nhân viên phải hỏi lại là vòng nào. Mất 2–3 tin nhắn, có khi khách bỏ đi.

## Kết quả & cách đo [PO]
- Từ trang chi tiết, khách mở Messenger bằng một chạm và nhân viên biết mã SP.
  Đo bằng: hỏi nhân viên inbox sau 2 tuần "bao nhiêu hội thoại mở đầu đã có mã". (Event: xem Q-B1-2.)

## Không làm [PO]
- Không làm Zalo (ADR-002: chỉ bật sau khi có doanh thu). Không đọc `SiteConfig.primary_contact_channel`.
- Không nhúng Messenger Chat plugin, không tạo lead tự động qua webhook.

## Hành vi giữ nguyên [Test] [Dev]
- Widget nổi ở Home, /collections dẫn tới `m.me/<handle>` không có `ref`
  → `components/funnel/ContactFloatingWidget.test.tsx › opens a real Messenger thread…` + AC-B1-03
- Trạng thái rỗng /collections gửi `ref` từ câu mô tả bộ lọc
  → `lib/config/facebook.test.ts › round-trips through buildMessengerUrl without escaping`

## Màn hình [PO] [Dev]
![](screen.png)  <!-- ảnh trang chi tiết của US-A3a, khoanh vùng dưới khối giá -->
Vị trí: ngay dưới khối giá, cả mobile và desktop · Dạng: nút chính + một dòng chữ nhỏ có mã SP
Dùng lại: `web:lib/config/facebook.ts:buildMessengerUrl`, `web:components/icons/MessengerIcon`

## Luồng [Dev]
### [Sequence] Liên hệ từ trang chi tiết
**Câu hỏi:** Khách chạm nút thì đi tới đâu, nhân viên nhận được gì?
(hình B ở diagram kit)
Chú thích: Meta chỉ giao `ref` cho hội thoại **mới** (`messaging_referrals`); comment của `toMessengerRef` đã ghi.

## Rules [PO] [Dev]
| ID | Phát biểu | Lý do / nguồn | Trạng thái |
|---|---|---|---|
| BR-CONTACT-01 | Liên kết liên hệ gắn với một sản phẩm mang mã SP làm `ref`; liên kết không gắn sản phẩm thì không có `ref`. | ADR-002 | có sẵn (code + test) |
| BR-CONTACT-02 | Mọi sản phẩm đã publish đều có lối liên hệ, kể cả khi giá bị ẩn. | "Không ngõ cụt" | đề xuất |
| BR-CONTACT-03 | Mã SP luôn hiện cho khách đọc được cạnh lối liên hệ, vì nhân viên không chắc thấy `ref`. | Giới hạn của Meta | đề xuất |

## Ví dụ = Acceptance criteria [PO] [Test] [Dev]   (handle `omnigem.vn`)
| AC-ID | Rule | Bối cảnh | Đầu vào | Kết quả mong đợi |
|---|---|---|---|---|
| AC-B1-01 | 01 | Trang chi tiết | code `VB-001` | link `https://m.me/omnigem.vn?ref=VB-001`, mở tab mới |
| AC-B1-02 | 01 (biên) | Trang chi tiết | code `""` | link không có `?ref=` (test có sẵn) |
| AC-B1-03 | 01 (âm) | Home, /collections | widget nổi | `https://m.me/omnigem.vn`, không có `?ref=` |
| AC-B1-04 | 02 | `contactForPrice = true` | VB-002 | nút liên hệ vẫn hiện |
| AC-B1-05 | 02 | `priceVnd = null` | VB-003 | nút liên hệ vẫn hiện |
| AC-B1-06 | 03 | Trang chi tiết | code `VB-001` | hiện đúng `MSG-CONTACT-HINT` với "VB-001" (khớp regex) |
| — | 01 (biên) | Trang chi tiết | code `VB 001` | Q-B1-3. Tạm giữ hành vi hiện có (`ref=VB%20001`, test `encodes a space as %20`), không viết test mới |

## Thông điệp [PO]
| MSG-ID | Câu chữ (PO duyệt) | Hiện ở đâu |
|---|---|---|
| MSG-CONTACT-CTA | Nhắn qua Messenger về sản phẩm này | nút |
| MSG-CONTACT-HINT | Mã sản phẩm: {code}. Gửi kèm mã để được tư vấn nhanh hơn | dòng dưới nút |

## Cách nghiệm thu [PO]
| Mở đâu | Làm gì | Thấy gì |
|---|---|---|
| `/products/vong-ngoc-bich-xanh` trên điện thoại | Chạm "Nhắn qua Messenger" | Messenger mở hội thoại với Page; dưới nút có "Mã sản phẩm: VB-001" |
| Trang chủ | Chạm nút Messenger nổi | Messenger mở, link không có mã |

## Câu hỏi mở
| ID | Câu hỏi | Owner | Chặn? | Tạm thời |
|---|---|---|---|---|
| Q-B1-1 | Cần trang `/products/[slug]` (US-A3a), trang này chưa có. Làm B1 sau A3a, hay gộp vào A3a? | PO + TL | **Có** | — |
| Q-B1-2 | Web chưa có hạ tầng analytics (`rg gtag\|analytics` = 0). Event `click_contact` làm trong B1 hay tách story? Nếu làm: payload mang `productId` hay `code`? | PO | **Có** | — |
| Q-B1-3 | `Product.code` có bị giới hạn `[A-Z0-9-]` khi nhập ở CMS không? | PO | Không | giữ hành vi hiện có |
| Q-B1-4 | Trang chi tiết sẽ có **hai** lối Messenger: nút mới có mã, widget nổi không mã. Ẩn widget ở trang chi tiết, hay cho widget mang mã luôn? | PO | **Có** | — |

Không áp dụng: Bảng quyết định (1 điều kiện) · Quyền (không đụng CMS) · Dữ liệu nhập (không có form)
````

### 8.2 `specs/US-B1-messenger-cta/impact.md`

````markdown
# Impact — US-B1

## Thay đổi
Khách trên trang chi tiết sẽ mở Messenger kèm mã SP; hôm nay chỉ có link chung, không mang mã.

| Hôm nay | Sau khi làm | Việc phải làm |
|---|---|---|
| Chỉ có widget nổi, link chung | Trang chi tiết có nút riêng mang mã (AC-B1-01) | Thêm nút, dùng lại `buildMessengerUrl` |
| Trang chi tiết chưa tồn tại | Có (US-A3a) | Chờ US-A3a (Q-B1-1) |
| Không hiện mã SP cho khách | Có dòng gợi ý mã (AC-B1-06) | Thêm MSG-CONTACT-HINT |
| Widget nổi hiện ở mọi trang | Tuỳ Q-B1-4 | Có thể sửa `app/layout.tsx` |

## Hạng mục bị đụng
| Hạng mục | Phần tử | T/S/X | `repo:path:symbol` | Cách xác định | Rủi ro | Kiểm bằng |
|---|---|---|---|---|---|---|
| Route | `/products/[slug]` | T bởi US-A3a | web:app/(marketing)/ (chưa có `products/`) | `ls app/(marketing)` | **Phụ thuộc chặn** | — |
| Component | Nút + dòng mã | T | web:components/product/ | cấu trúc thư mục | Accessible name | RTL, khớp tên bằng regex (AGENTS.md) |
| Logic | Dựng URL | dùng lại | web:lib/config/facebook.ts:buildMessengerUrl | đọc file; test "(US-B1)" có sẵn | **Viết hàm trùng** | unit AC-B1-01/02 |
| FEAT có sẵn | Widget nổi | S nếu Q-B1-4 | web:components/funnel/ContactFloatingWidget.tsx · web:app/layout.tsx | `rg buildMessengerUrl` | Thêm `ref` nhầm vào link chung | AC-B1-03 + `e2e/layout.spec.ts` |
| Câu chữ MSG | CTA, HINT | T | — | README | — | AC-B1-06 |
| Analytics | `click_contact` | ? | chưa có hạ tầng | `rg` = 0 | Q-B1-2 | — |
| Tài liệu hub | PRD US-B1 (ghi Zalo) | S | hub:omni-web/prd/PRD.md | audit 06 §2.2 | Đọc nhầm Zalo | archive + banner |

**Đã kiểm, không đụng:** API endpoint (`products.public.controller.ts` chỉ có `@Get()`, `@Get('featured')`;
endpoint chi tiết thuộc US-A3a) · Contract (`code` đã có ở `product-summary.dto.ts` và `lib/schemas/product.ts`) ·
Prisma (`Product.code @unique`) · Seed/fixtures (`VB-001…` dùng làm ví dụ) · Config (`FACEBOOK_PAGE_HANDLE`,
`lib/config/env.ts`) · SiteConfig (không làm) · Cache (link tĩnh) · SEO/CSP (link thường; `rg Content-Security` = 0) ·
Dữ liệu cá nhân (không thu gì) · CMS (không đụng) · Hệ ngoài: Messenger chỉ là deep link.

## Phạm vi test lại
- `npx vitest related --run lib/config/facebook.ts components/funnel/ContactFloatingWidget.tsx` + `e2e/layout.spec.ts`
- `rg -l "AC-A2-\d{2}\b" -g '*.test.*' -g '*.spec.*'` (trạng thái rỗng /collections cũng gọi `buildMessengerUrl`)

## Phụ thuộc
- US-A3a (trang chi tiết). Không có vấn đề tương thích ngược: chưa có URL nào được index.
````

**Kết luận duyệt: Chưa** — còn Q-B1-1, Q-B1-2, Q-B1-4 chặn. Khi đã trả lời: logic (`AC-B1-01..03`) AI code và viết
`it.each` thẳng từ bảng; UI (`AC-B1-04..06`) code được vì đã có mục Màn hình và Q-B1-4.

---

## 9. Nguồn

Chi tiết và link ở 01–06 (cùng thư mục). Nguồn chính: Wiegers & Beatty *Software Requirements* 3e; IIBA *BABOK v3*;
ISO/IEC/IEEE 29148:2018; Cockburn *Writing Effective Use Cases*; Robertson *Volere*; Adzic *Specification by Example*;
Wynne *Example Mapping*; Gilb *Planguage*; Patton *User Story Mapping*; Nygard *ADR*; Simon Brown *C4 model*;
Fowler *UmlAsSketch*, *Almighty Thud*; Ambler *Agile Modeling*; Bohner & Arnold *Software Change Impact Analysis*;
Shape Up; Squarespace "Yes, if"; Böckeler (Thoughtworks), Eberhardt (Scott Logic) về spec-driven development.

---

## Phụ lục: xử lý phản biện

Phản biện: `11-critique.md`. **N** = nhận, **N\*** = nhận có điều chỉnh, **K** = không nhận.

| Mục | Xử lý | Ghi chú / lý do |
|---|---|---|
| C1 trùng plugin | N | Bỏ `slices.md`, solution §5/§7; impact chỉ giữ phần plugin không có; §6.4 thành backlog v0.2.0 "dự kiến"; Demo/UAT → "Cách nghiệm thu" |
| C2 quá nặng | N | 2 file/feature (150 + 60); bỏ bảng actor; một biểu diễn luồng; ví dụ = AC; G/W/T chỉ 1–3 kịch bản; một bảng Q |
| C2 tách chuẩn thành file nhỏ | N\* | Hub nhận `_templates/README.md` + `diagram-kit.md`; file này ở lại thư mục research làm bản lý do |
| C3 `classDef` lỗi parse, thiếu `color:` | N | Comment riêng dòng, thêm `color:`; mọi block mermaid đã render bằng `mmdc` 11.15.0; CI `mmdc` vào backlog |
| H1 đóng băng + gạch xoá | N | Một status ở README; duyệt = approve PR hub; sửa tại chỗ + changelog; CR chỉ cho hành vi đã ship; sha do plugin ghi; DIS chỉ ở FEAT |
| H2 biệt ngữ | N\* | Bỏ cột Loại, hit policy, EARS, Planguage, appetite/no-gos/degrade; thêm bảng thuật ngữ. Nhãn người đọc dùng chữ `[PO] [Test] [Dev]` thay emoji: grep được, hiển thị đều trên mọi máy |
| H3 nhiều tài liệu sống | N\* | Bỏ catalog, CRUD, cột "Dùng ở", file rỗng; sinh data dictionary/interfaces. **K** phần "chỉ 3 tài liệu": giữ `context.md` vì hầu như không đổi và là chỗ duy nhất có bức tranh toàn hệ, quy tắc "chỉ vẽ delta" cần nó. Ghi chú: schema đang dùng `//`, phải đổi sang `///` mới sinh được |
| H4 ví dụ dạy sai | N | G viết lại theo `priceLabel`; ngưỡng thành "dự định"; B thay bằng sequence có nhánh thật; D có "=" và "—", catalog rỗng, sort; snippet ghi sha đã kiểm |
| H5 swimlane bằng subgraph | N | Chuyển giao qua lại → sequence `actor`; flowchart chỉ cho luồng một chiều; delta sequence bằng `rect`, ER bằng chữ |
| H6 thiếu màn hình | N | Mục "Màn hình" (1 ảnh + vị trí + dạng + dùng lại) |
| H7 thiếu As-is/To-be/Gap | N | Bảng "Hôm nay → Sau khi làm → Việc phải làm" ở đầu impact |
| M1 bảng 16 hàng | N | Chỉ hàng bị đụng + một dòng "Đã kiểm, không đụng"; thêm dữ liệu cá nhân/consent, CMS, câu chữ MSG |
| M2 ca biên bắt buộc | N | Ca biên chỉ khi có ngưỡng/khoảng/định dạng/độ dài |
| M3 giữ nguyên là văn xuôi | N | Mỗi dòng trỏ test có sẵn hoặc AC âm |
| M4 xoá mục [T] | N | Dòng "Không áp dụng" cuối README |
| M5 lỗ hổng ID | N | Grep `AC-X-\d{2}\b`; trailer đủ ID; BR đề xuất → catalog ở hub gate; MSG sau ship ở FEAT; đổi tên test khi chạm |
| M6 lệnh chạy tay | N\* | Script vào reviewer plugin. Kiểm ID treo đặt ở **CI repo code** (checkout hub) thay vì CI hub: ID nằm trong code, hub CI không thấy code |
| M7 vai team nhỏ | N | Bảng vai thay thế; PO duyệt qua GitHub mobile hoặc tech lead ghi kèm bằng chứng |
| M8 CMS/CRM | N | Mục "Quyền" và "Dữ liệu nhập" |
| M9 ba cỡ việc | N | Dùng đúng small/large của plugin; epic là tập story large |
| M10 lệnh sai | N | `vitest related --run`; thêm `-g '*.spec.*'` |
| M11 nhiều cổng | N | Một lần duyệt; cổng ý tưởng chỉ cho epic |
| L1–L5 | N | Metadata chỉ ở README; nhãn `[Loại]` ổn định; `verified-at` mỗi repo một dòng; bỏ "15 phút"; cho phép đo bằng quan sát |
| §2 hai lối Messenger, AC phủ định, payload | N | Q-B1-4; AC-B1-06 khớp MSG; payload gộp vào Q-B1-2; ca `VB 001` ghi "giữ hành vi hiện có, không test mới" |
