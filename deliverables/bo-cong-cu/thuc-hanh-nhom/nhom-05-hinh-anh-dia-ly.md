# Nhóm 05: Hình ảnh và Địa lý

Nhóm công cụ tình báo hình ảnh và địa lý đảm nhiệm việc xác minh nguồn gốc tệp ảnh, truy tìm các bản sao xuất hiện trên Internet, định vị bối cảnh địa lý và kiểm chứng thời điểm chụp dựa trên vật lý ánh sáng mặt trời. Trong điều tra OSINT, nhóm công cụ này là lớp kiểm chứng trọng yếu giúp phát hiện ảnh chỉnh sửa, ảnh tái sử dụng sai ngữ cảnh và xác nhận tọa độ thực địa từ các manh mối thị giác thu được ở giai đoạn điều tra mạng xã hội.

## 1. Bảng so sánh tổng quan

| Công cụ | Cơ chế vận hành chính | Phạm vi dữ liệu | Điểm mạnh nổi bật | Hạn chế chính |
| -- | -- | -- | -- | -- |
| Google Lens | Thị giác máy tính và nhận diện vật thể | Chỉ mục hình ảnh toàn cầu của Google | Nhận diện chính xác địa danh, biển hiệu, văn bản OCR và sản phẩm | Hạn chế tìm kiếm khuôn mặt người vì chính sách quyền riêng tư |
| Yandex Images | Tìm kiếm tương đồng thị giác sâu | Chỉ mục web toàn cầu, đặc biệt mạnh tại Đông Âu và châu Á | Tìm ảnh tương đồng theo kiến trúc, cảnh quan, ảnh bị cắt xén mạnh | Tỷ lệ False Positive cao khi bối cảnh chung chung, ít đặc trưng |
| TinEye | So khớp dấu vân tay ảnh | Hơn 60 tỷ ảnh được lập chỉ mục lịch sử | Xác định mốc thời gian xuất hiện sớm nhất và phát hiện ảnh chỉnh sửa | Không nhận diện vật thể cùng loại nếu góc chụp khác nhau |
| GeoSpy AI | Mạng nơ-ron ước lượng tọa độ địa lý | Mô hình học sâu huấn luyện trên hàng triệu ảnh gắn tọa độ | Khoanh vùng nhanh quốc gia, thành phố, khu vực từ ảnh ít manh mối chữ | Tọa độ chỉ mang tính xác suất, cần kiểm chứng lại bằng ảnh vệ tinh |
| SunCalc | Tính toán thiên văn góc phương vị và góc cao mặt trời | Mô hình quỹ đạo mặt trời theo tọa độ WGS84 và ngày giờ | Xác minh thời gian chụp ảnh thông qua hướng và chiều dài bóng đổ | Yêu cầu xác định trước tọa độ vị trí và ngày chụp tương đối |

## 2. Google Lens

### 2.1. Giới thiệu và cơ chế hoạt động

Google Lens là hệ thống tìm kiếm hình ảnh ngược tích hợp thị giác máy tính và nhận dạng ký tự quang học OCR của Google. Khi người dùng tải ảnh lên, hệ thống trích xuất các đặc trưng thị giác của toàn bộ khung hình và từng vùng vật thể độc lập, sau đó đối chiếu với đồ thị tri thức Knowledge Graph và chỉ mục trang web của Google. Cơ chế `bounding box` cho phép nhà phân tích tập trung vào một đối tượng nhỏ trong ảnh như bảng tên đường, logo doanh nghiệp, mẫu cột điện và phương tiện giao thông mà không bị nhiễu bởi nền xung quanh.

### 2.2. Cài đặt và điều kiện vận hành

Google Lens vận hành trực tiếp trên trình duyệt web Chrome và Firefox tại `https://images.google.com/` thông qua biểu tượng máy ảnh `Search by image`, đồng thời tích hợp sẵn trong trình đơn chuột phải của Google Chrome với tùy chọn `Search image with Google`.
- Không cần cài đặt phần mềm cục bộ và không yêu cầu khóa API cho thao tác thủ công.
- Để bảo đảm an toàn vận hành OPSEC khi xử lý ảnh chưa công khai, cần lưu ý ảnh tải lên sẽ đi qua máy chủ xử lý của Google; chỉ tải ảnh công khai và ảnh mẫu thử nghiệm được phép sử dụng.

