# Thiết lập nhận lời phúc đáp

## Cách web đang hoạt động

Hiện tại, khách nhập tên, chọn tham dự, số người, buổi tham dự và lời chúc. Nút **Chuẩn bị lời phúc đáp** tạo nội dung. Sau đó mới xuất hiện **Tải thiệp về máy · PNG**, **Lưu phúc đáp · TXT** và **Sao chép phúc đáp**. Thiệp PNG có tên khách, ảnh cưới, ngày giờ, địa điểm và QR bản đồ.

Phần này chưa tự gửi email và chưa lưu danh sách khách vào máy chủ. Tải file về máy cũng không đồng nghĩa với gửi phúc đáp. Muốn dùng ngay, bạn có thể cho khách biết tài khoản Zalo/Messenger để khách gửi nội dung đã sao chép hoặc file TXT. Các nút mở chức năng chia sẻ của trình duyệt đã được bỏ.

## Nhận tự động qua email bằng Formspree

1. Vào https://formspree.io/, đăng ký tài khoản bằng email muốn nhận lời phúc đáp và xác minh email.
2. Trong Dashboard, tạo **New Form**, đặt tên ví dụ **Phúc đáp đám cưới Đào & Long**. Chọn/kiểm tra email nhận thông báo.
3. Mở mục **Integration** và sao chép **form endpoint**, có dạng `https://formspree.io/f/xxxxxxxx`.
4. Dùng endpoint này để kết nối form của web. Hiện `assets/site.js` xử lý tạo nội dung tại sự kiện `submit` của `rsvpForm`; cần bổ sung gửi POST tới endpoint và chỉ hiện xác nhận đã gửi khi máy chủ trả thành công. Chỉ thêm thuộc tính `action` vào HTML sẽ chưa đủ vì JavaScript hiện tại chặn gửi mặc định bằng `preventDefault()`.
5. Sau khi kết nối, đưa thiệp lên hosting HTTPS và gửi thử một phúc đáp. Kiểm tra cả hộp thư, thư rác và Dashboard của Formspree; thử thêm trường hợp không tham dự.

Để mình thực hiện bước kết nối, chỉ cần cung cấp endpoint ở bước 3. Không cần gửi mật khẩu email hay thông tin đăng nhập Formspree. Endpoint chưa được cấu hình trong web ở phiên bản hiện tại.

Bản hiện tại chặn kết nối API bằng CSP `connect-src 'none'`. Khi kết nối Formspree, cần cập nhật riêng miền `https://formspree.io` trong CSP của HTML và `deployment/_headers`, sau đó build lại `dist/`. Không đưa key SMTP hay secret của dịch vụ vào source frontend.

Các trường cần gửi: tên khách, trạng thái tham dự, số người, buổi tham dự, lời chúc. Khi không tham dự, bỏ số người và buổi khỏi nội dung gửi. Khi gửi lỗi, giữ nội dung khách đã nhập và cho phép sao chép/chia sẻ thủ công.

Theo dõi giới hạn lượt gửi của gói Formspree đang dùng trong Dashboard trước khi gửi thiệp rộng rãi.

Tài liệu chính thức: https://help.formspree.io/articles/building-your-form/building-an-html-form và https://help.formspree.io/articles/building-your-form/submit-forms-with-javascript-ajax
