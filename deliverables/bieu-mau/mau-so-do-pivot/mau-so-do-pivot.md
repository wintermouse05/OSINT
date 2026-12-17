# Biểu mẫu sơ đồ liên kết pivot

## 1. Sơ đồ liên kết thực thể

Mạng lưới liên kết giữa các thực thể thu thập được và giả thuyết điều tra được minh họa trên Hình 1.

```mermaid
flowchart TD
    Root["[Thực thể khởi đầu]"] -->|"[Công cụ / Mã bằng chứng]"| Infra1["[Thực thể hạ tầng]"]
    Root -->|"[Công cụ / Mã bằng chứng]"| Actor1["[Thực thể danh tính]"]
    Infra1 -->|"[Công cụ / Mã bằng chứng]"| Ev1["[Bằng chứng xác thực]"]
    Infra1 -.->|"[Giả thuyết / Mã bằng chứng]"| Infra2["[Thực thể nghi ngờ]"]
    Actor1 -.->|"[Giả thuyết / Mã bằng chứng]"| Actor2["[Hồ sơ chưa xác minh]"]
```

**Hình 1:** Sơ đồ liên kết thực thể pivot và trạng thái xác minh.

Quy ước hiển thị: đường nét liền biểu diễn **quan sát xác thực trực tiếp**; đường nét đứt biểu diễn **giả thuyết cần kiểm chứng**.

## 2. Bảng tham chiếu cạnh liên kết

Chi tiết từng cạnh liên kết, mức tin cậy `Admiralty Code` và điều kiện kiểm chứng được liệt kê tại Bảng 1.

**Bảng 1:** Danh mục cạnh liên kết thực thể và điều kiện xác nhận.

| Mã cạnh | Thực thể nguồn | Thực thể đích | Công cụ và bằng chứng | `Admiralty Code` | Phân loại | Điều kiện xác nhận hoặc bác bỏ |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `E-01` | `[Thực thể gốc]` | `[Thực thể đích]` | `[Công cụ, EV-01]` | `[A1]` | `[Quan sát]` | `[Điều kiện đối chiếu]` |
| `E-02` | `[Thực thể nguồn]` | `[Bằng chứng]` | `[Công cụ, EV-02]` | `[A1]` | `[Quan sát]` | `[Điều kiện đối chiếu]` |
| `E-03` | `[Thực thể nguồn]` | `[Thực thể nghi ngờ]` | `[Công cụ, EV-03]` | `[A2 / B3]` | `[Giả thuyết]` | `[Điều kiện loại trừ]` |

## 3. Bảng kiểm kê nút thực thể

Danh sách các nút thực thể và trạng thái xác minh tương ứng được tổng hợp tại Bảng 2.

**Bảng 2:** Bảng kiểm kê nút thực thể và tham chiếu phát hiện.

| Mã nút | Loại thực thể | Giá trị | Trạng thái xác minh | Tham chiếu phát hiện |
| :--- | :--- | :--- | :--- | :--- |
| `N-01` | `[Tên miền / IP / Tài khoản]` | `[Giá trị thực tế]` | `[Đã xác minh]` | `[F-01]` |
| `N-02` | `[Hạ tầng / Chứng chỉ]` | `[Giá trị thực tế]` | `[Đã xác minh]` | `[F-02]` |
| `N-03` | `[Hồ sơ / Tên miền nghi ngờ]` | `[Giá trị thực tế]` | `[Chưa xác minh]` | `[F-03]` |
