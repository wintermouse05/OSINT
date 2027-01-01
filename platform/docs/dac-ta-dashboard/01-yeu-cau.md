# Yêu cầu OSINT Dashboard

[Mục lục đặc tả](README.md)

## 1. Khái niệm nền tảng

**Project/case:** Trong MVP, một bản ghi `projects` là một case thực nghiệm loại `attack_surface` cho một root domain. Không tạo thêm phân cấp project chứa nhiều case khi chưa có nhu cầu đó. Một case có nhiề u lần scan độc lập.

**Scope:** Tập root domain, quy tắc cho phép subdomain, hostname loại trừ, các loại thao tác được phép và ràng buộc địa chỉ đích. Scope kiểm soát cả tiếp nhận dữ liệu và thực hiện truy vấn; có tên trong CT không tự cấp quyền gửi HTTP tới hostname đó.

**Scan:** Một lần thực nghiệm có snapshot của Scope, công cụ và cấu hình. Scan không ghi đè kết quả lịch sử. Lần chạy lại tạo scan mới có `retry_of_scan_id`.

**Tool run:** Một lần Adapter thực thi trong scan, có phiên bản, thời gian, raw artifact, kết quả và lỗi riêng. Collection và enrichment là các vai trò khác nhau.

**Asset và Provenance:** Asset của MVP là hostname trong một scan. Provenance liên kết hostname với tool run, raw artifact và vị trí record gốc; quan hệ này được giữ khi gộp trùng.

## 2. Người sử dụng và luồng chính

Một người vận hành dùng trình duyệt trên cùng máy lab. Người này tạo case, ghi Scope và ROE, chọn Adapter, tạo scan, theo dõi kết quả và tải báo cáo. Công cụ chỉ chạy ở Worker; trình duyệt không nhận secret hoặc gửi câu lệnh shell.

Luồng thực hiện: tạo case, kiểm tra cấu hình, chạy collection, lưu raw, normalize, deduplicate, thực hiện enrichment được phép, xem bảng/biểu đồ và xuất snapshot báo cáo.

## 3. Project và Scope

| ID | Quy tắc | Điều kiện chấp nhận |
| --- | --- | --- |
| WEB-01 | Tạo case với `name`, `root_domain`, `scope`, `roe_reference` | Thiếu trường bắt buộc trả lỗi ở đúng trường; chưa tạo bản ghi một phần |
| WEB-02 | Root domain là DNS hostname ASCII hợp lệ, có ít nhất hai label | Loại URL, IP literal, port, path, wildcard, ký tự điều khiển và chuỗi shell |
| WEB-03 | Chuẩn hóa domain trước lưu | Bỏ khoảng trắng hai đầu, chuyển chữ thường, bỏ một dấu chấm DNS cuối; kết quả chuẩn hóa được trả cho giao diện |
| WEB-04 | Chỉ chấp nhận IDN đã ở dạng A-label `xn--` hợp lệ | Unicode trực tiếp bị từ chối với hướng dẫn định dạng; không tự thay đổi tên bằng suy đoán |
| WEB-05 | ROE là tham chiếu hồ sơ, không phải secret hoặc tệp upload | Ghi người xác nhận Scope, thời điểm và loại thao tác được phép |
| WEB-06 | Sửa Scope có kiểm tra version và tăng `scope_version` | PATCH gửi `expected_scope_version`; version cũ trả `409 SCOPE_VERSION_CHANGED`; scan cũ giữ snapshot, Worker kiểm tra quyền hiện tại trước thao tác tiếp |

Domain con được chấp nhận khi bằng root hoặc kết thúc bằng dấu chấm cộng root. Ví dụ với `example.com`, `api.example.com` hợp lệ về quan hệ tên, `badexample.com` không hợp lệ. Đây là ví dụ xử lý chuỗi, không phải mục tiêu được ủy quyền.

