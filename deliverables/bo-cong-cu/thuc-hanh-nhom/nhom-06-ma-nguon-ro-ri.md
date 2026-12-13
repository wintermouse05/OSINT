# Nhóm 06: Mã nguồn và Rò rỉ

Nhóm công cụ mã nguồn và rò rỉ dữ liệu tập trung phát hiện thông tin nhạy cảm bị lộ công khai trong kho lưu trữ mã nguồn, lịch sử commit Git và các tập dữ liệu rò rỉ đã được lập chỉ mục. Trong quy trình OSINT an ninh mạng, nhóm này giúp đánh giá trực tiếp bề mặt rò rỉ khóa API, thông tin đăng nhập, chuỗi cấu hình nội bộ và xác định các tài khoản email thuộc tên miền mục tiêu từng xuất hiện trong sự cố rò rỉ dữ liệu.

## 1. Bảng so sánh tổng quan

| Công cụ | Loại hình vận hành | Phạm vi quét dữ liệu | Cơ chế phát hiện chính | Điểm mạnh nổi bật |
| -- | -- | -- | -- | -- |
| Gitleaks | CLI viết bằng Go | Kho Git cục bộ, toàn bộ lịch sử commit, thư mục tệp | Biểu thức chính quy kết hợp đo độ hỗn loạn Shannon entropy | Tốc độ quét nhanh, dễ tích hợp CI/CD và tùy biến luật TOML |
| TruffleHog | CLI viết bằng Go | Kho Git, GitHub, GitLab, S3, Docker, hệ thống tệp | Hơn 800 bộ phát hiện kèm cơ chế xác thực sống | Giảm mạnh False Positive nhờ kiểm tra khóa còn hiệu lực |
| GitHub Dorking | Truy vấn Web bản địa | Toàn bộ mã nguồn, commit, issue công khai trên GitHub | Toán tử tìm kiếm cấu trúc kết hợp lọc tên miền, đường dẫn, ngôn ngữ | Phát hiện nhanh cấu hình rò rỉ trên các kho lưu trữ công khai GitHub |
| Grep.app | Nền tảng Web | Hơn 500.000 kho Git công khai được lập chỉ mục sẵn | Tìm kiếm toàn văn và biểu thức chính quy tốc độ tức thời | Rà soát tức thì chuỗi ký tự và tên miền xuất hiện trong dự án mã nguồn mở |
| HaveIBeenPwned | Nền tảng Web và REST API | Cơ sở dữ liệu các vụ rò rỉ dữ liệu lớn và bản dán văn bản | Tra cứu khớp địa chỉ email, tên miền và mô hình k-anonymity cho mật khẩu | Đánh giá lịch sử phơi nhiễm tài khoản an toàn, không lưu trữ mật khẩu thô |

## 2. Gitleaks

### 2.1. Giới thiệu và cơ chế hoạt động

Gitleaks là công cụ mã nguồn mở viết bằng ngôn ngữ Go dùng để phát hiện bí mật mã hóa cứng như khóa API, khóa riêng SSH, `token` xác thực và mật khẩu trong kho mã nguồn Git. Công cụ duyệt qua toàn bộ cây lịch sử commit bao gồm cả những tệp đã bị xóa ở các bản cập nhật sau nhưng vẫn còn lưu trong đối tượng Git, áp dụng bộ quy tắc biểu thức chính quy đi kèm ngưỡng đo độ hỗn loạn thông tin Shannon entropy và danh sách từ khóa định danh để khoanh vùng chuỗi bí mật tiềm năng.

### 2.2. Cài đặt và điều kiện vận hành

Cài đặt trực tiếp trên Kali Linux từ kho gói chính thức:

```bash
sudo apt update && sudo apt install -y gitleaks
gitleaks version
```

Điều kiện vận hành:
- Không yêu cầu kết nối Internet và không cần khóa API khi quét kho mã nguồn cục bộ, bảo đảm dữ liệu nhạy cảm không rời khỏi máy trạm phân tích.
- Yêu cầu quyền đọc đối với thư mục kho Git mục tiêu `./repo-thu-nghiem`.

### 2.3. Cú pháp cơ bản và tham số quan trọng

Các tình huống quét mã nguồn phổ biến với Gitleaks trên dòng lệnh:

```bash
# 1. Quét toàn bộ lịch sử commit của kho Git cục bộ và xuất báo cáo JSON có che mờ bí mật
gitleaks detect --source=./repo-thu-nghiem --report-format=json --report-path=./gitleaks-report.json --redact

# 2. Quét trực tiếp thư mục tệp thông thường không chứa lịch sử Git và hiển thị nhật ký tiến trình
gitleaks detect --source=./thu-muc-cau-hinh --no-git --verbose --redact

# 3. Giới hạn phạm vi quét trong 50 commit gần nhất trên tất cả các nhánh bằng tham số log Git
gitleaks detect --source=./repo-thu-nghiem --log-opts="--all -n 50" --redact

# 4. Nạp tệp quy tắc tùy chỉnh TOML và xuất báo cáo chuẩn SARIF phục vụ tích hợp CI/CD
gitleaks detect --source=./repo-thu-nghiem --config=./custom-rules.toml --report-format=sarif --report-path=./gitleaks.sarif --redact

# 5. Kiểm tra nhanh các thay đổi đang staged trước khi thực hiện commit mã nguồn
gitleaks protect --staged --redact --verbose
```

Bảng giải thích các tham số chính:

| Tham số | Chức năng kỹ thuật |
| -- | -- |
| `detect` | Quét toàn bộ lịch sử Git của kho nguồn, khác với chế độ `protect` chỉ kiểm tra thay đổi chưa commit |
| `--source=<path>` | Đường dẫn tới kho Git và thư mục tệp cần kiểm tra |
| `--no-git` | Quét như thư mục tệp thông thường khi không có thư mục `.git` |
| `--log-opts="<opts>"` | Truyền tùy chọn lọc nhánh và phạm vi commit trực tiếp cho lệnh `git log` |
| `--report-format=<fmt>` | Định dạng tệp báo cáo đầu ra gồm `json`, `csv`, `sarif` |
| `--report-path=<file>` | Đường dẫn lưu tệp báo cáo kết quả |
| `--redact` | Che mờ chuỗi bí mật trong báo cáo đầu ra nhằm bảo đảm an toàn khi lưu trữ và chia sẻ |
| `--config=<file.toml>` | Nạp tệp luật tùy chỉnh để thêm mẫu nội bộ và loại trừ tệp kiểm thử |

### 2.4. Ví dụ câu lệnh và đầu ra minh họa

Thực hiện quét lịch sử Git trên kho mã nguồn thử nghiệm `./repo-thu-nghiem` có chứa tệp cấu hình mẫu nhúng chuỗi giả định mang định dạng khóa AWS. Khi vận hành chính thức, người dùng thay `./repo-thu-nghiem` bằng đường dẫn tới kho mã nguồn thử nghiệm hợp pháp thuộc phạm vi kiểm thử của nhóm để thu nhận báo cáo JSON chuẩn:

```bash
gitleaks detect --source=./repo-thu-nghiem --report-format=json --report-path=./gitleaks-report.json --redact
```

Đầu ra nhật ký dòng lệnh và trích đoạn tệp `gitleaks-report.json`:

```text
    ○
    │╲
    │ ○
    ○ ░
    ░    gitleaks

INF 3 commits scanned.
INF scan completed in 18ms
WRN leaks found: 1
```

```json
[
  {
    "Description": "Identified a pattern that may indicate AWS credentials",
    "StartLine": 2,
    "EndLine": 2,
    "File": "config/.env.example",
    "Secret": "REDACTED",
    "RuleID": "aws-access-token",
    "Entropy": 3.8412,
    "Commit": "a1b2c3d4e5f678901234567890abcdef12345678",
    "Author": "osint_lab_test",
    "Email": "researcher@osint-lab-cs2.tech",
    "Date": "2026-03-15T10:12:00Z"
  }
]
```

Kết quả đo kiểm thực nghiệm và độ chính xác của công cụ được ghi nhận tại [danh-gia-15-cong-cu.md](../danh-gia-15-cong-cu.md).

### 2.5. Phân tích kết quả

Báo cáo JSON của Gitleaks cung cấp đầy đủ thông tin để đánh giá mức độ rủi ro và xác định nguồn gốc phát sinh:
- Trường `Commit` và `File` chỉ rõ bản ghi lịch sử chứa bí mật, giúp xác định bí mật hiện vẫn nằm trên nhánh chính hay đã bị xóa nhưng còn tồn đọng trong lịch sử Git.
- Trường `Author` và `Email` hé lộ danh tính lập trình viên đã đẩy chuỗi bí mật lên kho, tạo điểm neo để kiểm tra chéo các kho khác và đối chiếu rò rỉ email qua HaveIBeenPwned.
- Cần đối chiếu thủ công để loại bỏ False Positive như khóa mẫu trong tệp `.env.example` và tệp kiểm thử đơn vị.

### 2.6. Hạn chế và lưu ý đạo đức

