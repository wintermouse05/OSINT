# Kịch bản Kiểm chứng Quy trình Vận hành Doanh nghiệp trên `platform/`

| Thuộc tính | Nội dung |
| :--- | :--- |
| Mã sản phẩm liên kết | `D07` (`platform/`) và `D08` (`deliverables/van-hanh/quy-trinh-va-kpi-doanh-nghiep.md`) |
| Mục đích tệp | Mô tả kịch bản chạy thử tích hợp `2` chu kỳ (`T1` $\rightarrow$ `T2`) để chứng minh quy trình vận hành và bộ `KPI` hoạt động thực tế trên `platform/` |
| Hạ tầng mục tiêu giả lập | Tên miền `osint-lab-cs2.tech`, Cloud VM `203.0.113.10` và kho mã nguồn mồi |
| Trạng thái | Chờ hoàn thiện mã nguồn `platform/` (`D07`) để thực thi và chụp bằng chứng |

## 1. Mục tiêu Kiểm chứng

Thử nghiệm vận hành `platform/` theo đúng quy trình `5` bước đề xuất cho doanh nghiệp: thiết lập tập tài sản gốc (`T1`), tạo biến động phát sinh, phát hiện thay đổi `Diff` (`T2`), tự động tính `KPI`, xuất báo cáo `HTML/JSON` và gửi cảnh báo qua `Webhook`.

## 2. Kịch bản Chạy Thử `2` Chu kỳ (`T1` đến `T2`)

| Chu kỳ | Thao tác thực hiện trên `platform/` | Kết quả kiểm chứng cần đạt |
| :--- | :--- | :--- |
| **Chu kỳ `T1` (Tập tài sản gốc)** | Khai báo `osint-lab-cs2.tech`, `203.0.113.10` và kho mã nguồn mẫu vào tệp cấu hình `platform/`; chạy quét lần `1` | Lưu `raw/`, tạo `evidence.sha256`, xuất `baseline.json` và báo cáo `HTML` gốc |
| **Tạo biến động giả lập** | Mở thêm `port` `8080` trên Cloud VM hoặc thêm `01` `subdomain` thử nghiệm mới | Tạo ra trạng thái thay đổi thực tế giữa `T1` và `T2` |
| **Chu kỳ `T2` (`Diff` & Cảnh báo)** | Chạy `platform/` lần `2`; bộ `Diff Engine` đối chiếu tự động với `baseline.json` | Chỉ ra đúng biến động mới, tự tính `kpi_summary.json` và gửi cảnh báo qua `Webhook` / `log JSON` |
| **Đóng sự cố và đo `MTTR`** | Đóng `port` `8080`, cập nhật lại tập tài sản gốc và ghi nhận thời gian xử lý | Chứng minh trọn vẹn vòng đời phát hiện, cảnh báo và đo `KPI` |
