# Danh mục Ảnh Cần Chụp và Đưa vào Báo cáo Tổng kết

Tài liệu này liệt kê toàn bộ `29` hình ảnh gắn trong Báo cáo tổng kết (`Hình 2.1` đến `Hình 5.13`, gồm `13` ảnh thực tế đã có ở `Case Study 1`, `Case Study 3` và `Bộ công cụ`, cùng `16` ảnh cần chụp bổ sung), giúp nhóm theo dõi tiến độ chụp màn hình, kiểm tra quy chuẩn che thông tin cá nhân theo `ROE` và đồng bộ đường dẫn tương đối tới thư mục `data/`.

## 1. Bảng Tổng hợp Toàn bộ Hình ảnh

| Mã hình | Đường dẫn tệp trong `data/` | Trạng thái | Thao tác hoặc câu lệnh cần thực hiện trước khi chụp | Thông tin bắt buộc che trước khi lưu |
| :--- | :--- | :--- | :--- | :--- |
| `Hình 2.1` | `data/lab/01-protonvpn-killswitch.png` | Cần chụp | Mở ứng dụng Proton VPN trên Windows, kết nối VPN và bật `Kill Switch` | Email tài khoản Proton VPN, IP thật |
| `Hình 2.2` | `data/lab/02-whonix-gateway-check.png` | Cần chụp | Khởi động `Whonix Gateway`, chạy lệnh `whonixcheck` | Không có |
| `Hình 2.3` | `data/lab/03-kali-vm-isolation.png` | Cần chụp | Mở VirtualBox > `Settings > Network` của Kali VM hiển thị `Internal Network: Whonix` và tắt `Shared Clipboard`, `Drag'n'Drop` | Đường dẫn thư mục cá nhân trên Host nếu có |
| `Hình 2.4` | `data/lab/04-kali-ip-dns-leak.png` | Cần chụp | Trên Kali Linux chạy `uname -a`, `curl -s https://check.torproject.org/api/ip` và mở `dnsleaktest.com` | IP thật nếu không qua Tor |
| `Hình 2.5` | `data/lab/05-firefox-webrtc-profile.png` | Cần chụp | Mở Firefox ESR hiển thị `Multi-Account Containers` (`CS1–CS3`) và `about:config` mục `media.peerconnection.enabled = false` | Dấu trang hoặc lịch sử cá nhân nếu có |
| `Hình 2.6` | `data/lab/06-clean-snapshot.png` | Cần chụp | Mở VirtualBox tab `Snapshots` của Kali VM và Whonix Gateway hiển thị mốc `clean-baseline` | Tên máy hoặc thư mục chứa tên thật |
| `Hình 3.1` | `data/tools/01-subfinder-amass.png` | Đã có | Ảnh thực tế chạy `subfinder` (`37` subdomain), `crt.sh` (`5`), `theHarvester` (`119` dòng) và `amass v5.1.3` (`180s` timeout qua Tor) trên `nmap.org` | Đã kiểm tra |
| `Hình 3.2` | `data/tools/02-httpx-live.png` | Đã có | Ảnh thực tế chạy `httpx-toolkit` lọc `3/4` endpoint sống (`302`, `200 OK`) | Đã kiểm tra |
| `Hình 3.3` | `data/tools/03-shodan-cli.png` | Đã có | Ảnh thực tế đối chiếu `Shodan CLI` và `Censys v3` trên `45.33.32.156`: bị chặn `403` qua Tor và trả về `HTTP 200` khi truy vấn trực tiếp | Đã kiểm tra |
| `Hình 3.4` | `data/tools/04-gitleaks-scan.png` | Đã có | Ảnh thực tế đối chiếu `Gitleaks` (`4/4` bí mật, `0,36s`, `Exit: 1`) và `TruffleHog v3.100.1` (`1/4` bí mật) trên `repo-thu-nghiem-v2` | Đã kiểm tra |
| `Hình 3.5` | `data/tools/05-exiftool-metadata.png` | Đã có | Ảnh thực tế `exiftool -j company_profile.pdf` trích xuất `21` trường JSON (`0,60s`) | Đã kiểm tra |
| `Hình 3.6` | `data/tools/06-spiderfoot-reconng.png` | Đã có | Ảnh thực tế `SpiderFoot CLI` (`34` dòng trên `scanme.nmap.org`) và `Recon-ng` (`13` host trên `nmap.org`) | Đã kiểm tra |
| `Hình 3.7` | `data/tools/07-sherlock-maigret.png` | Đã có | Ảnh thực tế `Sherlock` (`14` kết quả) và `Maigret v0.6.7` (`1` hồ sơ, thống kê lỗi mạng Tor) trên `osinlab353` | Đã kiểm tra |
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
| `Hình 5.10` | `data/cs3/assets/02-candidates-collection.png` | Đã có | Ảnh thực tế phiên `T1 -> T2` (`3.008` ứng viên, `30` mẫu) từ thực nghiệm Case Study 3 | Đã kiểm tra |
| `Hình 5.11` | `data/cs3/assets/03a-virustotal-checks.png` | Đã có | Ảnh thực tế kiểm chứng `30/30` mẫu trong `evaluation_summary.json` | Đã kiểm tra |
| `Hình 5.12` | `data/cs3/assets/03b-urlscan-sandbox.png` | Đã có | Ảnh thực tế sandbox `urlscan.io` của `paypal-support-portal[.]com` trên `Container CS3` | Đã kiểm tra |
| `Hình 5.13` | `data/cs3/assets/05-early-warning-alerts.png` | Đã có | Ảnh thực tế `1.260` cảnh báo sớm và khử trùng lặp `T2_New=0` | Đã kiểm tra |

## 2. Quy tắc Sau khi Chụp Bổ sung

1. Toàn bộ ảnh mới chụp lưu đúng tên tệp tại cột thứ hai vào thư mục `osint/data/...` (không đẩy file ảnh nặng lên Git nếu thuộc thư mục bị `.gitignore`, đồng bộ qua Google Drive nhóm).
2. Sau khi chép đủ ảnh vào đúng đường dẫn, biên dịch lại `main.tex` bằng `xelatex`: macro `\osintfig` trong LaTeX sẽ tự động nhận diện tệp ảnh mới và thay thế khung nét đứt giữ chỗ bằng ảnh thật.
3. Chạy lại `sha256sum` để cập nhật mã băm cho toàn bộ gói bằng chứng của từng Case Study.