- Hạn chế kỹ thuật: Gitleaks không tự động xác thực xem khóa phát hiện được có còn hoạt động trên hệ thống đích hay không, dẫn đến tỷ lệ False Positive nhất định với các chuỗi ngẫu nhiên có entropy cao như mã `hash SHA-256` và chuỗi kiểm thử. Ngoài ra, Gitleaks trả về mã thoát `1` khi phát hiện bí mật, nên các kịch bản tự động cần phân biệt mã thoát này với lỗi thực thi thật sự.
- Lưu ý đạo đức và pháp lý: Khi quét mã nguồn công khai trong phạm vi ROE, luôn sử dụng cờ `--redact` khi lưu báo cáo. Không sử dụng bí mật phát hiện được để thử đăng nhập trái phép; nếu phát hiện khóa thật trong kiểm thử được ủy quyền, cần báo cáo ngay cho đơn vị quản trị để thu hồi và tuân thủ Nghị định 13/2023/NĐ-CP đối với thông tin email cá nhân trong `log` Git.

## 3. TruffleHog

### 3.1. Giới thiệu và cơ chế hoạt động

TruffleHog là công cụ tìm kiếm thông tin xác thực rò rỉ viết bằng ngôn ngữ Go, nổi bật với quy trình phát hiện hai giai đoạn: nhận diện mẫu bằng hơn 800 bộ phân tích chuyên biệt và tự động xác thực trạng thái hoạt động của khóa tìm được thông qua các điểm cuối API chỉ đọc an toàn của nhà cung cấp dịch vụ như AWS STS, GitHub API và Slack Auth Test. Công cụ hỗ trợ quét đa nguồn gồm kho Git cục bộ, toàn bộ tổ chức GitHub, GitLab, thùng lưu trữ S3, ảnh Docker và hệ thống tệp.

### 3.2. Cài đặt và điều kiện vận hành

Cài đặt TruffleHog trên Kali Linux từ mã nguồn phát hành chính thức:

```bash
curl -sSfL https://raw.githubusercontent.com/trufflesecurity/trufflehog/main/scripts/install.sh | sudo sh -s -- -b /usr/local/bin
trufflehog --version
```

Điều kiện vận hành:
- Cần kết nối Internet khi bật chế độ xác thực sống `verification`; trong trường hợp giữ chế độ quét thụ động thuần túy không gửi yêu cầu ra máy chủ bên thứ ba, dùng tham số `--no-verification`.
- Khi quét nhiều kho trên GitHub, cần truyền `GITHUB_TOKEN` hợp lệ qua biến môi trường để tránh giới hạn tốc độ API.

### 3.3. Cú pháp cơ bản và tham số quan trọng

Các tình huống quét đa nguồn phổ biến với TruffleHog trên dòng lệnh:

```bash
# 1. Quét thụ động kho Git cục bộ không gửi yêu cầu xác thực ra ngoài và xuất JSONL
trufflehog git file://./repo-thu-nghiem --no-verification --json

# 2. Quét thư mục hệ thống tệp cục bộ kết hợp tệp loại trừ các thư mục thư viện phụ thuộc
trufflehog filesystem ./src-thu-nghiem --no-verification --exclude-paths=./exclude.txt --json

# 3. Quét kho GitHub thuộc phạm vi ủy quyền và chỉ giữ lại các bí mật còn hiệu lực hoạt động
trufflehog github --repo=https://github.com/osint-lab-test/lab-infra-demo --results=verified --json

# 4. Quét ảnh Docker cục bộ ở chế độ thụ động và điều chỉnh 4 luồng xử lý song song
trufflehog docker --image=osint-lab/demo-app:latest --no-verification --concurrency=4 --json

# 5. Quét toàn bộ tổ chức GitLab thử nghiệm và lưu luồng NDJSON ra tệp để phân tích bằng jq
trufflehog gitlab --token="${GITLAB_TOKEN}" --no-verification --json > trufflehog_gitlab.jsonl
```

Bảng giải thích các tham số chính:

| Tham số | Chức năng kỹ thuật |
| -- | -- |
| `git`, `github`, `filesystem`, `s3` | Chọn loại nguồn dữ liệu mục tiêu cần quét |
| `--only-verified` | Chỉ hiển thị các bí mật đã được xác nhận còn hiệu lực hoạt động nhằm giảm nhiễu |
| `--results=<types>` | Lọc nhóm kết quả đầu ra theo trạng thái `verified`, `unverified` và `unknown` |
| `--no-verification` | Tắt chế độ gửi yêu cầu kiểm tra khóa tới máy chủ bên thứ ba |
| `--json` | Xuất kết quả dạng NDJSON để xử lý tự động bằng `jq` |
| `--concurrency=<N>` | Điều chỉnh số luồng quét song song phù hợp tài nguyên máy trạm |
| `--exclude-paths=<file>` | Loại trừ các thư mục không cần quét như `node_modules`, `vendor` |