### 2.3. Cú pháp cơ bản và tham số quan trọng

Quy trình thao tác chuẩn trên giao diện Web theo bốn tình huống phân tích:
1. Tải ảnh toàn khung hình độ phân giải cao từ máy cục bộ qua tính năng `Search by image` để nhận diện địa danh và công trình kiến trúc nổi bật trong thẻ `Visual matches`.
2. Sử dụng khung chọn `Crop Box` khoanh sát vào từng đặc trưng nhận diện riêng lẻ như biển hiệu, cột đèn, logo thương hiệu nhằm loại bỏ nền gây nhiễu.
3. Chuyển sang thẻ `Text` và `Translate` để trích xuất, sao chép và dịch tức thời chuỗi ký tự OCR trên biển báo giao thông và bảng hiệu tiếng nước ngoài.
4. Kết hợp thêm từ khóa văn bản qua ô `Add to your search` với tên thành phố và tên khu vực để thu hẹp tập kết quả trên thẻ `Exact matches`.

Bảng giải thích các chức năng lọc chính:

| Chức năng | Tác dụng trong phân tích OSINT |
| -- | -- |
| `Crop Box` | Cô lập vật thể trọng tâm, loại bỏ nền gây nhiễu thuật toán so khớp |
| `Exact matches` | Liệt kê các trang web chứa đúng tệp ảnh gốc, hỗ trợ tìm nguồn phát hành |
| `Text` và `Translate` | Đọc và dịch tức thời chữ trên biển báo, bảng hiệu tiếng nước ngoài |
| `Add to your search` | Kết hợp thêm từ khóa văn bản như tên thành phố, thương hiệu để thu hẹp kết quả |

### 2.4. Ví dụ câu lệnh và đầu ra minh họa

Sử dụng ảnh mẫu tự chụp của nhóm nghiên cứu `lab_sample_building.jpg` chụp mặt tiền một tòa nhà công cộng tại khu vực Thủ Đức sau khi đã xóa bỏ EXIF GPS. Khi thực hành kiểm thử, người dùng thay `lab_sample_building.jpg` bằng ảnh mẫu tự chụp thuộc phạm vi kiểm thử hợp pháp của nhóm và lưu ảnh chụp màn hình kết quả đối chiếu:

```text
Input file: lab_sample_building.jpg (1920x1080, SHA-256: 8a4f2c...91d0)
Thao tac 1: Khoanh vung bang ten toa nha va kien truc mai vom.
Thao tac 2: Chon tab "Visual matches" va "Text".
Ket qua OCR: "KHU CONG NGHE CAO TP.HCM"
Ket qua Visual matches:
  [1] Wikipedia / Google Maps - Trung tam Dao tao Khu Cong nghe cao (Do khop cao)
  [2] Bao dien tu - Bai viet su kien nam 2025 su dung goc chup tuong tu
```

### 2.5. Phân tích kết quả

Kết quả từ Google Lens cung cấp điểm khởi đầu địa lý nhanh chóng:
- Văn bản trích xuất từ `Text` xác định trực tiếp tên địa danh và cơ quan, giúp định vị chính xác trên Google Maps và chế độ Street View.
- Các liên kết trong `Visual matches` cung cấp thêm nhiều góc chụp khác của cùng tòa nhà, hỗ trợ xác định vị trí đứng của người chụp ảnh và góc nhìn ống kính.
- Tọa độ xác nhận được từ bước này sẽ là đầu vào cho SunCalc để kiểm chứng thời điểm chụp ảnh.

### 2.6. Hạn chế và lưu ý đạo đức

- Hạn chế kỹ thuật: Google Lens hạn chế mạnh khả năng tìm kiếm khuôn mặt người nhằm tuân thủ quy định quyền riêng tư; kết quả đối với ảnh chụp trong nhà, ảnh chất lượng thấp và cảnh quan nông thôn ít đặc trưng thường kém hiệu quả.
- Lưu ý đạo đức và pháp lý: Không tải lên các hình ảnh chứa tài liệu mật, giấy tờ tùy thân và dữ liệu nhạy cảm chưa ẩn danh vì hình ảnh được truyền tải lên hạ tầng đám mây bên thứ ba. Tuân thủ quy tắc giao chiến ROE và Nghị định 13/2023/NĐ-CP bằng cách làm mờ khuôn mặt người qua đường cùng biển số xe dân sự trước khi tải ảnh lên công cụ trực tuyến.

