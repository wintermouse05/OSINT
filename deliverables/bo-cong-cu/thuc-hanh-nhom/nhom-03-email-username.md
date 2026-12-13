# Nhóm 03: Công cụ điều tra Email và Username

Nhóm công cụ điều tra email và `username` tập trung liên kết dấu vết định danh số của cá nhân và tài khoản dịch vụ trên hàng trăm nền tảng trực tuyến công khai. Trong quy trình OSINT, nhóm này giúp xác minh tính tồn tại của tài khoản, kiểm tra độ uy tín thư điện tử, phát hiện mẫu định danh tổ chức và đánh giá rủi ro rò rỉ thông tin tài khoản mà vẫn giữ đúng ranh giới pháp lý và quyền riêng tư.

## 1. Bảng so sánh tổng quan

| Công cụ | Hình thức | Đầu vào chính | Cơ chế kiểm tra | Yêu cầu khóa API |
| -- | -- | -- | -- | -- |
| Maigret | CLI viết bằng Python | Username | Đối chiếu trạng thái HTTP, nội dung trang, trích xuất hồ sơ | Không yêu cầu |
| Sherlock | CLI viết bằng Python | Username | Kiểm tra `status code` và mẫu phản hồi trên mạng xã hội | Không yêu cầu |
| Holehe | CLI viết bằng Python | Địa chỉ email | Kiểm tra phản hồi chức năng quên mật khẩu, đăng ký công khai | Không yêu cầu |
| Hunter.io | Web và REST API | Tên miền, email | Chỉ mục email doanh nghiệp công khai, xác minh SMTP và MX | Hạn mức miễn phí theo tháng |
| EmailRep | Web và REST API | Địa chỉ email | Tổng hợp điểm uy tín, lịch sử rò rỉ, tuổi miền, dấu vết mạng xã hội | Khóa miễn phí tăng hạn mức |

## 2. Maigret

### 2.1. Giới thiệu và cơ chế hoạt động

Maigret là công cụ dòng lệnh mã nguồn mở viết bằng Python kế thừa và mở rộng từ Sherlock, chuyên thu thập hồ sơ người dùng theo `username` trên hơn 2.500 trang web và mạng xã hội công khai. Khác với phương pháp chỉ kiểm tra mã HTTP 200 đơn giản, Maigret áp dụng bộ nhận diện nội dung trang gồm chuỗi lỗi đặc trưng, thẻ HTML và cấu trúc JSON, đồng thời tự động trích xuất `metadata` hồ sơ công khai như tên hiển thị, ảnh đại diện, liên kết mạng xã hội khác để tiếp tục truy vấn đệ quy theo các định danh mới tìm thấy.

### 2.2. Cài đặt và điều kiện vận hành

Cài đặt Maigret trong môi trường tách biệt trên Kali Linux bằng `pipx`:

```bash
sudo apt update && sudo apt install -y pipx
pipx install maigret
maigret --version
```

Maigret không yêu cầu khóa API bên thứ ba. Do gửi hàng trăm yêu cầu HTTPS song song tới nhiều nền tảng công khai, công cụ cần kết nối mạng ổn định và nên giới hạn tập trang mục tiêu qua tham số `--top-sites` để giảm thời gian chờ và tránh bị chặn tạm thời theo IP.

### 2.3. Cú pháp cơ bản và tham số quan trọng

Các mẫu lệnh cơ bản khi điều tra `username` bằng Maigret theo từng tình huống:

