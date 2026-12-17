# CS3 — Phát hiện và phân tích phishing

[Trang chủ](../README.md) · [Bảng việc](../05-ke-hoach/TASKS.md) · [Nguồn](../90-nguon/README.md)

Mốc cập nhật: 16/12/2026.

**Trạng thái: Đã hoàn thành thực nghiệm thật trên Kali Linux và Whonix Gateway (phiên `2026-12-15T18-19-48Z` và `2026-12-15T18-23-24Z`) với cấu hình Mức 1 (`30` mẫu kiểm chứng, `50` mục tiêu hạ tầng), tổng hợp `3.008` ứng viên, `1.260` cảnh báo (`T2` ghi nhận `0` cảnh báo mới), `08 TP`, `05 FP` (`MarkMonitor`), `17 Needs_Review`, `Precision = 61,54%`, `FPR = 38,46%`. Đã cập nhật đồng bộ tại [CS3 Kế hoạch](../../deliverables/kich-ban-thuc-nghiem/cs3/01-ke-hoach-va-thiet-lap.md), [CS3 Báo cáo](../../deliverables/kich-ban-thuc-nghiem/cs3/02-bao-cao-dieu-tra.md) và [CS3 Hồ sơ Áp dụng](../../deliverables/kich-ban-thuc-nghiem/mau-ap-dung/cs3/bao-cao-osint.md).** Nguồn [S02 §5.3](../90-nguon/trich-xuat/S02-de-tai.md), [S01 tháng 12/2026](../90-nguon/trich-xuat/S01-de-cuong.md).

## Mục tiêu

Dùng dữ liệu domain/CT và nguồn công khai hoặc dữ liệu mô phỏng đã chốt để phát hiện ứng viên phishing, phân tích liên kết hạ tầng và thử quy trình cảnh báo sớm. Nguồn liệt kê trong tài liệu gồm urlscan.io, PhishTank, VirusTotal, CT và DNSTwist; chọn bộ thực dùng dựa trên scope và khả năng tích hợp.

## Playbook nháp

1. Chốt thương hiệu/domain mô phỏng, phạm vi, câu hỏi nghiên cứu và nhãn ground truth.
2. Chọn nguồn dữ liệu, lưu metadata về thời điểm/cách thu và điều kiện sử dụng.
3. Tạo module phishing theo hợp đồng adapter, lưu raw và normalized records với provenance.
4. Pivot domain → certificate/hosting/IP hoặc liên kết khác có evidence; tách quan sát với giả thuyết.
5. Analyst xác minh nhãn, ghi lý do confidence, false positive và trường hợp chưa xác định.
6. Thử cảnh báo trên kênh lab đã chọn; đo độ trễ chỉ khi đồng hồ và thời điểm ground truth đủ.
7. Xuất báo cáo, timeline/graph, số liệu đánh giá và giới hạn.

## Tiêu chí đóng

- [ ] Kịch bản/ROE, ownership và bộ nhãn xác định trước.
- [ ] Raw/hash/log/normalized data và phiên bản adapter.
- [ ] Graph có nguồn cho từng cạnh, confidence có lý do.
- [ ] Báo cáo và số liệu false positive/độ trễ với mẫu số rõ ràng.
- [ ] Cảnh báo thử có bằng chứng, không đồng nhất “domain giống tên” với “đã chứng minh phishing”.

Task chủ: [T042](../08-tasks/T042.md). Phụ thuộc: T002, T003, T029, T032. Mức tích hợp cảnh báo cuối kỳ cần chốt ở T001/T047. Phụ trách chính tháng 12 theo S01: Đỗ Duy Đông và Nguyễn Phan Hùng Linh, chưa tự gán nhiệm vụ cụ thể.
