# Kế hoạch: trang SEO cho từng kiểu, chuyển sang Next.js

Trạng thái: **chờ Linh duyệt**, đã gộp vào `docs/ke-hoach-v2.md`. Chưa code.

## Mục tiêu

Mỗi kiểu gradient có một trang riêng để Google lập chỉ mục, giống bản cũ (`/gradients/mesh-gradient`, `aurora`, `grainy`...). Hiện tại app là SPA, mọi nội dung sinh bằng JavaScript nên Google gần như chỉ thấy một trang.

## Đề xuất: Next.js 16 (App Router), xuất tĩnh

| Hạng mục | Cách làm |
|---|---|
| Route | `/` (Studio), `/gallery`, `/palettes`, `/saved`, `/news`, `/gradients/[slug]` (34 trang, ví dụ `/gradients/mesh-gradient`) |
| Trang kiểu | `generateStaticParams` sinh sẵn HTML: tiêu đề, mô tả, 4 ảnh mẫu, nút "Mở trong Studio", cách dùng, 3 đến 5 câu hỏi thường gặp, liên kết tới kiểu cùng nhóm |
| Metadata | `generateMetadata` cho title, description, canonical; JSON-LD `WebApplication` và `FAQPage` |
| Ảnh OG | Ảnh PNG cho từng kiểu, chụp sẵn lúc build bằng chính renderer (Playwright), không vẽ lại bằng CSS |
| sitemap, robots | `app/sitemap.ts`, `app/robots.ts` |
| Studio | Giữ nguyên engine WebGL, chạy phía client (`'use client'`, `dynamic(..., { ssr: false })`) |
| CSS | Giữ CSS thuần hiện tại, không chuyển Tailwind (tránh làm lại giao diện) |
| Dữ liệu người dùng | Giữ khoá `gs-draft-v1`, `gs-saved-v1`, `gs-theme`; link `#d=` cũ vẫn mở được |
| Hash cũ | `/#gallery` tự chuyển sang `/gallery` |
| Hosting | Vercel (đã nối repo). Bỏ `pages.yml` và `netlify.toml` |

Vì sao Next.js thay vì tự prerender với Vite: metadata, sitemap, ảnh OG và route tĩnh có sẵn, chạy tự nhiên trên Vercel, cùng stack với Healing Icons nên một quy trình cho cả hai dự án. Đổi lại phải chuyển toàn bộ routing; việc này nằm trong kế hoạch.

## Các bước (mỗi bước một PR)

1. Dựng Next.js trong repo, chuyển Studio và 4 trang sang route thật; giữ CI và e2e xanh.
2. Trang `/gradients/[slug]` với nội dung từ `src/data/styles.ts` (thêm trường `slug`, `seoTitle`, `intro`, `faq`).
3. Ảnh mẫu và ảnh OG chụp lúc build; sitemap, robots, JSON-LD.
4. Kiểm tra: Lighthouse SEO 100 trên 3 trang mẫu, axe 0 lỗi trên trang kiểu, e2e mở từng trang kiểu.

Ước lượng: 2 đến 3 phiên làm việc.

## Cần Linh quyết

1. **Tên miền:** dùng tên miền riêng, hay đặt dưới `feralui.dev/gradients` (cần `basePath`)?
2. **Ngôn ngữ nội dung trang kiểu:** tiếng Anh (khớp giao diện, thị trường rộng) hay thêm tiếng Việt?
3. **Đường dẫn:** `/gradients/mesh-gradient` như bản cũ (giữ thứ hạng Google cũ nếu cùng tên miền) hay ngắn hơn `/mesh`?