```bash
# Tìm kiếm username trên 200 trang phổ biến nhất và xuất tệp JSON đơn giản
maigret osint_lab_test --top-sites 200 --timeout 10 -J simple --folderoutput ./maigret_out

# Tắt chế độ truy vấn đệ quy sang username phụ để giữ chặt phạm vi kiểm thử
maigret osint_lab_test --top-sites 100 --timeout 10 --no-recursion

# Thu hẹp kiểm tra trên nhóm trang lập trình theo thẻ phân loại và xuất định dạng NDJSON
maigret osint_lab_test --tags coding --timeout 10 -J ndjson --folderoutput ./maigret_coding

# Tạo đồng thời báo cáo HTML trực quan và bảng CSV phục vụ đối chiếu thủ công
maigret osint_lab_test --top-sites 150 --html --csv --folderoutput ./maigret_reports

# Quét toàn bộ cơ sở dữ liệu hơn 2.500 nền tảng với ngưỡng chờ 8 giây mỗi kết nối
maigret osint_lab_test -a --timeout 8 --no-recursion --folderoutput ./maigret_full
```

| Tham số | Chức năng |
| -- | -- |
| `<username>` | Tên người dùng mục tiêu cần kiểm tra sự hiện diện. |
| `--top-sites <n>` | Giới hạn kiểm tra trong nhóm `n` nền tảng phổ biến nhất để tăng tốc và giảm nhiễu. |
| `--tags <tags>` | Lọc kiểm tra theo nhóm chủ đề và mã quốc gia như `coding`, `social`, `us`. |
| `--timeout <sec>` | Thời gian chờ tối đa tính bằng giây cho mỗi kết nối HTTP. |
| `-J <format>` | Xuất kết quả dạng JSON `simple` và `ndjson` phục vụ tổng hợp dữ liệu. |
| `--html` | Tạo báo cáo trực quan HTML kèm liên kết và tóm tắt thuộc tính hồ sơ. |
| `--no-recursion` | Tắt chế độ tự động truy vấn tiếp các `username` phụ trích xuất được để giữ phạm vi ROE. |

### 2.4. Ví dụ câu lệnh và đầu ra minh họa

Thực thi truy vấn tìm kiếm hồ sơ trên tài khoản thử nghiệm `osint_lab_test` do nhóm quản lý, thay bằng tài khoản hợp pháp thuộc phạm vi được phép của nhóm khi triển khai:

```bash
maigret osint_lab_test --top-sites 50 --timeout 10 --no-recursion -J simple
```

Mẫu đầu ra nhật ký rút gọn ghi nhận:

```text
[*] Checking username osint_lab_test on:
[+] GitHub: https://github.com/osint_lab_test
[+] GitLab: https://gitlab.com/osint_lab_test
[+] Keybase: https://keybase.io/osint_lab_test
[*] Search by username osint_lab_test returned 3 accounts.
```

Kết quả đo kiểm thực nghiệm và độ chính xác của công cụ được ghi nhận tại [danh-gia-15-cong-cu.md](../danh-gia-15-cong-cu.md).

### 2.5. Phân tích kết quả

Mỗi liên kết tìm thấy cần được kiểm chứng chéo bằng cách đối chiếu ảnh đại diện, tiểu sử, múi giờ hoạt động và các dự án công khai để khẳng định các tài khoản cùng thuộc một chủ thể duy nhất, tránh ngộ nhận trùng tên `username collision`. Từ tài khoản GitHub công khai, nhà phân tích có thể xem địa chỉ email trong siêu dữ liệu commit Git và liên kết sang bước phân tích bằng EmailRep.

### 2.6. Hạn chế và lưu ý đạo đức

Tỷ lệ `False Positive` xuất hiện phổ biến trên các nền tảng sử dụng Cloudflare chống bot trả về trang thử thách HTTP 403 và 503, cũng như trên các trang cho phép trùng tên người dùng phổ thông. Kết quả Maigret luôn đòi hỏi bước xác minh thủ công trước khi đưa vào báo cáo.

Về đạo đức và pháp luật, chỉ thực hiện truy vấn trên tài khoản thử nghiệm của chính nhóm nghiên cứu và đối tượng có văn bản ủy quyền rõ ràng trong ROE. Việc thu thập và liên kết hồ sơ cá nhân thuộc nhóm dữ liệu cá nhân cơ bản theo Nghị định 13/2023/NĐ-CP; cần tắt đệ quy ngoài phạm vi bằng `--no-recursion` và ẩn danh toàn bộ thông tin định danh khi trình bày báo cáo.