## 3. Yandex Images

### 3.1. Giới thiệu và cơ chế hoạt động

Yandex Images là công cụ tìm kiếm hình ảnh ngược do Yandex phát triển, sử dụng các mạng nơ-ron tích chập sâu để so sánh cấu trúc hình học, kết cấu bề mặt, hình khối kiến trúc và bố cục màu sắc. Khác với Google Lens thiên về nhận diện thực thể thương mại và địa danh nổi tiếng, Yandex Images có khả năng tìm kiếm tương đồng thị giác mạnh ngay cả khi ảnh đã bị cắt xén, lật ngang, giảm độ phân giải và chụp ở góc nghiêng khác nhau.

### 3.2. Cài đặt và điều kiện vận hành

Truy cập trực tiếp qua trình duyệt web tại `https://yandex.com/images/` và nhấn vào biểu tượng máy ảnh bên phải thanh tìm kiếm.
- Không cần cài đặt phần mềm trên Kali Linux và không cần tài khoản đăng nhập cho các lượt tìm kiếm thông thường.
- Trong trường hợp hệ thống yêu cầu xác minh chống tự động hóa khi truy vấn liên tiếp nhiều ảnh, cần thực hiện thao tác thủ công với tần suất hợp lý.

### 3.3. Cú pháp cơ bản và tham số quan trọng

Quy trình thao tác chuẩn trên giao diện Web theo bốn tình huống sử dụng:
1. Tải tệp ảnh cục bộ qua nút `Select a file` và dán đường dẫn ảnh công khai để đối chiếu mục `Sites containing information about the image` nhằm xác định nguồn đăng tải gốc.
2. Duyệt mục `Similar images` để tìm các góc chụp khác của cùng công trình kiến trúc, tuyến đường và cấu trúc hạ tầng xung quanh.
3. Dùng công cụ `Crop` trực tiếp trên giao diện Yandex để tách riêng phần tháp truyền hình, nhịp cầu, cột đèn và cụm tòa nhà nền khỏi tiền cảnh gây nhiễu.
4. Kiểm tra mục `Image sizes` để thu về phiên bản ảnh độ phân giải cao hơn phục vụ đọc rõ bảng hiệu bị mờ.

Bảng giải thích các vùng kết quả chính:

| Vùng kết quả | Ý nghĩa phân tích |
| -- | -- |
| `Image sizes` | Liệt kê các phiên bản độ phân giải khác nhau của cùng bức ảnh, giúp tìm bản gốc rõ nét hơn |
| `Similar images` | Tập hợp các ảnh có cấu trúc thị giác tương đồng cao, hữu ích cho bài toán định vị GEOINT |
| `Sites` | Danh sách tên miền và tiêu đề trang web đang nhúng tệp ảnh khớp |
| `Tags` | Từ khóa mô tả tự động do AI của Yandex sinh ra, dùng làm gợi ý tìm kiếm mở rộng |

### 3.4. Ví dụ câu lệnh và đầu ra minh họa

Sử dụng ảnh mẫu tự chụp `lab_sample_bridge.jpg` ghi lại một cây cầu và cụm chung cư từ góc xa đã cắt bỏ biển chỉ dẫn để kiểm tra khả năng định vị. Khi thực hành trên môi trường thật, người dùng thay `lab_sample_bridge.jpg` bằng ảnh mẫu hợp pháp do nhóm tự chụp và ghi nhận danh sách trang khớp trả về:

```text
Input file: lab_sample_bridge.jpg (1280x720)
Thao tac: Khoanh vung nhip cau day vang va cum toa nha phia sau.
Ket qua Similar images:
  [1] Anh chup cau Ba Son (Thu Thiem 2) goc nhin tu bo Quan 1 - Tuong dong cau truc tru cau
  [2] Anh blog du lich TP.HCM nam 2025 - Khop cum toa nha nen phia sau
Ket qua Sites:
  - vnexpress.net (Bai viet ha tang giao thong TP.HCM)
```

