# Khoảng trống và chất lượng dữ liệu

[Trang chủ](../README.md) · [Bảng việc](../05-ke-hoach/TASKS.md) · [Nguồn](../90-nguon/README.md)

Mốc kiểm kê: 21/11/2026.

## Kết luận từ bộ tài liệu

Export gồm 10 tài liệu chính (kể cả biến thể), 18 ảnh và 8 tệp bằng chứng khác. Có cơ sở ghi nhận CS1 đã làm một vòng thực nghiệm và đã viết báo cáo. Chưa có source platform, database/migration, báo cáo CS2/CS3, bản tổng kết hoặc slide trong gói này. “Chưa thấy” chỉ giới hạn ở 36 tệp đã kiểm kê.

## Vấn đề cần xử lý

| Mã | Phát hiện | Ảnh hưởng | Task |
| --- | --- | --- | --- |
| DQ-01 | Báo cáo dẫn raw JSON, gist_repo và scan_lab.py nhưng export không có | Chưa tái lập được pipeline CS1, khó kiểm tra finding từ raw | [T017](../08-tasks/T017.md) |
| DQ-02 | Manifest cũ: 14 khớp, 33 thiếu, 2 không khớp sau ánh xạ tên | Không đủ căn cứ tuyên bố toàn bộ evidence được xác minh | [T018](../08-tasks/T018.md) |
| DQ-03 | `sherlock` là transcript; hash khác `osinlab353.txt` trong manifest | Chưa coi hai file là cùng artifact gốc | [T018](../08-tasks/T018.md) |
| DQ-04 | Manifest có dòng hash của chính nó, không khớp bản hiện có | Cần giữ lịch sử và tạo manifest ngoài gói; không kết luận bị sửa trái phép | [T018](../08-tasks/T018.md) |
| DQ-05 | `identity.md` ghi username Pastebin khác username trong báo cáo | Cần sửa hồ sơ hoặc giải thích lịch sử thay đổi | [T020](../08-tasks/T020.md) |
| DQ-06 | `graph.png` liên kết email lab với domain; gộp key hai kênh; nhãn 44 false positives | Sơ đồ có thể khiến kết luận mạnh hơn bằng chứng | [T016](../08-tasks/T016.md) |
| DQ-07 | Có `duck-dns.png` chưa che và `duck-dns-redacted.png`; hồ sơ identity chứa token | Phải rà bản nộp và hình nhúng, không chỉ ảnh đứng riêng | [T019](../08-tasks/T019.md) |
| DQ-08 | Canary timestamp không có offset, VM timestamp chưa chuẩn hóa | Chênh lệch giữa commit và alert chỉ xấp xỉ | [T021](../08-tasks/T021.md) |
| DQ-09 | 42 hồ sơ Sherlock chưa quy về lab nhưng được gọi false positive trong phần báo cáo | Precision tổng quát chưa có ground truth đủ; nên báo tỷ lệ xác nhận 2/44 | [T013](../08-tasks/T013.md) |
| DQ-10 | Một token chung cho hai kênh; không có token đối chứng | Không xác định được kênh gây alert, khó loại self-test | [T023](../08-tasks/T023.md) |
| DQ-11 | Ảnh thử Amass trên hcmus.edu.vn có “Killed”, chưa có log tài nguyên | Chỉ ghi nhận tiến trình bị dừng; chưa kết luận nguyên nhân OOM | [T027](../08-tasks/T027.md) |
| DQ-12 | S06 dùng 83 asset/65 DNS/35 HTTP và bảng công cụ giả lập | Không được đưa những số này thành kết quả project | [T035](../08-tasks/T035.md), [T048](../08-tasks/T048.md) |
| DQ-13 | Nhiều khẳng định trong OPSEC và phần pháp lý chưa được kiểm chứng ở đợt này | Cần biên tập và dẫn nguồn trước khi nộp | [T009](../08-tasks/T009.md) |

Chi tiết đối chiếu tệp ở [bản đồ evidence](../03-case-studies/CS1-EVIDENCE.md) và [kết quả hash](../90-nguon/KIEM-TRA-HASH.md).

## Cách đọc mức bằng chứng

- **Đã kiểm tra từ raw đang có:** số dòng CSV, số IP duy nhất, phân bố ASN/quốc gia, số hit transcript và hash file nhập.
- **Có ảnh/báo cáo:** một finding Gitleaks, lần chạy dork, hai tài khoản lab được xác nhận, thiết lập một số thành phần.
- **Chỉ có thiết kế/kế hoạch:** platform, scheduler, diff, alert tích hợp và KPI toàn hệ thống.
- **Cần kiểm chứng bên ngoài export:** phê duyệt, sở hữu hạ tầng, cấu hình VM, dữ liệu raw thiếu, tình trạng token và kết quả thực hiện ở nơi khác.
