# DARK WEB DETECTIVE

Game điều tra tương tác trong **CÔNG TY TNHH MẤT GÌ CŨNG TÌM**. Người chơi thuộc Phòng Điều tra nội bộ, Bộ phận An ninh mạng. Khẩu hiệu: “Không để thất thoát bất kỳ tài sản nào!”

## Hồ sơ vụ án

- **CASE #001 — THE CAKE INCIDENT:** chiếc bánh kem trị giá 350.000 VNĐ biến mất khỏi tủ lạnh công ty.
- Nội dung cốt truyện, nhân vật, vật chứng, mối liên hệ và các kết thúc được ghi tại [`docs/story/case-001.md`](docs/story/case-001.md).
- Registry metadata tại `frontend/src/lib/game.ts` hiện có một vụ đang chơi được và một chỗ giữ chỗ. Nội dung gameplay vẫn được gắn với Case #001; để bật vụ mới cần tách cấu hình nội dung theo từng hồ sơ.
- Gameplay hiện dùng màn hồ sơ, sáu vật chứng, bảng liên kết, kết luận và báo cáo. Các minigame camera 60 giây, hội thoại tương tác và khu vực phòng ban tự do còn nằm trong kế hoạch thiết kế.

Ứng dụng được tách thành hai app riêng, dùng chung npm workspace để cài dependency.

## Frontend

Next.js + React + TypeScript tại `frontend/`.

```bash
npm run dev:frontend
```

Mặc định: http://localhost:3001. Cấu hình API trong `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

## Backend và lưu trữ

Express REST API tại `backend/`, lưu tiến trình vào Supabase Postgres qua API server-side.

```bash
npm run dev:backend
```

Mặc định: http://localhost:4000. API health: `/api/health`. Cấu hình backend qua `backend/.env` (sao chép từ `.env.example`): `SUPABASE_URL` và `SUPABASE_SECRET_KEY`. Secret key chỉ được đặt trong backend, không dùng tiền tố `NEXT_PUBLIC_`. CORS cho phép `FRONTEND_ORIGIN`.

Migration Supabase ở `supabase/migrations/20261202000000_game_storage.sql`. Migration tạo `cases`, `case_sessions`, `case_reports`, `case_assets`, bật RLS, giới hạn quyền cho backend và seed Case #001. Chạy `npm run publish:case-assets -w backend` để đồng bộ nội dung case và ảnh trong `frontend/public/assets/pixel/` lên bảng `cases` và bucket public `case-assets`. Frontend tải nội dung qua `GET /api/cases/:slug`; ảnh được phục vụ từ Supabase Storage. Session game hiện là phiên khách; mã phiên và token bearer được giữ trong `sessionStorage`, còn trạng thái game được tải/lưu qua API. Có thể nối `case_sessions.user_id` với Supabase Auth khi thêm đăng nhập người chơi.

## Chạy cả hai

```bash
npm run dev
```

## Build và lint

```bash
npm run build
npm run lint
```

Nội dung nguồn Case #001 nằm trong frontend để tiện chỉnh sửa; script đồng bộ xuất bản nội dung đó lên `cases.content`. Các case mới có thể lưu nội dung riêng theo slug và phiên bản trong cùng cấu trúc; `case_sessions.state` lưu tiến trình theo từng case, `case_assets` lập chỉ mục ảnh, và `case_reports` lưu kết quả đã nộp.
