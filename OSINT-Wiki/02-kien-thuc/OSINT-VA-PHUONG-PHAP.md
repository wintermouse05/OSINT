# OSINT và phương pháp nghiên cứu

[Trang chủ](../README.md) · [Bảng việc](../05-ke-hoach/TASKS.md) · [Nguồn](../90-nguon/README.md)

Mốc kiểm kê: 21/11/2026.

## Vai trò trong đề tài

[S02, Chương 1 và 4](../90-nguon/trich-xuat/S02-de-tai.md) đặt nền cho thu thập thông tin công khai, phân tích và phổ biến kết quả; [S01 §2.4](../90-nguon/trich-xuat/S01-de-cuong.md) phát triển thành quy trình bán tự động có analyst xác minh. Nội dung dưới đây là cách tổ chức kiến thức từ tài liệu, chưa thay thế chương cơ sở lý thuyết có trích dẫn đầy đủ.

| Bước của chu trình | Đầu ra cần quản lý trong project |
| --- | --- |
| Lập kế hoạch/định hướng | Câu hỏi nghiên cứu, scope, ROE, mục tiêu sở hữu/được phép |
| Thu thập | Tool run, tham số, phiên bản, raw output và thời điểm |
| Xử lý | Parse, lọc scope, normalize, dedup, provenance |
| Phân tích | Pivot, đối chiếu, confidence, phát hiện và giả thuyết thay thế |
| Phổ biến | Báo cáo, timeline, graph và khuyến nghị gắn evidence |
| Phản hồi/đánh giá | KPI, góp ý, giới hạn và thí nghiệm tiếp theo |

Phần lý thuyết cần phân biệt OSINT với HUMINT/SIGINT/GEOINT/IMINT; phân loại web công khai, dữ liệu kỹ thuật, tài liệu chính phủ, mạng xã hội và các loại nguồn khác trong scope. Việc mở rộng sang nguồn nhạy cảm không tự được đưa vào thực nghiệm chỉ vì xuất hiện trong danh mục nguồn.

## Nghiên cứu và kiểm chứng

Bốn phương pháp trong S02: nghiên cứu tài liệu, thực nghiệm, phân tích–tổng hợp và case study. Mỗi kết luận trong báo cáo nên trả lời: dữ liệu nào hỗ trợ, đã kiểm chứng bằng cách nào, giả thuyết thay thế là gì, giới hạn suy luận ở đâu.

Với CS1, DNS alert cho thấy resolver phân giải hostname mồi; chính dữ liệu đó không xác định người vận hành hoặc ý định tấn công. Đây là ví dụ nên dùng trong chương phương pháp để phân biệt quan sát và diễn giải.

## Việc nối tiếp

[T008 — viết chương lý thuyết](../08-tasks/T008.md), [T009 — rà nguồn](../08-tasks/T009.md), [T044 — mô hình confidence](../08-tasks/T044.md). Dùng [mẫu báo cáo](../06-templates/BAO-CAO.md) để giữ lập luận gắn với evidence.
