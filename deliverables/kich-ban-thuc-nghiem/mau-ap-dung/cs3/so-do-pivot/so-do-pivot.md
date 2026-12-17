# Biểu mẫu sơ đồ liên kết pivot

## 1. Sơ đồ liên kết thực thể

Mạng lưới liên kết giữa thương hiệu mục tiêu, các tên miền thu thập được và hạ tầng máy chủ lưu trữ được minh họa trên Hình 1.

```mermaid
flowchart TD
    Root["paypal.com"] -->|"OpenPhish và urlscan.io [EV-02, EV-03]"| L1["paypal-support-portal.com (LIVE_REVIEW)"]
    Root -->|"dnstwist và VirusTotal 9 [EV-03]"| TP1["paypalrecovery.com (TP_LIVE)"]
    Root -->|"Phishing.Database [EV-02]"| TP2["paypal-account.c1w.xyz (HTTP 200)"]
    Root -->|"Phishing.Database [EV-02]"| TP3["paypal-secure-login-authentication.loophole.site (HTTP 302)"]
    Root -.->|"dnstwist và RDAP MarkMonitor [EV-03, EV-04]"| FP1["Cụm 4 miền MarkMonitor (FP_MARKMONITOR)"]
    L1 -->|"dig A và ipinfo [EV-04]"| IP1["104.21.73.177 (Cloudflare CDN)"]
    TP1 -->|"dig A và ipinfo [EV-04]"| IP2["159.100.17.236 (UltaHost VPS)"]
    TP3 -->|"dig A và ipinfo [EV-04]"| IP3["138.201.126.72 (Hetzner VPS)"]
    FP1 -.->|"IP Cluster [EV-04]"| IP4["99.83.176.46 (AS16509 Amazon)"]
```

**Hình 1:** Sơ đồ liên kết thực thể pivot và trạng thái xác minh trong Case Study 3.

Quy ước hiển thị: đường nét liền biểu diễn **quan sát xác thực trực tiếp**; đường nét đứt biểu diễn **giả thuyết cần kiểm chứng hoặc nhóm phòng vệ thương hiệu**.

## 2. Bảng tham chiếu cạnh liên kết

Chi tiết từng cạnh liên kết, mức tin cậy `Admiralty Code` và điều kiện kiểm chứng được liệt kê tại Bảng 1.

**Bảng 1:** Danh mục cạnh liên kết thực thể và điều kiện xác nhận.

| Mã cạnh | Thực thể nguồn | Thực thể đích | Công cụ và bằng chứng | `Admiralty Code` | Phân loại | Điều kiện xác nhận hoặc bác bỏ |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `E-01` | `paypal.com` | `paypal-support-portal.com` | `OpenPhish`, `urlscan.io` (`EV-02`, `EV-03`) | `A1` | `Quan sát` | Google Safe Browsing gắn cờ `Malicious` và chuỗi chuyển hướng `301/303` |
| `E-02` | `paypal.com` | `paypalrecovery.com` | `dnstwist`, `VirusTotal` (`EV-03`) | `A1` | `Quan sát` | Đạt `09` engine báo độc hại trên `VirusTotal` |
| `E-03` | `paypalrecovery.com` | `159.100.17.236` | `dig`, `ipinfo`, `RDAP` (`EV-04`) | `A2` | `Quan sát` | Bản ghi `A` trỏ về `AS214036 UltaHost Inc` |
| `E-04` | `paypal.com` | `paypal-checkout.com` và `03` miền cùng IP | `RDAP`, `infra_analyzer` (`EV-04`) | `A1` | `Bác bỏ (FP)` | Nhà đăng ký `MarkMonitor Inc.` xác nhận là tên miền phòng vệ |

## 3. Bảng kiểm kê nút thực thể

Danh sách các nút thực thể và trạng thái xác minh tương ứng được tổng hợp tại Bảng 2.

**Bảng 2:** Bảng kiểm kê nút thực thể và tham chiếu phát hiện.

| Mã nút | Loại thực thể | Giá trị | Trạng thái xác minh | Tham chiếu phát hiện |
| :--- | :--- | :--- | :--- | :--- |
| `N-01` | Tên miền phishing (`TP_LIVE` và `LIVE_REVIEW`) | `paypalrecovery.com`, `paypal-support-portal.com` | `Đã xác minh` | `F-01`, `F-02` |
| `N-02` | Hạ tầng VPS riêng | `159.100.17.236` (`UltaHost`), `138.201.126.72` (`Hetzner`) | `Đã xác minh` | `F-03` |
| `N-03` | Cụm miền phòng vệ (`FP_MARKMONITOR`) | `paypal-profile.com`, `paypal-checkout.com`, `paypal-confirmation.com`, `paypalcheckout.com` | `False Positive` | `F-04` |
