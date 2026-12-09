# 04 — Thực hành lean hiện đại & bàn giao Dev/AI

> Track: LEAN MODERN PRACTICE AND DEV/AI HANDOFF. Ngày nghiên cứu: 2026-12-09.
> Quy ước nhãn: **[Classic]** = thực hành đã được chuẩn hoá / dùng rộng rãi nhiều năm, có nguồn gốc rõ;
> **[Opinion]** = quan điểm của một người/một công ty, hoặc kết luận của tài liệu này.

---

## 0. TL;DR cho Omni Gem

1. Mọi format lean "đã sống sót" (Google design doc, RFC, Shape Up pitch, PR/FAQ, ADR, Atlassian PRD)
   đều có cùng một xương sống 6 mục: **Bối cảnh/Vấn đề → Mục tiêu & Non-goals → Giải pháp (phác) →
   Phương án đã loại → Rủi ro/Rabbit holes → Câu hỏi mở**. Không cái nào có "use case + HLD + SD + task
   breakdown" tách rời cho một feature nhỏ.
2. Độ dài là một **ràng buộc thiết kế**, không phải hệ quả: ADR 1–2 trang, mini design doc 1–3 trang,
   PR/FAQ ≤ 6 trang. Tài liệu dài "không bao giờ được cập nhật" (Nygard).
3. Spec-driven development với AI (Spec Kit, Kiro, BMAD) bị phê bình nặng vì **khối lượng markdown**:
   ~2.500 dòng/feature, 3,5 giờ review cho 689 dòng code (Scott Logic). Đòn bẩy review của con người nằm ở
   **research và plan**, không phải ở số trang (HumanLayer).
4. Cấu trúc vừa người đọc được vừa AI thực thi được: **quy tắc + ví dụ cụ thể (bảng)**, **con trỏ file/symbol**,
   **acceptance test đặt tên được**, **danh sách out-of-scope**, **câu hỏi mở có đánh dấu**, và **một lệnh kiểm chứng**.
5. Đề xuất: 1 file "Feature Brief" ≤ ~150 dòng/feature + bảng Impact (code bị chạm) + 1–2 Mermaid diagram,
   ADR riêng chỉ khi có quyết định khó đảo ngược. Phần "hiện trạng" giữ ở `omni-web/features/*.md` qua hub gate.

---

## 1. Các format lean của các tổ chức mạnh

### 1.1 Google Design Doc [Classic trong ngành, mô tả bởi Malte Ubl]
Nguồn: https://www.industrialempathy.com/posts/design-docs-at-google/

- Mục: *Context and scope* · *Goals and non-goals* · *The actual design* (nhấn mạnh trade-off) ·
  *Alternatives considered* · *Cross-cutting concerns* (security, privacy, observability).
- Độ dài: 10–20 trang cho dự án lớn; **"mini design doc" 1–3 trang** cho thay đổi tăng dần.
- Khi KHÔNG viết: lời giải hiển nhiên, ít trade-off; tài liệu chỉ là "implementation manual" mà không
  khám phá phương án; vấn đề còn mơ hồ cần prototype trước.
- Bài học cho ta: **non-goals** là mục có giá trị nhất cho AI (chặn over-build). Một doc không có
  phương án thay thế thì không phải design doc — chỉ là task list.

