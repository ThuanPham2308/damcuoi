# Kết quả rà soát bảo mật

Đã rà source hiện tại, các URL/tác vụ mạng và 9 commit Git (77 phiên bản file văn bản duy nhất). Không phát hiện key riêng OpenAI/GitHub/AWS, private key hoặc mật khẩu/API nhận phúc đáp trong phần web đang chạy bằng các mẫu đã kiểm tra. Đây là rà soát tĩnh, không đảm bảo phát hiện mọi loại bí mật hoặc thay thế kiểm thử hosting.

Hai file HTML từng tải từ Drive có chuỗi mang định dạng khóa client Google. Chúng không được ứng dụng thiệp sử dụng. Các bản HTML này đã bị xóa khỏi source hiện tại, cùng bản liệt kê Drive đã tải. Bản cũ vẫn tồn tại trong lịch sử Git; `.gitignore` không xóa file đã commit. Không thử sử dụng hay kiểm tra quyền của các khóa bên thứ ba này.

Ảnh JPG gốc đã kiểm tra không chứa tọa độ GPS (chỉ có trường phiên bản GPS). Ảnh, thông tin gia đình và địa điểm đang hiển thị trên thiệp là dữ liệu công khai với người có đường dẫn; website chưa có đăng nhập hay kiểm soát truy cập.

## Cách đăng web

Chạy `python scripts/build_public.py`, sau đó **chỉ đăng nội dung thư mục `dist/`**. Không đăng nguyên thư mục repository.

Gói này có HTML, nhạc và tài nguyên giao diện. Nó không chứa `.git`, `.codex`, `photo-review`, ZIP ảnh nguồn, mã công cụ, báo cáo nội bộ hoặc JSON danh sách file Drive. Build cũng kiểm tra một số định dạng key thường gặp và dừng nếu gặp chuỗi nghi vấn trong gói.

Các thay đổi bảo vệ:

- CSP trong HTML chỉ cho JavaScript nội bộ, chặn inline script, `eval`, iframe/object và kết nối API/XHR/fetch mặc định. CSS inline vẫn được cho phép vì giao diện và thư viện sử dụng style động.
- Tên khách và lời chúc được đưa vào trang bằng `textContent`, không ghép vào HTML.
- Referrer bị tắt để giảm rò tên khách trong tham số `?guest=`. Liên kết mở tab mới có `noopener noreferrer`.
- `dist/_headers` chứa CSP đầy đủ, chống nhúng trang, `nosniff` và giới hạn quyền camera/microphone/vị trí.

File `_headers` chỉ tự có hiệu lực trên nền tảng hỗ trợ định dạng này, như Netlify. Với hosting khác cần đặt các header tương đương tại máy chủ. `frame-ancestors` và X-Frame-Options không được kích hoạt chỉ nhờ meta HTML. Chưa kiểm tra HTTP header trên website thật vì chưa có URL hosting.

## API/key về sau

Hiện phần phúc đáp chỉ tạo nội dung và file tải xuống; chưa có API nhận dữ liệu. Khi kết nối Formspree, cần mở riêng `connect-src https://formspree.io` và `form-action` tương ứng nếu dùng submit HTML. Không đổi sang `connect-src *`. Endpoint form công khai không phải mật khẩu; không đặt SMTP password, secret API key hoặc service-account JSON trong JavaScript.

Secret thật phải nằm ở máy chủ/serverless hoặc cấu hình môi trường không xuất ra frontend. Nếu secret của bạn từng bị commit, cần thu hồi/đổi key trước, rồi xử lý lịch sử Git; chỉ xóa dòng khỏi source là chưa đủ. Không tự viết lại lịch sử Git trong lần rà soát này.

Nếu repository đang công khai, cân nhắc chuyển riêng tư hoặc xử lý các bản nghiên cứu/ZIP trong lịch sử theo nhu cầu riêng tư của gia đình. Không thể bảo mật ảnh hay địa chỉ đã công khai chỉ bằng cách giấu mã JavaScript.

## Kiểm tra lại

- `python scripts/check_security.py`: kiểm tra gói xuất bản, CSP, script, liên kết và tài nguyên.
- `python photo-review/security-scan.py`: rà mẫu khóa trong source và lịch sử; báo cáo chỉ ghi loại/vị trí, không in giá trị khóa.

Tham khảo: [CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy), [giới hạn frame-ancestors](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors), [Referrer-Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Referrer-Policy), [header trên Netlify](https://docs.netlify.com/manage/routing/headers/).
