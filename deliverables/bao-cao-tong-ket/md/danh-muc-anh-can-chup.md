# Danh mục Ảnh Cần Chụp và Đưa vào Báo cáo Tổng kết

Tài liệu này liệt kê toàn bộ `29` hình ảnh gắn trong Báo cáo tổng kết (`Hình 2.1` đến `Hình 5.13`, gồm `4` ảnh thực tế đã có ở `Case Study 1` và `25` ảnh cần chụp bổ sung), giúp nhóm theo dõi tiến độ chụp màn hình, kiểm tra quy chuẩn che thông tin cá nhân theo `ROE` và đồng bộ đường dẫn tương đối tới thư mục `data/`.

## 1. Bảng Tổng hợp Toàn bộ Hình ảnh

| Mã hình | Đường dẫn tệp trong `data/` | Trạng thái | Thao tác hoặc câu lệnh cần thực hiện trước khi chụp | Thông tin bắt buộc che trước khi lưu |
| :--- | :--- | :--- | :--- | :--- |
| `Hình 2.1` | `data/lab/01-protonvpn-killswitch.png` | Cần chụp | Mở ứng dụng Proton VPN trên Windows, kết nối VPN và bật `Kill Switch` | Email tài khoản Proton VPN, IP thật |
| `Hình 2.2` | `data/lab/02-whonix-gateway-check.png` | Cần chụp | Khởi động `Whonix Gateway`, chạy lệnh `whonixcheck` | Không có |
| `Hình 2.3` | `data/lab/03-kali-vm-isolation.png` | Cần chụp | Mở VirtualBox > `Settings > Network` của Kali VM hiển thị `Internal Network: Whonix` và tắt `Shared Clipboard`, `Drag'n'Drop` | Đường dẫn thư mục cá nhân trên Host nếu có |
| `Hình 2.4` | `data/lab/04-kali-ip-dns-leak.png` | Cần chụp | Trên Kali Linux chạy `uname -a`, `curl -s https://check.torproject.org/api/ip` và mở `dnsleaktest.com` | IP thật nếu không qua Tor |
| `Hình 2.5` | `data/lab/05-firefox-webrtc-profile.png` | Cần chụp | Mở Firefox ESR hiển thị `Multi-Account Containers` (`CS1–CS3`) và `about:config` mục `media.peerconnection.enabled = false` | Dấu trang hoặc lịch sử cá nhân nếu có |
| `Hình 2.6` | `data/lab/06-clean-snapshot.png` | Cần chụp | Mở VirtualBox tab `Snapshots` của Kali VM và Whonix Gateway hiển thị mốc `clean-baseline` | Tên máy hoặc thư mục chứa tên thật |
| `Hình 3.1` | `data/tools/01-subfinder-amass.png` | Cần chụp | Chạy `subfinder -d osint-lab-cs2.tech -silent` và `amass enum -passive -d osint-lab-cs2.tech` | Không có (dùng domain lab) |
| `Hình 3.2` | `data/tools/02-httpx-live.png` | Cần chụp | Chạy `httpx-toolkit -l raw/all_subdomains.txt -title -status-code` | Không có |
| `Hình 3.3` | `data/tools/03-shodan-cli.png` | Cần chụp | Chạy `shodan host <IP_VM_CS2>` hiển thị danh sách `port` và banner dịch vụ | Không chụp lệnh `shodan init <API_KEY>` |
| `Hình 3.4` | `data/tools/04-gitleaks-scan.png` | Cần chụp | Chạy `gitleaks detect --source ./repo-thu-nghiem -v` | Email cá nhân nếu có trong commit thật |
| `Hình 3.5` | `data/tools/05-exiftool-metadata.png` | Cần chụp | Chạy `exiftool -j company_profile.pdf` hiển thị tác giả giả và tọa độ giả | Đường dẫn user thật trên Host |
| `Hình 4.1` | `data/bao-cao/01-platform-project-scope.png` | Cần chụp | Mở giao diện Web `platform/`, chụp màn hình tạo Project và khai báo danh sách Scope | API key trong cấu hình nếu hiển thị |
| `Hình 4.2` | `data/bao-cao/02-platform-scan-runs.png` | Cần chụp | Chạy một phiên Scan trên `platform/`, chụp danh sách `tool_runs` và thời lượng chạy | Không có |
| `Hình 4.3` | `data/bao-cao/03-platform-assets-admiralty.png` | Cần chụp | Mở tab `Assets` trên Web Dashboard hiển thị thực thể gộp trùng, nguồn phát hiện và `Admiralty Code` | Không có |
| `Hình 4.4` | `data/bao-cao/04-platform-tool-comparison.png` | Cần chụp | Mở tab so sánh công cụ trên Dashboard hiển thị bảng hoặc biểu đồ thời gian và `Overlap` | Không có |
| `Hình 4.5` | `data/bao-cao/05-platform-diff-report.png` | Cần chụp | Chạy chu kỳ `T2` khi mở cổng `8080`, chụp màn hình Diff phát hiện biến động và trang báo cáo HTML xuất ra | IP quản trị cá nhân nếu có |
| `Hình 5.1` | `data/cs1/assets/scan_log.png` | Đã có | Ảnh thực tế từ thực nghiệm Case Study 1 | Đã kiểm tra |
| `Hình 5.2` | `data/cs1/assets/gitleaksRp.png` | Đã có | Ảnh thực tế từ thực nghiệm Case Study 1 | Đã kiểm tra |
| `Hình 5.3` | `data/cs1/assets/sherlock.png` | Đã có | Ảnh thực tế từ thực nghiệm Case Study 1 | Đã kiểm tra |
| `Hình 5.4` | `data/cs1/assets/canary_alerts_map.png` | Đã có | Ảnh thực tế từ thực nghiệm Case Study 1 | Đã kiểm tra |
| `Hình 5.5` | `data/cs1/assets/02-dieu-tra-pivot-graph.png` | Cần chụp | Vẽ lại sơ đồ liên kết CS1 tách rõ `02` tài khoản xác nhận và `42` kết quả chưa đối chứng | Không đưa email/token cá nhân ngoài lab |
| `Hình 5.6` | `data/cs2/assets/04-subdomain-enum.png` | Cần chụp | Chạy chuỗi lệnh gộp `subfinder`, `amass`, `crt.sh` và `wc -l` trên mục tiêu thật CS2 | Hóa đơn hoặc thông tin tài khoản `tenten.vn` |
| `Hình 5.7` | `data/cs2/assets/05a-dns-httpx-headers.png` | Cần chụp | Chạy `dig`, `httpx-toolkit` và `curl -sI` kiểm tra `Security Header` trên domain thật CS2 | Không có |
| `Hình 5.8` | `data/cs2/assets/06-shodan-ports.png` | Cần chụp | Chạy `shodan host <IP_VM_CS2>` hoặc chụp giao diện Web Shodan hiển thị `port 8080` | Khóa API Shodan |
| `Hình 5.9` | `data/cs2/assets/07-exiftool-metadata.png` | Cần chụp | Tải `company_profile.pdf` từ trang web CS2 và chạy `exiftool` hiển thị metadata giả | Tên/tọa độ thật nếu dùng nhầm |
| `Hình 5.10` | `data/cs3/assets/02-candidates-collection.png` | Cần chụp | Chạy `dnstwist`, `crt.sh`, `urlscan.io`, `OpenPhish` trên `paypal.com` và in số lượng ứng viên | Không có |
| `Hình 5.11` | `data/cs3/assets/03a-virustotal-checks.png` | Cần chụp | Chạy vòng lặp truy vấn `VirusTotal` với `sleep 16` và in nội dung `raw/vt_checks.json` | Bắt buộc che `$VT_API_KEY` |
| `Hình 5.12` | `data/cs3/assets/03b-urlscan-sandbox.png` | Cần chụp | Mở ảnh chụp trang phishing trong sandbox `urlscan.io` bằng Firefox `Container CS3` | Không truy cập thẳng URL sống |
| `Hình 5.13` | `data/cs3/assets/05-early-warning-alerts.png` | Cần chụp | Chạy `phishing_monitor.py` hiển thị cảnh báo `[ALERT]` theo `UTC` và mở `raw/alerts.json` | Không có |

## 2. Quy tắc Sau khi Chụp Bổ sung

1. Toàn bộ ảnh mới chụp lưu đúng tên tệp tại cột thứ hai vào thư mục `osint/data/...` (không đẩy file ảnh nặng lên Git nếu thuộc thư mục bị `.gitignore`, đồng bộ qua Google Drive nhóm).
2. Sau khi chép đủ ảnh vào đúng đường dẫn, biên dịch lại `main.tex` bằng `xelatex`: macro `\osintfig` trong LaTeX sẽ tự động nhận diện tệp ảnh mới và thay thế khung nét đứt giữ chỗ bằng ảnh thật.
3. Chạy lại `sha256sum` để cập nhật mã băm cho toàn bộ gói bằng chứng của từng Case Study.
