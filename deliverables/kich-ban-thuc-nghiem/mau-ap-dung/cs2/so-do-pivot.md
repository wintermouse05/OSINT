# Biểu mẫu Sơ đồ Liên kết Pivot — Case Study 2

## 1. Sơ đồ Liên kết Thực thể

```mermaid
flowchart TD
    Root["osint-lab-cs2.tech"] -->|"subfinder / amass / crt.sh [EV-04]"| Live["www, admin, dev, staging (200 OK)"]
    Root -->|"amass / dig [EV-05]"| Mail["mail.osint-lab-cs2.tech (MX & TXT SPF ~all)"]
    Root -.->|"Lịch sử CT log: crt.sh [EV-03]"| Dead["old-test.osint-lab-cs2.tech (NXDOMAIN)"]
    Live -->|"dig A [EV-05]"| IP["IP 203.0.113.10"]
    IP -->|"Shodan [EV-07]"| Ports["Port 22, 80, 443 và port thừa 8080"]
    Live -->|"curl -sI / URLScan [EV-05, EV-06]"| Tech["nginx/1.24.0, PHP/8.2.10, Bootstrap 5.3.3"]
    Live -->|"curl + exiftool [EV-08]"| Meta["company_profile.pdf (Author & GPS) + robots.txt"]
```

**Hình 1:** Sơ đồ liên kết thực thể Pivot cho Case Study 2.

Quy ước hiển thị: đường nét liền biểu diễn **Quan sát xác thực trực tiếp**; đường nét đứt biểu diễn **Tài sản lịch sử đã ngừng hoạt động**.

## 2. Bảng Tham chiếu Cạnh Liên kết

**Bảng 1:** Tham chiếu các cạnh liên kết và điều kiện xác nhận trong Case Study 2.

| Mã cạnh | Thực thể nguồn | Thực thể đích | Công cụ và bằng chứng | `Admiralty Code` | Phân loại | Điều kiện xác nhận hoặc bác bỏ |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `E-01` | `osint-lab-cs2.tech` | `04 subdomain web sống` | `subfinder`, `httpx-toolkit` (`EV-04`, `EV-05`) | `A1` | Quan sát | Phân giải DNS và trả về `200 OK` |
| `E-02` | `osint-lab-cs2.tech` | `old-test.` | `crt.sh`, `dig` (`EV-03`, `EV-05`) | `A1` | Lịch sử | Có trong `CT log` nhưng `dig` trả về `NXDOMAIN` |
| `E-03` | `203.0.113.10` | `port 8080` | `shodan` (`EV-07`) | `B2` | Quan sát | Kiểm chứng lại trực tiếp qua `curl` hoặc `ss -tulpn` trên VM |
| `E-04` | `www.` | `Author & GPS giả` | `exiftool` (`EV-08`) | `A1` | Quan sát | Trích trực tiếp từ `metadata` tệp `company_profile.pdf` |

## 3. Bảng Kiểm kê Nút Thực thể

**Bảng 2:** Kiểm kê các nút thực thể và trạng thái xác minh trong Case Study 2.

| Mã nút | Loại thực thể | Giá trị | Trạng thái xác minh | Tham chiếu phát hiện |
| :--- | :--- | :--- | :--- | :--- |
| `N-01` | Tên miền và IP | `osint-lab-cs2.tech`, `203.0.113.10` | `Đã xác minh` | `F-01`, `F-03` |
| `N-02` | `Subdomain` lịch sử | `old-test.osint-lab-cs2.tech` | `Đã chết` | `F-02` |
| `N-03` | Tệp tài liệu công khai | `company_profile.pdf`, `robots.txt` | `Đã xác minh` | `F-04` |
| `N-04` | Ngăn xếp công nghệ | `nginx/1.24.0`, `PHP/8.2.10`, `Bootstrap 5.3.3` | `Đã xác minh` | `F-05` |
