# So sánh công cụ và xuất báo cáo

[Mục lục đặc tả](README.md)

## 1. Khái niệm nền tảng

Một collection Adapter trả danh sách record; một record có thể lặp hoặc chứa nhiều hostname. Tập kết quả để so sánh chỉ gồm hostname đã chuẩn hóa, đúng Scope và không trùng trong từng Adapter. DNS/HTTP enrichment không phải nguồn thu thập hostname để đưa vào cùng bảng contribution.

Một tool run `succeeded` với tập rỗng là một kết quả quan sát hợp lệ. Run lỗi, timeout hoặc output bị cắt không tạo tập rỗng tương đương. Các số liệu đang thu mang nhãn provisional.

## 2. Công thức

Gọi $A_i$ là tập hostname hợp lệ của collection Adapter $i$; $U$ là hợp của các tập có thể so sánh trong scan.

$$
U = \bigcup_i A_i
$$

| Chỉ số | Định nghĩa | Quy tắc dữ liệu thiếu |
| --- | --- | --- |
| Raw records | Số record trước normalize, theo schema Adapter | Không so trực tiếp số dòng JSON với số phần tử trong field nhiều tên |
| Accepted occurrences | Số hostname trong Scope trước gộp trùng của Adapter | Giữ số bị loại và nguyên nhân riêng |
| Distinct results | $\lvert A_i\rvert$ | N/A cho run lỗi hoặc bị cắt nếu xét metric hoàn chỉnh |
| Union | $\lvert U\rvert$ | Nêu rõ chỉ gồm nguồn thành công khi còn nguồn lỗi |
| Unique contribution | $\lvert A_i \setminus \bigcup_{j\ne i} A_j\rvert$ | Chỉ kết luận contribution đầy đủ khi toàn bộ collector được chọn thành công, không bị cắt |
| Pairwise overlap | $\lvert A_i\cap A_j\rvert / \lvert A_i\cup A_j\rvert \times 100\%$ | Hợp rỗng thì N/A; thiếu một tập thì N/A |
| Tool duration | Monotonic duration từ lúc bắt đầu đến lúc kết thúc run | Ghi elapsed ở run lỗi; không xếp là runtime hoàn thành |

HTTP live được định nghĩa là có ít nhất một HTTP response từ endpoint đã probe, gồm cả 3xx/4xx/5xx. DNS resolved được định nghĩa là có A hoặc AAAA tại thời điểm đo. Hai metric có mẫu số và coverage riêng; không dùng `HTTP status=200` làm tiêu chuẩn sống duy nhất.

## 3. Ví dụ kiểm chứng thuật toán

Fixture dưới đây chỉ phục vụ kiểm thử, không phải kết quả CS2:

```json
{
  "collector_a": ["www.example.com", "api.example.com", "dev.example.com"],
  "collector_b": ["www.example.com", "api.example.com", "mail.example.com"]
}
```

Hai tập đều có 3 hostname; union có 4; giao có 2; mỗi nguồn đóng góp riêng 1; overlap bằng $2/4\times100\%=50\%$. Nếu thêm `API.EXAMPLE.COM.` vào raw của A, distinct và overlap không đổi sau normalize.

Nếu B timeout, bảng giữ A có 3 distinct và B có trạng thái timeout. Union quan sát được có 3 với nhãn thiếu B; unique contribution đầy đủ và overlap không được gán lần lượt 3 và 0%. Nếu cả A/B thành công và cùng rỗng, union bằng 0 nhưng overlap là N/A.

## 4. Điều kiện so sánh

Các Adapter trong cùng scan dùng cùng Scope snapshot, máy, profile cấu hình và khoảng thời gian gần nhau. MVP chạy lần lượt nên phải lưu thời điểm từng run; không mô tả dữ liệu như được thu đồng thời.

