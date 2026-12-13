# Nhóm 07: Phân tích metadata và tài liệu

Nhóm công cụ này tập trung trích xuất, kiểm tra và làm sạch siêu dữ liệu nhúng trong tệp tin công khai như PDF, tài liệu văn phòng và hình ảnh. Trong quy trình đánh giá an toàn thông tin theo phương pháp OSINT thụ động, nhóm công cụ này giúp nhận diện thông tin kỹ thuật rò rỉ từ tệp tin do tổ chức tự phát hành như tên tài khoản tạo tệp, phần mềm biên soạn, phiên bản hệ điều hành, tọa độ ảnh mẫu cùng múi giờ xuất bản, đồng thời hỗ trợ đội ngũ phòng thủ rà soát và gỡ bỏ `metadata` nhạy cảm trước khi công bố tài liệu ra ngoài.

## 1. Bảng so sánh tổng quan

| Công cụ | Loại nguồn dữ liệu | Giao diện | Nhu cầu khóa API | Trường hợp sử dụng tiêu biểu |
| :--- | :--- | :--- | :--- | :--- |
| ExifTool | Ảnh, PDF, Office, âm thanh, video | CLI | Không | Đọc, lọc và xuất `metadata` từ tệp đơn lẻ lẫn thư mục lớn |
| MAT2 | Ảnh, PDF, Office, tệp nén, đa phương tiện | CLI và GUI | Không | Kiểm tra và làm sạch `metadata` phục vụ phòng thủ rò rỉ dữ liệu |
| Metagoofil | Tài liệu công khai theo tên miền mục tiêu | CLI | Không | Tự động tìm kiếm, tải về và tổng hợp `metadata` tài liệu theo tên miền |
| pdfinfo | Tệp tin định dạng PDF | CLI | Không | Trích xuất nhanh cấu trúc trang, tác giả, trình tạo và thời gian tạo PDF |

## 2. ExifTool

### 2.1. Giới thiệu và cơ chế hoạt động

ExifTool là bộ công cụ mã nguồn mở viết bằng Perl do Phil Harvey phát triển, chuyên đọc, ghi và chỉnh sửa `metadata` trên hàng trăm định dạng tệp tin khác nhau. Về cơ chế hoạt động, ExifTool phân tích trực tiếp cấu trúc nhị phân của tệp tin theo từng chuẩn tiêu đề như EXIF, IPTC, XMP, ICC Profile, GPS, PDF Info Dictionary và thuộc tính OLE/OOXML. Công cụ hoạt động ngoại tuyến trên tệp cục bộ, không gửi truy vấn ra mạng bên ngoài, bảo đảm tính thụ động và bảo toàn nguyên vẹn dữ liệu mẫu khi chỉ thực hiện thao tác đọc.

### 2.2. Cài đặt và điều kiện vận hành

ExifTool được tích hợp sẵn trong kho lưu trữ chuẩn của Kali Linux và chạy trực tiếp trên nền tảng Perl mà không yêu cầu khóa API, hạn mức truy vấn hay kết nối Internet.

```bash
sudo apt update
sudo apt install -y libimage-exiftool-perl
exiftool -ver
```

Điều kiện vận hành khuyến nghị là lưu trữ tệp mục tiêu trong thư mục cô lập, tính sẵn `hash SHA-256` trước khi phân tích để phục vụ kiểm chứng tính toàn vẹn bằng chứng.

### 2.3. Cú pháp cơ bản và tham số quan trọng

Các mẫu lệnh cơ bản theo từng tình huống áp dụng khi trích xuất, lọc trường và làm sạch `metadata` bằng ExifTool:

```bash
# Trích xuất toàn bộ metadata kèm tên nhóm chuẩn và lưu ra tệp JSON
exiftool -a -u -g1 -s -json anh_mau.jpg > exif_anh_mau.json

# Quét đệ quy thư mục tài liệu PDF, trích xuất thông tin tác giả và xuất sang CSV
exiftool -r -ext pdf -Author -Creator -Producer -CreateDate -csv ./tai_lieu_mau/ > metadata_pdf.csv

# Lọc riêng thông số thiết bị, thời gian chụp và tọa độ GPS từ thư mục ảnh JPEG
exiftool -r -ext jpg -Make -Model -DateTimeOriginal -GPSLatitude -GPSLongitude ./thu_muc_anh/

# Kiểm tra nhanh toàn bộ thẻ metadata ngắn gọn của tệp tài liệu văn phòng Word
exiftool -a -s company_profile.docx

# Xóa các trường metadata có thể chỉnh sửa trên ảnh mẫu trước khi phát hành công khai
exiftool -all= anh_mau.jpg
```

| Tham số | Chức năng chính |
| :--- | :--- |
| `-a` | Cho phép hiển thị cả các thẻ trùng tên nhằm tránh bỏ sót trường dữ liệu |
| `-u` | Hiển thị các thẻ chưa được định nghĩa trong từ điển tiêu chuẩn |
| `-g1` | Nhóm kết quả theo từng chuẩn kỹ thuật như EXIF, XMP, File, Composite |
| `-s` | In tên thẻ ngắn gọn theo chuẩn máy đọc, thuận tiện cho xử lý tự động bằng script |
| `-json` | Xuất kết quả ở định dạng JSON chuẩn |
| `-r` | Quét đệ quy toàn bộ thư mục con |
| `-ext` | Giới hạn phần mở rộng tệp cần xử lý khi quét hàng loạt |
| `-csv` | Xuất bảng tổng hợp định dạng CSV cho nhiều tệp cùng lúc |
| `-all=` | Xóa các trường `metadata` có thể chỉnh sửa khi cần làm sạch tệp tin |

### 2.4. Ví dụ câu lệnh và đầu ra minh họa

Ví dụ dưới đây minh họa thao tác tính `hash SHA-256` và trích xuất `metadata` từ ảnh mẫu `anh_mau.jpg`; khi triển khai đánh giá chính thức, người thực hiện thay thế bằng tệp tài liệu cùng hình ảnh hợp pháp thuộc phạm vi kiểm thử của nhóm.

```bash
sha256sum anh_mau.jpg
exiftool -a -g1 -s -json anh_mau.jpg
```

```json
[
  {
    "SourceFile": "anh_mau.jpg",
    "File": {
      "FileName": "anh_mau.jpg",
      "FileSize": "184 kB",
      "FileType": "JPEG",
      "MIMEType": "image/jpeg"
    },
    "IFD0": {
      "Make": "Canon",
      "Model": "Canon EOS M50",
      "Software": "Adobe Photoshop 24.0 (Windows)"
    },
    "ExifIFD": {
      "DateTimeOriginal": "2025:11:14 09:42:18",
      "OffsetTimeOriginal": "+07:00"
    },
    "GPS": {
      "GPSLatitudeRef": "North",
      "GPSLatitude": "21 deg 1' 42.10\" N",
      "GPSLongitudeRef": "East",
      "GPSLongitude": "105 deg 51' 15.20\" E"
    }
  }
]
```

Số liệu đo kiểm thời gian thực thi, mã thoát và mức độ phát hiện trường `metadata` của ExifTool trên mục tiêu thử nghiệm được tổng hợp tại [danh-gia-15-cong-cu.md](../danh-gia-15-cong-cu.md).

### 2.5. Phân tích kết quả

Trường `Software` cho thấy ảnh được xử lý trên hệ điều hành Windows bằng bộ công cụ Adobe Photoshop 24.0, cung cấp manh mối về phần mềm văn phòng nội bộ. Trường `DateTimeOriginal` kết hợp `OffsetTimeOriginal` xác định mốc thời gian chụp theo múi giờ `+07:00`. Các trường thuộc nhóm `GPS` cho phép đối chiếu trực tiếp sang công cụ bản đồ mở để xác định vị trí địa lý nơi tạo ảnh, từ đó chuyển tiếp sang bước phân tích GEOINT và tổng hợp vào hồ sơ phát hiện rò rỉ.

