# Quy tắc giao diện

Sửa file này trước, rồi mới code. Áp dụng cho v2 (Next.js, Tailwind 4, shadcn preset `b27MIq36`).

## Bố cục

- **Header** (mọi trang): logo + h1 "Gradient Studio", nút "New" (mở What's new), nav Studio / Gallery / Palettes, nút Saved, nút đổi sáng tối. Ở Studio trên máy tính có thêm nút Export (vàng) ở cuối header.
- **Studio, từ 1024px (`lg`)**: 3 cột, cao đúng một màn hình, mỗi cột tự cuộn.
  - Trái 264px: Style (ô tìm, chip lọc nhóm, lưới ảnh 2 cột theo nhóm).
  - Giữa: dòng tiêu đề (tên bộ màu, kiểu, số màu; Undo, Redo, phím tắt, toàn màn hình, Save, Share), canvas lấp đầy chỗ còn lại, thanh dải màu nếu kiểu dùng dải, 1 dòng gợi ý.
  - Phải 320px (Inspector): Colours, Adjust, Effects, luôn hiện.
- **Studio, dưới 1024px**: canvas dính trên cùng (46svh), dòng tiêu đề nằm dưới canvas. Ngay dưới là 3 tab Style / Colours / Adjust (cũng dính), chỉ hiện một bảng. Thanh hành động dính dưới đáy: Save, Share (nút icon), Export.
- Trang khác (Gallery, Palettes, Saved, What's new): tiêu đề h2 + một dòng mô tả, nội dung dạng lưới thẻ. Rộng tối đa 1360px.
- Cấp tiêu đề: h1 là tên app; mỗi trang và mỗi khối trong Studio (Style, Colours, Adjust, Effects) là h2; mục con là h3. Không nhảy cấp. Tiêu đề bị ẩn trên điện thoại dùng `sr-only`, không `hidden`.
- Điều hướng bằng `#hash` (`#gallery`, `#palettes`, `#saved`, `#news`); Studio không có hash. Nút quay lại của trình duyệt phải đúng.

## Màu và chữ

- Chỉ dùng token của preset qua class Tailwind (`bg-background`, `bg-card`, `bg-muted`, `text-muted-foreground`, `border-border`, `bg-primary`...). Không viết hex mới trong component.
- Vàng (`primary`) chỉ cho **một** nút chính mỗi màn hình (Export) và chấm báo "New". Trạng thái chọn dùng `foreground` (đen ở sáng, trắng ở tối).
- **Ngoại lệ đã chốt:** màu của chính gradient (ô màu, vòng màu, thanh dải, ảnh xem trước) là dữ liệu người dùng, gắn bằng `style={{ background: hex }}`. Chữ trên ô màu nằm trên lớp nền mờ và chọn trắng hoặc đen bằng `wantsLightText()`. Vòng màu và tay nắm dải màu viết trong `globals.css` (`.stage-ring`, `.ramp-handle`); không đặt class tên `ring` (trùng utility của Tailwind).
- Tương phản tối thiểu 4.5:1 cho mọi chữ. `--muted-foreground` ở chế độ sáng đã đậm hơn preset (0.51 thay vì 0.556) để đạt 4.5:1 trên `--muted`. Không làm nhạt chữ bằng `opacity`.
- Font Inter. Cỡ chữ: 12 đến 13px cho nhãn, 14px nội dung, 15 đến 24px tiêu đề.

## Thành phần

Class dùng chung ở `src/lib/ui.ts`. Bước 3 thay dần bằng component shadcn.

| Việc | Dùng |
|---|---|
| Hành động chính (Export) | `btnPrimary` |
| Hành động phụ (Save, Share, Saved) | `btn` |
| Nút chỉ có icon | `iconBtn` + `aria-label` |
| Lọc nhóm, tab điện thoại | `chip(on)` + `aria-pressed` |
| Thông báo ngắn | toast (`setToast`), tự tắt sau 2.2 giây |
| Hộp thoại | `Dialog` trong `src/components/dialog.tsx`: focus vào trong khi mở, trả focus khi đóng, đóng bằng Esc và bấm ra ngoài |
| Menu thả | `ExportMenu`: `aria-haspopup`, `role="menu"`, phím mũi tên, Esc trả focus về nút |
| Thanh trượt | `Slider` trong `inspector.tsx` (nhấp đúp để về mặc định) |
| Icon | `<Icon name>` từ `src/components/icon.tsx` (sprite [HL] Icons) |

## Trợ năng

- Mọi phần tử bấm được là `button` hoặc `a`, có chữ hoặc `aria-label`. Kích thước chạm tối thiểu 36px trên máy tính, 44px cho thanh hành động điện thoại.
- Vòng màu và tay nắm thanh dải di chuyển được bằng phím mũi tên (Shift để bước lớn).
- Tôn trọng `prefers-reduced-motion`: tắt chuyển động trang trí. Canvas chỉ chuyển động khi người dùng bật Motion.

## Kiểm tra mỗi lần đổi giao diện

- Chụp 375px và 1280px, sáng và tối, cả 5 trang; ở 375px xem cả 3 tab của Studio.
- axe-core trên cả 5 trang ở 4 tổ hợp trên, và từng tab Studio ở 375px: 0 lỗi. Đã tự động trong `e2e/a11y.spec.ts`, chạy ở CI (job `e2e`).
