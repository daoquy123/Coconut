# Coconut Lab — Interactive Research Dashboard

Giao diện demo_site cho đồ án HTTM 22Nh15. Dùng dữ liệu thực nghiệm của repo, không huấn luyện, không suy luận trực tiếp và không sửa các file AI hay dữ liệu demo gốc.

## Chạy local
Mở demo_site/index.html trực tiếp bằng Chrome hoặc Edge (không cần server, mạng, GPU hoặc npm install).
Dùng sidebar để chuyển 8 trang. Kết quả lấy từ prediction đã chạy.
Dark/Light được lưu local nếu trình duyệt hỗ trợ. Các liên kết repo/paper cần mạng, chức năng chính không cần.

## Cập nhật dữ liệu
Từ demo_site:
```
node build-data.cjs
node test.cjs
node browser-test.cjs
```
build-data đọc results/predictions_{nocot,cot,coconut}.jsonl, results/summary.csv, results/run_config_extract.json và demo_site/data.js; kiểm tra ID, question, gold và gold_cot đồng nhất rồi xuất research-data.js. Không ghi vào bất kỳ thư mục nguồn nào khác.
Browser test cần Node 24 và Chrome trên Windows ở đường dẫn mặc định; tạo ảnh preview-v2 bên ngoài repo, mô phỏng offline bằng CDP.
Các bản ghi không có bản dịch trong demo gốc vẫn hiển thị tiếng Anh, không tự dựng bản dịch.

## Chức năng
- Overview: KPI, accuracy, phân bố ghép cặp, McNemar.
- Architecture: ba mô hình, stage 0–6, Play/Pause, prompt thật.
- Dataset: split và mẫu train/validation gốc.
- Explorer: 500 câu, ba mô hình, search, nhóm CoT/Coconut, lọc lỗi, phân trang, CSV, raw output.
- Logic: BFS trên mệnh đề "Every A is B" và "X is A"; chọn đáp án đích, từng bước; Inspector kiểm tra từng mệnh đề CoT theo dữ kiện hoặc suy diễn bắc cầu.
- Analytics: accuracy, độ dài gold chain, token, VRAM, tốc độ đã lưu và so paper.
- Presentation: 8 màn, phím trái/phải, fullscreen nếu trình duyệt cho phép.
- About: phạm vi và nguồn dữ liệu.

## Giới hạn
Đồ thị là một chứng minh biểu tượng hợp lệ, không phải hidden state thật. Inspector không chứng nhận thứ tự hoặc toàn chuỗi. Stage simulator là ví dụ khái niệm sáu slot. Không có suy luận mới, không có metric mới giả lập. McNemar p=0,179 chưa đạt ý nghĩa 0,05.
Chỉ 16 câu test có bản dịch gốc. Các liên kết GitHub, paper cần Internet.

## GitHub Pages
Xem DEPLOY.md. Workflow chỉ là mẫu; chưa publish GitHub Pages. Chỉ triển khai sau khi nhóm duyệt.

## Phân chia đóng góp dự kiến
Xem CONTRIBUTION.md. Review và xác nhận trước khi đưa vào báo cáo.