Project có `archived_at` chỉ để ngừng tạo scan mới. Không xóa project, scan hoặc raw qua giao diện MVP. Khi còn scan queued/running/cancelling, được thu hẹp Scope ngay mà không cần hủy trước; không được mở rộng quyền, đổi metadata khác hoặc archive. Worker đọc quyền mới trước dispatch và poll trong run theo DD-02; request đã gửi không thể thu hồi. Với các thay đổi khác hoặc archive, phải đợi mọi scan active terminal; có thể hủy scan rồi chờ kết thúc trước khi sửa. Payload, cách xác định thu hẹp và quy tắc version ở mục Project của API Contract.

## 4. Công cụ và tạo scan

| ID | Quy tắc | Điều kiện chấp nhận |
| --- | --- | --- |
| WEB-07 | Registry các gói đã đăng ký cấp danh sách công cụ | Mỗi mục có ID, vai trò, version, input/output contract, schema tham số, capability, readiness và lý do chưa sẵn sàng; UI không hardcode tên tool |
| WEB-08 | Chọn ít nhất một collection Adapter | Chỉ DNS/HTTP enrichment không tạo thành một scan thu thập hợp lệ |
| WEB-09 | Preflight kiểm tra executable, cấu hình nguồn, quyền ghi và quota cục bộ | Công cụ được chọn không sẵn sàng thì từ chối tạo scan; chưa giả lập run thành công |
| WEB-10 | Cấu hình scan chỉ nhận trường trong schema cho phép | Không nhận đường dẫn executable, câu lệnh, cờ CLI tự do hoặc API key từ frontend |
| WEB-11 | Tạo scan là tác vụ bất đồng bộ | API trả scan ID và trạng thái `queued`; Worker chạy sau khi transaction đã commit |
| WEB-12 | Tạo trùng do double-click được xử lý bằng idempotency key | Cùng key và payload trả cùng scan; cùng key với payload khác trả `409` |

MVP có hai collection Adapter `subfinder` và `crtsh`. `subfinder` dùng bộ nguồn đã cấu hình sẵn ở Worker; không mặc định bật mọi nguồn có phí. `crtsh` chỉ truy vấn dữ liệu Certificate Transparency và có thể trả tên lịch sử hoặc wildcard.

Wildcard CT như `*.example.com` được lưu nguyên trong raw và phân loại `wildcard_record`; không biến thành hostname web có thể probe. Các hostname cụ thể trong cùng response vẫn được xử lý riêng.

## 5. Thực thi và lỗi

| ID | Quy tắc | Điều kiện chấp nhận |
| --- | --- | --- |
| WEB-13 | Có hủy scan và chạy lại | Hủy không xóa bằng chứng đã thu; chạy lại tạo ID mới, kiểm tra Scope hiện tại và không tự chạy lại sau crash |
| WEB-14 | Công cụ lỗi không làm mất công cụ thành công | Scan có thể kết thúc `partial`; giao diện hiển thị kết quả còn dùng được và nguồn thiếu |
| WEB-15 | Mỗi run giữ loại lỗi và thông tin thực thi | Có mã lỗi, exit code nếu có, timeout, version và thông báo đã loại secret |
| WEB-16 | Mọi trạng thái sống sót sau khi API khởi động lại | Worker là tiến trình riêng; công việc đã commit vẫn được đọc từ DB |
| WEB-17 | Worker chết giữa chừng được phát hiện | Khi khởi động lại, đánh dấu run đang chạy là interrupted, kết thúc scan theo quy tắc phục hồi và chờ người dùng tạo lần chạy mới |

Chi tiết enum và quy tắc kết thúc nằm trong [luồng trạng thái](02-luong-va-man-hinh.md). Kết quả rỗng hợp lệ phải được phân biệt với thiếu key, lỗi nguồn và parser không đọc được dữ liệu.

## 6. Asset và quan sát DNS/HTTP