Subfinder có thể dùng nguồn CT trong provider set. Vì vậy Subfinder và Adapter crt.sh không tự được xem là hai nguồn độc lập. Báo cáo phải ghi provider set và tránh suy độ tin cậy cao chỉ từ số nguồn trùng nhau. Vai trò passive của Subfinder được mô tả trong [tài liệu chính thức](https://docs.projectdiscovery.io/opensource/subfinder/overview).

Không tính recall nếu chưa có tập ground truth được xác nhận. Một scan không đo reproducibility; nghiên cứu lặp lại dùng nhiều scan có điều kiện tương ứng và báo cáo riêng. Diff giữa scan không thuộc MVP.

## 5. Biểu đồ

| Biểu đồ | Dữ liệu nền | Quy tắc hiển thị |
| --- | --- | --- |
| Distinct theo collector | Distinct, run status và coverage | Tool lỗi có nhãn, không có cột giả bằng 0 |
| Runtime theo collector | Duration và outcome | Ghi run không hoàn tất; không so pipeline duration với một collection duration |
| Contribution | Shared và unique trong union | Chỉ hiển thị đầy đủ khi đủ nguồn; kèm số nguồn tham gia |
| Pairwise overlap | Ma trận giao/hợp và giá trị phần trăm | Chỉ xuất hiện khi có ít nhất hai collector có tập hợp lệ |

Chart và bảng đọc cùng response `/comparison` có `metric_schema_version`. Frontend không tính lại một bộ công thức khác. Số nguyên không làm tròn; phần trăm hiển thị hai chữ số thập phân, JSON giữ tử số/mẫu số và giá trị chưa làm tròn.

## 6. Snapshot báo cáo

Report gồm: case và ROE reference; Scope snapshot; scan status; cấu hình/version; timeline UTC; kết quả asset; metric và chart; nguồn thiếu/lỗi; giới hạn; evidence index gồm ID, kind, size, SHA-256 và tham chiếu record. Không kèm raw body hoặc stdout/stderr.

Version trong report gồm Pipeline ID/version, plan hash, registry revision và Plugin/binary/parser/record schema version của run đã thực hiện. Core merge và artifact dẫn xuất không được tính thêm thành một nguồn collection. Report lịch sử đọc snapshot đã lưu, không cần tải lại Plugin đã gỡ khỏi registry.

HTML và JSON được tạo từ một report model, lưu cùng report ID và result version. Báo cáo đã tạo không thay đổi khi project đổi tên hoặc Scope. Khi cần tạo bản mới, tạo report mới; không ghi đè file đã tải trước đó.

Scan failed/cancelled có thể xuất hồ sơ kết quả cuối với report_kind results nếu có asset, hoặc diagnostic nếu không có asset nhưng còn run/event/evidence cuối. Trạng thái phải xuất hiện ở đầu báo cáo. Hủy queued có timeline cuối nhưng không có run/raw vẫn được xuất diagnostic, ghi rõ chưa thực thi công cụ. Không đặt tiêu đề kết luận scan hoàn tất khi người vận hành đã hủy.

Raw artifact phải có trong kho và khớp hash trước khi tạo report. Artifact missing hoặc mismatch trả `409 EVIDENCE_UNAVAILABLE` hoặc `409 EVIDENCE_HASH_MISMATCH`; báo cáo cũ giữ nguyên và UI đánh dấu tình trạng kiểm tra mới, không âm thầm sửa snapshot.

Report Builder giới hạn 10 MiB mỗi file. Nếu vượt, trả `422 REPORT_TOO_LARGE`, giữ nguyên scan và hướng dẫn giảm phạm vi ở lần scan mới; không cắt asset âm thầm. Lưu hash của snapshot JSON canonical và hash từng file để đối chiếu. Hash không chứng minh nội dung nguồn đúng hoặc danh tính người đã thu.

## 7. Dữ liệu nhạy cảm và nội dung bên ngoài

Report dùng allowlist trường xuất. Không xuất secret, cookies, auth header, đường dẫn máy cá nhân hoặc error stack. Query của URL/Location được bỏ hoặc làm sạch; không coi regex che key là biện pháp duy nhất.

HTML là file độc lập, không có script, iframe, font hoặc ảnh tải ngoài; chart dùng SVG được hệ thống sinh từ metric. Mọi hostname, title và thông báo bên ngoài được escape. Giao diện xem trước dùng React để hiển thị report model, không nhúng HTML thô từ target hoặc raw store.

DNS hostname và IP có thể là thông tin nhạy cảm của tổ chức dù không phải secret. Người vận hành xem trước và chịu trách nhiệm chọn gói được phép chia sẻ; chức năng export không tự xác nhận quyền công bố.

## 8. Biên đo thời lượng

Thời lượng sau là hợp đồng cần triển khai, không phải số đo đã có của demo. Clock monotonic của cùng Worker đo các khoảng thực thi; timestamp UTC dùng cho timeline và đối chiếu. Không trừ timestamp của trình duyệt để thay số đo backend.

| Field | Bắt đầu và kết thúc | Phạm vi |
| --- | --- | --- |
| tool_runs.duration_ms | Run chuyển running sau preflight đến trước transaction chốt run | Elapsed run: execute, raw, parse và projection; không queue/preflight |
| tool_runs.execution_duration_ms | Runner bắt đầu chuẩn bị/spawn hoặc managed HTTP đến producer đóng và raw finalize | Execution: gồm I/O công cụ và raw; không parse/projection |
| scans.duration_ms | Worker claim và chuyển running đến trước transaction finalize scan | Elapsed scan: gồm preflight, các step và xử lý giữa step |
| queue_wait_ms | started_at trừ created_at tại backend | Khoảng chờ trước claim; phép trừ UTC ở DB do nằm giữa các process |
| end_to_end_ms | queue_wait_ms cộng scans.duration_ms | Từ enqueue đến biên kết thúc scan; không latency trình duyệt |

Queue wait là ngoại lệ dùng timestamp: giá trị âm do clock anomaly trở thành null kèm timing_reason_code, không ép thành 0. Run chưa bắt đầu, step skipped hoặc khoảng đo không thể hoàn tất sau crash dùng null. Số 0 có thể hợp lệ ở phép đo đã thực hiện; renderer không dùng phép kiểm truthy để thay 0 bằng dấu gạch.

Run failed/timeout/cancelled vẫn giữ elapsed nếu Worker đo được đến kết thúc có kiểm soát. Khi Worker chết, recovery không dùng finished_at mới trừ started_at cũ để giả phép đo monotonic; giữ số đo đã commit nếu có, còn thiếu dùng null và lý do interrupted. Runtime của run lỗi được xem cùng outcome nhưng không xếp vào nhóm completed. Completed đòi run succeeded và output không partial/truncated. Scan duration không bằng riêng tổng execution vì còn parse, Core step và preflight; end-to-end chỉ có khi cả hai số hạng được biết.

RuntimeChart dùng ComparisonView.runtime thực tế, có nhãn Elapsed run/Execution và đơn vị ms hoặc giây có quy tắc làm tròn. Thiếu số đo hiển thị N/A cùng lý do; không giữ placeholder khi DTO đã có duration. Benchmark nhiều lần chạy và đối chiếu thủ công thuộc mốc sau MVP, có điều kiện đo và ground truth riêng trong [kế hoạch](08-ke-hoach-trien-khai.md).

## 9. Evidence và báo cáo chẩn đoán

EvidencePanel đọc metadata/hash gốc và verification_status/verification_checked_at. Verified chỉ nói file khớp ở thời điểm đã kiểm tra; không bảo đảm file còn nguyên ở hiện tại. GET metadata không hash toàn bộ kho. Parse/export/reconciliation kiểm chứng lại theo DD-06; missing/hash_mismatch/io_error được ghi nhận kể cả sau scan terminal mà không đổi kết quả thực nghiệm.

Report model giữ step status/reason, coverage phân biệt 0/null, các biên thời lượng và execution events đến final_event_sequence. Verification event có thể đến sau terminal; report mới ghi thời điểm kiểm chứng của lần xuất, không đưa thêm event thực thi sau cursor cuối hoặc sửa file report cũ. Báo cáo diagnostic giữ lỗi và phần chưa chạy, không dựng asset/raw cho đủ nội dung. Missing/mismatch ở artifact đã đăng ký vẫn chặn report mới của cả hai loại; diagnostic không phải cách bỏ qua kiểm chứng evidence.
