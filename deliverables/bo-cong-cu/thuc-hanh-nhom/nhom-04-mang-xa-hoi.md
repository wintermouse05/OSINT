# Nhóm 04: Mạng xã hội

Nhóm công cụ tình báo mạng xã hội giữ vai trò thu thập, chuẩn hóa và đối chiếu dấu vết số phát sinh từ hoạt động tương tác công khai trên các nền tảng xã hội. Trong quy trình điều tra OSINT, dữ liệu từ nhóm này cung cấp mối liên hệ giữa định danh người dùng, thời gian hoạt động, vị trí địa lý gắn thẻ và mạng lưới quan hệ, từ đó hỗ trợ xác minh giả thuyết từ giai đoạn trinh sát tên miền và định danh ban đầu.

## 1. Bảng so sánh tổng quan

| Công cụ | Loại hình vận hành | Nguồn dữ liệu chính | Yêu cầu tài khoản và API | Thế mạnh phân tích |
| -- | -- | -- | -- | -- |
| Instaloader | CLI viết bằng Python | Instagram GraphQL và Web API | Tùy chọn phiên đăng nhập để mở rộng hạn mức | Tải đầy đủ bài đăng, metadata JSON, danh sách theo dõi |
| Social Searcher | Nền tảng Web và REST API | Đa nền tảng gồm X, Facebook, YouTube, Reddit, Instagram | Miễn phí có hạn mức, API trả phí theo lượt gọi | Theo dõi từ khóa thời gian thực và phân tích sắc thái |
| OSINT Industries | Nền tảng Web và API | Hơn 1000 mô-đun nền tảng số liên kết email, số điện thoại | Tài khoản trả phí theo tín dụng truy vấn | Ánh xạ tức thời tài khoản mạng xã hội từ email và số điện thoại |
| X Advanced Search | Truy vấn Web bản địa | Chỉ mục công khai của nền tảng X | Cần tài khoản X đăng nhập để truy vấn đầy đủ | Lọc chuẩn xác theo mốc thời gian, tọa độ địa lý, tương tác |

## 2. Instaloader

### 2.1. Giới thiệu và cơ chế hoạt động

Instaloader là công cụ dòng lệnh viết bằng Python chuyên trích xuất dữ liệu công khai từ Instagram. Công cụ giao tiếp trực tiếp với các điểm cuối Web API và GraphQL nội bộ của Instagram qua giao thức HTTPS, giả lập cấu trúc yêu cầu của trình duyệt web tiêu chuẩn. Ngoài việc tải tệp ảnh và video, Instaloader lưu kèm tệp cấu trúc JSON chứa metadata của từng bài đăng, bao gồm mã định danh `shortcode`, dấu thời gian UNIX, chú thích bài viết, thẻ gắn người dùng, tọa độ địa điểm công khai và số lượt tương tác.

### 2.2. Cài đặt và điều kiện vận hành

Trên hệ điều hành Kali Linux, cài đặt Instaloader trong môi trường Python tách biệt nhằm tránh xung đột thư viện hệ thống:

```bash
python3 -m venv ~/osint-venv
source ~/osint-venv/bin/activate
pip install --upgrade instaloader
instaloader --version
```

Điều kiện vận hành:
- Kết nối Internet ổn định, khuyến nghị sử dụng địa chỉ IP dân cư sạch để hạn chế bị Instagram chặn phiên với mã lỗi HTTP 429.
- Đối với truy vấn danh sách người theo dõi, bài đăng gắn thẻ và kho lưu trữ tin nổi bật `highlights`, cần sử dụng một tài khoản nghiên cứu tách biệt hợp lệ và lưu tệp phiên đăng nhập cục bộ thay vì nhập mật khẩu lặp lại.

### 2.3. Cú pháp cơ bản và tham số quan trọng

Các tình huống vận hành phổ biến của Instaloader trên dòng lệnh:

```bash
# 1. Trích xuất metadata JSON và tọa độ địa điểm từ hồ sơ công khai, bỏ qua ảnh và video
instaloader --no-pictures --no-videos --no-compress-json --geotags osint_lab_test

# 2. Thu thập 20 bài đăng gần nhất kèm toàn bộ bình luận bằng phiên cookie từ trình duyệt Firefox
instaloader --load-cookies firefox --count=20 --comments --no-compress-json osint_lab_test

# 3. Lưu phiên đăng nhập bằng tài khoản nghiên cứu để đọc tin nổi bật và tin đang hiển thị
instaloader --login=research_account --highlights --stories osint_lab_test

# 4. Cập nhật tăng dần, tự động dừng khi gặp bài đăng đã có trong thư mục cục bộ
instaloader --fast-update --no-compress-json osint_lab_test

# 5. Thu thập 30 bài đăng công khai gắn hashtag thử nghiệm và bỏ qua tệp video dung lượng lớn
instaloader --no-videos --no-compress-json --count=30 "#osintlab"
```

Bảng giải thích các tham số chính:

| Tham số | Chức năng kỹ thuật |
| -- | -- |
| `--login <user>` | Đăng nhập bằng tài khoản nghiên cứu để mở rộng phạm vi đọc dữ liệu công khai |
| `--load-cookies <browser>` | Nạp phiên cookie trực tiếp từ trình duyệt Firefox và Chrome nhằm giảm nguy cơ yêu cầu xác minh danh tính |
| `--no-pictures` và `--no-videos` | Bỏ qua tệp nhị phân ảnh, video và chỉ thu thập văn bản chú thích cùng metadata JSON |
| `--no-compress-json` | Lưu tệp metadata dưới dạng `.json` thuần thay vì `.json.xz` để thuận tiện đọc bằng `jq` |
| `--comments` | Thu thập toàn bộ bình luận công khai kèm tên tài khoản và thời điểm đăng |
| `--geotags` | Trích xuất tệp tọa độ địa điểm gắn trên từng bài đăng |
| `--count <N>` | Giới hạn số lượng bài đăng tối đa cần tải về trong một lượt chạy |
| `--fast-update` | Dừng tiến trình ngay khi gặp bài đăng đã tồn tại trong thư mục cục bộ |

### 2.4. Ví dụ câu lệnh và đầu ra minh họa

Thực hiện trích xuất metadata công khai trên tài khoản thử nghiệm do nhóm nghiên cứu tự tạo mang tên `osint_lab_test`. Khi thực hành trên hệ thống thật, người dùng thay thế `osint_lab_test` bằng tài khoản thử nghiệm hợp pháp thuộc phạm vi kiểm thử của nhóm để thu nhận tệp JSON đầu ra:

```bash
instaloader --no-pictures --no-videos --no-compress-json --geotags --count=5 osint_lab_test
```

Đầu ra nhật ký dòng lệnh và trích đoạn tệp JSON metadata thu được:

```text
Stored ID 64819203412 for profile osint_lab_test.
[1/5] 2026-03-14_08-15-22_UTC.txt
[2/5] 2026-03-10_14-42-09_UTC.txt
Saved metadata to ./osint_lab_test/2026-03-14_08-15-22_UTC.json
```

```json
{
  "node": {
    "id": "3321849102938475612",
    "shortcode": "C4fX9LabTest",
    "taken_at_timestamp": 1773476122,
    "owner": {
      "id": "64819203412",
      "username": "osint_lab_test"
    },
    "location": {
      "id": "213490128",
      "name": "Thu Duc, Ho Chi Minh City",
      "lat": 10.8506,
      "lng": 106.7719
    },
    "edge_media_to_caption": {
      "edges": [
        {
          "node": {
            "text": "Kiem thu thu thap metadata cho du an #osintlab"
          }
        }
      ]
    }
  }
}
```

### 2.5. Phân tích kết quả

