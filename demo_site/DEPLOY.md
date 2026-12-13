# GitHub Pages (chưa triển khai)

1. Kiểm tra frontend trên local, chạy node build-data.cjs và node test.cjs.
2. Sau khi Quý và Nhung đồng ý, commit module demo_site trên nhánh riêng; tạo PR.
3. Sau khi merge, người có quyền quản trị repository bật Settings → Pages → Build and deployment → Source: GitHub Actions.
4. Sao chép demo_site/pages-workflow.yml.example sang .github/workflows/frontend-pages.yml; review và commit.
5. Workflow chạy khi merge vào main có thay đổi demo_site hoặc được chạy thủ công. Nó tạo artifact chỉ gồm index.html, styles.css, app.js, logic.js, research-data.js.
6. Kiểm tra URL do GitHub Pages trả về. Không dùng đường dẫn tuyệt đối; hash routing hỗ trợ project Pages.

Tài khoản Nhung có quyền push, không có admin. Workflow chỉ là mẫu; chưa bật GitHub Pages. Chỉ triển khai sau khi nhóm duyệt.