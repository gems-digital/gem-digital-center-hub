# Definition of Done chung

Áp dụng cho mọi story của omnigem-web, cộng với bảng "Cách nghiệm thu" trong spec của story
(`omni-web/specs/US-<ID>-*/README.md`). Skill `task done` của plugin `omni-gem-sdlc` đọc file này.

Một story chỉ "xong" khi:

- [ ] Route chạy thật trên dữ liệu từ `omnigem-api`, không lỗi hydrate hay lỗi console.
- [ ] Mỗi AC trong spec có test mang AC-ID; lint, typecheck, test xanh.
- [ ] Core Web Vitals của trang đạt ngân sách p75 mobile 4G: **LCP ≤ 2.5s · INP ≤ 200ms · CLS ≤ 0.1**.
- [ ] JSON-LD (nếu trang có) hợp lệ trên Rich Results Test.
- [ ] "Không ngõ cụt": trang có ít nhất một lối ra tới liên hệ hoặc trang sản phẩm.
- [ ] Hub gate xong: `features/F-*` cập nhật, hoặc PR ghi rõ "Không đổi hành vi".
- [ ] PO nghiệm thu theo bảng "Cách nghiệm thu" của spec.
