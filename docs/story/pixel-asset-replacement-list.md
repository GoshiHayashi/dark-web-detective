# CASE #001 — Danh sách asset pixel cần thay thế

> Cập nhật: đã tạo 63 asset pixel trong `frontend/public/assets/pixel/`, dựa theo ảnh bìa `frontend/public/cases/case-001-cover.png`. Các file được liệt kê ở mục **Tiến độ asset** bên dưới. Trang home hiện dùng giới thiệu chung và carousel kịch bản theo yêu cầu mới; radar CSS cũ không còn là asset cần thay trên home.

## 1. Biểu tượng UI đang có trong mã

Các icon dưới đây đến từ `lucide-react`. Có nhiều chỗ dùng lại cùng một hình; chỉ cần vẽ một sprite cho mỗi loại và tái sử dụng. Trạng thái âm thanh cần hai khung riêng.

| Icon hiện tại | Vị trí/công dụng | Pixel asset cần thay |
| --- | --- | --- |
| `Terminal` | Huy hiệu cạnh tên game trên thanh đầu trang | Huy hiệu/logo DWD dạng terminal hoặc chữ pixel |
| `Volume2`, `VolumeX` | Nút bật/tắt âm thanh | Hai trạng thái loa bật và tắt; có thể dùng chữ thay nếu không muốn nút hình |
| `Zap` | Dấu nhấn cạnh tên phòng ban ở trang chủ | Huy hiệu phòng Điều tra nội bộ |
| `ChevronRight`, `ArrowRight` | CTA, chuyển cảnh và danh sách CCTV | Mũi tên pixel sang phải dùng chung |
| `AudioLines` (`MailIcon`) | Thẻ Cake Missing trên radar trang chủ | Phong bì/thông báo pixel |
| `Network` | Thẻ CCTV Log trên radar | Màn hình hoặc mạng camera pixel |
| `LockKeyhole` | Thẻ Plastic Box trên radar | Ổ khóa/hộp vật chứng pixel |
| `Clock3` | Nhãn thời gian ở màn điều tra | Đồng hồ pixel hoặc giữ bộ đếm chữ số hiện có |
| `Check` | Trạng thái phân tích và hướng dẫn | Dấu hoàn tất pixel; hiện đang dùng nhãn chữ |
| `Eye` | Nút gợi ý | Kính lúp hoặc dấu hỏi pixel; hiện nút chỉ còn chữ “Gợi ý” |
| `ShieldAlert` | Nghi phạm và kết luận sai | Huy hiệu cảnh báo pixel |
| `ShieldCheck` | Kết luận tốt và hướng dẫn | Huy hiệu xác nhận pixel |
| `FileSearch` | Báo cáo thiếu bằng chứng | Hồ sơ điều tra pixel |
| `RotateCcw` | Chơi lại | Mũi tên chơi lại pixel; hiện nút chỉ còn chữ |

> Icon SVG đã được ẩn khỏi giao diện. Không cần vẽ asset cho mọi chỗ dùng lại; ví dụ `ArrowRight` chỉ cần một file sprite dùng chung.

## 2. Hình minh họa và vật thể cần pixel art

| Asset | Màn hình | Nội dung cần vẽ |
| --- | --- | --- |
| Radar điều tra | Trang chủ | Radar, vòng quét, chấm tín hiệu và khung kính; giữ bảng màu xanh đen cũ |
| Thẻ Cake Missing | Trang chủ | Hộp bánh/vụ án đang mở |
| Thẻ CCTV Log | Trang chủ | Camera hành lang hoặc màn hình giám sát |
| Thẻ Plastic Box | Trang chủ | Hộp nhựa đựng cơm có dấu vết kem |
| Bánh kem nguyên và bánh đã mất | Mở đầu, hiện trường | Hai trạng thái để kể vụ án và xác nhận chiếc bánh biến mất |
| Phông phòng bếp | Khám nghiệm | Background ngang gồm cửa sổ, tủ lạnh, bàn, thùng rác, bảng thông báo và góc đặt bản đồ |
| Tủ lạnh | Khám nghiệm | Tủ và hộp bánh rỗng bên trong |
| Nĩa dính kem | Khám nghiệm | Nĩa, kem vani và vụn chocolate |
| Thùng rác và khăn giấy | Khám nghiệm | Thùng rác, giấy lau có vết kem |
| Bảng thông báo và thiệp | Khám nghiệm | Thiệp chúc mừng khiến mọi người tưởng bánh là đồ chung |
| Mảnh sơ đồ văn phòng | Khám nghiệm/bản đồ | Các mã DEV-07, MKT-03, FIN-02 và gợi ý 08:30 |
| Nhân vật người chơi | Mở đầu/hiện trường | Chân dung và sprite đứng, quan sát, thu thập manh mối |
| Sơ đồ văn phòng | Màn bản đồ | Phòng bếp, hành lang, phòng bảo vệ và ba phòng ban |
| Phòng bảo vệ | CCTV | Background phòng giám sát, bàn điều khiển và màn hình camera |
| Người trong CCTV | CCTV | Ba dáng nhân viên phân biệt bằng màu áo; thêm khung 11:42 cho lần quay lại |
| Thẻ Marketing | Phòng ban | Ảnh bánh lúc 10:45 và ảnh gốc cần phóng to |
| Thẻ IT | Phòng ban | Nhật ký hoạt động, cốc cà phê hoặc timeline 11:05–11:15 |
| Bàn Tài chính | Phòng ban | Bàn làm việc của Quốc Bảo và vùng tìm vật chứng |
| Hộp nhựa | Phòng ban/vật chứng | Hộp cơm có kem và vụn chocolate |
| Hóa đơn | Phòng ban/vật chứng | Hóa đơn liên quan đến hộp hoặc bữa trưa |
| Chân dung Thu Hà | Phỏng vấn/đối chất | Portrait pixel trạng thái bình thường và nói chuyện |
| Chân dung Minh Anh | Phỏng vấn/đối chất | Portrait pixel trạng thái bình thường và nói chuyện |
| Chân dung Quốc Bảo | Phỏng vấn/đối chất | Portrait pixel trạng thái bình thường, bối rối và thú nhận |
| Chân dung Tuấn | Đối thoại phòng camera | Portrait pixel nhân viên giám sát |
| Chân dung Thành | Bằng chứng hỗ trợ | Portrait pixel nhân viên bảo trì |