## 3. Sherlock

### 3.1. Giới thiệu và cơ chế hoạt động

Sherlock là công cụ dòng lệnh gọn nhẹ viết bằng Python, tập trung vào nhiệm vụ duy nhất là kiểm tra nhanh sự tồn tại của một `username` trên khoảng 400 nền tảng mạng xã hội và diễn đàn phổ biến. Công cụ đọc danh sách cấu hình trang web trong tệp `data.json`, gửi yêu cầu HTTP đồng thời tới mẫu URL hồ sơ của từng dịch vụ và xác định trạng thái tồn tại dựa trên `status code`, chuyển hướng URL và chuỗi thông báo lỗi đặc trưng.

Nhờ cơ chế tối giản không thực hiện trích xuất sâu nội dung trang, Sherlock có tốc độ phản hồi nhanh và phù hợp cho bước sàng lọc sơ bộ trước khi đào sâu bằng Maigret.

### 3.2. Cài đặt và điều kiện vận hành

Cài đặt trực tiếp Sherlock từ kho gói chuẩn trên Kali Linux:

```bash
sudo apt update && sudo apt install -y sherlock
sherlock --version
```

Công cụ hoạt động độc lập không cần khóa API và hỗ trợ lưu kết quả trực tiếp ra tệp văn bản và bảng CSV.

### 3.3. Cú pháp cơ bản và tham số quan trọng

Các mẫu lệnh cơ bản khi sàng lọc `username` bằng Sherlock:

```bash
# Kiểm tra một username, chỉ in nền tảng tìm thấy và xuất ra tệp CSV cùng tệp văn bản
sherlock osint_lab_test --print-found --timeout 10 --csv --output sherlock_osint_lab.txt

# Giới hạn kiểm tra trên danh sách nền tảng cụ thể để giảm nhiễu và thời gian chạy
sherlock osint_lab_test --site GitHub --site GitLab --site Reddit --print-found

# Kiểm tra đồng thời nhiều username và lưu kết quả riêng từng tệp vào một thư mục
sherlock osint_lab_test lab_admin_test --print-found --folderoutput ./sherlock_batch

# Định tuyến yêu cầu qua mạng Tor khi triển khai trong môi trường phòng thí nghiệm cô lập
sherlock osint_lab_test --tor --timeout 15 --print-found

# Hiển thị cả các trang tìm thấy lẫn không tìm thấy để đối chiếu kết quả âm tính
sherlock osint_lab_test --site GitHub --site Keybase --print-all --timeout 10
```

| Tham số | Chức năng |
| -- | -- |
| `<username>` | Một hay nhiều `username` cần kiểm tra, phân tách bằng dấu cách. |
| `--print-found` | Chỉ hiển thị các trang xác nhận có tồn tại tài khoản, ẩn các dòng không tìm thấy. |
| `--print-all` | Hiển thị toàn bộ kết quả kiểm tra bao gồm cả nền tảng không tìm thấy tài khoản. |
| `--timeout <sec>` | Thiết lập ngưỡng thời gian chờ phản hồi cho mỗi trang web. |
| `--site <name>` | Chỉ kiểm tra trên một nền tảng cụ thể như `--site GitHub`. |
| `--csv` | Xuất kết quả dạng bảng CSV gồm tên trang, URL, `status code` và thời gian phản hồi. |
| `--output <file>` | Ghi danh sách URL tìm thấy ra tệp văn bản để lưu vết. |
| `--folderoutput <dir>` | Chỉ định thư mục lưu kết quả khi kiểm tra nhiều `username` cùng lúc. |

### 3.4. Ví dụ câu lệnh và đầu ra minh họa

Thực thi sàng lọc nhanh trên tài khoản thử nghiệm `osint_lab_test`, thay bằng tài khoản hợp pháp thuộc phạm vi được phép của nhóm khi vận hành:

```bash
sherlock osint_lab_test --print-found --timeout 10 --site GitHub --site GitLab --site Reddit
```

Mẫu đầu ra ghi nhận:

```text
[*] Checking username osint_lab_test on:
[+] GitHub: https://github.com/osint_lab_test
[+] GitLab: https://gitlab.com/osint_lab_test
[*] Search completed with 2 results
```

Kết quả đo kiểm thực nghiệm và độ chính xác của công cụ được ghi nhận tại [danh-gia-15-cong-cu.md](../danh-gia-15-cong-cu.md).

### 3.5. Phân tích kết quả

Đầu ra của Sherlock cung cấp danh sách URL tinh gọn, dễ đối chiếu chéo với Maigret. Khi hai công cụ cùng xác nhận một tài khoản tồn tại trên các nền tảng lớn như GitHub và GitLab, độ tin cậy của dữ liệu tăng lên rõ rệt. Danh sách URL hợp lệ sau đó được dùng để thu thập thông tin công khai phục vụ dựng dòng thời gian hoạt động.

### 3.6. Hạn chế và lưu ý đạo đức

Do chỉ kiểm tra cấu trúc phản hồi cơ bản, Sherlock dễ gặp `False Positive` khi một nền tảng thay đổi giao diện trang lỗi 404 sang trả về mã HTTP 200 kèm thông báo JavaScript. Công cụ cũng không trích xuất được thông tin hồ sơ như Maigret.

Người sử dụng cần tuân thủ tốc độ truy vấn hợp lý theo ToS của các trang web, chỉ kiểm tra `username` nằm trong phạm vi ROE hợp pháp và không thu thập dữ liệu cá nhân ngoài phạm vi nghiên cứu theo Nghị định 13/2023/NĐ-CP.

## 4. Holehe

### 4.1. Giới thiệu và cơ chế hoạt động

Holehe là công cụ dòng lệnh mã nguồn mở viết bằng Python, thực hiện kiểm tra xem một địa chỉ email đã được đăng ký tài khoản trên hơn 120 dịch vụ trực tuyến phổ biến hay chưa. Cơ chế kỹ thuật của Holehe dựa trên việc gửi yêu cầu tới các điểm cuối công khai phục vụ kiểm tra khả dụng đăng ký và khôi phục mật khẩu của từng trang web, sau đó đọc mã phản hồi JSON và thông báo trạng thái trả về.

Điểm quan trọng về mặt vận hành là Holehe được thiết kế chỉ kích hoạt các điểm cuối không gửi thư cảnh báo tới hộp thư của chủ tài khoản mục tiêu.

### 4.2. Cài đặt và điều kiện vận hành

Cài đặt Holehe trên Kali Linux bằng `pipx`:

```bash
pipx install holehe
holehe --help
```

Công cụ không yêu cầu khóa API. Do một số nền tảng áp dụng `rate-limit` chặt theo địa chỉ IP nguồn, không nên chạy lặp lại liên tục nhiều lần trong thời gian ngắn.

### 4.3. Cú pháp cơ bản và tham số quan trọng

Các mẫu lệnh cơ bản khi kiểm tra dấu chân dịch vụ của địa chỉ email bằng Holehe:

```bash
# Kiểm tra email mục tiêu, chỉ hiển thị dịch vụ đã đăng ký và xuất tệp CSV
holehe test-lab@osint-lab-cs2.tech --only-used --no-clear -C

# Tắt mã màu ANSI để lưu đầu ra văn bản sạch vào tệp nhật ký
holehe test-lab@osint-lab-cs2.tech --only-used --no-color --no-clear > holehe_log.txt

# Tăng ngưỡng thời gian chờ HTTP lên 15 giây khi kết nối qua đường truyền có độ trễ cao
holehe test-lab@osint-lab-cs2.tech --only-used -T 15 --no-clear

# In đầy đủ trạng thái đã dùng, chưa dùng và bị giới hạn tần suất để đánh giá độ phủ
holehe test-lab@osint-lab-cs2.tech --no-color --no-clear

# Kiểm tra tuần tự danh sách nhiều địa chỉ email đọc từ tệp văn bản
while read -r mail; do holehe "$mail" --only-used --no-color --no-clear -C; done < emails.txt
```

