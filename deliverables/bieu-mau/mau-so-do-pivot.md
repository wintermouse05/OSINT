# Biểu mẫu Sơ đồ Liên kết Pivot

## 1. Sơ đồ Liên kết Thực thể

```mermaid
flowchart TD
    Root["[Thực thể khởi đầu]"] -->|"[Công cụ / Mã bằng chứng]"| Infra1["[Thực thể hạ tầng]"]
    Root -->|"[Công cụ / Mã bằng chứng]"| Actor1["[Thực thể danh tính]"]
    Infra1 -->|"[Công cụ / Mã bằng chứng]"| Ev1["[Bằng chứng xác thực]"]
    Infra1 -.->|"[Giả thuyết / Mã bằng chứng]"| Infra2["[Thực thể nghi ngờ]"]
    Actor1 -.->|"[Giả thuyết / Mã bằng chứng]"| Actor2["[Hồ sơ chưa xác minh]"]
```

Quy ước hiển thị: đường nét liền biểu diễn **Quan sát xác thực trực tiếp**; đường nét đứt biểu diễn **Giả thuyết cần kiểm chứng**.

## 2. Bảng Tham chiếu Cạnh Liên kết

| Mã cạnh | Thực thể nguồn | Thực thể đích | Công cụ và bằng chứng | `Admiralty Code` | Phân loại | Điều kiện xác nhận hoặc bác bỏ |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `E-01` | `[Thực thể gốc]` | `[Thực thể đích]` | `[Công cụ, EV-01]` | `[A1]` | `[Quan sát]` | `[Điều kiện đối chiếu]` |
| `E-02` | `[Thực thể nguồn]` | `[Bằng chứng]` | `[Công cụ, EV-02]` | `[A1]` | `[Quan sát]` | `[Điều kiện đối chiếu]` |
| `E-03` | `[Thực thể nguồn]` | `[Thực thể nghi ngờ]` | `[Công cụ, EV-03]` | `[A2 / B3]` | `[Giả thuyết]` | `[Điều kiện loại trừ]` |

## 3. Bảng Kiểm kê Nút Thực thể

| Mã nút | Loại thực thể | Giá trị | Trạng thái xác minh | Tham chiếu phát hiện |
| :--- | :--- | :--- | :--- | :--- |
| `N-01` | `[Tên miền / IP / Tài khoản]` | `[Giá trị thực tế]` | `[Đã xác minh]` | `[F-01]` |
| `N-02` | `[Hạ tầng / Chứng chỉ]` | `[Giá trị thực tế]` | `[Đã xác minh]` | `[F-02]` |
| `N-03` | `[Hồ sơ / Tên miền nghi ngờ]` | `[Giá trị thực tế]` | `[Chưa xác minh]` | `[F-03]` |