### 3.4. Ví dụ câu lệnh và đầu ra minh họa

Thực thi TruffleHog trên kho mã nguồn thử nghiệm `./repo-thu-nghiem` với cờ `--no-verification` để không phát sinh lưu lượng mạng ngoài ý muốn. Khi triển khai kiểm thử, người dùng thay `./repo-thu-nghiem` bằng kho mã nguồn thử nghiệm hợp pháp thuộc phạm vi kiểm thử của nhóm để thu nhận dữ liệu JSONL chuẩn xác:

```bash
trufflehog git file://./repo-thu-nghiem --no-verification --json | jq '{DetectorName, Verified, File: .SourceMetadata.Data.Git.file, Commit: .SourceMetadata.Data.Git.commit, Email: .SourceMetadata.Data.Git.email}'
```

Đầu ra JSONL rút gọn:

```json
{
  "DetectorName": "AWS",
  "Verified": false,
  "File": "config/.env.example",
  "Commit": "a1b2c3d4e5f678901234567890abcdef12345678",
  "Email": "researcher@osint-lab-cs2.tech"
}
```

Kết quả đo kiểm thực nghiệm và độ chính xác của công cụ được ghi nhận tại [danh-gia-15-cong-cu.md](../danh-gia-15-cong-cu.md).

### 3.5. Phân tích kết quả

TruffleHog bổ trợ trực tiếp cho Gitleaks trong bước phân loại ưu tiên xử lý sự cố:
- Trường `DetectorName` phân loại rõ dịch vụ liên quan như AWS, GitHub, Stripe và Postgres, giúp đánh giá nhanh phạm vi ảnh hưởng nếu khóa bị khai thác.
- Trường `Verified` phân biệt giữa khóa mẫu vô hiệu có giá trị `false` với thông tin xác thực đang hoạt động mang giá trị `true` khi chạy trong phạm vi kiểm thử bảo mật có ủy quyền.
- Metadata trong `SourceMetadata.Data.Git` liên kết trực tiếp mã commit với địa chỉ email người thực hiện, hỗ trợ tổng hợp hồ sơ phơi nhiễm của tổ chức.

### 3.6. Hạn chế và lưu ý đạo đức

- Hạn chế kỹ thuật: Chế độ xác thực sống mặc định sẽ gửi yêu cầu HTTPS tới nhà cung cấp dịch vụ bằng khóa tìm thấy; điều này tạo ra dấu vết `log` truy cập trên hệ thống đích và có thể kích hoạt cảnh báo an ninh SOC nếu chạy ngoài phạm vi cho phép.
- Lưu ý đạo đức và pháp lý: Trong điều tra OSINT thụ động và môi trường học thuật, luôn sử dụng cờ `--no-verification` trừ khi có văn bản ủy quyền kiểm thử xâm nhập trong ROE cho phép xác thực khóa. Mọi dữ liệu email và mã nguồn cá nhân thu thập được đều chịu sự điều chỉnh của Nghị định 13/2023/NĐ-CP.

## 4. GitHub Dorking

### 4.1. Giới thiệu và cơ chế hoạt động

GitHub Dorking là kỹ thuật khai thác công cụ tìm kiếm mã nguồn bản địa của GitHub thông qua các toán tử cú pháp nâng cao để phát hiện tệp cấu hình, tên miền nội bộ, khóa bí mật và đường dẫn API bị lập trình viên vô tình công khai. Từ năm 2023, GitHub nâng cấp công cụ tìm kiếm mã nguồn lên kiến trúc Blackbird viết bằng Rust, hỗ trợ tìm kiếm biểu thức chính quy `/regex/` trực tiếp trên toàn bộ chỉ mục mã nguồn công khai với độ trễ thấp.

### 4.2. Cài đặt và điều kiện vận hành

Truy cập trực tiếp qua trình duyệt web tại `https://github.com/search` ở mục `Code` và hỗ trợ gọi qua GitHub CLI bằng lệnh `gh search code` trên Kali Linux.
- Yêu cầu đăng nhập bằng tài khoản GitHub hợp lệ vì bộ lọc tìm kiếm `Code` không khả dụng với khách vãng lai chưa đăng nhập.
- GitHub áp dụng cơ chế `rate-limit` theo phút đối với cả giao diện web lẫn API.

### 4.3. Cú pháp cơ bản và tham số quan trọng