| Tham số | Chức năng |
| -- | -- |
| `<email>` | Địa chỉ email mục tiêu cần kiểm tra sự hiện diện tài khoản. |
| `--only-used` | Chỉ hiển thị các nền tảng xác nhận email đã được đăng ký và ẩn các mục còn lại. |
| `--no-color` | Tắt mã màu ANSI để đầu ra sạch khi ghi vào tệp nhật ký. |
| `--no-clear` | Không xóa màn hình terminal trước khi in kết quả. |
| `-C` | Tự động xuất toàn bộ kết quả kiểm tra ra tệp bảng tính CSV có cấu trúc. |
| `-T <sec>` | Thiết lập ngưỡng timeout cho từng yêu cầu HTTP. |

### 4.4. Ví dụ câu lệnh và đầu ra minh họa

Thực thi kiểm tra trên hộp thư phòng thí nghiệm `test-lab@osint-lab-cs2.tech` do nhóm kiểm soát, thay bằng địa chỉ email hợp pháp thuộc phạm vi được phép của nhóm khi triển khai:

```bash
holehe test-lab@osint-lab-cs2.tech --only-used --no-color --no-clear
```

Mẫu đầu ra ghi nhận:

```text
***************************
test-lab@osint-lab-cs2.tech
***************************
[+] github.com
[+] gravatar.com
[+] protonmail.ch

[+] Email used, [-] Email not used, [x] Rate limit
121 websites checked in 14.32 seconds
```

Kết quả đo kiểm thực nghiệm và độ chính xác của công cụ được ghi nhận tại [danh-gia-15-cong-cu.md](../danh-gia-15-cong-cu.md).

### 4.5. Phân tích kết quả

Kết quả của Holehe giúp định hình dấu chân dịch vụ của địa chỉ email: sự xuất hiện trên `gravatar.com` gợi ý có thể truy vấn mã băm MD5 và SHA-256 của email để xem ảnh đại diện công khai cùng tiểu sử gắn liền, còn sự xuất hiện trên `github.com` xác nhận liên kết với hồ sơ lập trình viên tìm thấy qua Maigret. Những nền tảng trả về ký hiệu `[x]` cho biết đang bị giới hạn tốc độ, không được diễn giải thành chưa đăng ký.

### 4.6. Hạn chế và lưu ý đạo đức

Các trang web thường xuyên cập nhật cơ chế chống liệt kê tài khoản và bật CAPTCHA, dẫn đến tỷ lệ `[x] Rate limit` tăng cao và phát sinh `False Positive` khi API phía máy chủ thay đổi định dạng phản hồi.

Dù Holehe nhắm vào các điểm cuối không gửi thông báo, hành vi gửi yêu cầu trực tiếp tới chức năng đăng ký và khôi phục mật khẩu của bên thứ ba vẫn mang tính tương tác chủ động. Vì vậy, chỉ sử dụng Holehe trên địa chỉ email thử nghiệm của chính nhóm nghiên cứu và trong phạm vi ROE được phê duyệt rõ ràng, tuân thủ ToS của các dịch vụ và quy định bảo vệ dữ liệu cá nhân theo Nghị định 13/2023/NĐ-CP.

## 5. Hunter.io

### 5.1. Giới thiệu và cơ chế hoạt động

Hunter.io là nền tảng OSINT doanh nghiệp chuyên lập chỉ mục địa chỉ email công khai gắn với tên miền tổ chức. Hệ thống thu thập tự động dữ liệu từ các trang web công khai gồm trang liên hệ, thông cáo báo chí, hồ sơ tác giả và tài liệu công bố, trích xuất quy ước đặt tên email chuẩn của doanh nghiệp như `{first}.{last}@domain.com` và cung cấp tính năng xác minh email kỹ thuật thông qua kiểm tra cú pháp, bản ghi DNS MX và phản hồi máy chủ SMTP.

