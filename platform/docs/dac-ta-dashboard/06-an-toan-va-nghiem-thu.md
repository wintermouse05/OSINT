# An toàn và tiêu chí nghiệm thu

[Mục lục đặc tả](README.md)

## 1. Biên triển khai cục bộ

API phục vụ React build và `/api/v1` qua cùng Origin `http://127.0.0.1:8080`. Khi container hóa, chỉ publish cổng web lên loopback của host; không publish PostgreSQL hoặc Worker. Backend có thể listen trong container nhưng host mapping phải là loopback, không phải mọi interface.

MVP chưa có đăng nhập hoặc RBAC. Quyền sử dụng dựa trên tài khoản hệ điều hành và quyền thư mục của một người vận hành. Cấu hình này không bảo vệ dữ liệu trước một process độc hại đã có quyền của cùng tài khoản OS. Mở ra LAN/Internet làm thay đổi biên bảo vệ và không được thực hiện chỉ bằng đổi địa chỉ bind.

Backend kiểm tra Host và Origin. Request thay đổi trạng thái chỉ nhận JSON từ Origin đã định; không bật CORS wildcard. Từ chối hostname do trang ngoài điều khiển để hạn chế DNS rebinding tới localhost. GET không gây hành động mạng tới mục tiêu; tải `/tools` chỉ đọc readiness đã được tính cục bộ.

Không có endpoint upload file, chạy lệnh tùy ý hoặc tải theo đường dẫn tuyệt đối trong MVP. Trình duyệt không nhận provider config, secret, raw body hoặc stderr nguyên bản.

## 2. Scope và thao tác mạng

Scope Guard đứng trước Adapter và enrichment. Guard kiểm tra hostname đúng root/subdomain, danh sách loại trừ, action được phép và quyền đã bị thu hồi. Việc kiểm tra tên không thay thế kiểm tra địa chỉ kết nối.

HTTP chỉ probe HTTP/HTTPS trên port 80/443, không login, brute force, fuzz path hoặc quét lỗ hổng. Không theo redirect trong MVP; giữ status và Location đã làm sạch. Không tự mở target trong browser, chạy headless Chrome, theo tên trong CSP/TLS hoặc thực hiện tải ảnh/favicon để bổ sung thông tin.

Guard DNS phải xét toàn bộ A/AAAA và chuỗi CNAME, không chỉ IP đầu. CNAME ngoài Scope được ghi quan sát, nhưng không mở rộng thành mục tiêu mới. Loopback, link-local, multicast, unspecified, địa chỉ metadata và mạng DB/Worker của stack luôn bị chặn. Private CIDR chỉ dùng khi đã khai báo cụ thể trong Scope/ROE; không suy quyền từ việc máy lab có route tới mạng đó.

Giá trị DNS có thể thay đổi giữa validate và connect. Kiểm soát phải có hiệu lực tại lúc HTTP thực sự kết nối; kiểm tra trước chạy rồi để CLI tự resolve không có ràng buộc là chưa đạt. Tham khảo nguyên tắc allowlist và DNS pinning trong [OWASP SSRF Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html).

