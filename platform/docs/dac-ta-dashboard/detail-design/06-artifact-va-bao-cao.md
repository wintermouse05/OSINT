# DD-06 — Artifact và báo cáo

[Mục lục Detail Design](README.md) · [Database](03-database-va-transaction.md)

## 1. Vị trí dữ liệu

```text
runtime/
  artifacts/<scan-id>/<run-epoch>/raw/<artifact-id>
  artifacts/<scan-id>/<run-epoch>/derived/<artifact-id>
  control/worker-health.json
  reports/.staging/<report-id>/
  reports/<report-id>/report.json
  reports/<report-id>/report.html
```

Thư mục gốc do cấu hình `<RAW_STORE_DIR>` và `<REPORT_STORE_DIR>` quyết định. IDs là UUID/epoch do server cấp; hostname, project name và dữ liệu từ tool không tham gia ghép path. Relative path nằm trong DB, path vật lý không đưa ra API.

Raw là byte của nguồn/CLI; derived là record chuẩn hóa, seed hoặc union của Core. Hai lớp có hash riêng và không gọi file đã parse lại là raw gốc. ArtifactRef chứa scan/step/Scope/contract để downstream kiểm tra quyền và kiểu dữ liệu.

## 2. RawSink lifecycle

| Trạng thái | Thao tác | Điều kiện chuyển |
| --- | --- | --- |
| allocated | Tạo file `.part` bằng ID mới | O_EXCL, owner hợp lệ, trong thư mục được cấp |
| writing | Append stream có backpressure và byte counter | Chưa vượt limit; không có cancel/fatal storage |
| closed | Dừng producer và đóng stream | Chờ process close hoặc response kết thúc; không nhận thêm byte |
| finalized | Tính/đối chiếu hash, fsync file, rename cùng filesystem, fsync thư mục cha khi được hỗ trợ | File đóng; complete/truncated phản ánh lần thu |
| registered | Insert raw_results | Owner còn hợp lệ và transaction commit |

Runner điều khiển kết thúc sink; Plugin không được đánh dấu complete khi producer bị hủy/timeout hoặc dữ liệu bị cắt. ExecutionResult chỉ chứa refs đã finalize. ScanExecutor kiểm tra refs/hash và đăng ký metadata trước khi parser đọc. Gọi finalize lại trên sink đã hoàn tất phải trả cùng ref, không tạo file/hash mới.

Nếu filesystem không hỗ trợ durability như môi trường kiểm thử, không coi rename là bảo đảm dữ liệu sống sót sau mất điện. Kiểm thử restart process/container và kiểm tra mất điện là hai mức khác nhau.

Parser đọc raw đã đăng ký qua EvidenceReader; checksum mismatch trả lỗi, không parse tiếp. Derived output ghi qua Store sau canonicalize, giữ lineage. Run không succeeded cho tới khi derived artifact và projection liên quan đã commit.

## 3. Failure matrix

| Điểm lỗi | Tình trạng còn lại | Xử lý |
| --- | --- | --- |
| Tool timeout nhưng stream đã đóng | Raw finalized, complete=false | Giữ file/hash, run lỗi, không biến thành tập rỗng |
| Disk full khi append | File `.part` có thể còn | Dừng producer; finalize phần giữ được nếu có thể; không có ref giả |
| File finalized, DB metadata rollback | Orphan artifact | Recovery ghi nhận; không tự xóa hoặc gắn nhầm vào run khác |
| Metadata commit, parser lỗi | Raw hợp lệ; có thể có batch projection trước lỗi | Run failed, source partial; không coi tập này là collector hoàn chỉnh |
| Metadata có nhưng file bị xóa | Broken evidence reference | UI cảnh báo; tạo report mới trả EVIDENCE_UNAVAILABLE |
| Hash DB khác file | Integrity mismatch | Chặn parser/export mới; không cập nhật hash để làm khớp |
| Một file report đã ghi, file thứ hai lỗi | Chỉ có staging/orphan | Không insert report ready; scan không đổi status |
| Report commit thành công nhưng client mất kết nối | Report ready có key | Replay cùng key trả report cũ |

Không có job tự xóa artifact trong MVP. Reconciliation đối chiếu DB và filesystem, tạo danh sách orphan/missing; người vận hành quyết định xử lý. Không dựng raw từ normalized record để chữa missing evidence.

