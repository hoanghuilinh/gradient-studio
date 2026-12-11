# HANDOFF

## Trạng thái (11/12/2026)

- Bản 1.0 đã xong và nằm trên `main`: 34 kiểu trong 4 nhóm (Soft, Lines, Shapes, Scenes), Gallery 24 mẫu, Palettes 12 bộ, Saved, What's new, xuất PNG (tới 5K), CSS, video (WebM, MP4 trên Safari), link chia sẻ, sáng và tối.
- Miễn phí hoàn toàn, giấy phép MIT. Không còn gói Pro.
- CI: job `check` (lint, typecheck, build) và job `e2e` (Playwright: 34 kiểu vẽ được, xuất PNG, link chia sẻ, axe 0 lỗi ở 5 trang, 375px và 1280px, sáng và tối).
- Video WebM có thời lượng đúng (trước đây trình phát báo không rõ, không tua được).
- **Host: Vercel** (project `gradient-studio` trong hoanghuilinh's projects). Mỗi push lên `main` tự deploy production, mỗi PR có bản preview. Hobby chỉ deploy commit do Linh làm tác giả: luôn commit bằng email noreply của Linh.
- Repo đang **Private**. Workflow GitHub Pages và `netlify.toml` còn giữ, sẽ bỏ khi chuyển Next.js (xem `docs/ke-hoach-seo.md`).
- Bản xem thử (artifact): https://claude.ai/artifact/6Z6fmkGazKLyJUTXm2FCVJ. Trong khung này trình duyệt chặn tải file và link `#d=…`.

## Quyết định đã chốt

| Ngày | Quyết định | Lý do |
|---|---|---|
| 11/12 | Bỏ tab Text và Image | Khách hàng không dùng |
| 11/12 | Phân loại 1 tầng, 4 nhóm Soft / Lines / Shapes / Scenes, lưới ảnh xem trước | Bản cũ 2 tầng chồng chéo, khó hiểu |
| 11/12 | Vite + React, không Next.js | App chạy hoàn toàn ở trình duyệt (WebGL), không cần SSR hay route phía server |
| 11/12 | CSS thuần với biến, không Tailwind / shadcn | Ít component, giao diện riêng; xem lại nếu chuyển stack |
| 11/12 | Mỗi kiểu một chương trình shader, dịch khi cần | 34 nhánh trong một shader nặng trên điện thoại |
| 11/12 | Trộn màu trong OKLab | Màu giữa sáng, không xám đục |
| 11/12 | Miễn phí, MIT, bỏ Pro | Quyết định của Linh |
| 11/12 | Thêm ESLint (`typescript-eslint`, `eslint-plugin-react-hooks`) | Bắt lỗi hook sớm, giống dự án Healing Icons |
| 11/12 | Commit bằng email noreply GitHub của Linh | Gắn với tài khoản GitHub, không lộ email công việc |
| 11/12 | Thêm `fix-webm-duration` (tải khi cần) | MediaRecorder không ghi thời lượng vào WebM; thư viện nhỏ (4 kB gzip), chỉ tải lúc xuất video |
| 11/12 | Host trên Vercel | Linh chọn; preview cho mỗi PR |
| 11/12 | Thêm `@playwright/test` (khoá 1.63.0) và `@axe-core/playwright` | Kiểm tra giao diện và a11y tự động trong CI thay cho chạy tay |

## Việc Linh cần làm

**Nên làm sớm**
- Xoá 2 nhánh đã merge (proxy chặn Claude xoá): `claude/a11y-quy-trinh`, `claude/kiem-tra-giao-dien` tại https://github.com/hoanghuilinh/gradient-studio/branches
- Duyệt kế hoạch SEO: `docs/ke-hoach-seo.md` (3 câu hỏi cuối file).
- Chuyển repo sang Public: https://github.com/hoanghuilinh/gradient-studio/settings (cuối trang, Danger Zone, Change visibility).
- Bật "Automatically delete head branches": https://github.com/hoanghuilinh/gradient-studio/settings (mục Pull Requests).

**Ghi nhớ**
- Tên trong LICENSE là "Linh Hoang". Báo Claude nếu muốn đổi.

## Việc tiếp theo

Xem mục "Đề xuất thêm" trong báo cáo gần nhất của Claude.
