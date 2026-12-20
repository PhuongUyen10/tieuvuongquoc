# AGENTS.md — Quy trình làm việc mặc định cho repository tieuvuongquoc

File này định nghĩa quy trình bắt buộc áp dụng cho **mọi bài tập** được giao trong repository này.

## 1. Tiếp nhận và phân tích yêu cầu

- Tự đọc toàn bộ yêu cầu của bài tập.
- Tự khảo sát cấu trúc dự án hiện tại (thư mục, file, ngôn ngữ, công cụ đang dùng) trước khi viết code.
- Không hỏi lại những gì có thể tự xác định được từ yêu cầu và từ mã nguồn.

## 2. Tự thực hiện trọn vẹn

- Tự tạo thư mục và file cần thiết.
- Viết code hoàn chỉnh, chạy được — không để lại phần dở dang, placeholder hay TODO.

## 3. Không đụng vào bài tập cũ

- Không tự ý xóa, sửa, đổi tên hay di chuyển các file của bài tập cũ không liên quan đến nhiệm vụ hiện tại.
- Chỉ chỉnh sửa những gì thuộc phạm vi bài tập đang làm.

## 4. Tự chạy thử và sửa lỗi

- Tự chạy chương trình sau khi viết xong.
- Tự kiểm tra kết quả, tự sửa lỗi cho đến khi chương trình chạy đúng.
- Báo cáo rõ những gì đã chạy thử và kết quả.

## 5. Kiểm tra trạng thái Git trước khi commit

- Chạy `git status` và `git diff` sau khi hoàn thành.
- Đối chiếu danh sách file thay đổi với phạm vi bài tập.

## 6. Chỉ commit file thuộc nhiệm vụ hiện tại

- Chỉ `git add` những file do bài tập hiện tại tạo mới hoặc chỉnh sửa.
- Không dùng `git add -A` hay `git add .` khi có thay đổi ngoài phạm vi.
- Không commit file chứa thông tin bí mật (`.env`, khóa, token, thông tin xác thực).

## 7. Commit message rõ ràng

- Mỗi bài tập tạo commit mới, không amend commit đã đẩy lên.
- Nội dung commit mô tả rõ đã làm gì và vì sao.

## 8. Push lên branch main sau mỗi bài tập

- Sau khi commit thành công, thực hiện `git push origin main`.

## 9. Kiểm tra kết quả push và báo cáo

- Xác nhận push thành công (ví dụ: kiểm tra `git status` báo branch đồng bộ với `origin/main`).
- Báo cáo cho người dùng: các file đã tạo/sửa, nội dung commit, kết quả push.

## 10. Dừng lại và thông báo khi gặp bất thường

Dừng ngay, không tự ý xử lý tiếp, và thông báo cho người dùng khi gặp:

- Lỗi xác thực GitHub (sai thông tin đăng nhập, thiếu quyền, hết hạn token).
- Xung đột (conflict) khi merge/rebase/pull.
- Thay đổi không rõ nguồn gốc trong working tree hoặc trên remote.
- Branch `main` bị bảo vệ hoặc push bị từ chối.

## 11. Cấm tuyệt đối

- Không dùng force push (`git push --force`, `git push -f`).
- Không xóa hoặc viết lại lịch sử Git (`git reset --hard` trên commit đã đẩy, `git rebase` trên nhánh đã chia sẻ, `git filter-branch`, xóa branch đã push).
- Không dùng `git clean -f`, `git checkout .`, `git restore .` để xóa thay đổi khi chưa được người dùng cho phép.
- Không bỏ qua hook (`--no-verify`) hoặc tắt ký commit.