## 4. Projection và metric

ResultSink xác minh raw IDs, run IDs và scan IDs trong EvidenceRef. Hostname canonical được upsert theo scan/hostname; source merge refs không tạo thêm asset. Observation DNS/HTTP lưu ID run của chính bước enrichment và input lineage, nhưng không thêm nó thành collection source.

ComparisonService tính từ source set theo từng collector run. Các công thức ở tài liệu 05 là nguồn duy nhất; renderer không tính công thức riêng. DTO metric có `value`, `numerator`, `denominator`, `available`, `reason` và `provisional` khi cần; unavailable dùng null và reason, không dùng 0.

Input thiếu dữ liệu cho unique contribution toàn bộ thì available=false; overlap của hai run đủ dữ liệu vẫn có thể dùng nếu ghi rõ đây là cặp nguồn nào. Observed assets từ source partial vẫn xem được, không cộng ngầm vào comparable union đầy đủ.

## 5. Tạo báo cáo

1. Chuẩn hóa operation/scan ID/body rỗng để tính payload hash. Tìm report theo idempotency key trước; cùng hash trả cũ, khác hash trả conflict.
2. Lấy slot render cục bộ, tối đa một export mỗi API instance. Dùng một client riêng giữ session lock per-scan bằng cặp namespace `61004` và hash scan ID; không giữ transaction mở qua bước ghi file. Hash lock trùng chỉ làm chờ/từ chối thận trọng giữa hai scan, không được trả nhầm dữ liệu.
3. Đọc scan terminal và dữ liệu trong transaction read-only snapshot. Kiểm tra result_version, final_event_sequence, source metadata và evidence refs; chọn report_kind results/diagnostic theo mục 9 rồi lấy report model allowlist đã giới hạn kích thước.
4. Mở/verify hash các artifact đã đăng ký của scan và refs trong model, kể cả khi cache từng verified. Missing/mismatch chặn cả hai report kind; artifact orphan không được thêm vào evidence index như nguồn đã xác nhận. Ghi kết quả kiểm chứng theo mục 9 trước khi tiếp tục hoặc trả lỗi.
5. Render HTML/JSON từ cùng model trong worker thread, deadline 30 giây. Thread không có DB handle hoặc provider secret, chỉ nhận model sạch; trả bytes/hashes hoặc lỗi có mã. Đây là thread render trong API, khác process scan Worker.
6. Ghi hai file vào staging theo report ID, kiểm tra 10 MiB mỗi file, hash và rename thư mục sang vị trí cuối trên cùng filesystem.
7. Transaction insert reports với key/hash/snapshot/paths; COMMIT rồi trả 201. Replay do key đã insert trả row đã có; file của lần thua transaction trở thành orphan để đối chiếu.
8. Luôn release slot/session lock/client ở finally. Mất connection giữ export lock phải hủy render/publication đang dở; không tiếp tục insert bằng một connection mới mà không lấy lại quyền.

