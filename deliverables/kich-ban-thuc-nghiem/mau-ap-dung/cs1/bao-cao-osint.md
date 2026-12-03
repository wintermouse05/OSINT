# Biểu mẫu Báo cáo Điều tra và Đánh giá OSINT — Case Study 1

## 1. Thông tin Hồ sơ

| Trường thông tin | Nội dung |
| :--- | :--- |
| Mã báo cáo | `OSINT-RPT-2026-CS1` |
| Đơn vị mục tiêu | Hạ tầng honeypot giả lập `Case Study 1` |
| Phiên bản | `v1.0` |
| Người lập | `Nguyễn Phan Hùng Linh`, `Lương Văn Dũng` |
| Người rà soát | `ThS. Đỗ Hoàng Cường`, `ThS. Huỳnh Thụy Bảo Trân` |
| Mốc chốt dữ liệu (`UTC`) | `2026-11-11T00:00:00Z` |
| Phân loại chia sẻ (`TLP`) | `TLP:GREEN` |
| Tham chiếu `ROE` | `deliverables/pham-vi-roe/roe-va-pham-vi.md` (Mục `3.1`) |

## 2. Tóm tắt Điều hành

- **Bối cảnh và mục tiêu:** Mô phỏng sự cố lộ tệp `.env` trên Pastebin (`01/11/2026`) và GitHub Gist (`07/11/2026`) kèm bẫy `DNS Canarytoken`, sau đó đánh giá khả năng phát hiện bí mật, mở rộng danh tính và đo tốc độ thu thập tự động.
- **Kết quả chính:** `Gitleaks` phát hiện `01` khóa giả định dạng AWS tại commit `b94dae7`; `Sherlock` trả về `44` liên kết từ username `osinlab353` và xác nhận `02` tài khoản thuộc lab; `Canarytokens` ghi nhận `50` cảnh báo DNS từ `41` IP resolver trong `63 giờ`.
- **Tác động trọng yếu:** Khóa `AWS`, `DB_PASS` và `SMTP_PASS` bị trình quét tự động tiếp cận theo chu kỳ `~5 giờ`, khiến việc xóa bài đăng muộn không bảo vệ được bí mật đã lộ.
- **Hành động ưu tiên:** Thu hồi và xoay vòng ngay khóa lộ lọt, xóa bí mật khỏi lịch sử Git bằng `git filter-repo`, và tích hợp `Gitleaks` vào `pre-commit` kèm rule cho `DB_PASS`, `SMTP_PASS`.

| Mức độ rủi ro tổng thể | Phát hiện mức Cao | Phát hiện mức Trung bình | Phát hiện mức Thấp |
| :--- | :--- | :--- | :--- |
| `Cao` | `03` | `01` | `0` |

## 3. Phạm vi, Phương pháp và Công cụ Thu thập

### 3.1. Câu hỏi điều tra và phạm vi

| Hạng mục | Nội dung |
| :--- | :--- |
| Câu hỏi điều tra | Công cụ thụ động phát hiện nhanh đến mức nào sau khi `.env` bị đẩy công khai và `metadata` commit cho phép mở rộng danh tính tới đâu? |
| Tài sản trong phạm vi | `osintlab123@protonmail.com`, tài khoản `osinlab353`, GitHub Gist `b94dae7`, `osint-lab.duckdns.org`, `eey9unjzh3rvce4lqafzhpt0x.canarytokens.com` |
| Hành vi ngoài phạm vi | Không thử đăng nhập `42` tài khoản ngoài lab trong kết quả `Sherlock`; không đưa khóa thật vào tệp `.env` |
| Môi trường thực thi | Windows 11 + Proton VPN `WireGuard`, Whonix Gateway, Kali Linux VM (`clean-baseline`), đồng bộ giờ `UTC` |

### 3.2. Danh mục công cụ sử dụng

| Công cụ | Phiên bản | Mục đích | Giới hạn kỹ thuật | Tệp đầu ra |
| :--- | :--- | :--- | :--- | :--- |
| `gitleaks` | Chuẩn Kali | Quét bí mật và `metadata` commit Git | Chỉ quét repo Gist; rule mặc định bỏ sót `DB_PASS`, `SMTP_PASS` | `raw/gitleaks_report.json` |
| `scan_lab.py` (Dork) | Script nhóm | Tìm kiếm thụ động trên DuckDuckGo | Thư viện `duckduckgo_search` cũ; độ trễ index | `raw/scan_log.json` |
| `sherlock` | `0.16.0` | Tìm tài khoản theo username `osinlab353` | Dễ nhiễu ở site trả `200 OK` giả; thiếu `Ground Truth` cho `42` kết quả | `raw/sherlock.txt` |
| `Canarytokens` | Web Portal | Theo dõi lượt phân giải DNS thụ động | Dùng chung `1` token cho Pastebin và Gist; chỉ ghi IP resolver | `raw/canary_alerts.csv` |

## 4. Chi tiết Phát hiện, Sơ đồ Liên kết và Tác động

### 4.1. Sơ đồ liên kết thực thể

Chi tiết sơ đồ và bảng cạnh liên kết xem tại `so-do-pivot.md`.

### 4.2. Bảng phát hiện chi tiết