| ID | Quy tắc | Điều kiện chấp nhận |
| --- | --- | --- |
| WEB-18 | Một hostname trong một scan chỉ có một asset | Nhiều nguồn cùng tìm thấy thì thêm Provenance; không tạo nhiều asset |
| WEB-19 | Một asset có nhiều IPv4/IPv6 và DNS record | Giữ giá trị, loại record, thời điểm và trạng thái quan sát |
| WEB-20 | DNS và HTTP có trạng thái riêng | Phân biệt `not_checked`, có kết quả, kết quả âm, timeout và bị chặn bởi Scope |
| WEB-21 | HTTP probing chỉ khi được phép | Đích, DNS resolution, redirect, port và địa chỉ kết nối phải qua guard được mô tả ở tài liệu 06 |
| WEB-22 | Kết quả nguồn thứ ba không mặc định là asset còn sống | Có hostname thu được nhưng DNS/HTTP chưa kiểm tra vẫn xuất hiện, với nhãn tương ứng |
| WEB-23 | Lọc và phân trang ở server | Lọc theo hostname, collection source, IP, DNS outcome và HTTP status code; tổng số và giới hạn trang nhất quán |

`403` hoặc `404` là HTTP response hợp lệ, không phải host chết. NXDOMAIN và DNS timeout là hai kết quả khác nhau. Một hostname có A record chưa chứng minh có web service.

## 7. So sánh, biểu đồ và báo cáo

| ID | Quy tắc | Điều kiện chấp nhận |
| --- | --- | --- |
| WEB-24 | So sánh collection Adapter trong cùng scan | Chỉ so tập hostname chuẩn hóa, trong Scope; không so số endpoint HTTP với số subdomain |
| WEB-25 | Lỗi hoặc bị hủy không bị biểu diễn thành 0 kết quả | Metric không đủ dữ liệu hiển thị N/A; dữ liệu một phần có nhãn và không làm bảng xếp hạng hoàn chỉnh |
| WEB-26 | Có dữ liệu nền cho mọi biểu đồ | Bảng và chart đọc cùng metric payload, cho kết quả khớp nhau |
| WEB-27 | Báo cáo HTML và JSON cùng một snapshot | Chỉ tạo khi scan terminal; gồm Scope, version, thời điểm, kết quả, lỗi, coverage và evidence index |
| WEB-28 | Báo cáo không kèm secret, raw hay log nguyên bản | Mọi chuỗi bên ngoài được escape; người dùng xem trước trước khi chia sẻ |

## 8. Khả năng tách và ghép công cụ

| ID | Quy tắc | Điều kiện chấp nhận |
| --- | --- | --- |
| WEB-29 | Mỗi tool có gói Adapter riêng theo BasePlugin | Gói không import Plugin khác, ORM hoặc HTTP framework; nhận các port Runner/Store cần thiết |
| WEB-30 | Core không rẽ nhánh nghiệp vụ theo tên tool | Thêm collector cùng contract chỉ đổi gói Plugin, đăng ký và cấu hình; route scan và trang Assets giữ nguyên |
| WEB-31 | Pipeline ghép step bằng input/output contract có version | Sai type/version, reference, chu trình hoặc Scope thì từ chối trước thực thi |
| WEB-32 | Scan khóa plan và Plugin version tại thời điểm tạo | Thay template, disable/gỡ tool không sửa dữ liệu cũ hoặc âm thầm thay version scan queued |

Hợp đồng, giới hạn và phép kiểm chứng MOD-01–MOD-08 ở [Plugin và Pipeline](07-plugin-va-pipeline.md). MVP vẫn dùng form chọn công cụ và cờ enrichment; chưa có workflow editor hoặc tải Plugin từ web.

## 9. Chất lượng và giới hạn ban đầu

Các giới hạn này là mục tiêu cần kiểm chứng, không phải số đo của phần mềm hiện có.

| Thuộc tính | Giá trị thiết kế ban đầu |
| --- | --- |
| Thực thi | Một Worker, một scan active, các Adapter chạy lần lượt |
| Hàng đợi | Tối đa 10 scan queued; quá giới hạn trả `429` |
| Timeout | Mặc định 300 giây mỗi collection run; toàn scan tối đa 1.800 giây |
| Kích thước | Tối đa 10.000 hostname trong Scope mỗi scan; giới hạn raw 50 MiB mỗi run |
| Phân trang | Mặc định 50, tối đa 100 asset mỗi trang |
| Polling | 2 giây lúc trang scan đang mở; dừng khi scan terminal |
| Phản hồi API cục bộ | P95 dưới 1 giây cho GET đã phân trang trên fixture 10.000 asset, không tính tool/network bên ngoài |
| Dừng công cụ | Worker nhận yêu cầu hủy trong 2 giây; chờ dừng mềm tối đa 5 giây trước khi dừng cưỡng bức |