Worker thread tách công việc render có tính toán khỏi Event Loop API; không làm phần I/O bên ngoài nhanh hơn. Cơ chế được mô tả trong [Node.js Worker Threads](https://nodejs.org/api/worker_threads.html). Giới hạn 30 giây là thiết kế cần đo, chưa phải kết quả hiệu năng.

Nếu không lấy được slot/lock thì trả `409 EXPORT_IN_PROGRESS`, không enqueue một công việc render không được lưu bền. Request timeout ở browser không tự chứng minh render thất bại; retry dùng cùng idempotency key.

## 6. Report model

| Nhóm | Nội dung được xuất |
| --- | --- |
| Identity | Report/scan/project ID, report_kind, tên case đã chụp, case type, created_at |
| Authorization context | ROE reference, Scope snapshot/version; không giấy tờ/secret |
| Execution | Pipeline/version/hash, Plugin/parser/binary versions, scan/step status và reason, UTC timeline, execution events đến final_event_sequence, duration theo biên đo |
| Result | Asset và observation allowlist, tool metrics, observed/comparable counts |
| Quality | Missing collectors, partial/truncated, coverage, lỗi an toàn và giới hạn |
| Evidence | ID/class/kind/size/hash, record refs và thời điểm/trạng thái kiểm chứng lần xuất; không physical path hoặc raw body |

snapshot_sha256 là hash model canonical trước khi thêm trường self-hash vào wrapper. File JSON wrapper chứa model và snapshot hash; json_sha256 tính trên toàn bộ byte file JSON. HTML hiển thị cùng snapshot hash. Không đặt hash file vào chính nội dung file rồi yêu cầu hash vẫn giữ nguyên.

## 7. Nội dung HTML và download

HTML không có JavaScript, tài nguyên từ xa, iframe hoặc nội dung target được nhúng nguyên dạng. CSS và chart SVG được tạo từ template tin cậy; dữ liệu text escape, URL query nhạy cảm không xuất. Không cho hostname/title từ tool trở thành tên file hoặc thuộc tính HTML chưa kiểm tra.

Download lookup report ID, chọn đúng `html/json` trong allowlist, kiểm tra file nằm trong Report Store và không phải symlink ra ngoài. File thiếu trả 404 REPORT_FILE_MISSING; file hash sai trả 409 REPORT_INTEGRITY_MISMATCH. Không stream file chưa verify như báo cáo hợp lệ.

Response là attachment với MIME, Content-Length, Content-Disposition theo report ID và `nosniff`. Không có endpoint nhận relative_path từ browser. ReportPreview trên React render model, không tải HTML ra iframe cùng Origin.

## 8. Snapshot và thay đổi sau này

Report đã publish bất biến. Case đổi tên, registry disable Plugin hoặc schema runtime nâng version không sửa file report cũ. Mở lịch sử không import parser cũ để tính lại số liệu. Nếu phát hiện lỗi kết luận, giữ bản cũ và tạo bản mới sau khi có nguồn dữ liệu hợp lệ; không âm thầm thay nội dung cùng report ID.

## 9. Verification cache và diagnostic report

EvidenceVerificationService mở artifact bằng ID, xác nhận scan/owner/path, đọc stream và kiểm byte size/hash gốc. Không thay expected hash để khớp file mới. Mỗi đợt parse/export/reconciliation cập nhật verification_status và verification_checked_at, append verification event có operation ID, artifact ID, outcome và safe reason. Không ghi event theo từng byte hoặc mỗi GET metadata. Bảo vệ thứ tự cập nhật bằng khóa/timestamp ở DD-03; không giữ transaction trong lúc hash file.

Cache vận hành này và verification event được phép đổi sau scan terminal. Assets, observation, run, metadata gốc của artifact và execution events đã chốt vẫn bất biến. Nếu export phát hiện missing/mismatch/io_error, có thể commit kết quả kiểm chứng và event rồi trả lỗi, không insert report ready. Missing trả EVIDENCE_UNAVAILABLE, hash/size mismatch trả EVIDENCE_HASH_MISMATCH; I/O không xác định trả EVIDENCE_UNAVAILABLE với safe reason. Report cũ giữ nguyên byte/hash/model. Metadata GET chỉ trả lần kiểm tra gần nhất; không được diễn đạt verified như một bảo đảm thời gian thực.

API tự chọn report_kind, request POST vẫn body rỗng và idempotency key như cũ. Có asset thì results. Không có asset nhưng có tool run, artifact đã đăng ký hoặc execution event trong tập cuối thì diagnostic. Không terminal trả SCAN_NOT_TERMINAL; không có dữ liệu cuối trả 422 NO_REPORT_DATA. Queued cancel có event enqueue/cancel/finalization được xuất diagnostic, ghi rõ không có run/raw và chưa thực thi collection. Đây không phải collector thành công rỗng.

Diagnostic có cùng giới hạn, escape, redaction, hash và publication protocol như results. Nó không bỏ qua artifact đã đăng ký bị mất/sai hash, không dựng raw từ record hoặc log để chữa lỗi. ScanView.report_capability chỉ biểu diễn điều kiện dữ liệu; verify lần xuất mới vẫn có thể thất bại. UI cần refresh evidence sau mỗi export attempt để hiện kết quả kiểm chứng mà không sửa report lịch sử.

Tập execution event của model bị chặn bởi final_event_sequence; verification event mới không làm tăng result_version hoặc thay tập này. Thời điểm/trạng thái evidence trong model lấy từ kết quả verify của chính lần export. File HTML/JSON đã publish là ảnh chụp của lần đó; reconciliation sau này chỉ tạo lịch sử kiểm chứng mới.
