# Thiệp cưới Hồng Đào & Thanh Long

Mở `index.html` để xem thiệp. Khi đưa lên hosting, tải `index.html`, `Ordinary.mp3` và toàn bộ thư mục `assets/`, giữ nguyên cấu trúc thư mục. Các ZIP gốc và `photo-review/` không cần tải lên.

Nhạc tự thử phát lúc vào trang. Nếu trình duyệt chặn âm thanh, nhạc bắt đầu khi khách chạm hoặc mở thiệp. Nút nhạc luôn cho phép tắt/bật.

15 ảnh đang dùng được tải trực tiếp từ thư mục Drive của gia đình, đối chiếu đúng tên DSC gốc. Bản JPG nguyên gốc nằm trong `assets/photos/originals/`; album mở các file này khi xem lớn. Trang dùng WebP 640/1280/1920 px tạo từ ảnh gốc để tải phù hợp màn hình. Các bản ảnh chụp màn hình cũ đã được loại khỏi web. Thông tin nguồn và mã SHA-256 nằm trong `assets/photos/photo-sources.json`.

QR Google Maps là SVG được tạo cục bộ và đã giải mã kiểm tra lại.

Ảnh mở đầu DSC_7469 dùng bản đã xóa người đứng ở mép trái bằng imagegen, lưu tại `assets/photos/edited/DSC_7469-clean.png`. Các bản WebP của ảnh chỉnh sửa dùng đúng kích thước đầu ra 1024×1536, không phóng to giả độ phân giải. File JPG gốc từ Drive vẫn nằm trong thư mục originals. Yêu cầu chỉnh ảnh được ghi trong `photo-review/hero-edit.json`.

Thứ tự nội dung: mở thiệp → thông tin ngày giờ/địa điểm nhanh → lời mời và hai gia đình → đếm ngược, lịch hôn lễ và bản đồ → cô dâu/chú rể → album → phúc đáp → lời cảm ơn.

Hiệu ứng được tách tại `assets/effects.css` và `assets/effects.js`: phản hồi khi nhấn nút, xuất hiện theo nhịp khi mở thiệp, chuyển phần bằng cuộn tự nhiên, điểm sáng trên thẻ và hạt sáng trang trí. Hiệu ứng tôn trọng cài đặt giảm chuyển động; trang trí dừng khi ngoài vùng xem hoặc khi tab bị ẩn. AOS dùng `once` và không theo dõi các thay đổi DOM trang trí để giảm việc xử lý lặp lại.

Kiểm tra thêm hiệu ứng và điều hướng: `node photo-review/check-effects.mjs`.

Bố cục cuối cùng nằm trong `assets/responsive.css`, tải sau các lớp giao diện/hiệu ứng. Ảnh chân dung và ảnh cạnh form nằm trong khung tỷ lệ cố định; ảnh con dùng vị trí tuyệt đối để thuộc tính kích thước gốc không kéo dài trang. Tablet dùng bố cục một cột tới 960 px. CSS/JS có tham số phiên bản để tránh cache cũ. Kiểm tra lỗi này: `node photo-review/check-responsive-images.mjs`.

Thư viện được lưu tại chỗ, không phụ thuộc CDN khi mở thiệp:

- [GLightbox 3.3.1](https://github.com/biati-digital/glightbox): album, vuốt, zoom và bàn phím.
- [AOS 2.3.4](https://github.com/michalsnik/aos): hiệu ứng khi cuộn, hỗ trợ hạn chế chuyển động.
- [Lucide 0.468.0](https://lucide.dev/): các SVG biểu tượng dùng trong nút bấm.
- [qrcode-generator 1.4.4](https://github.com/kazuhikoarase/qrcode-generator): công cụ tạo QR, chỉ dùng lúc chuẩn bị ảnh.

Giấy phép nằm trong `assets/vendor/LICENSE-*.txt`. Google Fonts vẫn cần Internet; trang dùng phông dự phòng nếu không tải được.

Kiểm tra thao tác: `node photo-review/check-interactions.mjs`. Báo cáo kiểm tra ảnh và đường dẫn: `photo-review/image-audit.json`. Những kiểm tra này không thay thế việc xem trực tiếp trên trình duyệt và điện thoại.
