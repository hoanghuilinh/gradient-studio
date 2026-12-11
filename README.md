# Gradient Studio

Trình tạo gradient miễn phí, mã nguồn mở (MIT). 34 kiểu vẽ bằng WebGL, xuất PNG, CSS và video.

Bản dựng lại toàn bộ trình tạo gradient (thay cho Gradient Builder cũ), theo phản hồi của khách hàng:
bỏ chức năng Text và Image, làm lại cách phân loại kiểu cho dễ hiểu.

## Chạy thử

```bash
npm install
npm run dev
```

Build bản production: `npm run build` (kết quả trong `dist/`).

Kiểm tra tự động (Playwright, chạy trên bản build): `npm run build && npm run test:e2e`. Lần đầu trên máy mới cần `npx playwright install chromium`.

Các trang: `#gallery`, `#palettes`, `#saved`, `#news` (Studio là trang mặc định).

## Thay đổi so với bản cũ

| Bản cũ | Bản mới | Lý do |
|---|---|---|
| 3 tab Design / Text / Image | Một bảng duy nhất | Khách hàng không dùng Text và Image |
| 2 tầng phân loại: Popular, Pro, Fields, Strips, Objects, Scenes, rồi mới tới kiểu | 1 tầng: lưới ảnh xem trước của từng kiểu, lọc nhanh bằng All / Soft / Lines / Shapes / Scenes | Người dùng chọn bằng mắt, không phải đoán tên nhóm |
| Gói Pro khoá một số kiểu và cỡ xuất | Miễn phí toàn bộ, mã nguồn mở MIT | Dự án chuyển sang miễn phí |
| "Popular" trùng lặp với các nhóm khác | Bỏ | Trùng lặp gây rối |
| Tên nhóm khó hiểu (Fields, Strips, Objects, Scenes) | Soft (mềm, mờ), Lines (dải, sọc), Shapes (hình, ô), Scenes (phong cảnh) | Từ thông dụng, mô tả đúng cái nhìn thấy |
| Thứ tự bảng không theo luồng làm việc | 3 bước đánh số: 1 Style, 2 Colours, 3 Adjust | Đi từ trên xuống là xong một gradient |
| Hộp "Pick up where you left off?" che canvas | Tự khôi phục bản nháp, không hỏi | Bớt một quyết định thừa |
| Nhãn màu luôn hiện, che canvas | Nhãn chỉ hiện khi rê chuột hoặc kéo vòng | Canvas sạch hơn |
| Thanh dải màu hiện với mọi kiểu | Kiểu dạng trường màu dùng vòng trên canvas; kiểu dạng dải dùng thanh dải | Mỗi kiểu chỉ có một cách đặt màu, không nhầm |

## Cấu trúc

```
src/
  data/styles.ts      34 kiểu: tên, nhóm, cách đặt màu, thanh trượt
  data/palettes.ts    12 bộ màu có sẵn kèm tên màu
  engine/shader.ts    Phần chung + một đoạn GLSL cho mỗi kiểu; mỗi kiểu dịch thành chương trình riêng khi cần. Trộn màu trong OKLab
  engine/renderer.ts  Vẽ lên canvas, xuất PNG, ảnh thu nhỏ
  engine/css.ts       Xuất CSS (chính xác cho Linear, Radial, Conic; gần đúng cho kiểu khác)
  state/design.ts     Dữ liệu thiết kế, bản nháp, mục đã lưu, link chia sẻ
  data/gallery.ts     24 mẫu dựng sẵn cho trang Gallery
  data/changelog.ts   Nội dung trang What's new (thêm bản mới lên đầu)
  components/         Giao diện (Studio, Gallery, Palettes, Saved)
  sprite.ts           Icon từ bộ [HL] Icons
```

### Thêm một kiểu mới

1. Thêm id vào `StyleId` và một mục vào `STYLES` trong `src/data/styles.ts`.
2. Thêm đoạn GLSL cùng id vào `BODIES` trong `src/engine/shader.ts`; đoạn này gán màu OKLab cho `c`. Các thanh trượt đến shader qua `u_p.x`, `u_p.y`, `u_p.z`, `u_p.w` (giá trị 0..1). TypeScript báo lỗi nếu thiếu một trong hai.

## Đưa lên hosting

Bản build là trang tĩnh trong `dist/`, chạy được ở bất kỳ đâu, kể cả thư mục con (đường dẫn tương đối).

- **Netlify:** kết nối repo, Netlify tự đọc `netlify.toml`.
- **Vercel:** kết nối repo, Vercel tự nhận Vite (build `npm run build`, thư mục `dist`).
- **Server riêng (ví dụ feralui.dev/gradients):** chạy `npm ci && npm run build` rồi chép `dist/` lên thư mục `/gradients`.

- **GitHub Pages (miễn phí):** khi repo ở chế độ Public, `.github/workflows/pages.yml` tự build và đưa trang lên `https://hoanghuilinh.github.io/gradient-studio/` mỗi lần đẩy code lên `main`. Bật một lần ở Settings → Pages → Source: **GitHub Actions**. Khi repo còn Private, bước này tự bỏ qua.

GitHub Actions (`.github/workflows/ci.yml`) build lại mỗi lần đẩy code, để biết sớm nếu có lỗi.

## Việc còn lại

- Video xuất ra WebM (MP4 trên Safari) bằng MediaRecorder và được ghi theo thời gian thực. File WebM từ trình duyệt không ghi thời lượng, nên vài trình phát hiện thời lượng trống; vẫn phát bình thường.

## Giấy phép

MIT. Xem [LICENSE](LICENSE).