### 1.2 RFC (Rust, Uber, Squarespace) [Classic cho open source; biến thể công ty là Opinion]
- Rust template (https://github.com/rust-lang/rfcs/blob/master/0000-template.md): Summary · Motivation ·
  **Guide-level explanation** (giải thích như thể feature đã tồn tại — cho người dùng) ·
  **Reference-level explanation** (chi tiết kỹ thuật — cho người cài đặt) · Drawbacks ·
  Rationale and alternatives · Prior art · Unresolved questions · Future possibilities.
  → Ý tưởng hay nhất: **tách 2 tầng đọc** trong cùng một file — phần đầu cho human/BA/tester, phần sau cho dev/AI.
- Squarespace (https://engineering.squarespace.com/blog/2019/the-power-of-yes-if): template có
  **Approvers** (cột yes / not yet + ngày), Status, Alternatives/Prior art, Dependencies, Operational work.
  Quy tắc: "if the approvers don't say yes, we won't start implementing"; reviewer trả lời **"Yes, if …"**
  hoặc **"Not yet"**, không "No" → luôn chỉ ra điều kiện để duyệt.
- Uber (Gergely Orosz, https://blog.pragmaticengineer.com/scaling-engineering-teams-via-writing-things-down-rfcs/):
  RFC dùng để scale việc ra quyết định khi team lớn; cũng ghi nhận nhược điểm khi quy trình phình to.
  → Cho Omni Gem: cần **một dòng sign-off có tên người + ngày**, đó là "cổng" con người trước khi AI code.

### 1.3 Shape Up pitch (Basecamp, Ryan Singer) [Opinion có ảnh hưởng lớn]
Nguồn: https://basecamp.com/shapeup/1.5-chapter-06 (pitch), chương 1.3 (breadboard, fat marker).

| Ingredient | Nội dung | Vì sao hữu ích cho AI handoff |
|---|---|---|
| Problem | "a single specific story that shows why the status quo doesn't work" | một câu chuyện cụ thể > danh sách yêu cầu trừu tượng |
| Appetite | thời gian sẵn sàng bỏ ra (2 tuần / 6 tuần) — ràng buộc, không phải ước lượng | giới hạn độ phức tạp giải pháp |
| Solution | breadboard / fat-marker sketch: đủ cụ thể, chưa phải mockup | người đọc hình dung được luồng màn hình |
| Rabbit holes | chi tiết kỹ thuật dễ sa lầy, đã quyết trước | chặn AI tự "sáng tạo" ở chỗ nguy hiểm |
| No-gos | "functionality or use cases we intentionally aren't covering" | out-of-scope tường minh |

Breadboard = "Places → Affordances → Connection lines", vẽ bằng chữ, không pixel. Mermaid làm được:

```mermaid
flowchart LR
  subgraph C["/collections"]
    c1[Chip danh mục]
    c2[Chip mệnh]
    c3[Khoảng giá]
  end
  subgraph P["/products/:slug"]
    p1[Nút Nhắn Messenger]
  end
  c1 --> C
  c2 --> C
  c3 --> C
  C -->|chọn thẻ sản phẩm| P
  p1 -->|m.me link| M[(Messenger)]
```

### 1.4 Amazon PR/FAQ & 6-pager [Classic nội bộ Amazon; nguồn: Bryar & Carr, *Working Backwards*, 2021]
- PR/FAQ: press release ~1 trang (Heading, Subheading, Summary, Problem, Solution, Quote, Getting started)
  + FAQ tách **External** (khách hỏi) và **Internal** (vận hành, chi phí, pháp lý, kỹ thuật).
  "The first draft of a PR/FAQ should take only a few hours, not a few days"
  (https://www.workingbackwards.com/concepts/working-backwards-pr-faq-process).
- 6-pager: văn xuôi tường thuật, đọc im lặng đầu cuộc họp; buộc người viết suy nghĩ thành câu hoàn chỉnh.
- Bài học: viết **từ góc khách hàng trước** (khách vào showroom online thấy gì, làm gì) rồi mới tới hệ thống.
  "Internal FAQ" là chỗ tự nhiên để đặt câu hỏi của dev/tester.

### 1.5 Atlassian Product Requirements template [Classic trong agile PM]
Nguồn: https://www.atlassian.com/software/confluence/templates/product-requirements
- Mục: Basics & team roles · Objectives & success metrics · Assumptions · **Requirements table**
  (# · user story · importance · notes/Jira) · User interaction & design · **Open questions** (câu hỏi + trả lời + ngày) ·
  **Out of scope** ("Be as specific as possible… so that everybody knows where the line is").
- Bài học: PRD agile là **một trang sống**, bảng hoá, link ra ticket — không phải văn bản 40 trang.

### 1.6 Linear / Intercom [Opinion]
- Linear Method (https://linear.app/method): "Write issues, not user stories" — issue ngắn, mô tả việc cụ thể;
  project spec ngắn, viết bởi người làm. Phản đối template user story máy móc.
- Intercom nổi tiếng với cách bắt đầu bằng **problem statement** trước giải pháp (blog Intercom on Product).
  Đồng thuận chung với Shape Up: **vấn đề + ranh giới** quan trọng hơn danh sách tính năng.

### 1.7 ADR — Architecture Decision Records (Michael Nygard, 2011) [Classic]
Nguồn: https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions
- Mục: Title (cụm danh từ ngắn) · Status (proposed/accepted/deprecated/superseded) · Context ("forces at play") ·
  Decision ("We will …", câu chủ động) · Consequences (tốt, xấu, trung tính).
- "The whole document should be one or two pages long"; số thứ tự không tái sử dụng; quyết định bị đảo ngược thì
  **giữ lại, đánh dấu superseded**. Hub đã có ADR-001, ADR-002 — giữ nguyên chuẩn này.
- Chỉ viết ADR khi quyết định **khó đảo ngược / ảnh hưởng nhiều feature** (schema, topology, contract).

### 1.8 Definition of Ready & Three Amigos [Classic, có tranh cãi]
- Three Amigos (George Dinwiddie, 2009; https://www.agilealliance.org/glossary/three-amigos/):
  business + dev + test cùng nhìn một story **trước** khi làm. Pitfall Agile Alliance cảnh báo:
  biến nó thành "another mandatory ceremony".
- Example Mapping (Matt Wynne, https://cucumber.io/blog/bdd/example-mapping-introduction/): 4 loại thẻ —
  vàng = story, **xanh dương = rule**, **xanh lá = example**, **đỏ = question**. Timebox ~25 phút.
  Tín hiệu: nhiều thẻ đỏ → chưa sẵn sàng; nhiều thẻ xanh dương → story quá to, cần chẻ.
  → Đây chính là "format vàng" cho AI: **rule + example + question**.
- Definition of Ready: Mike Cohn cảnh báo DoR dễ thành stage-gate kiểu waterfall; khuyên dùng
  guideline mềm ("mockup đã bắt đầu, đủ để team giải quyết câu hỏi còn lại") thay vì luật cứng
  (https://www.mountaingoatsoftware.com/blog/the-dangers-of-a-definition-of-ready).
  → [Opinion] Với AI coding, một DoR **ngắn, kiểm được** lại hợp lý, vì AI không "hỏi lại giữa sprint" như người.

### 1.9 Traceability trong agile [Classic, phiên bản nhẹ]
- Wiegers & Beatty, *Software Requirements* 3rd ed. (2013), ch. 29 "Links in the requirements chain":
  traceability matrix nối business requirement → user requirement → functional req → design → code → test.
- ISO/IEC/IEEE 29148:2018 §5.2.5: một requirement tốt phải *necessary, appropriate, unambiguous, complete,
  singular, feasible, verifiable, correct, conforming*. "Verifiable" và "singular" là hai tiêu chí AI cần nhất.
- Bản lean: **không cần ma trận riêng** — dùng ID ổn định xuyên suốt: `US-A2` → `AC-3` → tên test
  `it("AC-3: …")` → commit/PR "(US-A2)". Grep được = trace được.

### 1.10 Living Documentation & Docs-as-code [Classic từ ~2011–2019]
- Gojko Adzic, *Specification by Example* (Manning, 2011): process patterns — deriving scope from goals,
  specifying collaboratively, **illustrating using examples**, refining the specification, automating validation
  without changing specs, validating frequently, evolving a documentation system → "living documentation".
- Cyrille Martraire, *Living Documentation* (Addison-Wesley, 2019): 4 nguyên tắc — **Reliable**, **Low effort**,
  **Collaborative**, **Insightful** (tóm tắt: https://hilton.org.uk/blog/living-documentation-principles).
  Ý chính: tri thức nào đã nằm trong code/test thì **đừng chép lại** — trỏ tới nó; chỉ viết tay cái code không nói được
  (lý do, quyết định, ranh giới).
- Docs-as-code (https://www.writethedocs.org/guide/docs-as-code/): docs trong git, review qua PR, cùng tool với code.
  Hub + PR hub gate hiện tại đã đúng hướng.

---

## 2. Spec-driven development (SDD) với AI coding agent

### 2.1 Các công cụ
| Công cụ | Artefact | Đặc điểm |
|---|---|---|
| GitHub Spec Kit (https://github.com/github/spec-kit) | `constitution.md` → `spec.md` → `plan.md` → `tasks.md` (+ research, data-model, contracts) | spec chỉ chứa WHAT/WHY, cấm HOW; đánh dấu `[NEEDS CLARIFICATION: …]`; task song song gắn `[P]` |
| AWS Kiro (https://kiro.dev/docs/specs/) | `requirements.md` (user story + AC dạng EARS) · `design.md` (kiến trúc, sequence diagram, error handling) · `tasks.md` | có biến thể Bugfix spec: current / expected / **unchanged behaviour** |
| BMAD Method (https://github.com/bmad-code-org/BMAD-METHOD) | agent persona Analyst → PM (PRD) → Architect → Scrum Master (story file "sharded") → Dev → QA | mô phỏng cả đội agile bằng agent; artefact nhiều nhất |
| Tessl (https://tessl.io) | spec là nguồn, code sinh ra đánh dấu "generated from spec – do not edit" | "spec-as-source" — tham vọng nhất |
| HumanLayer RPI (https://github.com/humanlayer/advanced-context-engineering-for-coding-agents/blob/main/ace-fca.md) | `research.md` → `plan.md` → implement | tối ưu context window; người review research + plan |
| Claude Code best practices (https://code.claude.com/docs/en/best-practices) | `CLAUDE.md` ngắn, `SPEC.md` khi cần | "Interview me until you could write the spec"; review diff "against SPEC.md… skip style" |

Birgitta Böckeler (Thoughtworks, https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html) phân 3 mức:
**spec-first** (viết spec trước, bỏ sau khi xong), **spec-anchored** (giữ spec và cập nhật cùng code),
**spec-as-source** (chỉ sửa spec, code là sản phẩm phái sinh). [Opinion của tài liệu này] Omni Gem nên ở mức
**spec-first cho intent + living doc cho hiện trạng** — chính là mô hình Dự định / Hiện trạng trong INDEX.md hiện tại.

### 2.2 Phê bình (quan trọng nhất cho quyết định của ta)
- **Khối lượng markdown**: Colin Eberhardt (Scott Logic, 2025-11-26,
  https://blog.scottlogic.com/2025/11/26/putting-spec-kit-through-its-paces-radical-idea-or-reinvented-waterfall.html)
  đo được: 2.577 dòng markdown, 33,5 phút agent, **3,5 giờ review**, ra 689 dòng code; so với cách lặp thường:
  8 phút agent, 15 phút review code. Kết luận: "a lot of time spent reviewing markdown… I didn't see any qualitative
  benefit"; và "Specifications lack this formality" (code mới là luật). Vẫn có bug hiển nhiên.
- **Review fatigue & trùng lặp**: Böckeler: các file "repetitive, both with each other, and with the code that already
  existed… I'd rather review code than all these markdown files".
- **Sai kích cỡ bài toán**: Kiro biến một bug nhỏ thành 4 user story với 16 acceptance criteria — "sledgehammer to crack a nut".
- **Kiểm soát giả**: dù đủ template/checklist, agent vẫn bỏ qua hoặc diễn giải quá mức chỉ dẫn; dễ tạo code trùng
  thay vì dùng pattern có sẵn.
- **Spec stale**: spec-first bị bỏ rơi sau merge → lần sau AI đọc spec cũ như hiện trạng. (Hub đã chặn bằng quy ước
  "PRD/HLD/ADR/story là lịch sử có ngày, không coi là hiện trạng".)
- **Lặp lại lỗi MDD** (Model-Driven Development): Böckeler cảnh báo kết hợp spec cứng nhắc với LLM không tất định
  có thể mang "downsides of both".
- **Instructions phình to**: Claude Code docs: CLAUDE.md "only holds what Claude couldn't work out from the code itself";
  dòng bị bỏ qua thì thêm IMPORTANT không giúp — hoặc file quá dài, hoặc rule đó phải thành hook.

→ Chẩn đoán chapter-forge: nó lặp lại đúng mô hình Spec Kit/BMAD (PRD + UC + HLD + SD + task breakdown),
sinh bởi AI, chưa qua người, trùng lặp giữa các tầng. Diagram sống sót vì diagram **nén** thông tin; văn xuôi AI thì **phình**.

### 2.3 Điều các nguồn đồng thuận là HIỆU QUẢ
1. **Đòn bẩy review ở thượng nguồn** (HumanLayer): "a bad line of research… could land you with thousands of bad lines
   of code". → Con người ký ở **Brief + Impact**, không đọc 2.000 dòng.
2. **Nói cho AI điều nó không thấy được** (Claude Code docs): code layout AI tự đọc; cái cần viết là quy tắc nghiệp vụ,
   ràng buộc ngoài repo, định nghĩa "xong".
3. **Cho AI một kiểm chứng chạy được**: test file, lệnh test, screenshot so với mockup; đòi *evidence* (lệnh + output).
4. **Đánh dấu điều chưa biết** thay vì để AI đoán: `[NEEDS CLARIFICATION]` (Spec Kit), thẻ đỏ (Example Mapping),
   Unresolved questions (Rust RFC).
5. **Unchanged behaviour** (Kiro bugfix spec): liệt kê cái KHÔNG được đổi = regression guard rõ ràng.
6. **Review diff so với spec, bỏ qua style** — reviewer được bảo "tìm lỗi" sẽ luôn tìm ra thứ gì đó.

---

## 3. EARS — cú pháp yêu cầu (Alistair Mavin, Rolls-Royce, 2009) [Classic]
Nguồn: https://alistairmavin.com/ears/ ; Mavin et al., "Easy Approach to Requirements Syntax", IEEE RE'09.

| Pattern | Template | Ví dụ Omni Gem |
|---|---|---|
| Ubiquitous | The `<system>` shall `<response>` | Trang `/collections` shall hiển thị giá theo định dạng `1.250.000 ₫`. |
| Event-driven | **When** `<trigger>`, the `<system>` shall … | When khách chọn chip "Mệnh Mộc", trang shall chỉ hiện sản phẩm có tag mệnh Mộc. |
| State-driven | **While** `<state>`, the `<system>` shall … | While không có bộ lọc nào, trang shall hiện toàn bộ sản phẩm đã publish. |
| Unwanted behaviour | **If** `<condition>`, **then** the `<system>` shall … | If API trả lỗi, then trang shall hiện thông báo và nút Thử lại, không trắng trang. |
| Optional feature | **Where** `<feature included>`, the `<system>` shall … | Where `SiteConfig.messengerEnabled`, nút liên hệ shall mở m.me link. |
| Complex | While … When … the `<system>` shall … | While đang lọc theo mệnh, when khách chọn danh mục, trang shall trả về giao (∩) hai bộ lọc. |

[Opinion] EARS hữu ích cho **rule** (một câu, một hành vi, kiểm được), nhưng không thay được **ví dụ**.
Dùng EARS cho cột "Rule", rồi bảng ví dụ bên dưới (Specification by Example). Không bắt buộc dịch sang tiếng Anh;
giữ từ khoá `When / While / If…then / Where` để grep và để AI nhận dạng.

---

## 4. Cấu trúc spec vừa người đọc được vừa AI thực thi được

### 4.1 Bảng kiểm thành phần (tổng hợp từ §1–§3)
| Thành phần | Người đọc nhận gì | AI nhận gì | Nguồn gốc |
|---|---|---|---|
| Vấn đề = 1 câu chuyện cụ thể | hiểu "tại sao" | ưu tiên khi trade-off | Shape Up, PR/FAQ |
| Goals / **Non-goals** | ranh giới | không over-build | Google, Atlassian, Shape Up |
| Rules (EARS) + **bảng ví dụ** | tester có test case | unit test gần như chép thẳng | Example Mapping, SbE |
| **Impact map**: file/symbol/feature có sẵn bị chạm | dev biết cần check gì | con trỏ thay vì tự tìm/tạo trùng | HumanLayer research, Claude docs |
| **Unchanged behaviour** | tester biết regression | test bảo vệ | Kiro bugfix |
| Rabbit holes / quyết định đã chốt | thấy rủi ro | không tự "sáng tạo" | Shape Up, ADR |
| **Open questions** có owner | biết cái chưa chốt | dừng lại hỏi thay vì đoán | Spec Kit, Rust RFC, Atlassian |
| Lệnh/kiểm chứng "xong" | DoD rõ | tự verify, đưa evidence | Claude docs, DoD |
| Sign-off (tên + ngày, "Yes, if") | trách nhiệm rõ | cổng trước khi code | Squarespace |

### 4.2 Điều cần TRÁNH
- Lặp lại cùng một nội dung ở PRD, UC, HLD, SD (mỗi tầng diễn đạt lại) → chọn **một nơi** cho mỗi sự thật.
- Mô tả cấu trúc code mà AI tự đọc được (cây thư mục, danh sách component) — chỉ trỏ tới file.
- Tính từ không kiểm được: "nhanh", "thân thiện", "hợp lý" → thay bằng ngưỡng hoặc ví dụ.
- Use case "fully dressed" cho mọi thứ (Cockburn tự khuyên dùng mức "casual" khi đủ — *Writing Effective Use Cases*, 2001, ch. 1).
- Task breakdown viết trước khi research code → plan sai từ gốc.
- Văn bản AI sinh ra chưa ai đọc mà được commit như "đã chốt".
- Nhiều diagram cùng mô tả một luồng ở các mức chi tiết khác nhau.

---

## 5. Đề xuất template cho Omni Gem [Opinion — tổng hợp]

Một feature = **1 file Brief** (intent, có ngày) + tuỳ chọn **ADR** + cập nhật **feature doc hiện trạng** khi merge.
Mục tiêu ≤ ~150 dòng; phần A đọc trong 3 phút bởi người không kỹ thuật.

```markdown
# FB-<id> <Tên feature>            Status: draft | review | signed-off   Appetite: 1 tuần
Sign-off: PO ___ (ngày) · Dev lead ___ · Tester ___   ("Yes, if …" ghi ngay dưới)

## A. Cho mọi người đọc (≤ 1 trang)
### Vấn đề
Một câu chuyện cụ thể: chị Lan muốn tìm vòng phỉ thuý mệnh Mộc dưới 5 triệu, hiện phải cuộn hết 120 sản phẩm…
### Kết quả mong muốn / cách đo
### Không làm (No-gos)
- Không lọc theo kích cỡ ni tay. - Không lưu bộ lọc vào tài khoản.
### Luồng chính (1 diagram)

## B. Cho tester & dev — Rules + Examples
| ID | Rule (EARS) | Ví dụ (input → kết quả) |
|---|---|---|
| AC-1 | When chọn ≥2 bộ lọc khác nhóm, trang shall trả về giao | Mộc + Vòng → chỉ vòng mệnh Mộc |
| AC-2 | If không có kết quả, then hiện trạng thái rỗng + nút xoá lọc | Mộc + < 1tr → "Chưa có sản phẩm" |
Unchanged: sort mặc định, URL `/collections` không tham số vẫn như cũ.

## C. Cho dev & AI — Impact
| Vùng | Con trỏ | Thay đổi | Check gì |
|---|---|---|---|
| web | `lib/filter/useFilter.ts#useFilter` | thêm nhóm price | test ∩ hiện có vẫn xanh |
| api | `src/modules/content/catalog/products/dto` | không đổi | contract DTO = Zod |
| feature có sẵn | `omni-web/features/collections.md` | cập nhật khi merge | |
Quyết định đã chốt / rabbit holes: lọc phía client, không thêm endpoint (vì ≤ 500 SP).

## D. Câu hỏi mở
- [ ] Q1 (owner: PO, hạn 12/12): khoảng giá cố định hay slider?

## E. Xong khi
`pnpm test` xanh · mỗi AC-n có test tên `AC-n:` · screenshot mobile 375px · hub gate cập nhật feature doc.
```

Cách dùng trong quy trình hiện có:

```mermaid
flowchart LR
  I[Ý tưởng] --> B["Brief phần A<br/>PO viết, 3 phút đọc"]
  B --> EM["Example Mapping 25 phút<br/>PO + dev + tester"]
  EM --> R["Research code<br/>AI điền phần C, người sửa"]
  R --> S{"Sign-off<br/>Yes / Yes, if / Not yet"}
  S -- Not yet --> EM
  S -- Yes --> P[Plan] --> C["AI code + unit test<br/>theo AC-n"] --> PR["PR + hub gate<br/>feature doc hiện trạng"]
```

Quy tắc kèm theo:
1. Nhiều thẻ đỏ (câu hỏi) chưa trả lời → không sign-off. Quá ~6–8 rule → chẻ feature.
2. Phần C do AI **research** sinh nháp (trỏ file/symbol thật) nhưng **người phải sửa và ký** — đây là chỗ đòn bẩy cao nhất.
3. ADR chỉ khi quyết định khó đảo ngược (schema Prisma, contract API, topology). Không ADR cho UI.
4. Brief là **lịch sử có ngày**; sự thật hiện hành sống ở `omni-web/features/*.md` + test. Không sửa Brief sau merge,
   chỉ link từ feature doc.
5. Test đặt tên theo `AC-n` → trace bằng grep, không cần ma trận.

---

## 6. Diagram: chọn ít, chọn đúng [Opinion dựa trên C4 + Mermaid docs]

Nguyên tắc: **tối đa 1–2 diagram/feature**, mỗi diagram trả lời một câu hỏi mà văn bản trả lời kém.
C4 (Simon Brown, https://c4model.com): Context/Container đủ cho hầu hết; Component/Code hiếm khi đáng vẽ tay.

| Câu hỏi | Diagram | Mermaid? |
|---|---|---|
| Người dùng đi qua những màn hình nào? | breadboard / flowchart | `flowchart` ✔ |
| Ai gọi ai, theo thứ tự nào (web ↔ api ↔ CMS)? | sequence | `sequenceDiagram` ✔ |
| Đối tượng có những trạng thái nào (draft → published → archived)? | state machine | `stateDiagram-v2` ✔ |
| Dữ liệu nào mới/đổi? | ER | `erDiagram` ✔ |
| Hệ thống nằm đâu trong bức tranh lớn? | C4 Context/Container | `C4Context` (experimental) hoặc `flowchart` có subgraph ✔ |
| Quy trình nghiệp vụ nhiều vai trò, có swimlane | BPMN | ✘ — Mermaid không có BPMN/swimlane thật; dùng draw.io (.drawio.svg commit vào repo) hoặc flowchart + subgraph xấp xỉ |
| Wireframe / fat-marker sketch | phác hoạ | ✘ — Excalidraw (.excalidraw.svg) hoặc ảnh |
| Use case diagram UML, deployment chi tiết | UML | ✘ — PlantUML (GitHub không render native; cần ảnh xuất sẵn) |

Ví dụ sequence gọn (chỉ phần mới tô bằng note):

```mermaid
sequenceDiagram
  actor K as Khách
  participant W as omnigem-web
  participant A as omnigem-api
  K->>W: GET /collections?menh=moc
  W->>A: GET /products (ISR, đã cache)
  A-->>W: Product[] (DTO → Zod)
  Note over W: MỚI: lọc giá phía client
  W-->>K: Lưới sản phẩm đã lọc
```

Ví dụ state (khi feature đụng vòng đời dữ liệu):

```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> Published: CMS duyệt
  Published --> Archived: hết hàng lâu
  Archived --> Published: nhập lại
```

Phong cách: nhãn bằng ngôn ngữ nghiệp vụ; tô/ghi chú **chỉ phần thay đổi**; ≤ ~12 node; không vẽ lại thứ đã có
trong feature doc hiện trạng — link tới nó.

---

## 7. Classic vs Opinion — tóm lược

| Ý | Loại | Nguồn |
|---|---|---|
| Goals/Non-goals, alternatives, open questions là xương sống design doc | Classic | Google, Rust RFC, Atlassian |
| ADR 1–2 trang, bất biến, superseded thay vì xoá | Classic | Nygard 2011 |
| Rule + Example + Question trước khi code (three amigos, example mapping) | Classic | Dinwiddie 2009, Wynne 2015, Adzic 2011 |
| Yêu cầu tốt: singular, verifiable, unambiguous | Classic (chuẩn) | ISO/IEC/IEEE 29148:2018 |
| EARS cho câu yêu cầu | Classic (industry, Rolls-Royce/Airbus) | Mavin 2009 |
| Appetite, rabbit holes, no-gos | Opinion có ảnh hưởng | Shape Up |
| DoR dễ thành waterfall | Opinion (Cohn) | Mountain Goat |
| SDD đầy đủ (Spec Kit/BMAD) không đáng chi phí review | Opinion, có số liệu | Scott Logic, Böckeler |
| Review research/plan đòn bẩy hơn review code | Opinion (HumanLayer) | ace-fca.md |
| CLAUDE.md ngắn, chỉ điều không suy ra được từ code; rule tuyệt đối → hook | Vendor guidance | Claude Code docs |
| Brief ≤150 dòng + Impact + AC-n test naming cho Omni Gem | Opinion (tài liệu này) | tổng hợp |

---

## 8. Nguồn
- Ubl, M. "Design Docs at Google" — https://www.industrialempathy.com/posts/design-docs-at-google/
- Rust RFC template — https://github.com/rust-lang/rfcs/blob/master/0000-template.md
- Squarespace, "The Power of 'Yes, if'" (2019) — https://engineering.squarespace.com/blog/2019/the-power-of-yes-if
- Orosz, G. "Scaling Engineering Teams via RFCs" — https://blog.pragmaticengineer.com/scaling-engineering-teams-via-writing-things-down-rfcs/
- Singer, R. *Shape Up*, ch. 6 "Write the Pitch" — https://basecamp.com/shapeup/1.5-chapter-06
- Bryar, C. & Carr, B. *Working Backwards* (2021); https://www.workingbackwards.com/concepts/working-backwards-pr-faq-process
- Atlassian PRD template — https://www.atlassian.com/software/confluence/templates/product-requirements
- Linear Method — https://linear.app/method
- Nygard, M. "Documenting Architecture Decisions" (2011) — https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions
- Agile Alliance, Three Amigos — https://www.agilealliance.org/glossary/three-amigos/
- Wynne, M. "Introducing Example Mapping" (2015) — https://cucumber.io/blog/bdd/example-mapping-introduction/
- Cohn, M. "The Dangers of a Definition of Ready" — https://www.mountaingoatsoftware.com/blog/the-dangers-of-a-definition-of-ready
- Wiegers, K. & Beatty, J. *Software Requirements*, 3rd ed., Microsoft Press, 2013 (ch. 29 traceability)
- ISO/IEC/IEEE 29148:2018 *Requirements engineering*, §5.2.5
- Cockburn, A. *Writing Effective Use Cases*, Addison-Wesley, 2001
- Adzic, G. *Specification by Example*, Manning, 2011 — https://www.manning.com/books/specification-by-example
- Martraire, C. *Living Documentation*, Addison-Wesley, 2019; tóm tắt nguyên tắc: https://hilton.org.uk/blog/living-documentation-principles
- Write the Docs, Docs as Code — https://www.writethedocs.org/guide/docs-as-code/
- Mavin, A. EARS — https://alistairmavin.com/ears/
- GitHub Spec Kit — https://github.com/github/spec-kit/blob/main/spec-driven.md
- Kiro Specs — https://kiro.dev/docs/specs/
- BMAD Method — https://github.com/bmad-code-org/BMAD-METHOD
- Böckeler, B. "Understanding SDD: Kiro, spec-kit, and Tessl" (2025-10-15) — https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html
- Eberhardt, C. "Putting Spec Kit Through Its Paces" (2025-11-26) — https://blog.scottlogic.com/2025/11/26/putting-spec-kit-through-its-paces-radical-idea-or-reinvented-waterfall.html
- HumanLayer, "Advanced Context Engineering for Coding Agents" — https://github.com/humanlayer/advanced-context-engineering-for-coding-agents/blob/main/ace-fca.md
- Anthropic, Claude Code best practices — https://code.claude.com/docs/en/best-practices
- Brown, S. C4 model — https://c4model.com ; Mermaid docs — https://mermaid.js.org/intro/