Các mẫu truy vấn trực tiếp trên thanh tìm kiếm GitHub theo bốn tình huống rà soát:

```text
# 1. Tìm tên miền thử nghiệm xuất hiện trong tệp cấu hình YAML và loại trừ kho sao chép
"osint-lab-cs2.tech" path:*.yml NOT is:fork

# 2. Rà soát tệp môi trường chứa từ khóa cấu hình trong phạm vi một tổ chức mục tiêu
org:osint-lab-test (path:.env OR path:*.env.example) content:"API_"

# 3. Tìm chuỗi khớp biểu thức chính quy token Bearer trong thư mục cấu hình bằng Blackbird
org:osint-lab-test /Bearer\s+[A-Za-z0-9._-]+/ path:config/ NOT is:fork

# 4. Lọc tệp cấu hình triển khai và mã nguồn Python chứa tên miền nội bộ
"osint-lab-cs2.tech" (path:docker-compose.yml OR language:Python) NOT is:fork
```

Bảng giải thích các toán tử tìm kiếm quan trọng:

| Toán tử | Chức năng kỹ thuật |
| -- | -- |
| `org:<name>` và `user:<name>` | Giới hạn phạm vi tìm kiếm trong một tổ chức và tài khoản cụ thể |
| `path:<pattern>` | Lọc theo tên tệp và đường dẫn thư mục như `path:*.env`, `path:docker-compose.yml` |
| `language:<lang>` | Giới hạn theo ngôn ngữ lập trình như `YAML`, `JSON`, `Python`, `Shell` |
| `/regex/` | Tìm kiếm chuỗi khớp biểu thức chính quy ngay trên công cụ Blackbird |
| `NOT is:fork` | Loại bỏ các kho sao chép `fork` nhằm giảm kết quả trùng lặp |
| `content:<keyword>` | Tìm kiếm chính xác trong nội dung tệp thay vì tên tệp |

### 4.4. Ví dụ câu lệnh và đầu ra minh họa

Thực hiện truy vấn trên mục tiêu thử nghiệm hợp pháp `osint-lab-cs2.tech` để kiểm tra sự xuất hiện trong các tệp cấu hình YAML công khai. Khi triển khai kiểm thử, người dùng thay `"osint-lab-cs2.tech"` bằng tên miền và tên tổ chức thuộc kho mã nguồn công khai hợp pháp nằm trong phạm vi kiểm thử của nhóm:

```text
"osint-lab-cs2.tech" path:*.yml NOT is:fork
```

Kết quả hiển thị chuẩn hóa từ mục `Code`:

```text
Repository: osint-lab-test/lab-infra-demo
File: deploy/docker-compose.yml (Line 12-15)
  12:   environment:
  13:     - APP_DOMAIN=osint-lab-cs2.tech
  14:     - API_BASE_URL=https://api.osint-lab-cs2.tech/v1
  15:     - LOG_LEVEL=debug
```

### 4.5. Phân tích kết quả

GitHub Dorking thường phát hiện những tài sản hạ tầng không xuất hiện trong các truy vấn DNS thông thường:
- Dòng cấu hình `API_BASE_URL=https://api.osint-lab-cs2.tech/v1` hé lộ thêm `subdomain` `api.osint-lab-cs2.tech` và đường dẫn điểm cuối API, tạo đầu vào trực tiếp để đối chiếu lại với nhóm trinh sát hạ tầng.
- Tham số `LOG_LEVEL=debug` cho thấy dấu hiệu cấu hình môi trường phát triển đã bị đẩy lên kho công khai.
- Tên tài khoản sở hữu kho `osint-lab-test` giúp mở rộng rà soát sang các kho lưu trữ công khai khác của cùng lập trình viên.

### 4.6. Hạn chế và lưu ý đạo đức

- Hạn chế kỹ thuật: GitHub giới hạn chỉ mục tìm kiếm `Code` đối với các tệp có dung lượng lớn hơn 384 KB và chỉ lập chỉ mục nhánh mặc định `default branch`, do đó các chuỗi nhạy cảm nằm trong lịch sử commit cũ và nhánh phụ sẽ không hiện ra qua GitHub Dorking mà phải tải kho về quét bằng Gitleaks và TruffleHog.
- Lưu ý đạo đức và pháp lý: Chỉ tìm kiếm thông tin liên quan đến tên miền và tổ chức nằm trong phạm vi ROE. Không sử dụng bất kỳ thông tin xác thực nào tìm thấy trên kho công khai để truy cập trái phép hệ thống; thực hiện thông báo lỗ hổng có trách nhiệm theo quy định pháp luật và bảo vệ dữ liệu cá nhân theo Nghị định 13/2023/NĐ-CP.

