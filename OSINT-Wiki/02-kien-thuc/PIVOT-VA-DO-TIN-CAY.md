# Pivot và độ tin cậy

[Trang chủ](../README.md) · [Bảng việc](../05-ke-hoach/TASKS.md) · [Nguồn](../90-nguon/README.md)

Mốc kiểm kê: 21/11/2026.

> **Biểu mẫu chuẩn:** [mau-so-do-pivot.md](../../deliverables/bieu-mau/mau-so-do-pivot.md)

## Chuỗi CS1 được báo cáo

Commit Gist → metadata email/author lab → username → tìm bằng Sherlock → kiểm tra hai tài khoản lab. Đây là chuỗi có ý nghĩa vì liên kết đầu xuất phát từ metadata rò rỉ theo S07 §5.1–5.2. Export hiện có screenshot của finding, chưa có raw JSON/repo để kiểm tra lại toàn bộ chuỗi.

Các loại pivot được liệt kê trong [S02 Chương 4](../90-nguon/trich-xuat/S02-de-tai.md): email, username, phone, IP/domain, image và wallet. Chúng là nội dung nghiên cứu, không phải tất cả đã được thực hành.

## Sơ đồ đã biên tập để tránh nhập nhằng

```mermaid
flowchart LR
    Commit[Metadata commit Gist] --> Email[Email lab]
    Commit --> User[Username lab]
    User --> Search[Sherlock: 44 hit]
    Search --> Known[2 hồ sơ lab được báo cáo xác nhận]
    Search --> Unknown[42 hồ sơ chưa quy về lab]
    User --> Paste[Pastebin: key placeholder]
    User --> Gist[Gist: key giả đúng định dạng]
    Gist --> Leak[Gitleaks: 1 finding theo ảnh]
    Paste --> Token[Token DNS chung]
    Gist --> Token
    Token --> Alerts[50 alert / 41 IP resolver]
    Team[Tài khoản nhóm đã che] --> Domain[DuckDNS mồi]
```

Sơ đồ trên tái biểu diễn nội dung báo cáo; không tạo bằng chứng mới. Cạnh user→kênh và xác nhận hai tài khoản còn cần kiểm tra từ artifact gốc. Không nối email lab với tài khoản DuckDNS đã che khi không có căn cứ.

## Admiralty Code trong thiết kế

[S02 §4.3](../90-nguon/trich-xuat/S02-de-tai.md) yêu cầu đánh giá độ tin cậy của nguồn A–F và thông tin 1–6; [S01](../90-nguon/trich-xuat/S01-de-cuong.md) đưa tích hợp vào mốc 01/2027. Chưa có bảng chấm điểm theo evidence trong export.

Mỗi claim nên có `claim_id`, `evidence_id`, đánh giá nguồn, đánh giá thông tin, lý do, người đánh giá, thời điểm và trạng thái chưa xác minh/xác nhận/bác bỏ. Chốt ý nghĩa từng mức với tài liệu tham khảo ở T009 trước khi triển khai. Không tự đổi số nguồn trùng nhau thành mức tin cậy.

[T013](../08-tasks/T013.md) xử lý 2/44; [T016](../08-tasks/T016.md) xử lý graph; [T044](../08-tasks/T044.md) theo dõi mô hình confidence.