Tệp JSON đầu ra cung cấp ba lớp thông tin phục vụ trực tiếp cho quá trình đối chiếu:
- Trường `owner.id` lưu mã định danh số cố định giúp theo dõi tài khoản xuyên suốt ngay cả khi mục tiêu đổi tên hiển thị `username`.
- Trường `taken_at_timestamp` cho phép lập biểu đồ phân bố giờ đăng bài theo múi giờ UTC, hỗ trợ ước lượng múi giờ sinh hoạt của người quản trị tài khoản.
- Trường `location.lat` và `location.lng` kết hợp với nội dung ảnh tải về được chuyển tiếp sang Nhóm 05 về Hình ảnh và Địa lý để đối chiếu thực địa bằng Google Lens và SunCalc.

### 2.6. Hạn chế và lưu ý đạo đức

- Hạn chế kỹ thuật: Instagram áp dụng cơ chế `rate-limit` chặt chẽ và kiểm tra bất thường hành vi; việc gửi yêu cầu liên tục không có độ trễ sẽ dẫn đến lỗi `401 Unauthorized`, `429 Too Many Requests` và khóa tạm thời tài khoản nghiên cứu. Ngoài ra, Instagram xóa bỏ toàn bộ EXIF gốc khi người dùng tải ảnh lên máy chủ, do đó metadata JSON chỉ phản ánh dữ liệu do nền tảng cấp.
- Lưu ý đạo đức và pháp lý: Việc thu thập tự động chịu sự điều chỉnh của điều khoản dịch vụ ToS của Meta. Nhóm nghiên cứu tuân thủ quy tắc giao chiến ROE, chỉ chạy công cụ trên tài khoản thử nghiệm `osint_lab_test` có quyền kiểm soát rõ ràng và ẩn danh hóa mọi dữ liệu cá nhân phát sinh từ tài khoản bên thứ ba theo quy định tại Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân.

## 3. Social Searcher

### 3.1. Giới thiệu và cơ chế hoạt động

Social Searcher là công cụ tìm kiếm và giám sát mạng xã hội đa nền tảng hoạt động theo mô hình tổng hợp chỉ mục thời gian thực. Khi người dùng gửi từ khóa, `hashtag` và tên tài khoản, hệ thống máy chủ của Social Searcher gửi truy vấn đồng thời qua các API công khai và trình thu thập chỉ mục đến nhiều mạng xã hội như X, Facebook, YouTube, Instagram, Reddit, Tumblr, Flickr và Vimeo. Kết quả trả về được chuẩn hóa thành một luồng sự kiện thống nhất kèm phân loại sắc thái văn bản theo ba mức tích cực, trung tính và tiêu cực cùng thống kê mật độ bài đăng theo khung giờ.

### 3.2. Cài đặt và điều kiện vận hành

Social Searcher vận hành trực tiếp qua trình duyệt web tại địa chỉ `https://www.social-searcher.com/` và cung cấp giao diện REST API cho các kịch bản tự động hóa.
- Phiên bản miễn phí trên web cho phép tối đa 100 lượt tìm kiếm thời gian thực mỗi ngày, không cần cài đặt phần mềm trên máy trạm.
- Để tích hợp vào kịch bản tự động trên Kali Linux bằng `curl` và Python, cần đăng ký khóa API trả phí trên trang quản trị tài khoản và thiết lập biến môi trường `SOCIAL_SEARCHER_API_KEY`.

### 3.3. Cú pháp cơ bản và tham số quan trọng

Các tình huống truy vấn phổ biến qua Social Searcher REST API v2 trên dòng lệnh:

```bash
# 1. Tìm kiếm cụm từ khóa chính xác trên Web, X và Reddit với giới hạn 20 bản ghi tiếng Việt
curl -s "https://api.social-searcher.com/v2/search?q=%22osint-lab-cs2.tech%22&network=web,twitter,reddit&lang=vi&limit=20&key=${SOCIAL_SEARCHER_API_KEY}" | jq .

# 2. Giám sát hashtag thử nghiệm kết hợp lọc định dạng ảnh và video trên Instagram và YouTube
curl -s "https://api.social-searcher.com/v2/search?q=%23osintlab&network=instagram,youtube&type=photo,video&limit=25&key=${SOCIAL_SEARCHER_API_KEY}" | jq '.posts[] | {network, posted, url}'

# 3. Loại trừ từ khóa nhiễu bằng dấu trừ và trích xuất thông tin sắc thái bài viết
curl -s "https://api.social-searcher.com/v2/search?q=osint_lab_test+-spam&network=reddit,web&limit=15&key=${SOCIAL_SEARCHER_API_KEY}" | jq '.posts[] | {network, sentiment, text}'

# 4. Thống kê phân bố số lượng bài đăng theo từng mạng xã hội từ phản hồi JSON API v2
curl -s "https://api.social-searcher.com/v2/search?q=osint_lab_test&network=web,twitter,reddit,youtube&limit=50&key=${SOCIAL_SEARCHER_API_KEY}" | jq '[.posts[].network] | group_by(.) | map({network: .[0], count: length})'

# 5. Lưu toàn bộ phản hồi gốc ra tệp JSON và tạo mã băm SHA-256 phục vụ lưu trữ bằng chứng
curl -s "https://api.social-searcher.com/v2/search?q=%22osint-lab-cs2.tech%22&limit=50&key=${SOCIAL_SEARCHER_API_KEY}" -o social_searcher_raw.json && sha256sum social_searcher_raw.json
```

Bảng giải thích các tham số và toán tử chính:

| Tham số và toán tử | Chức năng kỹ thuật |
| -- | -- |
| `q` | Chuỗi truy vấn hỗ trợ cụm từ chính xác trong ngoặc kép và dấu `-` để loại trừ từ khóa nhiễu |
| `network` | Giới hạn danh sách nền tảng cần quét gồm `twitter`, `facebook`, `reddit`, `youtube`, `instagram`, `web` |
| `lang` | Lọc kết quả theo mã ngôn ngữ ISO 639-1 như `vi`, `en` |
| `type` | Phân loại định dạng nội dung cần lấy gồm `status`, `photo`, `video`, `link` |
| `limit` | Số lượng bản ghi tối đa trả về trong một trang kết quả, giới hạn tối đa 100 bản ghi |
| `key` | Khóa xác thực REST API do Social Searcher cấp phát |

### 3.4. Ví dụ câu lệnh và đầu ra minh họa

Thực hiện truy vấn đa nền tảng cho từ khóa gắn với tên miền phòng lab `osint-lab-cs2.tech`. Khi triển khai kiểm thử trên môi trường thật, người dùng thay thế từ khóa bằng tên miền thử nghiệm hợp pháp thuộc phạm vi kiểm thử của nhóm cùng khóa API hợp lệ để thu nhận dữ liệu phản hồi từ API:

```bash
curl -s "https://api.social-searcher.com/v2/search?q=%22osint-lab-cs2.tech%22&network=reddit,youtube,web&limit=5&key=${SOCIAL_SEARCHER_API_KEY}" | jq '.posts[] | {network, posted, user: .user.name, sentiment, url}'
```

Đầu ra JSON rút gọn:

```json
{
  "network": "reddit",
  "posted": "2026-03-18 09:20:11 +0000",
  "user": "osint_lab_test",
  "sentiment": "neutral",
  "url": "https://www.reddit.com/r/osintlab/comments/abc123/gioi_thieu_osint_lab_cs2/"
}
{
  "network": "web",
  "posted": "2026-03-19 14:05:44 +0000",
  "user": "osint-lab-cs2.tech",
  "sentiment": "positive",
  "url": "https://osint-lab-cs2.tech/bai-viet-thu-nghiem"
}
```

### 3.5. Phân tích kết quả

Kết quả từ Social Searcher giúp nhà phân tích nhanh chóng xác định mức độ lan truyền của một định danh, tên miền và sự kiện trên nhiều nền tảng cùng lúc:
- Trường `network` và `url` chỉ ra những nền tảng đang thảo luận về mục tiêu, giúp ưu tiên phân bổ nguồn lực điều tra sâu vào đúng mạng xã hội trọng điểm.
- Trường `user.name` hé lộ các tài khoản thường xuyên chia sẻ liên kết liên quan đến mục tiêu, tạo đầu vào kiểm tra tái sử dụng tên người dùng và mở rộng đồ thị quan hệ.
- Chỉ số `sentiment` và chuỗi thời gian `posted` hỗ trợ phát hiện các đợt bùng phát thảo luận bất thường như chiến dịch phát tán tin giả và rò rỉ dữ liệu.