### 2.6. Hạn chế và lưu ý đạo đức

ExifTool có thể gặp sai số khi `metadata` bị chỉnh sửa chủ ý bởi tác giả và khi nền tảng mạng xã hội tự động nén, xóa sạch dữ liệu nhúng trước lúc tải xuống, dẫn tới kết quả trống và phát sinh nhận định thiếu chính xác. Khi thao tác, người thực hiện cần tuân thủ phạm vi ROE đã phê duyệt, chỉ thu thập tệp công khai thuộc tài sản mục tiêu, không khai thác dữ liệu cá nhân ngoài phạm vi đánh giá theo Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân, đồng thời giữ bản sao gốc chỉ đọc để tránh ghi đè bằng chứng.

## 3. MAT2

### 3.1. Giới thiệu và cơ chế hoạt động

MAT2, viết tắt của Metadata Anonymisation Toolkit 2, là công cụ mã nguồn mở phát triển bằng Python, hướng tới kiểm tra và loại bỏ `metadata` khỏi nhiều định dạng tệp tin phổ biến như JPEG, PNG, PDF, DOCX, XLSX, MP3, MP4 và kho lưu trữ ZIP. Cơ chế của MAT2 dựa trên các bộ phân tích chuyên biệt như `mutagen`, `pycairo`, `poppler` và `exiftool` làm thư viện nền để đọc danh sách trường ẩn, sau đó tái tạo tệp tin sạch mới mang hậu tố `.cleaned` thay vì ghi đè trực tiếp lên tệp gốc. Trong quy trình OSINT và phòng thủ, MAT2 đóng vai trò kép: kiểm toán nhanh dữ liệu thừa và đề xuất biện pháp khắc phục trực tiếp cho đội ngũ quản trị nội dung.

### 3.2. Cài đặt và điều kiện vận hành

MAT2 có sẵn trên kho gói chuẩn của Kali Linux, hoạt động ngoại tuyến và không cần khóa API.

```bash
sudo apt update
sudo apt install -y mat2
mat2 --version
```

Cần bảo đảm hệ thống cài đủ các gói phụ thuộc xử lý PDF và đồ họa gồm `gir1.2-poppler-0.18`, `python3-cairo` và `libimage-exiftool-perl` để hỗ trợ đầy đủ định dạng tài liệu văn phòng.

### 3.3. Cú pháp cơ bản và tham số quan trọng

Các mẫu lệnh cơ bản phục vụ kiểm tra trạng thái phụ thuộc, soi trường ẩn và làm sạch `metadata` bằng MAT2:

```bash
# Kiểm tra tình trạng sẵn sàng của thư viện phụ thuộc theo từng định dạng tệp
mat2 --check-dependencies

# Hiển thị danh sách metadata có thể gây rò rỉ mà không sửa tệp gốc
mat2 --show company_profile.pdf

# Làm sạch metadata theo chế độ mặc định và tạo bản sao mới mang hậu tố .cleaned
mat2 company_profile.pdf

# Làm sạch ở mức nhẹ nhằm giữ nguyên lớp văn bản và định dạng PDF gốc
mat2 --lightweight company_profile.pdf

# Làm sạch trực tiếp lên tệp ảnh gốc kèm nhật ký từng bước xử lý
mat2 -V --inplace anh_cong_bo.jpg
```

| Tham số | Chức năng chính |
| :--- | :--- |
| `-s`, `--show` | Hiển thị danh sách `metadata` có hại tìm thấy mà không tạo tệp mới |
| `-L`, `--lightweight` | Làm sạch `metadata` mức nhẹ, giữ tối đa khả năng đọc và định dạng gốc |
| `--inplace` | Ghi đè trực tiếp lên tệp ban đầu sau khi xóa `metadata` |
| `-V`, `--verbose` | Hiển thị đầy đủ từng bước xử lý để ghi nhận vào `log` kiểm thử |
| `--check-dependencies` | Kiểm tra tình trạng sẵn sàng của các thư viện phụ thuộc theo từng định dạng |