## 5. Grep.app

### 5.1. Giới thiệu và cơ chế hoạt động

Grep.app là công cụ tìm kiếm mã nguồn tốc độ cao hoạt động trên chỉ mục hơn nửa triệu kho Git công khai phổ biến, chủ yếu tổng hợp từ GitHub. Khác với GitHub Search thường yêu cầu đăng nhập và áp đặt giới hạn tốc độ chặt chẽ, Grep.app lập chỉ mục sẵn mã nguồn theo cấu trúc tìm kiếm toàn văn kết hợp hỗ trợ biểu thức chính quy, phân biệt chữ hoa chữ thường và lọc theo ngôn ngữ lập trình, trả về kết quả gần như tức thời ngay khi người dùng nhập chuỗi truy vấn.

### 5.2. Cài đặt và điều kiện vận hành

Truy cập trực tiếp qua trình duyệt web tại `https://grep.app/`.
- Miễn phí sử dụng, không cần cài đặt phần mềm cục bộ và không yêu cầu tài khoản đăng nhập.
- Hỗ trợ tra cứu nhanh các chuỗi ký tự cố định, tên miền, đoạn mã lỗi và mẫu cấu hình phổ biến.

### 5.3. Cú pháp cơ bản và tham số quan trọng

Các mẫu truy vấn URL trên Grep.app tương ứng với bốn tình huống rà soát nhanh:

```text
# 1. Tìm kiếm chuỗi tên miền thử nghiệm trong các tệp định dạng JSON
https://grep.app/search?q=osint-lab-cs2.tech&filter[lang][0]=JSON

# 2. Tìm điểm cuối API staging bằng biểu thức chính quy có phân biệt chữ hoa và thường
https://grep.app/search?q=staging-api%5C.osint-lab-cs2%5C.tech&regexp=true&case=true

# 3. Khớp nguyên từ tên miền mục tiêu trong các tệp cấu hình thuộc thư mục deploy
https://grep.app/search?q=osint-lab-cs2.tech&words=true&filter[path][0]=deploy/

# 4. Rà soát biến môi trường API_BASE_URL trong mã nguồn Python thuộc một kho chỉ định
https://grep.app/search?q=API_BASE_URL&filter[lang][0]=Python&filter[repo][0]=osint-lab-test/lab-web-client
```

Bảng giải thích các tham số truy vấn URL của Grep.app:

| Tham số URL | Chức năng kỹ thuật |
| -- | -- |
| `q` | Chuỗi tìm kiếm và biểu thức chính quy mục tiêu đã mã hóa URL |
| `case=true` | Bật chế độ phân biệt chữ hoa và chữ thường tương ứng nút `Aa` |
| `regexp=true` | Kích hoạt chế độ xử lý truy vấn như biểu thức chính quy tương ứng nút `.*` |
| `words=true` | Chỉ khớp nguyên từ độc lập tương ứng nút `ab`, tránh nhiễu chuỗi con |
| `filter[lang][0]` | Lọc kết quả theo ngôn ngữ lập trình cụ thể |
| `filter[path][0]` | Lọc theo đường dẫn thư mục và phần mở rộng tệp |
| `filter[repo][0]` | Giới hạn phạm vi tìm kiếm trong một kho lưu trữ công khai xác định |

### 5.4. Ví dụ câu lệnh và đầu ra minh họa

Thực hiện truy vấn chuỗi tên miền thử nghiệm `osint-lab-cs2.tech` kết hợp lọc theo ngôn ngữ `JSON` trên Grep.app. Khi thực hành đánh giá, người dùng thay `osint-lab-cs2.tech` bằng tên miền thử nghiệm thuộc phạm vi kiểm thử hợp pháp của nhóm để kiểm chứng danh sách tệp xuất hiện trên chỉ mục công khai:

```text
URL truy van: https://grep.app/search?q=osint-lab-cs2.tech&filter[lang][0]=JSON
Ket qua tra ve (2 tep khop trong 0.08 giay):
  [1] osint-lab-test/lab-web-client — package.json
      "homepage": "https://osint-lab-cs2.tech"
  [2] osint-lab-test/lab-web-client — config/endpoints.json
      "staging_api": "https://staging-api.osint-lab-cs2.tech"
```

### 5.5. Phân tích kết quả