### 3.6. Hạn chế và lưu ý đạo đức

- Hạn chế kỹ thuật: Độ phủ dữ liệu phụ thuộc trực tiếp vào mức độ mở API của từng mạng xã hội. Từ sau các đợt siết chặt API của X và Facebook, Social Searcher thường bỏ sót nhiều bài đăng mới và trả về tỷ lệ False Positive cao đối với các từ khóa ngắn, phổ biến. Thuật toán phân tích sắc thái tiếng Việt còn hạn chế độ chính xác với tiếng lóng và câu mỉa mai.
- Lưu ý đạo đức và pháp lý: Tránh thiết lập cảnh báo tự động theo dõi liên tục đời tư của cá nhân không thuộc phạm vi ủy quyền. Mọi dữ liệu thu thập phải nằm trong giới hạn ROE của dự án và tuân thủ quy định xử lý dữ liệu cá nhân công khai có trách nhiệm theo Nghị định 13/2023/NĐ-CP.

## 4. OSINT Industries

### 4.1. Giới thiệu và cơ chế hoạt động

OSINT Industries là nền tảng điều tra danh tính số chuyên ánh xạ từ một điểm neo ban đầu gồm địa chỉ email, số điện thoại, tên người dùng và địa chỉ ví tiền mã hóa sang hàng trăm tài khoản mạng xã hội cùng dịch vụ trực tuyến liên kết. Khác với các cơ sở dữ liệu rò rỉ tĩnh, công cụ vận hành theo cơ chế truy vấn trực tiếp thời gian thực: hệ thống gửi các yêu cầu kiểm tra khôi phục tài khoản, xác thực đăng ký và truy vấn API công khai tới hơn 1000 mô-đun dịch vụ, sau đó trích xuất các thông tin công khai đi kèm như ảnh đại diện, tên hiển thị, mã định danh người dùng, thời điểm tạo tài khoản và lịch sử đánh giá công khai.

### 4.2. Cài đặt và điều kiện vận hành

OSINT Industries là dịch vụ đám mây truy cập qua trình duyệt web tại `https://osint.industries/`, kèm giao diện API cho gói doanh nghiệp và điều tra viên.
- Không cần cài đặt cục bộ trên Kali Linux; chỉ cần trình duyệt bảo mật tách biệt và tài khoản có nạp tín dụng truy vấn `credits`.
- Công cụ yêu cầu xác minh danh tính người dùng và mục đích sử dụng hợp pháp trước khi cấp quyền truy cập API quy mô lớn.

### 4.3. Cú pháp cơ bản và tham số quan trọng

Quy trình thao tác và mẫu truy vấn theo bốn tình huống điển hình:
1. Ánh xạ tài khoản từ địa chỉ email thử nghiệm trên giao diện Web: chọn loại bộ chọn `Email`, nhập địa chỉ `researcher@osint-lab-cs2.tech`, khởi chạy truy vấn thời gian thực và kiểm tra thẻ `Timeline` để đối chiếu năm khởi tạo tài khoản giữa các nền tảng.
2. Truy tìm hồ sơ liên kết từ số điện thoại chuẩn quốc tế E.164: chọn loại bộ chọn `Phone`, nhập số điện thoại thử nghiệm đúng định dạng quốc tế như `+84901234567`, lọc các mô-đun có trạng thái `found` và xuất báo cáo JSON để lưu vết.
3. Đối chiếu chéo từ tên người dùng trên giao diện đồ thị: chọn loại bộ chọn `Username`, nhập định danh `osint_lab_test` và mở chế độ `Graph` để phát hiện các tài khoản dùng chung ảnh đại diện và tiểu sử.
4. Gửi truy vấn tự động qua API v2 bằng phương thức `POST` định dạng JSON kèm thời gian chờ 60 giây:

```bash
# Truy vấn ánh xạ hồ sơ từ địa chỉ email thử nghiệm qua OSINT Industries API v2
curl -s -X POST "https://api.osint.industries/v2/request" \
  -H "api-key: ${OSINT_INDUSTRIES_API_KEY}" \
  -H "Content-Type: application/json" \
  -d '{"type":"email","query":"researcher@osint-lab-cs2.tech","timeout":60}' | jq .
```

Bảng giải thích các trường cấu hình và bộ lọc kết quả chính:

| Tham số và trường dữ liệu | Chức năng kỹ thuật |
| -- | -- |
| `type` | Xác định kiểu điểm neo đầu vào gồm `email`, `phone`, `username`, `name`, `wallet` |
| `query` | Giá trị định danh cần ánh xạ trên các mô-đun dịch vụ |
| `timeout` | Thời gian chờ tối đa tính bằng giây cho các mô-đun phản hồi chậm, khuyến nghị 60 giây |
| `module` | Tên nền tảng trả về kết quả khớp như `google`, `github`, `gravatar`, `duolingo` |
| `spec_format` | Khối dữ liệu chuẩn hóa gồm tên hiển thị, ảnh đại diện, mã ID, liên kết hồ sơ |
| `timeline` | Dòng thời gian tổng hợp các mốc tạo tài khoản và lần cập nhật cuối cùng |

### 4.4. Ví dụ câu lệnh và đầu ra minh họa

Thực hiện truy vấn đối với hộp thư thử nghiệm thuộc tên miền phòng lab `researcher@osint-lab-cs2.tech` đã đăng ký thử nghiệm trên một số nền tảng công khai. Khi tiến hành đánh giá thật, người dùng thay thế địa chỉ trên bằng hộp thư thử nghiệm hợp pháp thuộc phạm vi kiểm thử của nhóm cùng khóa API cá nhân:

```bash
curl -s -X GET "https://api.osint.industries/v2/request?type=email&query=researcher%40osint-lab-cs2.tech" \
  -H "api-key: ${OSINT_INDUSTRIES_API_KEY}" | jq '.[] | {module, status, username: .spec_format[0].username.value, name: .spec_format[0].name.value}'
```

Đầu ra JSON rút gọn:

```json
{
  "module": "github",
  "status": "found",
  "username": "osint-lab-test",
  "name": "OSINT Lab Researcher"
}
{
  "module": "gravatar",
  "status": "found",
  "username": "osintlabcs2",
  "name": "Lab CS2"
}
{
  "module": "google",
  "status": "found",
  "username": null,
  "name": "OSINT Lab CS2"
}
```

### 4.5. Phân tích kết quả

Dữ liệu đầu ra của OSINT Industries giúp rút ngắn thời gian chuyển hướng điều tra `Pivot`:
- Từ một địa chỉ email ban đầu, hệ thống phát hiện hai tên người dùng mới là `osint-lab-test` trên GitHub và `osintlabcs2` trên Gravatar. Tên người dùng GitHub sẽ được chuyển sang Nhóm 06 về Mã nguồn và Rò rỉ để kiểm tra lịch sử commit và bí mật rò rỉ.
- Ảnh đại diện thu được từ mô-đun `google` và `gravatar` có thể đưa vào Yandex Images và TinEye ở Nhóm 05 để truy tìm các hồ sơ khác dùng chung hình ảnh.
- Mốc thời gian tạo tài khoản giữa các nền tảng giúp xác nhận liệu các hồ sơ có thuộc cùng một chủ thể vận hành trong cùng giai đoạn lịch sử hay không.

### 4.6. Hạn chế và lưu ý đạo đức