### 3.4. Ví dụ câu lệnh và đầu ra minh họa

Quy trình dưới đây minh họa bước kiểm tra và làm sạch `metadata` trên tệp mẫu `company_profile.pdf`; khi áp dụng đánh giá, người thực hiện thay thế bằng tài liệu công khai hợp pháp thuộc phạm vi kiểm thử của nhóm.

```bash
mat2 --show company_profile.pdf
mat2 company_profile.pdf
mat2 --show company_profile.cleaned.pdf
```

```text
[+] Metadata for company_profile.pdf:
  Author: nguyen.van.a
  Creator: Microsoft Word 2019
  Producer: Microsoft Print to PDF
  CreationDate: D:20251002141500+07'00'
  ModDate: D:20251002142012+07'00'

[+] No metadata found in company_profile.cleaned.pdf.
```

### 3.5. Phân tích kết quả

Trường `Author: nguyen.van.a` tiết lộ quy ước đặt tên tài khoản nội bộ dạng `ho.ten_dem.ten`, đây là dữ liệu quan trọng để đối chiếu sang bước kiểm tra cấu trúc email doanh nghiệp ở các nhóm thu thập định danh. Trường `Creator` và `Producer` cho thấy môi trường biên soạn sử dụng Microsoft Word 2019 trên Windows. Sau khi chạy MAT2, tệp `company_profile.cleaned.pdf` xác nhận đã loại bỏ toàn bộ siêu dữ liệu nhạy cảm, giúp chứng minh khả năng khắc phục cụ thể trong báo cáo khuyến nghị.

### 3.6. Hạn chế và lưu ý đạo đức

Ở chế độ mặc định với tệp PDF, MAT2 chuyển đổi trang tài liệu sang dạng ảnh nhúng trong PDF mới nên làm tăng dung lượng tệp và mất khả năng bôi đen văn bản; khi cần giữ định dạng văn bản gốc, người vận hành phải cân nhắc chế độ `--lightweight` và kiểm tra lại bằng ExifTool để tránh `False Positive` về trạng thái sạch. Mọi tệp chứa thông tin nhân sự cần được lưu trữ hạn chế truy cập, xử lý đúng quy định tại Nghị định 13/2023/NĐ-CP và hủy bỏ sau khi kết thúc dự án theo thỏa thuận ROE.

## 4. Metagoofil

### 4.1. Giới thiệu và cơ chế hoạt động

Metagoofil là công cụ thu thập `metadata` tự động viết bằng Python, được thiết kế để tìm kiếm tài liệu công khai gắn với một tên miền mục tiêu thông qua truy vấn công cụ tìm kiếm, tải tệp về máy cục bộ rồi gọi bộ trích xuất siêu dữ liệu để tổng hợp danh sách người dùng, phần mềm, đường dẫn thư mục và địa chỉ email. Cơ chế vận hành của Metagoofil kết hợp kỹ thuật truy vấn lọc theo tên miền bằng `site:` cùng loại tệp bằng `filetype:pdf,doc,docx,xls,xlsx,ppt,pptx`, giúp tự động hóa giai đoạn thu thập tệp mẫu hàng loạt thay vì tìm kiếm thủ công từng liên kết.

### 4.2. Cài đặt và điều kiện vận hành

Metagoofil có thể cài đặt từ kho gói Kali Linux và mã nguồn GitHub tương thích Python 3 do cộng đồng bảo mật duy trì. Công cụ không yêu cầu khóa API trả phí, song phụ thuộc chặt chẽ vào cơ chế `rate-limit` của công cụ tìm kiếm khi gửi nhiều truy vấn liên tiếp.

```bash
sudo apt update
sudo apt install -y metagoofil
metagoofil -h
```