## 3. Thumbnail sáu vật chứng

Có thể dùng lại sprite vật thể ở cảnh tương ứng, nhưng cần khung thumbnail đồng bộ để gắn vào thẻ chứng cứ.

| Mã | Thumbnail |
| --- | --- |
| K01 | Hộp bánh rỗng và nhãn FIN-02 ở mặt dưới |
| K02 | Nĩa có kem vani và vụn chocolate |
| K03 | Mẩu giấy ghi DEV-07, MKT-03, FIN-02 |
| K04 | Thiệp chúc mừng cùng ảnh bánh nguyên lúc 10:45 |
| K05 | Ba khung nhật ký camera 10:45, 11:05, 11:20 và bổ sung 11:42 |
| K06 | Biên bản phỏng vấn và hộp nhựa có dấu vết |

## 4. Trạng thái, nút và hiệu ứng pixel

- Nút: bình thường, rê chuột, đang chọn, bị khóa và không khả dụng.
- Vật chứng: chưa kiểm tra, đang xem, đã thu thập, đã phân tích.
- Phản hồi: đúng, sai, mở khóa, hết thời gian và hoàn tất nhiệm vụ.
- Kết thúc: buộc tội đúng, nhầm nghi phạm, thiếu chứng cứ và hết giờ.
- Sprite animation đề xuất: idle, bước, cúi xem manh mối, nhặt vật chứng, ngạc nhiên, thất vọng và vui mừng.

## 5. Quy cách giao asset

- Định dạng PNG nền trong suốt cho sprite; PNG hoặc WebP cho background.
- Kích thước gốc ưu tiên bội số của 16 (16×16, 32×32, 64×64, 128×128); không khử răng cưa.
- Giữ bảng màu pastel hồng/tím/xanh nhạt trong game; radar trang chủ giữ tông xanh đen hiện có.
- Thư mục đề xuất: `frontend/public/assets/pixel/ui`, `scenes`, `characters`, `evidence`, `endings`.

## 6. Tiến độ asset

Đã tạo và lưu thành file riêng:

- **UI (16):** `ui/terminal-badge.png`, `volume-on.png`, `volume-off.png`, `investigation-badge.png`, `arrow-right.png`, `new-clue-envelope.png`, `cctv-monitor.png`, `locked-evidence.png`, `clock.png`, `check.png`, `magnifier.png`, `alert-shield.png`, `verified-shield.png`, `searchable-case-file.png`, `replay.png`, `reduced-motion.png`.
- **Bối cảnh (9):** `scenes/kitchen-background.png`, `refrigerator.png`, `office-map-fragment.png`, `cctv-control-room.png`, `office-floor-plan.png`, `marketing-office.png`, `it-office.png`, `finance-office.png`, `interview-room.png`.
- **Vật chứng/ảnh (13):** `evidence/fork-cream-crumbs.png`, `trash-bin-tissue.png`, `greeting-card-and-cake-photo.png`, `plastic-lunchbox-crumbs.png`, `cake-intact.png`, `cake-missing.png`, `K01-empty-cake-box.png`, `K02-cream-fork.png`, `K03-department-note.png`, `K04-greeting-card.png`, `K05-cctv-stills.png`, `K06-interview-and-lunchbox.png`, `receipt-and-lunchbox.png`.
- **Nhân vật (25):** sáu chân dung chính, hai biểu cảm bổ sung của Quốc Bảo; tám sprite người chơi trong `characters/player/`; bốn dáng người trong camera ở `characters/cctv/`; năm chân dung NPC đang nói ở `characters/talking/`.

Tất cả nhân vật đều là người. Các ảnh sprite hiện có nền navy đặc, không phải PNG trong suốt; dùng được ngay trong ô/thẻ nền tối. Nếu cần ghép trực tiếp lên nền cảnh sáng, cần làm thêm bản tách nền trong suốt.

Các trạng thái nút, vật chứng, phản hồi đúng/sai và kết thúc đã được mô tả bằng trạng thái giao diện; không cần một ảnh raster riêng cho từng trạng thái. Một số ảnh mới đã được tạo thành asset nhưng chưa thay thế toàn bộ minh họa CSS trong các màn gameplay.
