# Phần đóng góp frontend — Nguyễn Hồng Nhung (shun2195)

Bản dự thảo phân công để Nhung và Quý kiểm tra trước khi đưa vào báo cáo hoặc PR.

## Module
Coconut Lab là giao diện nghiên cứu chạy tĩnh, xây dựng độc lập với phần huấn luyện của Đào Hữu Quý.
- Thiết kế design system, sidebar, responsive, dark/light, overview.
- Xây dựng trình duyệt prediction trên 500 ID, ghép kết quả ba mô hình, bộ lọc, xuất CSV.
- Trực quan hóa kiến trúc và curriculum, không giả lập hidden state.
- Xây dựng Logic Graph bằng BFS và Reasoning Inspector dựa trên luật bắc cầu.
- Phân tích hậu thực nghiệm từ dữ liệu đã có, gồm token, latent step, độ dài chuỗi chuẩn, accuracy theo nhóm.
- Chế độ trình chiếu và hướng dẫn triển khai static.
- Kiểm thử dữ liệu, logic, thao tác trình duyệt và offline.

## Bằng chứng kiểm thử local
- 500 ID duy nhất; đúng lần lượt 313, 347, 367.
- Ghép nhóm CoT/Coconut: cả hai đúng 257, chỉ Coconut 110, chỉ CoT 90, cả hai sai 43.
- BFS tìm được chứng minh cho 500/500 đáp án gold; test-303 có mệnh đề CoT không được hỗ trợ.
- Chrome headless: 8 route, offline, bộ lọc, stage, đồ thị, trình chiếu, theme, mobile.

## Phạm vi
Không thay đổi kết quả AI, dataset, pipeline hoặc checkpoint. Giao diện demo_site được nâng cấp, giữ nguyên data.js và prompt_examples.json. Công cụ phân tích không phải suy luận nội tại Coconut. Nội dung được hỗ trợ phát triển bằng ChatGPT; Nhung cần tự kiểm tra, hiểu và xác nhận trước khi nộp. Chưa publish GitHub Pages.