Nếu vượt giới hạn raw hoặc asset, giữ dữ liệu đã thu với cờ `truncated`, ghi lý do và không công bố kết quả đó là tập hoàn chỉnh. Người vận hành chỉ thay giới hạn bằng cấu hình backend đã lưu version.

## 10. Bổ sung vận hành sau review

Các yêu cầu sau được bổ sung ngày 12/12/2026 cho MVP tích hợp. Đây là thiết kế cần triển khai; giao diện demo hiện tại chưa được ghi nhận đáp ứng các yêu cầu này.

| ID | Quy tắc | Điều kiện chấp nhận |
| --- | --- | --- |
| WEB-33 | Hiển thị trạng thái từng step độc lập với scan | Core merge có status/reason riêng; failed/cancelled scan không tự làm merge thành succeeded; progress đếm step terminal |
| WEB-34 | Coverage phân biệt số 0 với chưa đo | DNS/HTTP có eligible, checked, positive và status; đã kiểm tra nhưng không có response hiển thị 0, chưa chạy hiển thị Chưa kiểm tra |
| WEB-35 | Form tham số sinh từ schema Plugin | Hỗ trợ boolean, enum, integer/number và string có giới hạn; schema không hỗ trợ khiến tool không chọn được, không mở ô nhập CLI/secret tự do |
| WEB-36 | Hiển thị queue và readiness hệ thống | Một running/cancelling, tối đa 10 queued; UI xem API/DB/Worker/storage và lý do unavailable từ dữ liệu backend, không giả số 0 khi DB lỗi |
| WEB-37 | Timeline sự kiện có lưu trữ | Lưu các chuyển trạng thái, preflight, timeout, parser summary, Scope revoked và recovery; phân trang/cursor, message allowlist, không raw/stdout/secret |
| WEB-38 | So sánh thời lượng có định nghĩa phép đo | Phân biệt elapsed run, execution, queue wait và elapsed scan; 0 đo được khác null; giữ elapsed của run lỗi nhưng không xếp vào runtime hoàn thành |
| WEB-39 | Báo cáo chẩn đoán không phụ thuộc số asset | Terminal scan có run/event/evidence cuối được xuất diagnostic report khi asset rỗng; giữ lỗi, coverage và trạng thái, không kết luận thu thập hoàn tất |
| WEB-40 | Hiển thị metadata và lần kiểm chứng evidence | Có ID/class/kind/size/hash, trạng thái kiểm tra và checked_at; missing/mismatch chặn report mới; không có tải raw tùy ý hoặc sửa hash gốc |

`WEB-35` cụ thể hóa WEB-07/10/29–30; WEB-38 cụ thể hóa WEB-15/24; WEB-39–40 cụ thể hóa WEB-27–28. Không thay sáu bảng gốc, không bổ sung tài khoản nhiều người hoặc mở dịch vụ ra Internet. Trạng thái thực hiện và dependency được quản lý trong [kế hoạch triển khai](08-ke-hoach-trien-khai.md).

## 11. Phạm vi sau MVP

Diff hai scan, benchmark nhiều lần chạy, Finding/human review và Scheduler/notification thuộc mốc sau MVP. Benchmark và Admiralty vẫn là phần cần hoàn thiện theo đề tài; việc hoãn khỏi MVP không loại chúng khỏi sản phẩm cuối. Tab tiến độ đồ án liên kết yêu cầu/task/evidence là tùy chọn, chưa đưa thành điều kiện nghiệm thu MVP. Không tạo thêm workflow editor hoặc chức năng upload Plugin từ web trong lượt cập nhật này.