Nên chuẩn bị sẵn thư mục đầu ra riêng cho từng phiên đánh giá và thiết lập khoảng trễ hợp lý giữa các truy vấn nhằm tránh bị máy chủ tìm kiếm tạm khóa địa chỉ IP.

### 4.3. Cú pháp cơ bản và tham số quan trọng

Các mẫu lệnh cơ bản theo từng tình huống khi tìm kiếm và tải tài liệu công khai bằng Metagoofil:

```bash
# Tìm kiếm danh sách liên kết tài liệu PDF trên tên miền mục tiêu và xuất báo cáo HTML
metagoofil -d osint-lab-cs2.tech -t pdf -l 20 -f bao_cao_link.html

# Tìm kiếm nhiều định dạng văn phòng và tải tối đa 10 tệp về thư mục riêng
metagoofil -d osint-lab-cs2.tech -t pdf,docx,xlsx -l 20 -n 10 -o ./ket_qua_metagoofil -w

# Chèn độ trễ 5 giây giữa các truy vấn nhằm giảm nguy cơ bị công cụ tìm kiếm chặn IP
metagoofil -d osint-lab-cs2.tech -t pdf,pptx -l 30 -n 15 -e 5 -o ./tai_lieu_tai_ve -w

# Thu thập bảng tính Excel và lưu báo cáo liên kết tổng hợp phục vụ rà soát
metagoofil -d osint-lab-cs2.tech -t xls,xlsx -l 25 -n 10 -e 4 -o ./bang_tinh -w -f bang_tinh.html
```

| Tham số | Chức năng chính |
| :--- | :--- |
| `-d` | Tên miền mục tiêu cần tìm kiếm tài liệu công khai |
| `-t` | Danh sách phần mở rộng tệp cần thu thập, phân cách bằng dấu phẩy |
| `-l` | Số lượng kết quả tìm kiếm tối đa lấy về cho mỗi loại tệp |
| `-n` | Số lượng tệp tối đa được tải xuống máy cục bộ |
| `-o` | Thư mục lưu trữ tệp tải về và báo cáo tổng hợp |
| `-w` | Tự động tải tệp về thư mục chỉ định thay vì chỉ liệt kê đường dẫn URL |
| `-e` | Thiết lập thời gian chờ tính bằng giây giữa các truy vấn để giảm nguy cơ dính `rate-limit` |
| `-f` | Tên tệp lưu báo cáo danh sách liên kết và kết quả tổng hợp |

### 4.4. Ví dụ câu lệnh và đầu ra minh họa

Đoạn lệnh sau minh họa quy trình tìm kiếm và tải tài liệu công khai trên tên miền phòng lab `osint-lab-cs2.tech`; khi vận hành đánh giá, người thực hiện thay bằng tên miền hợp pháp thuộc phạm vi kiểm thử của nhóm và phân tích tiếp thư mục tải về bằng ExifTool.

```bash
metagoofil -d osint-lab-cs2.tech -t pdf,docx -l 15 -n 5 -e 5 -o ./lab_docs -w
```

```text
[*] Searching for pdf files on osint-lab-cs2.tech (limit: 15)
[+] Found 3 URL(s):
    https://osint-lab-cs2.tech/docs/company_profile.pdf
    https://osint-lab-cs2.tech/docs/baocao_q3_2025.pdf
    https://osint-lab-cs2.tech/docs/huong_dan_su_dung.pdf
[*] Downloading 3 file(s) to ./lab_docs ...
[+] Saved: ./lab_docs/company_profile.pdf (245 KB)
[+] Saved: ./lab_docs/baocao_q3_2025.pdf (412 KB)
[+] Saved: ./lab_docs/huong_dan_su_dung.pdf (189 KB)
[*] Summary: 3 downloaded, 0 failed.
```

Kết quả đo kiểm thời gian chạy, trạng thái giới hạn truy vấn và đánh giá khả năng tích hợp của Metagoofil được trình bày tại [danh-gia-15-cong-cu.md](../danh-gia-15-cong-cu.md).