- Hạn chế kỹ thuật: Chi phí truy vấn cao khi chạy trên tập mẫu lớn. Một số mô-đun có thể tạm ngừng hoạt động khi nền tảng đích thay đổi cơ chế chống tự động hóa, dẫn đến hiện tượng âm tính giả khi tài khoản thực sự tồn tại nhưng bị bỏ sót. Ngược lại, địa chỉ email tái sử dụng và số điện thoại thu hồi cấp lại cho thuê bao mới có thể tạo ra False Positive nghiêm trọng.
- Lưu ý đạo đức và pháp lý: OSINT Industries truy cập thông tin nhạy cảm mang tính định danh cá nhân cao. Nhóm nghiên cứu chỉ sử dụng trên email và số điện thoại thử nghiệm thuộc quyền sở hữu hợp pháp theo ROE, không thực hiện truy vấn trên người không liên quan và tuân thủ nguyên tắc tối thiểu hóa dữ liệu theo Nghị định 13/2023/NĐ-CP.

## 5. X Advanced Search

### 5.1. Giới thiệu và cơ chế hoạt động

X Advanced Search là hệ thống truy vấn tìm kiếm nâng cao bản địa của nền tảng X. Công cụ khai thác trực tiếp chỉ mục tìm kiếm toàn văn của máy chủ X thông qua các toán tử cú pháp đặc thù kết hợp trong thanh tìm kiếm web. Cơ chế này cho phép lọc bài đăng công khai theo nhiều chiều cùng lúc: tác giả, người được nhắc đến, khoảng thời gian chính xác đến từng ngày, tọa độ địa lý bán kính xác định, ngôn ngữ và ngưỡng tương tác tối thiểu, không cần phụ thuộc vào API trả phí đắt đỏ của nền tảng.

### 5.2. Cài đặt và điều kiện vận hành

Không yêu cầu cài đặt công cụ trên máy cục bộ; truy cập trực tiếp qua trình duyệt tại `https://x.com/search-advanced` và nhập trực tiếp chuỗi toán tử vào thanh tìm kiếm chính tại `https://x.com/explore`.
- Điều kiện vận hành: Nền tảng X yêu cầu đăng nhập bằng một tài khoản hợp lệ để hiển thị kết quả tìm kiếm và cho phép chuyển sang thẻ `Latest`.
- Khuyến nghị sử dụng tài khoản nghiên cứu tách biệt và cấu hình múi giờ trình duyệt về UTC để thống nhất mốc thời gian khi chụp lưu bằng chứng.

### 5.3. Cú pháp cơ bản và tham số quan trọng

Các mẫu truy vấn kết hợp toán tử phổ biến trên thanh tìm kiếm của X theo từng tình huống:

```text
# 1. Tìm bài đăng gốc của tài khoản thử nghiệm nhắc tới tên miền mục tiêu trong quý I năm 2026
from:osint_lab_test "osint-lab-cs2.tech" since:2026-01-01 until:2026-04-01 -filter:retweets

# 2. Kiểm tra tương tác trả lời hai chiều giữa hai tài khoản công khai
(from:osint_lab_test to:osint_lab_partner) OR (from:osint_lab_partner to:osint_lab_test)

# 3. Lọc bài đăng gốc kèm hình ảnh trong bán kính 15 km quanh tọa độ thực nghiệm
from:osint_lab_test geocode:10.8506,106.7719,15km filter:images -filter:retweets

# 4. Tìm bài đăng tiếng Việt chứa liên kết ngoài và đạt tối thiểu 5 lượt thích
"osint-lab-cs2.tech" filter:links lang:vi min_faves:5 -filter:replies
```

Bảng giải thích các toán tử truy vấn quan trọng:

| Toán tử | Chức năng kỹ thuật |
| -- | -- |
| `from:<user>` | Chỉ hiển thị bài đăng do tài khoản `<user>` khởi tạo |
| `to:<user>` | Chỉ hiển thị bài trả lời gửi trực tiếp tới tài khoản `<user>` |
| `since:YYYY-MM-DD` và `until:YYYY-MM-DD` | Giới hạn cửa sổ thời gian bài đăng theo ngày UTC |
| `geocode:<lat>,<lng>,<radius>km` | Tìm bài đăng có gắn tọa độ địa lý trong bán kính xác định |
| `filter:media`, `filter:images`, `filter:links` | Lọc các bài đăng có đính kèm ảnh, video và liên kết ngoài |
| `-filter:retweets` | Loại bỏ bài đăng lại để giữ lại nội dung gốc do tài khoản tự viết |
| `min_faves:<N>` và `min_retweets:<N>` | Lọc các bài đăng đạt ngưỡng tương tác tối thiểu |