### 3.5. Phân tích kết quả

Yandex Images đặc biệt hiệu quả khi Google Lens không trả về kết quả chính xác:
- Việc đối chiếu song song ảnh tìm được trong `Similar images` giúp nhận diện các công trình phụ trợ xung quanh như tòa nhà nền, tháp truyền hình và đường dây điện, từ đó khoanh vùng nhanh tọa độ thực địa.
- Các bản sao độ phân giải cao hơn trong mục `Image sizes` có thể hé lộ các ký tự bị mờ trong ảnh gốc như chữ trên bảng hiệu và số nhà, phục vụ bước xác minh chéo trên bản đồ vệ tinh.

### 3.6. Hạn chế và lưu ý đạo đức

- Hạn chế kỹ thuật: Khi truy vấn ảnh có bối cảnh phổ thông như phòng làm việc tiêu chuẩn và đường nhựa không có đặc trưng kiến trúc, Yandex thường trả về nhiều ảnh có bố cục giống nhưng thuộc địa điểm khác nhau dẫn đến tỷ lệ False Positive cao. Do đó, kết quả từ Yandex luôn phải được kiểm chứng lại bằng bản đồ thực địa.
- Lưu ý đạo đức và pháp lý: Không sử dụng Yandex Images để định danh trái phép cá nhân không thuộc phạm vi ủy quyền. Thực hiện che mờ dữ liệu cá nhân trong ảnh trước khi tải lên nhằm bảo vệ quyền riêng tư theo ROE và Nghị định 13/2023/NĐ-CP.

## 4. TinEye

### 4.1. Giới thiệu và cơ chế hoạt động

TinEye là công cụ tìm kiếm hình ảnh ngược hoạt động dựa trên thuật toán dấu vân tay ảnh cảm nhận. Thay vì cố gắng hiểu vật thể trong ảnh là gì như Google Lens và Yandex, TinEye tạo ra một chữ ký toán học duy nhất đại diện cho cấu trúc điểm ảnh của bức hình và đối chiếu chữ ký này với cơ sở dữ liệu lịch sử hơn 60 tỷ hình ảnh. Nhờ cơ chế này, TinEye phát hiện rất chính xác các bản sao trùng khớp của cùng một tệp ảnh gốc, kể cả khi ảnh đã bị cắt viền, đổi kích thước, nén lại và chỉnh sửa nhẹ màu sắc, đồng thời chỉ ra mốc thời gian sớm nhất mà bức ảnh từng xuất hiện trên Internet.

### 4.2. Cài đặt và điều kiện vận hành

Truy cập trực tiếp qua trình duyệt web tại `https://tineye.com/` và cài đặt tiện ích mở rộng chính thức cho Firefox, Chrome để tìm kiếm nhanh bằng trình đơn chuột phải.
- Giao diện Web miễn phí cho nhu cầu kiểm chứng thủ công với giới hạn lượt tìm kiếm theo phiên.
- Phiên bản TinEye API trả phí theo gói lượt gọi dành cho hệ thống kiểm chứng tự động.

### 4.3. Cú pháp cơ bản và tham số quan trọng

Quy trình thao tác chuẩn trên giao diện Web theo ba tình huống kiểm chứng nguồn gốc ảnh:
1. Tải tệp ảnh cần kiểm tra lên `https://tineye.com/` và chọn chế độ sắp xếp `Oldest` để tìm trang web đăng tải bản sao đầu tiên theo dòng thời gian lịch sử.
2. Chuyển sang chế độ `Most changed` kết hợp nút `Compare` để lật qua lại giữa ảnh đầu vào và ảnh lưu trữ nhằm phát hiện vùng bị cắt ghép, xóa logo và chỉnh sửa đồ họa.
3. Sử dụng bộ lọc `Biggest image` và `Filter by domain` để thu hồi phiên bản có độ phân giải lớn nhất chưa bị cắt xén bối cảnh xung quanh.

Bảng giải thích các tùy chọn sắp xếp và lọc chính:

| Tùy chọn lọc | Chức năng phân tích |
| -- | -- |
| `Oldest` | Xếp kết quả theo ngày thu thập sớm nhất, tìm nguồn phát hành đầu tiên của ảnh |
| `Newest` | Xem các trang web mới đăng tải lại bức ảnh gần đây nhất |
| `Biggest image` | Tìm phiên bản có độ phân giải lớn nhất và chưa bị cắt viền |
| `Most changed` | Phát hiện các phiên bản bị chỉnh sửa đồ họa, ghép chữ và cắt xén nhiều nhất |
| `Filter by domain` | Lọc kết quả theo một tên miền cụ thể và kho ảnh stock |

### 4.4. Ví dụ câu lệnh và đầu ra minh họa

Thực hiện kiểm chứng nguồn gốc tệp ảnh công khai `lab_stock_verify.jpg` đã được cắt viền và đổi tên để thử nghiệm khả năng phát hiện tái sử dụng. Khi thực hành kiểm chứng, người dùng thay `lab_stock_verify.jpg` bằng ảnh mẫu thuộc phạm vi kiểm thử của nhóm để ghi nhận số lượng bản ghi khớp và mốc thời gian ghi nhận:

```text
Input file: lab_stock_verify.jpg (800x533)
Tong so ket qua khop: 14 ket qua (thoi gian xu ly: 0.42 giay)
Sap xep theo: Oldest
  [1] First found on: 2023-05-12 | Domain: commons.wikimedia.org
      Kich thuoc goc: 2400x1600 | Ten tep: HCMC_Skyline_2023.jpg
  [2] First found on: 2024-01-08 | Domain: example-news-site.vn
      Kich thuoc: 1200x800
So sanh (Compare): Anh dau vao bi cat mat 15% mep phai va xoa logo goc duoi.
```

### 4.5. Phân tích kết quả

TinEye đóng vai trò then chốt trong bước xác minh tính xác thực của bằng chứng số:
- Nếu một bài đăng mạng xã hội tuyên bố sự kiện vừa xảy ra hôm nay nhưng bộ lọc `Oldest` của TinEye chỉ ra bức ảnh đã tồn tại trên `commons.wikimedia.org` từ năm 2023, giả thuyết về thời điểm sự kiện lập tức bị bác bỏ.
- Công cụ `Compare` giúp chỉ ra chính xác vùng ảnh bị cắt bỏ và chỉnh sửa, hỗ trợ phát hiện hành vi che giấu dấu hiệu nhận diện địa lý ở viền ảnh.
- Phiên bản `Biggest image` thường chứa thêm phần bối cảnh xung quanh đã bị cắt mất trong bản chia sẻ trên mạng xã hội, mở đường cho việc định vị lại bằng Google Lens và Yandex.

### 4.6. Hạn chế và lưu ý đạo đức

- Hạn chế kỹ thuật: TinEye không tìm được các ảnh chụp cùng một địa điểm từ góc máy khác, cũng không tìm thấy ảnh mới chụp lần đầu chưa từng được trình thu thập dữ liệu của TinEye lập chỉ mục. Ngoài ra, ngày `First found` là ngày bot TinEye phát hiện tệp ảnh, không phải ngày chụp gốc từ máy ảnh vì thời điểm lập chỉ mục có thể muộn hơn ngày đăng gốc.
- Lưu ý đạo đức và pháp lý: Chỉ tải lên ảnh công khai và ảnh mẫu thử nghiệm trong phạm vi ROE. Mọi tài liệu ảnh có yếu tố dữ liệu cá nhân cần được xử lý đúng nguyên tắc bảo vệ dữ liệu theo Nghị định 13/2023/NĐ-CP.

## 5. GeoSpy AI

### 5.1. Giới thiệu và cơ chế hoạt động

GeoSpy AI là hệ thống định vị địa lý từ hình ảnh ứng dụng trí tuệ nhân tạo. Công cụ sử dụng các mô hình thị giác đa phương thức và mạng nơ-ron sâu được huấn luyện trên hàng triệu bức ảnh gắn nhãn tọa độ thực địa toàn cầu. Thay vì chỉ tìm ảnh trùng khớp trong chỉ mục có sẵn, GeoSpy AI phân tích tổng hợp các tín hiệu môi trường vi mô như thảm thực vật, màu đất, vật liệu vỉa hè, kiểu kiến trúc mái nhà, kết cấu lưới điện, thiết kế vạch kẻ đường và điều kiện ánh sáng khí quyển để suy luận ra tọa độ vĩ độ, kinh độ có xác suất cao nhất.

