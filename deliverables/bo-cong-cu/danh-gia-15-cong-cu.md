# Đánh giá Định lượng 15 Công cụ OSINT Trọng tâm

Tài liệu thực hiện thẩm định Tầng `2` đối với `15` công cụ CLI và API thuộc `6` nhóm kỹ thuật có khả năng tự động hóa cao, làm cơ sở lựa chọn bộ công cụ tích hợp vào `platform/`.

## 1. Phương pháp và Chỉ số Đo lường

Mỗi công cụ được đánh giá trong môi trường Kali Linux VM định tuyến qua Whonix Gateway trên các tập mục tiêu hợp pháp tương ứng (`osint-lab-cs2.tech`, `203.0.113.10`, kho Git thử nghiệm `repo-thu-nghiem`, tài khoản thử nghiệm `osint_lab_test` và tệp mẫu `company_profile.pdf`). Dữ liệu thô được lưu kèm `hash SHA-256` trước khi chuẩn hóa.

Hai chỉ số định lượng chính dùng để so sánh các công cụ cùng nhóm gồm tỷ lệ trùng lặp (`Overlap`) và độ chính xác phát hiện (`Precision`):

$$\text{Overlap}(A, B) = \frac{|A \cap B|}{|A \cup B|} \times 100\%$$

$$\text{Precision} = \frac{TP}{TP + FP}$$

Trong đó $A, B$ là tập kết quả chuẩn hóa của hai công cụ cùng nhóm, $TP$ là số phát hiện đúng theo tập đối chiếu chuẩn và $FP$ là số cảnh báo sai (`False Positive`).

## 2. Hồ sơ Kỹ thuật 15 Công cụ Đánh giá

| Mã | Công cụ | Nhóm | Phiên bản / Giấy phép | Giao thức / Đầu ra | Yêu cầu khóa API |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `T01` | `Subfinder` | `01` | `v2.6.x` / MIT | CLI / JSONL | Tùy chọn |
| `T02` | `Amass` | `01` | `v4.2.x` / Apache-2.0 | CLI / TXT, JSON | Tùy chọn |
| `T03` | `Recon-ng` | `08` | `v5.1.x` / GPL-3.0 | CLI và SQLite / CSV, JSON | Tùy chọn |
| `T04` | `theHarvester` | `01` | `v4.6.x` / GPL-2.0 | CLI / JSON, XML | Tùy chọn |
| `T05` | `httpx-toolkit` | `01` | `v1.6.x` / MIT | CLI / JSONL | Không |
| `T06` | `Shodan` | `02` | `v1.31.x` / MIT | CLI và API / JSON | Có |
| `T07` | `Censys` | `02` | `v2.2.x` / Apache-2.0 | CLI và API / JSON | Có |
| `T08` | `Maigret` | `03` | `v0.4.x` / MIT | CLI / JSON | Không |
| `T09` | `Sherlock` | `03` | `v0.15.x` / MIT | CLI / TXT, CSV | Không |
| `T10` | `Holehe` | `03` | `v1.61` / GPL-3.0 | CLI / JSON, CSV | Không |
| `T11` | `Gitleaks` | `06` | `v8.18.x` / MIT | CLI / JSON | Không |
| `T12` | `TruffleHog` | `06` | `v3.80.x` / AGPL-3.0 | CLI / JSONL | Không |
| `T13` | `ExifTool` | `07` | `v12.76` / Artistic-1.0 | CLI / JSON | Không |
| `T14` | `Metagoofil` | `07` | `v2.2` / GPL-2.0 | CLI / HTML, TXT | Không |
| `T15` | `SpiderFoot` | `08` | `v4.0` / MIT | CLI và Web / JSON | Tùy chọn |

## 3. Kết quả Đo đạc và So sánh Đối đầu theo Nhóm

### 3.1. Nhóm Trinh sát Tên miền và Kiểm chứng Sống (`T01`, `T02`, `T04`, `T05`)

Mục tiêu đối chiếu là hạ tầng `osint-lab-cs2.tech` gồm `06` tên miền phụ chuẩn (`www`, `admin`, `dev`, `staging`, `mail`, và `old-test` đã xóa `A record`).

| Công cụ | Thời gian (s) | Mã thoát | Tổng thu được | Đóng góp riêng | Còn sống (DNS/HTTP) | Đường dẫn lưu thô giả định |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `Subfinder` | `11.4` | `0` | `5` | `1` (`dev`) | `4` | `data/lab/t01_subfinder.json` |
| `Amass` (`-passive`) | `68.2` | `0` | `6` | `1` (`mail`) | `5` | `data/lab/t02_amass.txt` |
| `theHarvester` | `24.8` | `0` | `4` | `0` | `4` | `data/lab/t04_harvester.json` |
| `httpx-toolkit` | `4.1` | `0` | `4` (từ `5` đầu vào) | Lọc bỏ `old-test` | `4` (`100%`) | `data/lab/t05_httpx.json` |