Grep.app phù hợp cho giai đoạn rà soát nhanh trước khi đi sâu vào GitHub Dorking:
- Tốc độ phản hồi dưới 1 giây giúp thử nghiệm nhanh nhiều biến thể từ khóa gồm tên dự án, tên miền phụ và mã định danh thư viện nội bộ mà không gặp rào cản đăng nhập.
- Việc phát hiện tệp `config/endpoints.json` chứa địa chỉ `staging-api.osint-lab-cs2.tech` bổ sung thêm mục tiêu kiểm tra cấu hình SSL/TLS và `HTTP header` ở nhóm trinh sát hạ tầng.

### 5.6. Hạn chế và lưu ý đạo đức

- Hạn chế kỹ thuật: Chỉ mục của Grep.app chỉ bao phủ khoảng 500.000 kho công khai lớn và phổ biến, không đầy đủ bằng toàn bộ cơ sở dữ liệu của GitHub; do đó các kho mới tạo và kho nhỏ ít lượt đánh dấu `star` thường không xuất hiện trong kết quả.
- Lưu ý đạo đức và pháp lý: Chỉ sử dụng dữ liệu mã nguồn công khai trong phạm vi ROE để đánh giá bề mặt tấn công thụ động. Không khai thác lỗ hổng và thông tin cấu hình nội bộ ngoài phạm vi được ủy quyền, tuân thủ Nghị định 13/2023/NĐ-CP khi xử lý dữ liệu liên quan đến danh tính lập trình viên.

## 6. HaveIBeenPwned

### 6.1. Giới thiệu và cơ chế hoạt động

HaveIBeenPwned, thường gọi là HIBP, là nền tảng tra cứu lịch sử phơi nhiễm dữ liệu rò rỉ uy tín do chuyên gia an ninh mạng Troy Hunt vận hành. Hệ thống tổng hợp và chuẩn hóa danh sách địa chỉ email, tên miền và dấu vết tài khoản xuất hiện trong hàng trăm vụ rò rỉ dữ liệu công khai lớn cùng các bản dán văn bản công khai. Đối với dịch vụ kiểm tra mật khẩu Pwned Passwords, HIBP áp dụng mô hình ẩn danh k-anonymity: máy khách chỉ gửi 5 ký tự đầu tiên của mã băm SHA-1 mật khẩu lên máy chủ, sau đó tự đối chiếu phần hậu tố cục bộ, bảo đảm mật khẩu gốc không bao giờ rời khỏi máy trạm.

### 6.2. Cài đặt và điều kiện vận hành

Truy cập trực tiếp qua trình duyệt web tại `https://haveibeenpwned.com/` để tra cứu thủ công miễn phí từng địa chỉ email.
- Để tự động hóa tra cứu qua REST API v3 trên Kali Linux, cần đăng ký khóa `hibp-api-key` trả phí theo gói thuê bao hàng tháng và nạp vào biến môi trường `HIBP_API_KEY`.
- Dịch vụ `Domain Search` phục vụ tra cứu toàn bộ tài khoản bị lộ thuộc một tên miền như `osint-lab-cs2.tech` yêu cầu chủ sở hữu xác minh quyền kiểm soát tên miền thông qua `DNS record` loại TXT và tệp xác thực trên máy chủ web.

### 6.3. Cú pháp cơ bản và tham số quan trọng

Các tình huống truy vấn phổ biến qua HaveIBeenPwned API v3 và dịch vụ Pwned Passwords trên dòng lệnh:

```bash
# 1. Tra cứu đầy đủ thông tin các vụ rò rỉ liên quan đến một địa chỉ email thử nghiệm
curl -s -H "hibp-api-key: ${HIBP_API_KEY}" -H "user-agent: OSINT-Lab-Study" \
  "https://haveibeenpwned.com/api/v3/breachedaccount/researcher%40osint-lab-cs2.tech?truncateResponse=false" | jq .

# 2. Kiểm tra nhanh danh sách tên các vụ rò rỉ ở chế độ rút gọn để tiết kiệm băng thông
curl -s -H "hibp-api-key: ${HIBP_API_KEY}" -H "user-agent: OSINT-Lab-Study" \
  "https://haveibeenpwned.com/api/v3/breachedaccount/researcher%40osint-lab-cs2.tech?truncateResponse=true" | jq .

# 3. Lọc sự cố rò rỉ của tài khoản theo một tên miền dịch vụ cụ thể
curl -s -H "hibp-api-key: ${HIBP_API_KEY}" -H "user-agent: OSINT-Lab-Study" \
  "https://haveibeenpwned.com/api/v3/breachedaccount/researcher%40osint-lab-cs2.tech?domain=adobe.com&truncateResponse=false" | jq .

# 4. Kiểm tra địa chỉ email có xuất hiện trong các bản dán văn bản công khai
curl -s -H "hibp-api-key: ${HIBP_API_KEY}" -H "user-agent: OSINT-Lab-Study" \
  "https://haveibeenpwned.com/api/v3/pasteaccount/researcher%40osint-lab-cs2.tech" | jq .

# 5. Kiểm tra mật khẩu thử nghiệm theo mô hình k-anonymity bằng 5 ký tự đầu mã băm SHA-1
SHA1_FULL=$(printf '%s' 'LabTestPass2026!' | sha1sum | awk '{print toupper($1)}')
curl -s "https://api.pwnedpasswords.com/range/${SHA1_FULL:0:5}" | grep -i "${SHA1_FULL:5}"
```

