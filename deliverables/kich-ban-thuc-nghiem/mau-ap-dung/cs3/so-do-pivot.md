# Biểu mẫu Sơ đồ Liên kết Pivot — Case Study 3

## 1. Sơ đồ Liên kết Thực thể

```mermaid
flowchart TD
    Brand["paypal.com (Thương hiệu mục tiêu)"] -->|"crt.sh & OpenPhish [EV-02]"| TP1["secure-paypal-verify.xyz (VT 14/93)"]
    Brand -->|"crt.sh & OpenPhish [EV-02]"| TP2["pp-verify-center.cfd (VT 7/93)"]
    Brand -->|"urlscan.io & OpenPhish [EV-02]"| TP3["paypal-account-update.top (VT 11/93)"]
    Brand -.->|"Giả thuyết từ khóa: crt.sh [EV-02]"| FP1["paypal-careers-blog.org (FP - Parked)"]
    TP1 & TP2 -->|"dig A & ipinfo.io [EV-04]"| IP1["IP 198.51.100.45 (VPS lưu trữ chung)"]
    TP1 & TP2 -->|"crt.sh [EV-02]"| SSL1["Chứng chỉ Let's Encrypt đa tên miền (< 7 ngày)"]
    IP1 -.->|"Giả thuyết cùng hạ tầng: Shodan [EV-04]"| Ports["Port 22, 80, 443 (Nginx)"]
```

**Hình 1:** Sơ đồ liên kết thực thể Pivot cho Case Study 3.

Quy ước hiển thị: đường nét liền biểu diễn **Quan sát xác thực trực tiếp**; đường nét đứt biểu diễn **Giả thuyết cần kiểm chứng hoặc False Positive**.

## 2. Bảng Tham chiếu Cạnh Liên kết

**Bảng 1:** Tham chiếu các cạnh liên kết và điều kiện xác nhận trong Case Study 3.

| Mã cạnh | Thực thể nguồn | Thực thể đích | Công cụ và bằng chứng | `Admiralty Code` | Phân loại | Điều kiện xác nhận hoặc bác bỏ |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `E-01` | `paypal.com` | `secure-paypal-verify.xyz` | `VirusTotal`, `urlscan.io` (`EV-03a`, `EV-03b`) | `A1` | Quan sát | `14/93` engine báo độc hại và ảnh chụp giả đăng nhập PayPal |
| `E-02` | `secure-paypal-verify.xyz` | `198.51.100.45` | `dig`, `ipinfo.io` (`EV-04`) | `A2` | Giả thuyết | Kiểm tra ASN xem có phải `Shared Hosting` hay VPS riêng |
| `E-03` | `secure-paypal-verify.xyz` & `pp-verify-center.cfd` | `Chứng chỉ Let's Encrypt` | `crt.sh` (`EV-02`) | `A1` | Quan sát | Cùng xuất hiện trong trường SAN của chứng chỉ mới `< 7 ngày` |
| `E-04` | `paypal.com` | `paypal-careers-blog.org` | `crt.sh`, `urlscan.io` (`EV-03b`) | `A1` | Bác bỏ (`FP`) | `00/93` engine và ảnh chụp là trang *parked domain* |

## 3. Bảng Kiểm kê Nút Thực thể

**Bảng 2:** Kiểm kê các nút thực thể và trạng thái xác minh trong Case Study 3.

| Mã nút | Loại thực thể | Giá trị | Trạng thái xác minh | Tham chiếu phát hiện |
| :--- | :--- | :--- | :--- | :--- |
| `N-01` | Tên miền phishing (`TP`) | `secure-paypal-verify.xyz`, `pp-verify-center.cfd`, `paypal-account-update.top` | `True Positive` | `F-01` |
| `N-02` | Hạ tầng chung | `198.51.100.45`, chứng chỉ `Let's Encrypt` `< 7 ngày` | `Đã xác minh` | `F-02` |
| `N-03` | Tên miền vô hại (`FP`) | `paypal-careers-blog.org`, `my-paypal-integration.dev` | `False Positive` | `F-03` |
