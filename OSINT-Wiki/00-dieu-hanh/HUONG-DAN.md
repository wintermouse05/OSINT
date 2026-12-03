# Cách dùng WikiHub / WikiLM

[Trang chủ](../README.md) · [Cấu trúc dự án](CAU-TRUC-DU-AN.md) · [Bảng việc](../05-ke-hoach/TASKS.md) · [Nguồn](../90-nguon/README.md)

Mốc kiểm kê: 21/11/2026.

Wiki này là bộ tài liệu Markdown nội bộ, được tổ chức từ toàn bộ 36 tệp trong export OSINT. Có hai lớp: các trang tổng hợp để làm việc hằng ngày và nguồn gốc để đối chiếu. Thư mục Downloads được giữ nguyên; bản sao nằm trong workspace DNTN.

## Đường đi ngắn nhất

1. Mở [trang chủ](../README.md), xem việc ưu tiên và tình trạng từng nhánh.
2. Mở [bảng việc](../05-ke-hoach/TASKS.md), chọn một task P0/P1 có phụ thuộc đã xử lý.
3. Trong file task, điền `owner`, `planned_month`, đổi `status: doing` và ghi kết quả thực hiện.
4. Đánh dấu checklist, thêm bằng chứng và người kiểm tra. Đổi sang `verify` nếu cần người khác xác nhận; chỉ dùng `done` khi tiêu chí đủ.
5. Chạy `python3 scripts/refresh_hub.py` từ thư mục OSINT-Wiki để cập nhật trang chủ, bảng việc, ma trận và gói ngữ cảnh. Chạy `python3 scripts/validate_hub.py` để kiểm tra liên kết và dữ liệu.

Các bảng tổng hợp là bản sinh từ task; chỉnh trực tiếp trong `08-tasks/Txxx.md`. Sửa nội dung yêu cầu và liên kết yêu cầu–task trong [requirements.json](../01-yeu-cau/requirements.json). Các trang kiến thức là Markdown biên tập, có thể sửa trực tiếp.

## Quy ước trạng thái

| Giá trị | Cách dùng |
| --- | --- |
| `todo` | Việc cần bổ sung, chưa có bằng chứng đủ trong export; không khẳng định nhóm chưa từng làm ở nơi khác |
| `doing` | Chỉ đặt khi người phụ trách xác nhận đang thực hiện |
| `verify` | Đã có mô tả/ảnh/báo cáo nhưng cần xác minh, bổ sung hoặc sửa mâu thuẫn |
| `blocked` | Đang chờ một đầu vào cụ thể; ghi rõ lý do và người có thể giải quyết |
| `done` | Đã thực hiện theo kết quả trong report hoặc có sản phẩm tương ứng; ghi rõ căn cứ, không tự đồng nghĩa nghiệm thu toàn đề tài |
| `deferred` | Nhóm quyết định hoãn/loại khỏi mốc hiện tại; phải ghi quyết định |

P0: chốt phạm vi, bảo toàn bằng chứng và xử lý dữ liệu có token. P1: việc lõi để có MVP, ba case và bộ sản phẩm. P2: mốc sau, mở rộng hoặc đóng gói. Đây là ưu tiên do đợt hệ thống hóa đề xuất, không phải ưu tiên đã được GVHD duyệt.

## Ghi nhận tiến độ từ report

Khi report mô tả kết quả và ghi Done/Complete, ghi nhận hoạt động đó đã làm theo report. Tạo task riêng cho việc bổ sung raw, kiểm chứng lại hoặc sửa báo cáo; không gộp các việc này làm hoạt động đã thực hiện trở thành chưa làm. [Bảng hoàn thành theo report](../04-bao-cao/DA-HOAN-THANH.md) giữ sáu nhóm việc CS1 và nguồn đối chiếu.

## Bằng chứng và ngày tháng

- Tên file, mtime và lời ghi “xong” không đủ để suy nghiệm thu. Ngày trong báo cáo là ngày tác nghiệp theo nguồn; ngày 21/11/2026 là ngày kiểm kê wiki.
- Nguồn S01 có ngày 01/10/2026 và kế hoạch 09/2026–03/2027; phần ký xác nhận trong PDF chưa đủ để coi là đã phê duyệt.
- Thống kê task phản ánh việc phân rã trong wiki; không phải phần trăm hoàn thành khóa luận.
- Timestamp Canary chưa có timezone; không tự chuyển thành UTC hay giờ Việt Nam.
- Nếu có công việc đã làm ngoài export, cập nhật task kèm đường dẫn artifact, ngày và người xác nhận.

## Đọc bằng công cụ Markdown và AI

Mở cả thư mục này bằng trình đọc Markdown hoặc công cụ wiki hỗ trợ liên kết tương đối. Không cần database hay dịch vụ mạng để dùng checklist. [WIKILM.md](../WIKILM.md) là gói ngữ cảnh tổng hợp cho mô hình ngôn ngữ; dùng cùng các trang yêu cầu/case/kiến thức khi cần hỏi đáp sâu.

Không nạp mặc định `90-nguon/goc/` hoặc `90-nguon/trich-xuat/` vào dịch vụ ngoài: bản gốc có token DuckDNS, ảnh tài khoản và dữ liệu lab. Các bản chuyển nguồn được giữ để đối chiếu nội bộ. Gói WIKILM chỉ lấy phần biên tập đã chọn và bảng task, không kèm tệp raw/ảnh.

## Thêm tài liệu hoặc task

Dùng [mẫu task](../06-templates/TASK.md), cấp ID tiếp theo, thêm Rxx phù hợp vào requirements.json và ghi nguồn Sxx. Với tài liệu mới, đặt bản gốc riêng, tính hash, cập nhật inventory/source map và ghi nhật ký; không sửa các bản gốc đã nhập để làm cho hash khớp.

Lệnh `import_sources.py` dành cho lần nhập/sao chép nguồn có kiểm soát; nó từ chối ghi đè bản sao nguồn có nội dung khác. Lệnh này không biên tập lại trang kiến thức hoặc tự đổi trạng thái công việc.