### 5.2. Cài đặt và điều kiện vận hành

Truy cập trực tiếp giao diện web tại `https://hunter.io/` và sử dụng REST API bằng `curl` trên Kali Linux. Tài khoản miễn phí cung cấp khóa API với hạn mức 25 lượt tìm kiếm tên miền Domain Search và 50 lượt xác minh địa chỉ email Email Verifier mỗi tháng.

```bash
curl -s "https://api.hunter.io/v2/domain-search?domain=osint-lab-cs2.tech&api_key=${HUNTER_API_KEY}" | jq '.'
```

### 5.3. Cú pháp cơ bản và tham số quan trọng

Các mẫu tra cứu trên REST API và giao diện web Hunter.io theo từng bước nghiệp vụ:

```bash
# Đếm số lượng địa chỉ email đã lập chỉ mục theo tên miền trước khi dùng hạn mức tìm kiếm
curl -s "https://api.hunter.io/v2/email-count?domain=osint-lab-cs2.tech&api_key=${HUNTER_API_KEY}" | jq '.data'

# Liệt kê danh sách email công khai và quy ước đặt tên chuẩn qua điểm cuối Domain Search
curl -s "https://api.hunter.io/v2/domain-search?domain=osint-lab-cs2.tech&limit=10&api_key=${HUNTER_API_KEY}" | jq '.data | {pattern, emails: [.emails[].value]}'

# Suy đoán địa chỉ email theo họ tên nhân sự và tên miền tổ chức qua Email Finder
curl -s "https://api.hunter.io/v2/email-finder?domain=osint-lab-cs2.tech&first_name=Test&last_name=Lab&api_key=${HUNTER_API_KEY}" | jq '.data | {email, score}'

# Xác minh khả năng nhận thư của một địa chỉ email qua kiểm tra MX và SMTP
curl -s "https://api.hunter.io/v2/email-verifier?email=test-lab@osint-lab-cs2.tech&api_key=${HUNTER_API_KEY}" | jq '.data | {email, status, score, mx_records, smtp_check}'
```

| Điểm cuối và tham số | Chức năng |
| -- | -- |
| `/v2/email-count` | Trả về tổng số địa chỉ email được lập chỉ mục theo tên miền mà không trừ lượt tìm kiếm. |
| `/v2/domain-search` | Liệt kê danh sách email công khai, quy ước đặt tên `pattern` và nguồn URL trích xuất theo tên miền. |
| `/v2/email-finder` | Suy đoán địa chỉ email hợp lệ từ họ tên và tên miền dựa trên mẫu chung của tổ chức. |
| `/v2/email-verifier` | Kiểm tra khả năng nhận thư của một địa chỉ email dựa trên bản ghi MX, SMTP và cấu hình `accept-all`. |
| `domain=<domain>` | Chỉ định tên miền tổ chức cần tra cứu. |
| `limit=<n>` | Giới hạn số địa chỉ email trả về trong một lượt gọi API. |
| `api_key=<key>` | Khóa xác thực tài khoản Hunter.io. |

### 5.4. Ví dụ câu lệnh và đầu ra minh họa

Thực thi gọi điểm cuối `email-verifier` đối với hộp thư kiểm thử `test-lab@osint-lab-cs2.tech`, thay bằng địa chỉ email hợp pháp thuộc phạm vi được phép của nhóm khi triển khai:

```bash
curl -s "https://api.hunter.io/v2/email-verifier?email=test-lab@osint-lab-cs2.tech&api_key=${HUNTER_API_KEY}" | jq '.data | {email, status, score, mx_records, smtp_check}'
```

Mẫu đầu ra JSON ghi nhận:

```json
{
  "email": "test-lab@osint-lab-cs2.tech",
  "status": "valid",
  "score": 94,
  "mx_records": true,
  "smtp_check": true
}
```

### 5.5. Phân tích kết quả

Trường `status: valid` kết hợp `score: 94`, `mx_records: true` và `smtp_check: true` xác nhận miền có máy chủ nhận thư hoạt động và hộp thư tồn tại về mặt kỹ thuật. Đối với phân hệ `Domain Search`, mảng `sources` đi kèm từng email cho phép nhà phân tích truy ngược chính xác trang web công khai nào đang để lộ địa chỉ thư nội bộ, giúp tổ chức đánh giá mức độ phơi lộ thông tin liên hệ.

### 5.6. Hạn chế và lưu ý đạo đức

Các hệ thống thư điện tử cấu hình chế độ `accept-all` luôn chấp nhận mọi địa chỉ gửi tới, làm giảm độ chính xác của bước xác minh SMTP với kết quả `status: accept_all`. Dữ liệu `Domain Search` có thể chứa địa chỉ của nhân sự đã nghỉ việc nếu trang nguồn cũ chưa được cập nhật, phát sinh `False Positive`.

Người thực hiện cần tuân thủ ToS của Hunter.io, không sử dụng kết quả để gửi thư rác hay kịch bản lừa đảo xã hội ngoài phạm vi được ủy quyền, tuân thủ ROE và che mờ thông tin định danh nhân sự theo Nghị định 13/2023/NĐ-CP.

## 6. EmailRep

### 6.1. Giới thiệu và cơ chế hoạt động

EmailRep tại `emailrep.io` là dịch vụ đánh giá uy tín địa chỉ email theo hướng tình báo nguồn mở. Khi nhận một địa chỉ email, hệ thống tổng hợp hàng trăm tín hiệu từ dữ liệu công khai gồm tuổi đời tên miền, cấu hình bản ghi xác thực email SPF và DMARC, sự hiện diện của email trong các vụ rò rỉ dữ liệu đã công bố `data_breach`, dấu vết hồ sơ trên mạng xã hội và lịch sử báo cáo lạm dụng thư rác.

Kết quả trả về gồm điểm phân loại uy tín `reputation` theo bốn mức `high`, `medium`, `low`, `none`, cờ nghi vấn `suspicious` và danh sách thuộc tính phục vụ đánh giá rủi ro tài khoản.

### 6.2. Cài đặt và điều kiện vận hành

Truy cập trực tiếp tại `https://emailrep.io/` và gọi REST API trên Kali Linux bằng `curl`. Yêu cầu đặt header `User-Agent` rõ ràng; đăng ký khóa API miễn phí giúp mở rộng hạn mức truy vấn hàng ngày:

```bash
curl -s -H "User-Agent: OSINT-Lab-Study" -H "Key: ${EMAILREP_API_KEY}" \
  "https://emailrep.io/test-lab@osint-lab-cs2.tech" | jq '.'
```

### 6.3. Cú pháp cơ bản và tham số quan trọng

Các mẫu tra cứu web và gọi EmailRep REST API bằng `curl` theo từng tình huống:

```bash
# Tra cứu nhanh hồ sơ uy tín của địa chỉ email trực tiếp trên giao diện web
https://emailrep.io/test-lab@osint-lab-cs2.tech

# Truy vấn REST API kèm User-Agent định danh và khóa API để tăng hạn mức hàng ngày
curl -s -H "User-Agent: OSINT-Lab-Study" -H "Key: ${EMAILREP_API_KEY}" "https://emailrep.io/test-lab@osint-lab-cs2.tech" | jq '.'

# Bật tham số summary=true để nhận thêm đoạn giải thích lý do đánh giá rủi ro
curl -s -H "User-Agent: OSINT-Lab-Study" -H "Key: ${EMAILREP_API_KEY}" "https://emailrep.io/test-lab@osint-lab-cs2.tech?summary=true" | jq '{reputation, suspicious, summary}'

# Trích xuất các chỉ báo rò rỉ dữ liệu, thư tạm thời và tài khoản mạng xã hội bằng jq
curl -s -H "User-Agent: OSINT-Lab-Study" "https://emailrep.io/test-lab@osint-lab-cs2.tech" | jq '{email, reputation, suspicious, references, details: {data_breach: .details.data_breach, disposable: .details.disposable, profiles: .details.profiles}}'
```