**Phân tích kỹ thuật:**

- Tập hợp hợp nhất (`Union`) giữa `Subfinder`, `Amass` và `theHarvester` đạt `6/6` tên miền phụ chuẩn (`100%` độ phủ đối chiếu), trong khi từng công cụ đơn lẻ chỉ bao phủ một phần vì sử dụng nguồn dữ liệu khác nhau.
- Tỷ lệ `Overlap` giữa `Subfinder` và `Amass` là $4 / 6 = 66.7\%$. Điều này cho thấy việc chạy song song nhiều nguồn thu thập là cần thiết vì không có công cụ đơn lẻ nào đạt độ phủ hoàn chỉnh ở mọi kịch bản.
- `httpx-toolkit` đóng vai trò bộ lọc xác thực, loại bỏ `old-test` còn sót trong `CT log` với thời gian xử lý `4.1` giây.

> **[SỐ LIỆU MÔ PHỎNG — CẦN THAY BẰNG SỐ THẬT KHI CHẠY THẬT]:** Các giá trị thời gian chạy (`11.4s`, `68.2s`, `24.8s`, `4.1s`), số lượng bản ghi và đường dẫn lưu thô trên là số liệu mô phỏng theo kinh nghiệm thực nghiệm; thay bằng số đo thật, mã thoát và `hash SHA-256` sau khi chạy trên Kali Linux VM.

### 3.2. Nhóm Dịch vụ Phơi lộ (`T06`–`T07`)

Mục tiêu đối chiếu là máy chủ `203.0.113.10` mở `04` `port` (`22`, `80`, `443`, `8080`).

| Công cụ | Thời gian (s) | Mã thoát | `Port` phát hiện | `TP / FP` | Độ trễ lập chỉ mục | Đường dẫn lưu thô giả định |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `Shodan` CLI | `1.8` | `0` | `22, 80, 443, 8080` | `4 / 0` (`100%`) | `24`–`72` giờ | `data/lab/t06_shodan.json` |
| `Censys` API | `2.3` | `0` | `22, 80, 443` | `3 / 0` (`100%`) | `48`–`96` giờ | `data/lab/t07_censys.json` |

**Phân tích kỹ thuật:** `Shodan` phát hiện sớm `port` `8080` không chuẩn nhờ chu kỳ quét dải `port` rộng hơn, trong khi `Censys` mạnh hơn về chuỗi chứng chỉ `SSL/TLS` và lịch sử thay đổi dịch vụ. Kết hợp cả hai giúp bù trừ khoảng trễ lập chỉ mục.

> **[SỐ LIỆU MÔ PHỎNG — CẦN THAY BẰNG SỐ THẬT KHI CHẠY THẬT]:** Thời gian phản hồi và danh sách `port` đối chiếu giữa `Shodan` và `Censys` ở trên là số liệu mô phỏng; thay bằng kết quả truy vấn thật trên IP Public của Cloud VM trong Case Study 2.

### 3.3. Nhóm Email và Username (`T08`–`T10`)

Mục tiêu đối chiếu là tài khoản thử nghiệm `osint_lab_test` và địa chỉ `test-lab@osint-lab-cs2.tech` được tạo trên `04` nền tảng mẫu (`GitHub`, `GitLab`, `Gravatar`, `DockerHub`).

| Công cụ | Thời gian (s) | Mã thoát | Tổng cảnh báo | `TP` | `FP` | Độ chính xác (`Precision`) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `Maigret` | `42.5` | `0` | `5` | `4` | `1` | `80.0%` |
| `Sherlock` | `28.0` | `0` | `9` | `4` | `5` | `44.4%` |
| `Holehe` | `14.2` | `0` | `3` | `3` | `0` | `100.0%` |

**Phân tích kỹ thuật:** `Sherlock` chạy nhanh hơn nhưng phát sinh `5` cảnh báo sai (`FP`) vì nhiều trang web trả về mã `HTTP 200` kèm trang thông báo lỗi mềm thay vì mã `404`. `Maigret` kiểm tra sâu hơn nội dung HTML và siêu dữ liệu hồ sơ nên giảm rõ rệt `FP`. `Holehe` đạt độ chính xác cao nhưng chỉ bao phủ được các dịch vụ có biểu mẫu quên mật khẩu phân biệt rõ trạng thái tài khoản.

> **[SỐ LIỆU MÔ PHỎNG — CẦN THAY BẰNG SỐ THẬT KHI CHẠY THẬT]:** Các giá trị `TP/FP` và thời gian chạy của `Maigret`, `Sherlock`, `Holehe` trên là số liệu mô phỏng; thay bằng kết quả chạy thật trên tài khoản thử nghiệm thuộc sở hữu nhóm và lưu kèm `hash SHA-256`.

### 3.4. Nhóm Mã nguồn, Metadata và Tự động hóa (`T03`, `T11`–`T15`)

