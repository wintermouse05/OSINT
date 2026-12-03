# Quy trình giám sát OSINT doanh nghiệp

[Trang chủ](../README.md) · [Bảng việc](../05-ke-hoach/TASKS.md) · [Nguồn](../90-nguon/README.md)

Mốc kiểm kê: 21/11/2026.

> **Tài liệu chính thức:** [quy-trinh-va-kpi-doanh-nghiep.md](../../deliverables/van-hanh/quy-trinh-va-kpi-doanh-nghiep.md)

[S05](../90-nguon/trich-xuat/S05-quy-trinh-doanh-nghiep.md) mô tả hướng vận hành liên tục: scheduler → orchestrator → diff dữ liệu → cảnh báo → analyst phân tích → cập nhật dashboard. Đây là thiết kế dự kiến; export chưa có bằng chứng lịch chạy, kênh cảnh báo hoặc triển khai doanh nghiệp.

| Bước | Máy xử lý | Con người kiểm tra | Minh chứng cần lưu |
| --- | --- | --- | --- |
| Chuẩn bị | Nạp scope, adapter, key và lịch | Owner xác nhận mục tiêu/ROE | Cấu hình có version và phê duyệt |
| Thu thập | Chạy module, lưu raw và chuẩn hóa | Rà lỗi/quota/mất nguồn | Scan, tool_runs, hashes |
| So sánh | Added/removed/changed giữa các scan tương đương | Kiểm tra scan lỗi có gây diff giả | Diff và liên kết hai snapshot |
| Cảnh báo | Gửi thông tin đủ triage theo rule đã chốt | Xác minh, phân ưu tiên và nhận trách nhiệm | Alert ID, analyst, quyết định |
| Phân tích | Hỗ trợ pivot và confidence | Đánh giá claim, tác động và giả thuyết | Evidence graph, lý do chấm điểm |
| Đánh giá | Tính KPI và xuất dashboard/report | Chỉnh rule, scope và lịch theo số liệu | Báo cáo định kỳ, feedback log |

Giờ 00:00 và lệnh với techcorp.com trong S05 là ví dụ, không phải lịch hoặc target được cấp quyền cho project. Wiki chưa tạo cron hay gửi thông báo. Chốt kênh và lịch cụ thể khi thực hiện [T045](../08-tasks/T045.md), [T046](../08-tasks/T046.md), [T047](../08-tasks/T047.md).

SOP cuối phải nói rõ cách xử lý nguồn lỗi, key hết quota, cảnh báo trùng, dữ liệu nhạy cảm, ownership và quy trình đóng alert. Liên kết [KPI](KPI-VA-THUC-NGHIEM.md) với từng mục tiêu vận hành, không hứa “tự động 100%” cho cả khâu phân tích/ra quyết định.

[T053](../08-tasks/T053.md) là việc hoàn thiện SOP sau khi các thành phần có bằng chứng chạy trong lab.