### 5.2. Cài đặt và điều kiện vận hành

GeoSpy AI cung cấp giao diện ứng dụng Web tại `https://geospy.ai/` và dịch vụ API chuyên dụng cho các tổ chức nghiên cứu, điều tra viên đã xác minh danh tính.
- Phiên bản công cộng trên web có thể bị giới hạn tính năng và yêu cầu tài khoản đăng ký theo chính sách kiểm soát lạm dụng của nhà phát triển.
- Không cần cài đặt trên Kali Linux; chỉ cần trình duyệt web và ảnh đầu vào ở định dạng JPEG và PNG giữ nguyên tỷ lệ khung hình gốc.

### 5.3. Cú pháp cơ bản và tham số quan trọng

Quy trình thao tác chuẩn trên giao diện GeoSpy AI theo ba bước phối hợp:
1. Chuẩn bị ảnh ngoài trời giữ nguyên khung hình rộng có đường phố, thực vật và mặt tiền công trình để mô hình khai thác tối đa tín hiệu môi trường.
2. Tải ảnh lên giao diện phân tích và trích xuất bốn thông số đầu ra gồm quốc gia, tọa độ trung tâm hệ WGS84, bán kính sai số ước lượng và phần giải thích manh mối thị giác `Visual Cues`.
3. Nạp tọa độ trung tâm cùng bán kính sai số sang Google Earth, OpenStreetMap và Overpass Turbo để kiểm chứng độc lập từng đặc điểm địa hình.

Bảng giải thích các trường đầu ra chính:

| Trường đầu ra | Ý nghĩa kỹ thuật |
| -- | -- |
| `Predicted Location` | Tên quốc gia, tỉnh thành và khu vực được mô hình dự đoán |
| `Coordinates` | Tọa độ vĩ độ và kinh độ của tâm vùng dự đoán theo hệ quy chiếu WGS84 |
| `Confidence / Radius` | Mức độ tự tin của mô hình và bán kính khoanh vùng ước lượng tính bằng km |
| `Visual Cues` | Danh sách đặc trưng môi trường gồm kiến trúc, biển báo, thảm thực vật dẫn đến suy luận |

### 5.4. Ví dụ câu lệnh và đầu ra minh họa

Thử nghiệm định vị trên ảnh mẫu tự chụp `lab_sample_street.jpg` ghi lại cảnh quan một tuyến đường nội khu tại TP. Hồ Chí Minh không có bảng tên đường rõ nét. Khi tiến hành kiểm thử thật, người dùng thay `lab_sample_street.jpg` bằng ảnh mẫu công cộng tự chụp trong phạm vi thử nghiệm của nhóm và đối chiếu lại tọa độ suy luận với bản đồ vệ tinh:

```text
Input file: lab_sample_street.jpg (1600x1200)
Ket qua du doan GeoSpy AI:
  - Khu vuc: Ho Chi Minh City, Vietnam
  - Toa do uoc luong: 10.8482, 106.7854
  - Ban kinh sai so uoc luong: ~3.5 km
  - Manh moi thi giac:
      1. Cay xanh nhiet doi ven duong va ket cau via he gach terrazzo dac trung khu vuc phia Nam Viet Nam.
      2. Kieu cot den chieu sang va vach ke duong tieu chuan Viet Nam.
      3. Mat tien kien truc nha pho ket hop khu do thi moi phia Dong TP.HCM.
```

### 5.5. Phân tích kết quả

GeoSpy AI không phải là công cụ chốt kết luận cuối cùng mà là bộ tăng tốc thu hẹp không gian tìm kiếm:
- Thay vì phải rà soát bản đồ toàn quốc, tọa độ dự đoán với bán kính 3–5 km cho phép nhà phân tích tập trung kiểm tra trực tiếp trên ảnh vệ tinh Google Earth và Google Street View trong khu vực hẹp.
- Phần giải thích `Visual Cues` giúp kiểm tra xem mô hình có đang dựa trên đặc trưng đúng hay bị đánh lừa bởi yếu tố ngẫu nhiên.
- Sau khi xác định được vị trí chính xác trên bản đồ vệ tinh, tọa độ thực địa sẽ được đưa vào SunCalc để xác minh thời gian chụp.