### 4.5. Phân tích kết quả

Danh sách URL thu được cho thấy cấu trúc thư mục công khai `/docs/` chứa nhiều tài liệu nội bộ và tài liệu giới thiệu. Khi kết hợp thư mục `./lab_docs` với ExifTool ở bước tiếp theo, nhà phân tích có thể trích xuất đồng loạt danh sách tác giả, phiên bản bộ ứng dụng văn phòng cùng mẫu đường dẫn lưu trữ cục bộ như `C:\Users\...\Documents\`. Các thông tin này liên kết trực tiếp sang pha xây dựng bản đồ tổ chức, rà soát bề mặt tấn công kỹ thuật xã hội và kiểm tra xem thư mục `/docs/` có bật chế độ liệt kê danh sách tệp không mong muốn trên máy chủ web hay không.

### 4.6. Hạn chế và lưu ý đạo đức

Metagoofil thường xuyên bị công cụ tìm kiếm chặn tự động bằng CAPTCHA và HTTP `status code` `429` khi gửi nhiều truy vấn trong thời gian ngắn, dẫn tới kết quả thiếu hụt. Ngoài ra, tệp tải về từ tên miền mục tiêu có thể chứa macro chưa xác minh, vì vậy cần đặt trong máy ảo cô lập và chỉ đọc `metadata` mà không mở trực tiếp bằng phần mềm văn phòng trên máy thật. Người thực hiện cần tuân thủ ToS của công cụ tìm kiếm, chỉ quét đúng tên miền nằm trong ROE và loại bỏ các tài liệu chứa dữ liệu cá nhân ngoài phạm vi đánh giá theo Nghị định 13/2023/NĐ-CP.

## 5. pdfinfo

### 5.1. Giới thiệu và cơ chế hoạt động

pdfinfo là tiện ích dòng lệnh gọn nhẹ thuộc bộ thư viện mã nguồn mở Poppler, chuyên đọc nhanh thông tin mô tả trong khối Document Information Dictionary và XMP `metadata` của tệp PDF. Cơ chế hoạt động của pdfinfo là phân tích cấu trúc trailer và đối tượng `/Info` của tệp PDF mà không cần dựng hình toàn bộ nội dung trang, nhờ đó đạt tốc độ xử lý rất cao khi cần rà soát hàng trăm tệp PDF cùng lúc. Công cụ giúp xác định nhanh tác giả, phần mềm tạo tệp, công cụ chuyển đổi PDF, chuẩn PDF, trạng thái mã hóa, kích thước trang và dấu vết thời gian chỉnh sửa.

### 5.2. Cài đặt và điều kiện vận hành

pdfinfo nằm trong gói `poppler-utils` có sẵn trên Kali Linux và hầu hết bản phân phối Linux, vận hành ngoại tuyến, không đòi hỏi khóa API và tiêu tốn tài nguyên hệ thống rất thấp.

```bash
sudo apt update
sudo apt install -y poppler-utils
pdfinfo -v
```

### 5.3. Cú pháp cơ bản và tham số quan trọng

Các mẫu lệnh cơ bản phục vụ đọc thông tin chuẩn, thời gian ISO-8601, cấu trúc tài liệu và tệp PDF hợp pháp có mật khẩu:

```bash
# Đọc nhanh bảng thông tin tài liệu chuẩn của một tệp PDF
pdfinfo company_profile.pdf

# Chuẩn hóa mốc thời gian sang định dạng ISO-8601 và xuất kèm khối XML XMP nhúng
pdfinfo -meta -isodates company_profile.pdf

# Hiển thị chuỗi thời gian gốc chưa chuyển đổi múi giờ và cây cấu trúc logic tài liệu
pdfinfo -rawdates -struct company_profile.pdf

