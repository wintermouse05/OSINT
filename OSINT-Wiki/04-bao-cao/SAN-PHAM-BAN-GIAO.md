# Chín sản phẩm bàn giao

[Trang chủ](../README.md) · [Bảng việc](../05-ke-hoach/TASKS.md) · [Nguồn](../90-nguon/README.md)

Mốc kiểm kê: 21/11/2026.

Danh mục theo [S01 §2.5, Bảng 1](../90-nguon/trich-xuat/S01-de-cuong.md). Tình trạng dưới đây giới hạn ở export ngày kiểm kê.

| SP | Sản phẩm dự kiến | Hiện có | Cần hoàn thiện | Task |
| --- | --- | --- | --- | --- |
| D01 | Báo cáo tổng kết 6 chương, khoảng 80–100 trang | Đề cương và báo cáo CS1 | Viết các chương, tích hợp thiết kế, kết quả 3 case, KPI, phụ lục và nguồn | [T054](../08-tasks/T054.md) |
| D02 | ROE và cam kết phạm vi | [roe-va-pham-vi.md](../../deliverables/pham-vi-roe/roe-va-pham-vi.md) (đã hoàn thiện & xác nhận) | Cập nhật ngày ký thật khi triển khai | [T002](../08-tasks/T002.md) |
| D03 | Hướng dẫn Lab OSINT | [cai-dat-lab.md](../../deliverables/huong-dan-lab/cai-dat-lab.md) | Bổ sung ảnh kiểm tra lab thực tế | [T049](../08-tasks/T049.md) |
| D04 | Cheatsheet >40 công cụ / 9 nhóm | Danh sách tên và vài thử nghiệm trong Wiki | Catalog chuẩn, cú pháp/ví dụ/giới hạn, đánh giá khoảng 15 | [T026](../08-tasks/T026.md), [T027](../08-tasks/T027.md), [T050](../08-tasks/T050.md) |
| D05 | Ba playbook có kết quả và SHA-256 | Đã hoàn thiện bản thiết kế cho cả [CS1](../../deliverables/kich-ban-thuc-nghiem/cs1/02-bao-cao-dieu-tra.md), [CS2](../../deliverables/kich-ban-thuc-nghiem/cs2/02-bao-cao-dieu-tra.md), [CS3](../../deliverables/kich-ban-thuc-nghiem/cs3/02-bao-cao-dieu-tra.md) | Chạy lab thật CS2, CS3 và đóng gói SHA-256 | [T051](../08-tasks/T051.md) |
| D06 | Mẫu report, investigation log, pivot chart | Đã hoàn thiện `3` mẫu tại `deliverables/bieu-mau/` và `9` hồ sơ áp dụng tại `mau-ap-dung/` | Thay số liệu mô phỏng CS2, CS3 sau chạy thật | [T052](../08-tasks/T052.md) |
| D07 | Source Orchestrator/EASM core | Tài liệu kịch bản kiểm chứng tại `platform/docs/` | Repo Python chạy được, adapters, schema, raw store, UI/report | [T029](../08-tasks/T029.md), [T039](../08-tasks/T039.md), [T043](../08-tasks/T043.md) |
| D08 | Quy trình và KPI giám sát OSINT | [quy-trinh-va-kpi-doanh-nghiep.md](../../deliverables/van-hanh/quy-trinh-va-kpi-doanh-nghiep.md) | Chạy kiểm chứng `T1 -> T2` trên `platform/` (`D07`) | [T048](../08-tasks/T048.md), [T053](../08-tasks/T053.md) |
| D09 | Slide 25–30 trang | Chưa thấy | Slide, demo trực tiếp/dự phòng, diễn tập | [T055](../08-tasks/T055.md), [T056](../08-tasks/T056.md) |

## Phân biệt sản phẩm CS1 và bộ bàn giao toàn đề tài

Report CS1 và graph đã hoàn thành theo mục 10; xem [kết quả đã làm](DA-HOAN-THANH.md). Trạng thái chưa đủ của D01/D05/D07/D08 bên trên chỉ nói đến bộ sản phẩm toàn đề tài, không đổi CS1 đã làm thành chưa làm.

## Bố cục sáu chương làm việc

Giữ các trục nội dung S02: (1) lý thuyết, pháp lý và OPSEC; (2) lab và quản lý bằng chứng; (3) toolkit và đánh giá, gắn thiết kế nền tảng; (4) phân tích/pivot/confidence, gắn quy trình hệ thống; (5) ba case và số liệu; (6) giải pháp, KPI, đóng góp, giới hạn và hướng phát triển. Đây là đề xuất sắp xếp để dung hòa S02/S06, cần GVHD chốt ở T054.

Wiki đã tổ chức nguồn và lập checklist, không đánh dấu các sản phẩm trên đã nghiệm thu chỉ vì có trang mang tên tương ứng.
