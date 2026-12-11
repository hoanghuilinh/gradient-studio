# Quy tắc giao diện

Sửa file này trước, rồi mới code.

## Bố cục

- Studio: bảng trái 340px (3 bước đánh số: 1 Style, 2 Colours, 3 Adjust), canvas bên phải, thanh hành động dưới canvas. Dưới 960px: canvas lên trên, bảng xuống dưới.
- Trang khác (Gallery, Palettes, Saved, What's new): tiêu đề h2 + một dòng mô tả, nội dung dạng lưới thẻ. Rộng tối đa 1360px.
- Cấp tiêu đề: h1 là tên app, mỗi trang và mỗi bước trong bảng là h2, mục con là h3. Không nhảy cấp.
- Điều hướng bằng `#hash` (`#gallery`, `#palettes`, `#saved`, `#news`); Studio không có hash. Nút quay lại của trình duyệt phải đúng.

## Màu và chữ

- Màu giao diện chỉ dùng biến trong `:root` và `[data-theme='dark']` ở `src/styles.css` (`--text`, `--muted`, `--faint`, `--surface`, `--line`, `--accent`...). Không viết hex mới trong component.
- **Ngoại lệ đã chốt:** màu của chính gradient (ô màu, vòng màu, thanh dải, ảnh xem trước) là dữ liệu người dùng, được gắn bằng `style={{ background: hex }}`. Chữ đặt trên ô màu phải nằm trên lớp nền mờ (`.p-label`) và chọn trắng hoặc đen bằng `wantsLightText()`.
- Tương phản tối thiểu 4.5:1 cho mọi chữ, kể cả `--faint`. Không làm nhạt chữ bằng `opacity`.
- Font Inter. Cỡ chữ: 12 đến 13px cho nhãn, 14px nội dung, 17 đến 26px tiêu đề.

## Thành phần

| Việc | Dùng |
|---|---|
| Hành động chính (Export) | `.btn.btn-primary` |
| Hành động phụ (Save, Share) | `.btn` |
| Nút chỉ có icon | `.icon-btn` + `aria-label` |
| Lọc nhóm | `.chip` (trạng thái `is-on`, `aria-selected` hoặc `aria-pressed`) |
| Thông báo ngắn | toast (`setToast`), tự tắt sau 2.2 giây |
| Hộp thoại | `Dialog` trong `src/components/Dialogs.tsx`, đóng bằng Esc và bấm ra ngoài |
| Menu thả | mẫu `ExportMenu`: `aria-haspopup`, `role="menu"`, đóng bằng Esc |
| Thanh trượt | `Slider` (nhấp đúp để về mặc định) |

## Trợ năng

- Mọi phần tử bấm được là `button` hoặc `a`, có chữ hoặc `aria-label`. Kích thước chạm tối thiểu 36px trên máy tính.
- Vòng màu và tay nắm thanh dải di chuyển được bằng phím mũi tên (Shift để bước lớn).
- Tôn trọng `prefers-reduced-motion`: tắt chuyển động trang trí. Canvas chỉ chuyển động khi người dùng bấm Moving.
- 375px: thanh điều hướng 5 mục, nhãn "What's new" rút thành "New".

## Kiểm tra mỗi lần đổi giao diện

- Chụp 375px và 1280px, sáng và tối, cả 5 trang.
- axe-core trên cả 5 trang ở 4 tổ hợp trên: 0 lỗi. Đã tự động trong `e2e/a11y.spec.ts`, chạy ở CI (job `e2e`).
