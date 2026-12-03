# KPI và thiết kế thực nghiệm

[Trang chủ](../README.md) · [Bảng việc](../05-ke-hoach/TASKS.md) · [Nguồn](../90-nguon/README.md)

Mốc kiểm kê: 21/11/2026.

> **Tài liệu chính thức:** [quy-trinh-va-kpi-doanh-nghiep.md](../../deliverables/van-hanh/quy-trinh-va-kpi-doanh-nghiep.md)

Nguồn thiết kế: [S01 §2.5–2.6](../90-nguon/trich-xuat/S01-de-cuong.md), [S06 §10–12](../90-nguon/trich-xuat/S06-dashboard.md). Chưa có bộ đo chính thức cho platform; bảng giả lập S06 không phải kết quả thực nghiệm.

## Đơn vị đo và công thức

Với A/B là tập kết quả đã chuẩn hóa trong cùng scope và điều kiện:

| Chỉ số | Định nghĩa làm việc |
| --- | --- |
| Total results | Dòng/record công cụ trả về sau khi loại rỗng; ghi rõ trước hay sau normalize |
| Union assets | Số asset riêng biệt trong hợp tất cả nguồn |
| Unique contribution của A | Số phần tử trong A nhưng không thuộc hợp các nguồn khác |
| Overlap hai nguồn | `|A ∩ B| / |A ∪ B| × 100%`; nếu hợp rỗng ghi N/A |
| Live DNS / HTTP | Đếm riêng tài sản phân giải được và tài sản có HTTP phản hồi, theo cách kiểm tra đã chốt |
| Runtime | Finished − started của tool run/pipeline; ghi riêng thời gian chờ và thao tác thủ công nếu so sánh automation |
| Error rate | Số tool run lỗi / tổng tool run; skip do thiếu key không gộp thành lỗi hay zero finding tùy tiện |
| Reproducibility | So sánh tập kết quả giữa các lần chạy cùng điều kiện; công bố cách tính |
| Precision | `TP/(TP+FP)` khi có nhãn đủ; với dữ liệu chỉ xác nhận một phần, công bố confirmed-hit rate và giới hạn |
| Recall/coverage | Chỉ tính recall khi có tập ground truth đủ; số asset nhiều hơn không tự là recall cao hơn |

## Bộ đo đề xuất

1. Chốt target/scope, ground truth lab, version, API quota, CPU/RAM và mạng.
2. Chạy các công cụ riêng lẻ và pipeline trên cùng mục tiêu, gần nhau về thời điểm.
3. Chốt số lần lặp trước khi đo; S06 gợi ý ba lần, chưa phải số lần đã thực hiện.
4. Lưu toàn bộ raw, normalized, tool run và lỗi; kiểm chứng một mẫu cùng tiêu chí.
5. Xuất CSV và biểu đồ có thể tính lại; báo trung tâm/độ phân tán phù hợp số lần đo.
6. Phân tích khác biệt, chất lượng, chi phí, giới hạn và giả thuyết thay thế.

## Baseline CS1 có thể dùng

CSV thực có 50 alert, 41 IP resolver, 35 alert AWS (70%), 48 US và 2 SG. Transcript có 44 hit; hai được báo cáo xác nhận là của lab. Các số này mô tả case cụ thể, không phải KPI độ chính xác của platform hay 41 kẻ tấn công. Xem [CS1](../03-case-studies/CS1.md).

[T040](../08-tasks/T040.md) so sánh CS1 qua MVP, [T041](../08-tasks/T041.md) và [T042](../08-tasks/T042.md) thực hiện hai case còn lại, [T048](../08-tasks/T048.md) tập hợp bộ KPI.