| Trường và tham số | Ý nghĩa |
| -- | -- |
| `reputation` | Mức độ uy tín tổng hợp của địa chỉ email gồm `high`, `medium`, `low` và `none`. |
| `suspicious` | Cờ cảnh báo hành vi đáng ngờ `true` và `false` dựa trên mô hình rủi ro. |
| `references` | Số lượng nguồn uy tín công khai có ghi nhận sự tồn tại của email. |
| `summary=true` | Tham số truy vấn yêu cầu trả về thêm phần tóm tắt nguyên nhân đánh giá. |
| `details.data_breach` | Cho biết địa chỉ email từng xuất hiện trong các vụ rò rỉ dữ liệu công khai hay chưa. |
| `details.disposable` | Xác định email thuộc dịch vụ thư tạm thời hay hộp thư chuẩn. |
| `details.profiles` | Danh sách nền tảng công khai phát hiện có liên kết với email như `github` và `gravatar`. |

### 6.4. Ví dụ câu lệnh và đầu ra minh họa

Thực thi truy vấn uy tín đối với hộp thư kiểm thử hợp pháp `test-lab@osint-lab-cs2.tech`, thay bằng địa chỉ email thuộc phạm vi được phép của nhóm khi vận hành:

```bash
curl -s -H "User-Agent: OSINT-Lab-Study" "https://emailrep.io/test-lab@osint-lab-cs2.tech" | jq '.'
```

Mẫu đầu ra JSON ghi nhận:

```json
{
  "email": "test-lab@osint-lab-cs2.tech",
  "reputation": "low",
  "suspicious": false,
  "references": 2,
  "details": {
    "blacklisted": false,
    "malicious_activity": false,
    "credentials_leaked": false,
    "data_breach": false,
    "disposable": false,
    "deliverable": true,
    "profiles": ["github", "gravatar"]
  }
}
```

### 6.5. Phân tích kết quả

Địa chỉ email phòng thí nghiệm mới khởi tạo nên có mức `reputation: low` và `references: 2`, đồng thời các cờ rủi ro `blacklisted`, `credentials_leaked`, `data_breach` và `disposable` đều mang giá trị `false`. Danh sách `profiles` gồm `github` và `gravatar` khớp với kết quả kiểm tra từ Holehe, tạo thành bằng chứng đối chiếu chéo chặt chẽ. Trường hợp `credentials_leaked: true` xuất hiện trên tài khoản nằm trong phạm vi kiểm thử, cần lập tức khuyến nghị chủ tài khoản đổi mật khẩu và bật xác thực đa yếu tố MFA.

### 6.6. Hạn chế và lưu ý đạo đức

Email mới tạo hợp pháp thường bị xếp hạng `reputation: low` do ít `references` trên Internet, dễ gây hiểu nhầm thành tài khoản giả mạo gây `False Positive` nếu không xem xét ngữ cảnh tuổi đời tên miền. Hạn mức truy vấn không có khóa API rất thấp và dễ gặp lỗi HTTP `429`.

Quá trình truy vấn trên EmailRep mang tính thụ động và chỉ cung cấp chỉ báo boolean `true` và `false` thay vì mật khẩu rò rỉ. Người nghiên cứu cần tuân thủ ToS của nền tảng, chỉ tra cứu địa chỉ email thuộc phạm vi ROE và xử lý dữ liệu liên quan đến cá nhân đúng theo quy định của Nghị định 13/2023/NĐ-CP.