Bảng giải thích các tham số và tiêu đề HTTP quan trọng:

| Tham số và tiêu đề | Chức năng kỹ thuật |
| -- | -- |
| `hibp-api-key` | Khóa xác thực REST API v3 truyền trong `HTTP header` |
| `user-agent` | Chuỗi định danh ứng dụng gọi API nhằm tránh bị từ chối với mã lỗi 403 |
| `truncateResponse=false` | Trả về đầy đủ thông tin từng sự cố rò rỉ thay vì chỉ trả về tên sự cố |
| `includeUnverified=true` | Bao gồm cả các vụ rò rỉ chưa được xác minh đầy đủ nguồn gốc |
| `domain=<domain>` | Lọc các vụ rò rỉ có liên quan đến một tên miền dịch vụ cụ thể |

### 6.4. Ví dụ câu lệnh và đầu ra minh họa

Thực hiện truy vấn kiểm tra trên địa chỉ email thử nghiệm `researcher@osint-lab-cs2.tech` nhằm minh họa cấu trúc phản hồi tiêu chuẩn của HIBP API v3. Khi vận hành thực nghiệm, người dùng thay `researcher%40osint-lab-cs2.tech` bằng hộp thư thử nghiệm hợp pháp thuộc phạm vi kiểm thử của nhóm kèm khóa API hợp lệ để thu nhận kết quả tra cứu thật:

```bash
curl -s -H "hibp-api-key: ${HIBP_API_KEY}" -H "user-agent: OSINT-Lab-CS2" \
  "https://haveibeenpwned.com/api/v3/breachedaccount/researcher%40osint-lab-cs2.tech?truncateResponse=false" | jq '.[] | {Name, BreachDate, DataClasses, IsVerified}'
```

Đầu ra JSON rút gọn:

```json
{
  "Name": "ExampleForumBreach2024",
  "BreachDate": "2024-08-19",
  "DataClasses": [
    "Email addresses",
    "Passwords",
    "Usernames"
  ],
  "IsVerified": true
}
```

### 6.5. Phân tích kết quả

Thông tin từ HaveIBeenPwned hỗ trợ đánh giá rủi ro tài khoản theo hướng phòng thủ mà không cần tiếp cận dữ liệu rò rỉ thô:
- Trường `BreachDate` cho biết thời điểm xảy ra sự cố, giúp đánh giá xem người dùng đã từng đổi mật khẩu sau mốc thời gian này hay chưa.
- Trường `DataClasses` chỉ rõ loại trường dữ liệu bị lộ như email, mật khẩu băm, tên người dùng và số điện thoại. Nếu xuất hiện đồng thời `Passwords` cùng `Usernames`, rủi ro tấn công nhồi thông tin đăng nhập lên các dịch vụ khác ở Nhóm 04 sẽ tăng cao.
- Trường `IsVerified` giúp phân loại độ tin cậy của sự cố trước khi đưa vào báo cáo đánh giá rủi ro cho quản trị viên tên miền `osint-lab-cs2.tech`.

### 6.6. Hạn chế và lưu ý đạo đức

- Hạn chế kỹ thuật: HIBP cố tình không cung cấp mật khẩu thô và dữ liệu rò rỉ gốc nhằm ngăn chặn hành vi lạm dụng; ngoài ra, các vụ rò rỉ nhạy cảm chỉ được trả về khi chủ sở hữu tên miền đã xác minh quyền kiểm soát. Các gói API áp dụng giới hạn tốc độ chặt chẽ theo số yêu cầu mỗi phút.
- Lưu ý đạo đức và pháp lý: Nhóm nghiên cứu chỉ sử dụng HIBP để kiểm tra mức độ phơi nhiễm trên địa chỉ email thử nghiệm và tên miền được ủy quyền trong ROE, không tải về và lưu trữ các bộ cơ sở dữ liệu mật khẩu rò rỉ trái phép. Việc xử lý danh sách email bị lộ phải bảo đảm tính bảo mật và tuân thủ Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân.