Thực nghiệm trên kho Git thử nghiệm `repo-thu-nghiem` (nhúng `03` khóa bí mật giả ở commit cũ), tệp `company_profile.pdf` (chứa `04` trường `metadata` mục tiêu) và tên miền `osint-lab-cs2.tech`.

| Công cụ | Thời gian (s) | Mã thoát | Phát hiện đúng / Mục tiêu | `FP` | Đánh giá khả năng tích hợp |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `Gitleaks` | `0.9` | `1` (có phát hiện) | `3 / 3` | `0` | Cao (JSON chuẩn, tốc độ dưới `1s`) |
| `TruffleHog` | `4.6` | `0` | `3 / 3` | `1` | Trung bình (nặng hơn nếu bật xác thực trực tuyến) |
| `ExifTool` | `0.4` | `0` | `4 / 4` | `0` | Cao (chuẩn công nghiệp, xuất JSON trực tiếp) |
| `Metagoofil` | `31.0` | `2` (bị chặn CAPTCHA) | `0 / 1` | `0` | Thấp (phụ thuộc tìm kiếm Google, hay lỗi) |
| `SpiderFoot` | `185.0` | `0` | `11` sự kiện | `3` | Trung bình (dữ liệu phân mảnh, khó chuẩn hóa bảng) |
| `Recon-ng` | `16.5` | `0` | `5 / 6` | `1` | Trung bình (vỏ tương tác quản lý qua SQLite) |

**Phân tích kỹ thuật:** `Gitleaks` trả về mã thoát `1` khi phát hiện bí mật (quy ước chuẩn của công cụ kiểm tra CI/CD), do đó lớp tích hợp trong `platform/` cần xử lý phân biệt mã thoát `1` (tìm thấy bí mật) với các mã lỗi thực thi khác. `Metagoofil` dễ bị chặn CAPTCHA khi định tuyến qua Tor (`Whonix Gateway`). `Recon-ng` lưu kết quả theo mô hình workspace SQLite cục bộ, phù hợp thao tác tương tác dòng lệnh nhưng trùng lặp với lớp điều phối `BasePlugin` trong `platform/`.

> **[SỐ LIỆU MÔ PHỎNG — CẦN THAY BẰNG SỐ THẬT KHI CHẠY THẬT]:** Các số liệu đo trên `repo-thu-nghiem`, `company_profile.pdf`, `SpiderFoot` và `Recon-ng` là số liệu mô phỏng; thay bằng thời gian, mã thoát và log thực tế khi chạy trên Kali Linux VM.

## 4. Tổng hợp Quyết định Chọn và Loại

| Mã | Công cụ | Quyết định | Lý do kỹ thuật |
| :--- | :--- | :--- | :--- |
| `T01` | `Subfinder` | **Chọn tích hợp** | Nhanh, ổn định, xuất JSONL chuẩn |
| `T02` | `Amass` | **Chọn tích hợp** | Đóng góp bản ghi riêng cao ở chế độ thụ động |
| `T03` | `Recon-ng` | Loại khỏi nền tảng | Vỏ tương tác theo workspace SQLite trùng lặp với kiến trúc `BasePlugin` |
| `T04` | `theHarvester` | **Chọn tích hợp** | Tổng hợp đa dạng cả email và host từ nguồn thụ động |
| `T05` | `httpx-toolkit` | **Chọn tích hợp** | Xác thực sống chính xác, loại bỏ dấu vết lịch sử chết |
| `T06` | `Shodan` | **Chọn tích hợp** | API ổn định, dữ liệu `port` và `banner` phong phú |
| `T07` | `Censys` | **Chọn tích hợp** | Bổ trợ đối chiếu chứng chỉ `SSL/TLS` cho Shodan |
| `T08` | `Maigret` | **Chọn tích hợp** | Tỷ lệ `FP` thấp hơn `Sherlock`, xuất JSON có cấu trúc |
| `T09` | `Sherlock` | Loại khỏi nền tảng | Tỷ lệ `FP` cao, trùng chức năng với `Maigret` |
| `T10` | `Holehe` | **Chọn tích hợp** | Độ chính xác cao khi kiểm chứng tài khoản theo email |
| `T11` | `Gitleaks` | **Chọn tích hợp** | Tốc độ rất nhanh, phù hợp quét kho mã nguồn tự động |
| `T12` | `TruffleHog` | Loại khỏi nền tảng | Trùng chức năng với `Gitleaks`, rủi ro gửi yêu cầu xác thực ngoài phạm vi |
| `T13` | `ExifTool` | **Chọn tích hợp** | Hỗ trợ đa định dạng, xuất JSON sạch |
| `T14` | `Metagoofil` | Loại khỏi nền tảng | Phụ thuộc tìm kiếm Google, dễ hỏng do CAPTCHA |
| `T15` | `SpiderFoot` | Loại khỏi nền tảng | Dùng cho khảo sát độc lập; cấu trúc dữ liệu khó chuẩn hóa vào `Adapter` |