# Kiểm tra kích thước vùng khung trang từ trang 1 đến trang 5 của tài liệu PDF
pdfinfo -f 1 -l 5 -box company_profile.pdf

# Trích xuất metadata của tệp PDF hợp pháp được bảo vệ bằng mật khẩu mở tệp
pdfinfo -upw "<MAT_KHAU_HOP_PHAP>" -isodates tai_lieu_bao_ve.pdf
```

| Tham số | Chức năng chính |
| :--- | :--- |
| `-meta` | In nguyên văn khối dữ liệu XML và XMP nhúng bên trong tệp PDF |
| `-isodates` | Chuẩn hóa mốc thời gian sang định dạng ISO-8601 để dễ sắp xếp và đối chiếu |
| `-rawdates` | Hiển thị chuỗi ngày tháng gốc chưa qua chuyển đổi múi giờ |
| `-struct` | Hiển thị cây cấu trúc logic của tài liệu PDF nếu có gắn thẻ cấu trúc |
| `-f`, `-l` | Chỉ định số thứ tự trang đầu và trang cuối cần kiểm tra thông số trang |
| `-box` | In kích thước các khung vùng trang gồm MediaBox, CropBox, BleedBox, TrimBox và ArtBox |
| `-upw` | Cung cấp mật khẩu người dùng trong trường hợp tệp PDF hợp pháp có đặt mật khẩu mở |

### 5.4. Ví dụ câu lệnh và đầu ra minh họa

Ví dụ sau minh họa định dạng trường thông tin trích xuất từ tệp mẫu `company_profile.pdf` theo chuẩn thời gian ISO-8601; khi kiểm tra trên dữ liệu chính thức, người thực hiện thay bằng tệp tài liệu PDF hợp pháp thuộc phạm vi đánh giá của nhóm.

```bash
pdfinfo -isodates company_profile.pdf
```

```text
Title:           Ho so nang luc OSINT Lab CS2
Author:          nguyen.van.a
Creator:         Writer
Producer:        LibreOffice 7.6
CreationDate:    2025-10-02T14:15:00+07
ModDate:         2025-10-02T14:20:12+07
Tagged:          yes
UserProperties:  no
Suspects:        no
Form:            none
JavaScript:      no
Pages:           12
Encrypted:       no
Page size:       595.28 x 841.89 pts (A4)
File size:       250880 bytes
Optimized:       no
PDF version:     1.6
```

### 5.5. Phân tích kết quả

Trường `Creator: Writer` và `Producer: LibreOffice 7.6` cho thấy tài liệu được biên soạn bằng bộ ứng dụng văn phòng mã nguồn mở LibreOffice phiên bản 7.6, giúp nhận diện ngăn xếp phần mềm trạm làm việc khác biệt so với môi trường Microsoft Office. Trường `JavaScript: no` và `Form: none` giúp kiểm tra sơ bộ xem tệp PDF có nhúng kịch bản tương tác hay biểu mẫu gửi dữ liệu ra ngoài hay không. Thông tin `Author` cùng `CreationDate` có thể được đưa sang bước đối chiếu dòng thời gian hoạt động và xác minh chéo với kết quả từ ExifTool.

### 5.6. Hạn chế và lưu ý đạo đức

pdfinfo chỉ xử lý riêng định dạng PDF và không trích xuất sâu được các luồng dữ liệu nhúng bên trong tệp ảnh con đính kèm trong trang PDF như ExifTool. Với các tệp PDF bị hỏng cấu trúc trailer và tệp được tạo qua máy in ảo đã xóa khối `/Info`, kết quả có thể trống dù nội dung trang vẫn chứa thông tin định danh. Trong quá trình thực hành, cần giới hạn thu thập đúng tài liệu công khai trong phạm vi ROE, không giải mã trái phép các tệp PDF được bảo vệ mật khẩu thuộc quyền sở hữu của tổ chức và bảo đảm nguyên tắc tối thiểu hóa dữ liệu cá nhân theo Nghị định 13/2023/NĐ-CP.