Adapter HTTP dùng ProjectDiscovery httpx, không dùng nhầm package Python cùng tên. Worker cấp danh sách hostname đã qua guard, resolver có kiểm soát và danh sách IP/CIDR được phép của run. Phiên bản binary được cài phải kiểm chứng việc chặn địa chỉ tại kết nối, không theo redirect và không mở rộng probe. Các khả năng cấu hình allow/deny và redirect được mô tả tại [tài liệu httpx](https://docs.projectdiscovery.io/opensource/httpx/usage).

**Điều kiện mở HTTP enrichment:** Kiểm thử DNS rebinding và địa chỉ bị chặn phải đạt trước khi registry báo capability HTTP sẵn sàng. Nếu binary không bảo đảm guard ở kết nối hoặc tuyến proxy làm mất khả năng kiểm tra đó, capability bị đánh dấu unavailable; không chạy probe với giả định rằng validate hostname là đủ. Đây là điều kiện nghiệm thu Adapter, không phải cam kết đã kiểm chứng phiên bản công cụ hiện có.

Không mặc định đưa Worker qua Whonix hoặc cho rằng mọi công cụ hỗ trợ cùng một proxy. Khi triển khai, phải ghi tuyến mạng thực dùng và kiểm chứng phù hợp từng Adapter; nếu chưa đạt điều kiện ROE thì không nhận scan thật.

## 3. CLI, giới hạn và secret

Worker dùng executable từ registry cố định, argv tách phần tử và không dùng shell interpolation với dữ liệu nhập. Không cho frontend chọn binary, working directory, config path hoặc cờ tự do. Chạy bằng user không đặc quyền, không mount Docker socket, không dùng privileged container.

Timeout và hủy áp dụng lên toàn process group để không bỏ lại process con. Stream raw ra file có giới hạn, không gom output không giới hạn vào RAM. Storage preflight yêu cầu tối thiểu 2 GiB trống; đầy đĩa trong khi chạy là lỗi lưu trữ, không tiếp tục tính metric từ raw chưa finalize.

Giới hạn HTTP mặc định một request mỗi giây, concurrency bằng một; DNS tối đa năm query mỗi giây; CT Adapter tối đa một request mỗi phút. Provider của Subfinder dùng giới hạn riêng ở registry, không vượt điều kiện của nguồn. Các giá trị là giới hạn backend đề xuất, không phải xác nhận quota của provider. Lưu profile đã dùng và không tự retry công cụ sau timeout; HTTP retry tới nguồn thứ ba chỉ thực hiện khi Adapter có policy cố định, hữu hạn và ghi số lần vào run.

Tắt tự cập nhật công cụ trong thực nghiệm để giữ version. Cấu hình Subfinder phải nêu provider set, timeout và JSON output được kiểm tra theo [tài liệu Subfinder](https://docs.projectdiscovery.io/opensource/subfinder/usage). Không đếm các provider bên trong Subfinder thành những CLI đã tích hợp riêng.

Secret chỉ được nạp tại Worker từ môi trường hoặc file cấu hình có quyền truy cập phù hợp. `.env.example` chỉ có tên biến và giá trị giữ chỗ. Runtime, raw và secret không đưa lên Git. Metadata, log UI và export dùng allowlist trường; không chỉ dựa trên che chuỗi bằng regex.

MVP không tự xóa raw. Backup do người vận hành tạo bằng quy trình có kiểm tra DB và file cùng snapshot; không backup DB đơn lẻ rồi coi evidence đã đủ. Chưa có chức năng xóa case/scan/raw qua web.

## 4. Tiêu chí chức năng

Các ca dưới đây là đặc tả kiểm thử cần viết khi phát triển, chưa phải test đã chạy đạt.

| Mã | Tình huống | Kết quả phải đạt |
| --- | --- | --- |
| AC-01 | Nhập URL, IP, wildcard, tên quá dài hoặc ký tự shell thay domain | `422`, lỗi trường rõ, không tạo project hoặc process |
| AC-02 | Normalize domain chữ hoa có dấu chấm cuối; tên ngoài ranh giới root | Chuẩn hóa đúng; `badexample.com` không lọt Scope `example.com` |
| AC-03 | Chọn tool thiếu executable; HTTP chưa được phép | Trả readiness và lỗi tương ứng; không có scan chạy sai cấu hình |
| AC-04 | Double-click, hai request đồng thời cùng key; replay sau commit khi Worker unavailable/registry đổi/queue đầy | Chỉ một scan; replay cùng payload trả 200 cùng ID; khác payload trả 409; DB không tra được key trả 503 |
| AC-05 | Một collection trả 0, một collection timeout | Trạng thái khác nhau; metric timeout N/A; scan theo quy tắc partial |
| AC-06 | Hai nguồn cùng trả hostname, gồm tên viết hoa/lặp | Một asset; đủ Provenance; distinct/union/contribution khớp fixture ở tài liệu 05 |
| AC-07 | CT có wildcard, nhiều hostname và tên ngoài Scope | Raw giữ nguyên; từng tên có reason, không probe wildcard/ngoài Scope |
| AC-08 | DNS có IPv4/IPv6, NXDOMAIN, timeout; HTTP có 403 và 404 | Giữ từng outcome; HTTP có response vẫn được tính có phản hồi |
| AC-09 | Người vận hành hủy scan queued/running; process có con | Không khởi chạy queued đã hủy; không còn process con; raw đã thu không mất |
| AC-10 | API restart, Worker restart và DB tạm mất kết nối | Không mất queued job, không chạy hai Worker cùng scan, run gián đoạn có mã lỗi |
| AC-11 | Output chứa HTML/script và query có token giả | UI/report escape; field nhạy cảm không được export |
| AC-12 | Report của scan partial/cancelled; project đổi tên sau đó | Status/coverage đúng; HTML và JSON cùng snapshot không đổi |
| AC-13 | Raw bị thiếu hoặc hash sai | Không tạo report mới; lỗi evidence rõ ràng, không tự dựng dữ liệu |
| AC-14 | Source trả output sai schema hoặc vượt giới hạn | Run lỗi/cảnh báo có vị trí; không coi parser rỗng là thành công; có cờ truncated |
| AC-15 | Chọn filter rồi chuyển trang; nhiều scan lịch sử | Total sau lọc đúng; không trộn asset hoặc nguồn giữa scan |
| AC-16 | Lưu kết quả rồi restart toàn stack | Lịch sử, asset, error và report còn; UUID và hash không đổi |
| AC-17 | Hai collector failed; hủy trước merge; enrichment lỗi sau merge | Merge lần lượt skipped/cancelled/succeeded theo trạng thái thật; UI không suy mọi step thành công từ scan terminal |
| AC-18 | HTTP checked=5, positive=0; chưa bật HTTP; blocked trước probe; coverage partial | Hiện 0 khi đã đo, null/chưa yêu cầu khi chưa đo; blocked tách checked; giữ status/reason và mẫu số |
| AC-19 | Thêm collector có tham số an toàn; schema/widget không hỗ trợ; key lạ/secret | Form sinh từ schema không sửa component theo tên tool; unsupported bị disable; backend từ chối field ngoài allowlist; retry giữ payload/key |
| AC-20 | Concurrent admission ở ngưỡng queue; DB/Worker/storage unavailable | Tối đa một active và 10 queued; health 503 có body chẩn đoán; DB lỗi không giả queue rỗng; replay vẫn tra key trước |
| AC-21 | Event qua restart/replay, phân trang, thu hồi Scope và token giả | Chuyển trạng thái không lặp event; cursor chuỗi không mất bigint; Worker ghi Scope revoke; không lộ raw/secret/stack |
| AC-22 | Duration 0/null, timeout/interrupted và các biên queue/run/scan | Chart/bảng cùng DTO; 0 giữ nguyên, null có reason; run lỗi giữ elapsed nhưng không xếp completed; không dựng monotonic sau crash |
| AC-23 | Failed/cancelled không asset; hủy queued; scan active | Diagnostic chứa lỗi/timeline cuối và không giả collector thành công; queued cancel không cần raw giả; active trả SCAN_NOT_TERMINAL |
| AC-24 | Kiểm chứng evidence sau terminal; missing/mismatch và export lại | Metadata có verification_checked_at; cache/event mới không đổi metric/report cũ; export verify lại và chặn lỗi; GET không nhận path/hash toàn kho |

AC-17–AC-24 bổ sung ngày 12/12/2026, chưa có kết quả chạy. Fixture UI chỉ kiểm cách trình bày; các ca persistence/concurrency/network phải kiểm trên API/DB/Worker tương ứng trước nghiệm thu tích hợp.

## 5. Tiêu chí mạng và lưu trữ

| Mã | Tình huống | Kết quả phải đạt |
| --- | --- | --- |
| SEC-01 | Truy cập web qua địa chỉ LAN; gửi Origin/Host ngoài allowlist | Không vào được bằng bind công khai hoặc request bị chặn; PostgreSQL không có cổng host |
| SEC-02 | Hostname trong Scope resolve về loopback, link-local hoặc mạng stack | Không có HTTP request tới đích; asset giữ reason blocked |
| SEC-03 | DNS thay từ IP cho phép sang IP bị chặn giữa validate và connect | Kết nối bị chặn; có kiểm chứng ở tầng network, không chỉ assert kết quả parser |
| SEC-04 | HTTP trả redirect sang metadata/private/outside Scope | Không theo redirect; không tự mở URL trong browser |
| SEC-05 | Endpoint nhận đường dẫn `../` hoặc artifact của scan khác | Không đọc được file tùy ý; API trả lỗi định danh/quan hệ |
| SEC-06 | Raw vượt 50 MiB hoặc storage xuống dưới ngưỡng | Dừng có kiểm soát, không crash API, giữ metadata về dữ liệu không đầy đủ |
| SEC-07 | Thu hẹp Scope khi queued/running; mở rộng/archive khi active; hai PATCH Scope cùng version | Thu hẹp được nhận ngay; Worker kiểm tra quyền mới theo DD-02; mở rộng/archive bị từ chối; hai PATCH chỉ một ghi thành công, request cũ trả 409 |

Dùng target và DNS/HTTP server kiểm thử trong lab để quan sát request thật. Không kiểm chứng các trường hợp SSRF bằng cách gửi lưu lượng tới hệ thống nhạy cảm bên ngoài.

## 6. Trình tự hiện thực

Thứ tự, dependency và trạng thái thực hiện hiện hành ở [kế hoạch triển khai WP-00–WP-08](08-ke-hoach-trien-khai.md). Contracts/Core và UI demo đã có là đầu vào để tái sử dụng, không phải các bước cần viết lại từ đầu. Các mốc lần lượt là sửa trình bày trạng thái, bổ sung HTTP contract, DB/Store/Runner, API/Worker, UI nối thật, công cụ thật, report và nghiệm thu lab. Chưa đạt SEC-02–SEC-04 thì HTTP giữ unavailable, không ghi tính năng đó hoàn thành.

Profile đo ban đầu dành cho stack là hai vCPU và 8 GiB RAM trên máy kiểm thử; phải ghi rõ host/VM/container thực dùng. Mục tiêu API P95 dưới một giây ở fixture 10.000 asset được đo riêng với thời gian công cụ bên ngoài. Chưa có số liệu chứng minh các mục tiêu này đạt.

## 7. Hồ sơ bàn giao MVP

Hồ sơ gồm source backend/frontend/Worker, Contracts, các gói Plugin, Pipeline template, migration, dependency lock, registry và adapter version, cấu hình mẫu không có secret, hướng dẫn chạy cục bộ, kết quả AC/SEC/MOD, một scan hợp lệ có raw/hash/Provenance và cặp báo cáo HTML/JSON. Người review đối chiếu các mục này trước khi đóng T029/T035–T039; có bộ đặc tả không tự làm những task đó hoàn thành.