### 5.4. Ví dụ câu lệnh và đầu ra minh họa

Thực hiện truy vấn kiểm tra các bài đăng gốc có đính kèm hình ảnh của tài khoản thử nghiệm `osint_lab_test` trong quý I năm 2026 tại khu vực Thủ Đức. Khi triển khai thực nghiệm, người dùng thay `osint_lab_test` bằng tài khoản thử nghiệm hợp pháp và khu vực tọa độ thuộc phạm vi kiểm thử của nhóm để ghi nhận kết quả hiển thị kèm ảnh chụp màn hình:

```text
from:osint_lab_test geocode:10.8506,106.7719,15km since:2026-01-01 until:2026-03-31 filter:images -filter:retweets
```

Kết quả hiển thị chuẩn hóa trên thẻ `Latest`:

```text
[1] @osint_lab_test | 2026-03-14 08:20 UTC
    Noi dung: "Hoan tat thu nghiem thu thap anh mau tai khu vuc khu cong nghe cao #osintlab"
    Dinh kem: 1 anh (pic.x.com/LabTestImg01) | Tuong tac: 3 likes, 1 reply
    Lien ket: https://x.com/osint_lab_test/status/1900451234567890123

[2] @osint_lab_test | 2026-02-21 02:11 UTC
    Noi dung: "Kiem tra ket noi trang thu nghiem osint-lab-cs2.tech"
    Dinh kem: 1 anh (pic.x.com/LabTestImg02) | Tuong tac: 2 likes, 0 replies
    Lien ket: https://x.com/osint_lab_test/status/1892765432109876543
```

### 5.5. Phân tích kết quả

Kết hợp các toán tử `from:`, `to:`, `since:`, `until:` và `geocode:` cho phép tái dựng dòng thời gian hoạt động và mạng lưới giao tiếp của mục tiêu:
- Truy vấn cặp toán tử `from:A to:B` giúp xác định mức độ tương tác hai chiều giữa hai tài khoản công khai, qua đó nhận diện nhóm cộng tác và tài khoản phụ.
- Ảnh đính kèm thu được từ `filter:images` có thể tải ở độ phân giải gốc bằng tham số `?format=jpg&name=orig` để phục vụ phân tích địa lý GEOINT ở Nhóm 05.
- Liên kết ngoài từ `filter:links` thường dẫn về blog cá nhân, kho mã nguồn GitHub và trang đích hạ tầng, giúp kết nối sang Nhóm 06 và nhóm trinh sát hạ tầng.

### 5.6. Hạn chế và lưu ý đạo đức

- Hạn chế kỹ thuật: Tỷ lệ bài đăng bật gắn thẻ tọa độ địa lý chính xác trên X rất thấp, do đó toán tử `geocode:` dễ bỏ sót phần lớn bài đăng tại khu vực mục tiêu. Ngoài ra, X áp dụng giới hạn số lượt đọc bài mỗi ngày đối với tài khoản miễn phí và có thể ẩn một số bài đăng cũ trong chỉ mục tìm kiếm khi không dùng bộ lọc thời gian hẹp.
- Lưu ý đạo đức và pháp lý: Không sử dụng trình cào dữ liệu tự động trái với điều khoản dịch vụ ToS của X để tránh vi phạm chính sách nền tảng và bị khóa tài khoản. Trong phạm vi nghiên cứu học thuật, chỉ truy vấn trên tài khoản thử nghiệm và dữ liệu công khai thuộc phạm vi ROE, đồng thời che mờ định danh người bình luận không liên quan khi đưa vào báo cáo theo Nghị định 13/2023/NĐ-CP.