### 5.6. Hạn chế và lưu ý đạo đức

- Hạn chế kỹ thuật: Mô hình AI có thể tạo ra dự đoán sai lệch lớn do hiện tượng ảo giác địa lý đối với ảnh chụp trong nhà, ảnh chân dung xóa phông và các khu vực đô thị mới có kiến trúc tương đồng nhau trên toàn cầu. Không sử dụng tọa độ từ GeoSpy AI làm bằng chứng độc lập khi chưa đối chiếu khớp từng đặc điểm trên bản đồ thực địa.
- Lưu ý đạo đức và pháp lý: Công nghệ định vị bằng AI tiềm ẩn rủi ro xâm phạm quyền riêng tư và theo dõi vị trí nơi ở cá nhân. Nhóm nghiên cứu tuân thủ ROE, chỉ thử nghiệm trên ảnh tự chụp tại địa điểm công cộng, không định vị nơi cư trú riêng tư của cá nhân và tuân thủ Nghị định 13/2023/NĐ-CP.

## 6. SunCalc

### 6.1. Giới thiệu và cơ chế hoạt động

SunCalc là công cụ tính toán và trực quan hóa vị trí mặt trời theo mô hình thiên văn học dựa trên tọa độ địa lý gồm vĩ độ và kinh độ, ngày dương lịch và thời gian địa phương. Khi biết vị trí thực địa của bức ảnh, SunCalc tính toán chính xác hai đại lượng vật lý tại mọi thời điểm trong ngày: góc phương vị mặt trời `Azimuth` biểu thị hướng chiếu tia nắng so với hướng Bắc thực và góc cao mặt trời `Altitude` biểu thị góc nâng mặt trời so với đường chân trời. Bằng cách đo hướng bóng đổ và tỷ lệ giữa chiều dài bóng đổ với chiều cao vật thể thẳng đứng như cột đèn, tòa nhà và biển báo, nhà phân tích có thể tính ngược ra khung giờ chụp chính xác của bức ảnh.

### 6.2. Cài đặt và điều kiện vận hành

Truy cập trực tiếp qua trình duyệt web tại `https://www.suncalc.org/`.
- Công cụ miễn phí sử dụng, không yêu cầu tài khoản đăng nhập, không cần cài đặt phần mềm và có thể lưu lại liên kết URL chứa đầy đủ tham số tọa độ, ngày giờ để tái lập kiểm chứng.

### 6.3. Cú pháp cơ bản và tham số quan trọng

Các mẫu đường dẫn URL của SunCalc tương ứng với bốn tình huống đối chiếu bóng đổ:

```text
# 1. Kiểm tra vị trí mặt trời buổi sáng tại tọa độ Thủ Đức vào 09:30 ngày 2026-03-14 với cột mốc cao 1 m
https://www.suncalc.org/#/10.8506,106.7719,17/2026.03.14/09:30/1/3

# 2. Mô phỏng bóng đổ buổi chiều cho cột đèn cao 6 m tại cùng tọa độ vào 15:30 ngày 2026-03-14
https://www.suncalc.org/#/10.8506,106.7719,18/2026.03.14/15:30/6/3

# 3. Đối chiếu góc cao mặt trời chính ngọ hạ chí tại khu vực Hà Nội với tòa nhà cao 10 m
https://www.suncalc.org/#/21.0285,105.8542,17/2026.06.21/12:00/10/3

# 4. Kiểm chứng hướng bóng đổ đầu giờ sáng mùa đông để loại trừ giả thuyết ảnh chụp buổi chiều
https://www.suncalc.org/#/10.8506,106.7719,17/2026.12.21/07:15/4/3
```

Bảng giải thích các tham số trong URL và giao diện phân tích:

| Tham số | Ý nghĩa kỹ thuật |
| -- | -- |
| `10.8506,106.7719` | Tọa độ địa lý gồm vĩ độ và kinh độ của vật thể tạo bóng đổ |
| `17` | Mức thu phóng bản đồ vệ tinh để quan sát rõ mái nhà và trục đường |
| `2026.03.14` | Ngày kiểm chứng theo định dạng `YYYY.MM.DD` |
| `09:30` | Thời điểm kiểm chứng theo múi giờ địa phương của tọa độ đã chọn |
| `Object level` | Chiều cao giả định tính bằng mét của vật thể thẳng đứng để tính chiều dài bóng đổ |
| `Azimuth` và `Altitude` | Góc phương vị tính bằng độ so với hướng Bắc và góc cao tính bằng độ so với mặt phẳng ngang |

### 6.4. Ví dụ câu lệnh và đầu ra minh họa

Kiểm chứng thời điểm chụp của ảnh mẫu tự chụp `lab_sample_building.jpg` tại tọa độ đã xác nhận `10.8506, 106.7719` khu vực Thủ Đức vào ngày `2026-03-14`. Khi tiến hành xác minh thực nghiệm, người dùng thay tọa độ, ngày kiểm chứng và chiều dài bóng đổ đo được bằng số liệu đo đạc trực tiếp từ ảnh mẫu thuộc phạm vi kiểm thử của nhóm kèm ảnh chụp màn hình bản đồ SunCalc:

```text
Tham so dau vao tren SunCalc:
  - Toa do: 10.8506, 106.7719 (UTC+7)
  - Ngay: 2026-03-14
  - Quan sat tu anh mau: Bong do cua cot den cao 6m huong ve phia Tay-Tay Nam (phuong vi bong ~256 do),
    chieu dai bong do uoc luong tren mat duong la ~4.6m.
Ket qua doi chieu SunCalc:
  - Tai 09:15 (UTC+7):
      Sun Azimuth: 108.4 deg | Huong bong do: 288.4 deg | Ket luan: Lech so voi anh mau
  - Tai 09:45 (UTC+7):
      Sun Azimuth: 112.1 deg | Huong bong do: 292.1 deg | Sun Altitude: 52.3 deg
      Ty le chieu dai bong tinh toan (cot 6m): 6 / tan(52.3 deg) = 4.63m | Ket luan: Khop voi quan sat
Ket luan: Khung gio chup anh phu hop trong khoang 09:35 - 09:50 gio dia phuong (UTC+7).
```

### 6.5. Phân tích kết quả

Phân tích bóng đổ với SunCalc cung cấp lớp xác minh vật lý độc lập với metadata kỹ thuật số:
- Do dấu thời gian EXIF và thời điểm đăng bài trên mạng xã hội đều có thể bị chỉnh sửa và đăng trễ, việc đối chiếu `Azimuth` và `Altitude` cho phép khẳng định liệu bức ảnh có thực sự được chụp vào khung giờ công bố hay không.
- Nếu bài đăng mạng xã hội ghi nhận thời gian là 15:30 chiều nhưng hướng bóng đổ trong ảnh lại chỉ về phía Tây khi mặt trời nằm ở phía Đông vào buổi sáng, kết luận bài đăng đã sử dụng ảnh chụp từ buổi sáng và đăng tải lại sau đó.
- Kết hợp tọa độ từ Google Lens, Yandex với mốc thời gian từ SunCalc giúp hoàn thiện bức tranh ba chiều Không gian, Thời gian và Sự kiện trong báo cáo điều tra.

### 6.6. Hạn chế và lưu ý đạo đức

- Hạn chế kỹ thuật: Phương pháp phân tích bóng đổ không áp dụng được cho ảnh chụp trong ngày nhiều mây mù thiếu bóng sắc nét, ảnh chụp ban đêm và ảnh chụp trên địa hình dốc mạnh vì độ dốc mặt đất làm biến dạng chiều dài bóng đổ so với công thức mặt phẳng ngang. Sai số đo góc trên ảnh chụp bằng ống kính góc rộng cũng có thể làm lệch khung giờ ước lượng từ 15 đến 30 phút.
- Lưu ý đạo đức và pháp lý: SunCalc sử dụng dữ liệu thiên văn và bản đồ công khai, không thu thập dữ liệu cá nhân trực tiếp. Tuy nhiên, việc công bố tọa độ và khung giờ xuất hiện của một cá nhân tại địa điểm cụ thể phải tuân thủ phạm vi ROE và quy định bảo vệ dữ liệu vị trí cá nhân theo Nghị định 13/2023/NĐ-CP.
