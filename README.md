# Thiệp cưới Hồng Đào & Thanh Long

Mở `index.html` để xem thiệp. Khi đưa lên hosting, tải `index.html`, `Ordinary.mp3` và toàn bộ thư mục `assets/`, giữ nguyên cấu trúc thư mục. Các ZIP gốc và `photo-review/` không cần tải lên.

Nhạc tự thử phát lúc vào trang. Nếu trình duyệt chặn âm thanh, nhạc bắt đầu khi khách chạm hoặc mở thiệp. Nút nhạc luôn cho phép tắt/bật.

Ảnh nguồn được cắt khỏi ảnh chụp màn hình, không tăng độ phân giải. Album giữ tỷ lệ ảnh gốc và dùng ảnh nhỏ 480 px khi phù hợp. QR Google Maps là SVG được tạo cục bộ và đã giải mã kiểm tra lại.

Thư viện được lưu tại chỗ, không phụ thuộc CDN khi mở thiệp:

- [GLightbox 3.3.1](https://github.com/biati-digital/glightbox): album, vuốt, zoom và bàn phím.
- [AOS 2.3.4](https://github.com/michalsnik/aos): hiệu ứng khi cuộn, hỗ trợ hạn chế chuyển động.
- [Lucide 0.468.0](https://lucide.dev/): các SVG biểu tượng dùng trong nút bấm.
- [qrcode-generator 1.4.4](https://github.com/kazuhikoarase/qrcode-generator): công cụ tạo QR, chỉ dùng lúc chuẩn bị ảnh.

Giấy phép nằm trong `assets/vendor/LICENSE-*.txt`. Google Fonts vẫn cần Internet; trang dùng phông dự phòng nếu không tải được.

Kiểm tra thao tác: `node photo-review/check-interactions.mjs`. Báo cáo kiểm tra ảnh và đường dẫn: `photo-review/image-audit.json`. Những kiểm tra này không thay thế việc xem trực tiếp trên trình duyệt và điện thoại.
