# Kiến trúc nền tảng OSINT

[Trang chủ](../README.md) · [Bảng việc](../05-ke-hoach/TASKS.md) · [Nguồn](../90-nguon/README.md)

Mốc kiểm kê: 21/11/2026.

## Trạng thái

Đây là thiết kế tổng hợp từ [S05](../90-nguon/trich-xuat/S05-quy-trinh-doanh-nghiep.md) và [S06](../90-nguon/trich-xuat/S06-dashboard.md). Export chưa có repository platform hoặc môi trường chạy. FastAPI, React, PostgreSQL và Docker Compose là công nghệ được S06 đề xuất, chưa phải quyết định triển khai đã xác nhận.

```mermaid
flowchart LR
    UI[Dashboard / CLI] --> API[API và scope validation]
    API --> ORCH[Orchestrator]
    ORCH --> W[Worker và adapters]
    W --> RAW[Raw store và SHA-256]
    W --> PROC[Normalize / dedup / provenance]
    PROC --> DB[Database]
    RAW --> DB
    DB --> UI
    DB --> REPORT[Comparison / report]
    DB --> DIFF[Diff hai lần chạy]
    DIFF --> REVIEW[Alert và analyst review]
    SCHED[Scheduler] --> ORCH
```

Bốn chặng của S05: **input → routing/execution → aggregation/deduplication → report/dashboard**. Chọn nhóm leak, recon hoặc phishing theo cấu hình; chế độ toàn diện là mục dự kiến cần đo tài nguyên và kiểm chứng scope.

## Mức triển khai

| Mốc | Đầu ra kiểm chứng được |
| --- | --- |
| MVP tháng 11 theo S01 | 2–3 adapter, một DB, case/scan/tool run, raw, dữ liệu chuẩn hóa, demo CS1 đối chiếu thủ công |
| Thực nghiệm tháng 12 | CS2–CS3 làm test case; UI/bảng so sánh/report để lấy số liệu |
| Hoàn thiện tháng 01 | Bộ 5–15 adapter theo scope chốt, confidence, scheduler; diff/alert cần quyết định |
| Đánh giá/đóng gói | KPI, tài liệu chạy, ba playbook, source và dữ liệu bàn giao |

## Hợp đồng adapter đề xuất

Input: case_id, scan_id, target, scope, options. Output metadata: tool/version, status, started_at/finished_at có offset, duration, exit_code, raw_path, sha256, normalized records và error. Mỗi record giữ nguồn và liên kết artifact. Những field này tổng hợp S06 §4, §6, §7.3; schema cuối cùng cần chốt ở [T028](../08-tasks/T028.md).

Backend không ghép chuỗi shell từ dữ liệu người dùng; worker đặt timeout và giới hạn. Raw store lưu trước parse. Kết quả trong scan khác nhau không ghi đè lịch sử.

## Database theo S06

`projects` chứa scope; `scans` chứa lần thực nghiệm; `tool_runs` chứa kết quả thực thi; `assets` chứa tài sản đã chuẩn hóa; `asset_sources` giữ quan hệ nhiều nguồn; `raw_results` giữ đường dẫn/hash/metadata. Ràng buộc asset duy nhất theo scan và hostname; danh sách IP cần mô hình tương ứng. SQL phụ lục là minh họa, chưa đủ để xem là migration hoàn chỉnh.

## API đề xuất trong S06 §13

| Method | Endpoint | Mục đích |
| --- | --- | --- |
| POST | `/api/projects` | Tạo project |
| POST | `/api/projects/{id}/scans` | Tạo scan và chọn công cụ |
| GET | `/api/scans/{id}` | Xem trạng thái |
| GET | `/api/scans/{id}/assets` | Xem asset |
| GET | `/api/scans/{id}/comparison` | So sánh |
| GET | `/api/scans/{id}/report` | Xuất báo cáo |

[Ma trận](../01-yeu-cau/MA-TRAN.md) giữ đủ FR-01…FR-08 và NFR. Việc thực hiện nằm ở T028–T039; phần scheduler/diff/alert ở T045–T047.