| Mã phát hiện | Quan sát thực tế | Bằng chứng đối chiếu | Mức rủi ro | `Admiralty Code` | Giới hạn suy luận |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `F-01` | Tệp `config.env` dòng `8` chứa khóa giả định dạng AWS (`entropy 4,08`) | `gitleaksRp.png`, `scan_log.png` | `Cao` | `A1` | Chứng minh khớp định dạng rule, không chứng minh khóa còn hiệu lực |
| `F-02` | `metadata` commit `b94dae7` lộ `osinlab353` và xác nhận `02/44` tài khoản lab | `sherlock.png`, `sherlock` | `Trung bình` | `B2` | `42` kết quả còn lại chưa có `Ground Truth` |
| `F-03` | `Canarytoken` bị phân giải `50` lần từ `41` IP resolver theo nhịp `~5 giờ` | `canary_alerts.csv`, `canary_alerts_map.png` | `Cao` | `B3` | `41` là IP resolver đám mây, không tách biệt được kênh Pastebin hay Gist |

### 4.3. Đánh giá tác động nghiệp vụ

| Khía cạnh | Đánh giá tác động |
| :--- | :--- |
| Tính bí mật | Nguy cơ lộ dữ liệu đám mây `AWS` và cơ sở dữ liệu nội bộ qua `DB_PASS` |
| Tính toàn vẹn và sẵn sàng | Nguy cơ chiếm quyền tài nguyên đám mây hoặc gửi thư giả mạo qua `SMTP_PASS` |
| Tài chính | Phát sinh chi phí bất thường trên tài khoản đám mây bị lạm dụng |
| Uy tín thương hiệu | Giảm uy tín nếu danh tính kỹ thuật viên bị dùng cho tấn công lừa đảo |

## 5. Chỉ số Định lượng và Hạn chế

### 5.1. Bảng chỉ số đo lường

| Chỉ số | Tử số / Mẫu số | Kết quả |
| :--- | :--- | :--- |
| Độ chính xác xác minh danh tính (`Sherlock`) | `2` tài khoản lab / `44` kết quả trả về | `4,5%` xác nhận |
| Số cảnh báo DNS thụ động | `50` lượt cảnh báo / `41` IP resolver | `50` lượt (`63 giờ`) |
| Chu kỳ trình quét tự động (Giai đoạn B) | `42` lượt trong `63 giờ` | `~5 giờ/lượt` |

### 5.2. Hạn chế và kết quả âm

- `HaveIBeenPwned` bị bỏ qua (`Skipped (No API Key)`) do API v3 kiểm tra email yêu cầu khóa trả phí; truy vấn Dork trên DuckDuckGo không tìm thấy bài đăng Pastebin do độ trễ lập chỉ mục.

## 6. Khuyến nghị Khắc phục và Kết luận

| Mã phát hiện | Hành động khắc phục | Bộ phận phụ trách | Mức ưu tiên | Thời hạn `SLA` |
| :--- | :--- | :--- | :--- | :--- |
| `F-01` | Thu hồi khóa `AWS`, đổi `DB_PASS`/`SMTP_PASS`, chạy `git filter-repo` | Đội Phát triển | `Khẩn cấp` | `<= 1 giờ` |
| `F-02` | Bật `Gitleaks` tại `pre-commit` kèm rule tùy chỉnh và ẩn thông tin commit | Đội DevSecOps | `Cao` | `<= 24 giờ` |
| `F-03` | Tách `Canarytoken` riêng từng kênh kèm token đối chứng và đồng bộ `UTC` | Đội An toàn thông tin | `Trung bình` | `<= 7 ngày` |

**Kết luận:** Thực nghiệm chứng minh bí mật công khai trên Git bị phát hiện tức thời qua quét tĩnh và bị trình quét tự động thu thập theo chu kỳ vài giờ, đòi hỏi phản ứng xoay vòng khóa khẩn cấp trước khi xóa bài đăng.

## 7. Phụ lục Bằng chứng

### 7.1. Danh mục bằng chứng

| Mã bằng chứng | Đường dẫn tệp | Thời điểm (`UTC`) | `Hash SHA-256` | Mô tả |
| :--- | :--- | :--- | :--- | :--- |
| `EV-01` | `data/cs1/assets/gitleaksRp.png` | `2026-11-07T14:27:22` | `Chờ đối chiếu manifest mới` | Kết quả quét `Gitleaks` phát hiện dòng `8` |
| `EV-02` | `data/cs1/assets/sherlock.png` | `2026-11-07T14:27:22` | `Chờ đối chiếu manifest mới` | Kết quả `44` liên kết `Sherlock` |
| `EV-03` | `data/cs1/assets/canary_alerts.csv` | `2026-11-11T00:00:00Z` | `Chờ đối chiếu manifest mới` | Dữ liệu `50` cảnh báo `DNS Canarytoken` |

### 7.2. Bảng kiểm trước phát hành

| STT | Hạng mục kiểm tra | Trạng thái |
| :--- | :--- | :--- |
| `01` | Đã che thông tin cá nhân, khóa bí mật và thông tin thanh toán trên ảnh và bảng | `[x]` |
| `02` | Toàn bộ dấu thời gian thống nhất theo múi giờ `UTC` | `[x]` |
| `03` | Mỗi phát hiện đều gắn mã bằng chứng, `Admiralty Code` và giới hạn suy luận | `[x]` |
| `04` | Danh sách `hash SHA-256` khớp với gói lưu trữ `evidence.sha256` | `[ ]` |
