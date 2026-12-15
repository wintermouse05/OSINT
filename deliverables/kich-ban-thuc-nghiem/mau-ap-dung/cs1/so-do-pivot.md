# Biểu mẫu Sơ đồ Liên kết Pivot — Case Study 1

## 1. Sơ đồ Liên kết Thực thể

```mermaid
flowchart TD
    Gist["GitHub Gist: config.env (b94dae7)"] -->|"Gitleaks [EV-08]"| Key["Khóa giả AWS dòng 8 (entropy 4,08)"]
    Gist -->|"Git metadata [EV-07]"| Identity["osinlab353 & osintlab123@protonmail.com"]
    Identity -->|"Sherlock [EV-09]"| Confirmed["02 tài khoản xác nhận: GitHub & Pastebin"]
    Identity -.->|"Giả thuyết trùng tên: Sherlock [EV-09]"| Unverified["42 hồ sơ ngoài lab"]
    Confirmed -->|"Pastebin [EV-06]"| Token["DNS Canarytoken chung"]
    Gist -->|"Tệp config.env [EV-05]"| Token
    Token -->|"Canarytokens [EV-10]"| Alerts["50 cảnh báo DNS / 41 IP resolver"]
```

**Hình 1:** Sơ đồ liên kết thực thể Pivot cho Case Study 1.

Quy ước hiển thị: đường nét liền biểu diễn **Quan sát xác thực trực tiếp**; đường nét đứt biểu diễn **Giả thuyết cần kiểm chứng**.

## 2. Bảng Tham chiếu Cạnh Liên kết

**Bảng 1:** Tham chiếu các cạnh liên kết và điều kiện xác nhận trong Case Study 1.

| Mã cạnh | Thực thể nguồn | Thực thể đích | Công cụ và bằng chứng | `Admiralty Code` | Phân loại | Điều kiện xác nhận hoặc bác bỏ |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `E-01` | `GitHub Gist (b94dae7)` | `Khóa giả AWS dòng 8` | `gitleaks` (`gitleaksRp.png`) | `A1` | Quan sát | Khớp chuỗi `AKIA1234567890ABCDEF` và `entropy 4,08` |
| `E-02` | `GitHub Gist (b94dae7)` | `osinlab353` | `gitleaks` (`gitleaksRp.png`) | `A1` | Quan sát | Trích trực tiếp từ `Author` của commit `b94dae7` |
| `E-03` | `osinlab353` | `02 tài khoản lab` | `sherlock` (`sherlock.png`) | `B2` | Quan sát | Đối chiếu thủ công khớp với tài khoản đã tạo ở `cs1/01` |
| `E-04` | `osinlab353` | `42 hồ sơ ngoài lab` | `sherlock` (`sherlock.txt`) | `C4` | Giả thuyết | Thiếu `Ground Truth`, dễ trùng tên hoặc trang trả `200 OK` giả |
| `E-05` | `DNS Canarytoken` | `50 cảnh báo / 41 IP` | `Canarytokens` (`canary_alerts.csv`) | `B3` | Quan sát | Là IP resolver đám mây, không tách biệt được Pastebin hay Gist |

## 3. Bảng Kiểm kê Nút Thực thể

**Bảng 2:** Kiểm kê các nút thực thể và trạng thái xác minh trong Case Study 1.

| Mã nút | Loại thực thể | Giá trị | Trạng thái xác minh | Tham chiếu phát hiện |
| :--- | :--- | :--- | :--- | :--- |
| `N-01` | Kho mã nguồn mồi | `GitHub Gist commit b94dae7` | `Đã xác minh` | `F-01` |
| `N-02` | Danh tính kỹ thuật | `osinlab353`, `osintlab123@protonmail.com` | `Đã xác minh` | `F-02` |
| `N-03` | Hồ sơ ngoài lab | `42` liên kết `Sherlock` | `Chưa xác minh` | `F-02` |
| `N-04` | Hạ tầng cảnh báo | `eey9unjzh3rvce4lqafzhpt0x.canarytokens.com` | `Đã xác minh` | `F-03` |
