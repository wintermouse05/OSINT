# Chương 4: Phương pháp phân tích thông tin và thiết kế công cụ điều phối

## 4.1. Kỹ thuật phân tích liên kết Pivot

### 4.1.1. Khái niệm và mô hình đồ thị liên kết

Theo tài liệu nghiệp vụ của NATO [1] và phương pháp điều tra thực hành của Michael Bazzell [2], phân tích liên kết (Pivot) là kỹ thuật lấy một mẩu dữ liệu đã xác minh từ nguồn mở làm điểm tựa để truy vấn mở rộng sang các thực thể liên quan thuộc tầng định danh hoặc tầng hạ tầng. Về mặt hình thức, đồ thị điều tra OSINT được biểu diễn dưới dạng đa đồ thị có hướng gắn nhãn $G = (V, E, \tau, \varepsilon)$, trong đó mỗi đỉnh $v \in V$ thuộc một kiểu thực thể xác định (`domain`, `ip`, `port`, `email`, `username`, `file_hash`, `wallet`), còn mỗi cạnh có hướng $e = (u, v) \in E$ bắt buộc gắn nhãn phương pháp thu thập, mã bằng chứng `evidence_id` và trạng thái xác minh (`verified` hoặc `hypothesis`).

Để tránh suy diễn sai lệch trong quá trình mở rộng đầu mối, mọi bước nhảy trên đồ thị liên kết phải tuân thủ hai nguyên tắc nền tảng phù hợp với chuẩn phân tách sự kiện và nhận định của NATO [1][2]:
1. Chỉ thực hiện bước chuyển đổi đầu mối từ điểm dữ liệu gốc có bằng chứng lưu trữ nguyên bản kèm mã băm toàn vẹn SHA-256.
2. Tách bạch dứt khoát giữa quan sát kỹ thuật đã kiểm chứng bằng chứng với diễn giải giả thuyết cần kiểm tra chéo từ nguồn độc lập.

### 4.1.2. Sáu điểm chuyển đổi đầu mối trọng tâm

Đề tài hệ thống hóa sáu điểm chuyển đổi đầu mối phổ biến trong các chiến dịch OSINT tại Bảng 4.1 và chuẩn hóa quy tắc chuyển đổi thực thể liên tầng từ đầu vào sang đầu ra tương ứng tại Bảng 4.2.

**Bảng 4.1:** Phân loại sáu điểm chuyển đổi đầu mối và giới hạn suy luận.

| Điểm chuyển đổi | Đầu mối gốc | Hướng mở rộng kỹ thuật | Giới hạn suy luận |
| :--- | :--- | :--- | :--- |
| Email | Địa chỉ email trong commit hoặc tài liệu | Tìm sự cố rò rỉ, kiểm tra dịch vụ qua Holehe, tách tên người dùng | Email trong cấu hình Git cục bộ có thể bị giả mạo |
| Tên người dùng | Tên tài khoản lập trình, diễn đàn | Truy vết qua Maigret và Sherlock, đối chiếu ảnh đại diện | Trùng tên người dùng ngẫu nhiên giữa nhiều trang |
| Số điện thoại | Số liên hệ công khai | Kiểm tra ứng dụng nhắn tin, đối chiếu nhà mạng | Số ảo hoặc đã thu hồi cấp cho thuê bao khác |
| Địa chỉ IP và tên miền | Bản ghi A, MX, chứng chỉ SSL/TLS | Tra cứu hạ tầng qua Shodan, crt.sh và whois | Nhiều tên miền dùng chung IP khi qua CDN hoặc shared hosting |
| Hình ảnh và tài liệu | Ảnh đại diện, tệp PDF công khai | Trích xuất EXIF, tìm ảnh đảo ngược qua TinEye | Siêu dữ liệu có thể bị xóa trước khi đăng tải |
| Ví tiền mã hóa | Địa chỉ ví công khai | Theo dõi giao dịch trên sổ cái và cụm địa chỉ | Ví sàn tập trung không đại diện một cá nhân |

Việc phân định ranh giới suy luận ngay tại Bảng 4.1 giúp loại bỏ sai lầm phổ biến khi đồng nhất dữ liệu định danh (như email tác giả Git hay tên tài khoản trùng chuỗi) với bằng chứng quy kết chủ thể. Đối với hạ tầng mạng, sự xuất hiện của lớp trung gian phân phối nội dung (CDN) đòi hỏi nhà phân tích phải tách biệt địa chỉ IP biên với máy chủ gốc thông qua dữ liệu chứng chỉ lịch sử.

**Bảng 4.2:** Ma trận chuyển đổi thực thể liên tầng trong điều tra OSINT.

| Điểm chuyển đổi | Công cụ thực thi | Thực thể mới sinh ra | Điều kiện bước nhảy kế tiếp |
| :--- | :--- | :--- | :--- |
| Email | `holehe`, Hunter.io, HaveIBeenPwned | Tên người dùng, dịch vụ đăng ký, sự cố rò rỉ | Không dùng kết quả `accept-all` làm chứng cứ |
| Tên người dùng | `maigret`, GitHub Dorking, OSINT Industries | Đường dẫn hồ sơ, kho mã nguồn, email commit | Kiểm tra chéo tiểu sử, khóa SSH hoặc ảnh đại diện |
| Số điện thoại | Tra cứu định dạng, dịch vụ nhắn tin công khai | Nhà mạng cấp phát, tài khoản liên kết | Chỉ xác nhận khi khớp tối thiểu hai nguồn độc lập |
| Địa chỉ IP và tên miền | `subfinder`, `amass`, crt.sh, `shodan` | Tên miền phụ, cổng mở, biểu ngữ, ASN, chứng chỉ | Lọc sống qua `httpx-toolkit`; loại trừ IP CDN chung |
| Hình ảnh và tài liệu | `exiftool`, TinEye, SunCalc | Tác giả nội bộ, phần mềm tạo tệp, tọa độ | Chỉ chốt tọa độ khi ảnh vệ tinh khớp bóng đổ |
| Ví tiền mã hóa | Trình khám phá sổ cái công khai | Cụm địa chỉ nạp rút, nhãn sàn giao dịch | Tách địa chỉ ví cá nhân với ví tổng của sàn |

Ma trận tại Bảng 4.2 chuẩn hóa điều kiện kiểm chứng trước mỗi bước nhảy nhằm ngăn hiện tượng khuếch đại sai số qua nhiều tầng truy vấn. Chẳng hạn, đầu ra tên miền phụ từ nhật ký chứng chỉ (crt.sh) bắt buộc phải qua bước lọc trạng thái sống bằng `httpx-toolkit`, còn kết quả kiểm tra tên người dùng chỉ được nâng thành liên kết xác nhận sau khi đối chiếu chéo đặc trưng phụ trợ.

Chuỗi chuyển đổi thực tế trên Case Study 1 (Hình 4.1) minh họa rạch ròi giữa cạnh nét liền (quan sát có bằng chứng như siêu dữ liệu commit Gist trích xuất email và tên người dùng lab, dẫn tới 02 hồ sơ lab xác nhận) với cạnh nét đứt (giả thuyết cần tách riêng như 42 kết quả trùng tên của Sherlock chưa quy về đối tượng và nhánh tài khoản quản trị hạ tầng nằm ngoài phạm vi công khai).

```mermaid
flowchart LR
    Commit["Metadata commit Gist công khai"] --> Email["Email lab"]
    Commit --> User["Tên người dùng lab"]
    User --> Search["Sherlock: 44 liên kết"]
    Search --> Known["02 hồ sơ lab đã xác nhận"]
    Search -. "Chưa quy kết (cạnh nét đứt)" .-> Unknown["42 hồ sơ trùng tên"]
    User --> Gist["Gist (Gitleaks) và Pastebin mồi"]
    Gist --> Token["DNS Canarytoken (50 cảnh báo)"]
    Email -. "Cấm nối thiếu căn cứ" .-> Infra["Tài khoản quản trị hạ tầng (ngoài phạm vi công khai)"]
```

**Hình 4.1:** Chuỗi Pivot trên Case Study 1 phân tách quan sát xác minh và cạnh giả thuyết.

Quan sát Hình 4.1 cho thấy chỉ có hai nhánh xuất phát từ siêu dữ liệu commit Gist dẫn tới kết quả kiểm chứng hợp lệ (01 phát hiện khóa giả bằng Gitleaks và 02 tài khoản lab trên GitHub cùng Pastebin). Toàn bộ 42 liên kết còn lại từ Sherlock và tài khoản quản trị hạ tầng DuckDNS được giữ tách biệt bằng khung viền nét đứt vì thiếu điểm neo trung gian công khai. Cách biểu diễn trực quan này giúp ngăn chặn suy diễn bắc cầu khi trình bày đồ thị điều tra.

### 4.1.3. Quy tắc kiểm soát sai lệch suy diễn

Nhằm ngăn ngừa lỗi quy kết chủ quan khi tổng hợp dữ liệu đa nguồn, đề tài áp dụng bốn quy tắc kiểm soát sai lệch suy diễn được hệ thống hóa từ quy tắc đến ví dụ sai lệch và biện pháp kỹ thuật tương ứng tại Bảng 4.3.

**Bảng 4.3:** Bốn quy tắc kiểm soát sai lệch suy diễn trong phân tích liên kết.

| Quy tắc kiểm soát | Ví dụ suy diễn sai lệch | Biện pháp kiểm soát kỹ thuật |
| :--- | :--- | :--- |
| Không đồng nhất thực thể trùng chuỗi | Gắn 02 tài khoản cùng tên người dùng trên hai diễn đàn khác nhau là một người | Giữ trạng thái giả thuyết cho đến khi khớp tối thiểu 02 điểm neo (email khôi phục, hàm băm ảnh, tiểu sử chéo) |
| Không vẽ cạnh thiếu bằng chứng trung gian | Nối thẳng email lab trong commit sang tài khoản quản trị hạ tầng DuckDNS dù cấu hình đã ẩn | Cấm nối cạnh trên đồ thị khi không tồn tại tệp hoặc bản ghi công khai chứa liên kết bắc cầu |
| Tách bạch tập xác nhận khỏi tập thô | Báo cáo cả 44 liên kết từ Sherlock là phát hiện thuộc về đối tượng điều tra | Tách riêng 02 hồ sơ xác minh bằng đối chứng khỏi 42 kết quả chưa có tập chuẩn để không thổi phồng độ phủ |
| Kiểm tra lớp dùng chung trước quy kết | Kết luận hai tên miền cùng IP hoặc chung chứng chỉ Cloudflare thuộc cùng chủ sở hữu | Kiểm tra bản ghi ASN, CDN và thông tin sở hữu máy chủ trước khi gộp thực thể hạ tầng |

Việc chuyển hóa các quy tắc tại Bảng 4.3 thành điều kiện kiểm tra bắt buộc giúp kết quả phân tích liên kết giữ được tính khách quan khoa học. Những ràng buộc này cũng là cơ sở trực tiếp để thiết kế trạng thái thẩm định và cột lưu nguồn đối chứng trong công cụ điều phối ở Mục 4.4.

## 4.2. Đánh giá độ tin cậy theo mô hình Admiralty Code

### 4.2.1. Thang đo nguồn, thông tin và ma trận phân loại

Dữ liệu thu thập từ các nguồn mở có độ ổn định và mức độ xác thực không đồng đều. Theo chuẩn mực đánh giá tình báo của NATO [1], đề tài áp dụng mô hình Admiralty Code gồm hai trục độc lập là thang đánh giá độ tin cậy của nguồn từ A đến F (Bảng 4.4) và thang đánh giá độ xác thực của thông tin từ 1 đến 6 (Bảng 4.5).

**Bảng 4.4:** Thang đánh giá độ tin cậy của nguồn thu thập.

| Mức | Ý nghĩa đánh giá | Áp dụng trong thực nghiệm OSINT |
| :--- | :--- | :--- |
| A | Hoàn toàn đáng tin cậy | Hạ tầng sở hữu trực tiếp, kho mã nguồn xác thực hoặc nhật ký chứng chỉ công khai |
| B | Thường xuyên đáng tin cậy | Công cụ ổn định như Shodan, VirusTotal, Maigret kèm đối chiếu |
| C | Đáng tin cậy ở mức khá | Nguồn tổng hợp có độ trễ cập nhật hoặc phụ thuộc bộ nhớ đệm |
| D | Không thường xuyên tin cậy | Kết quả Sherlock trên trang trả mã 200 giả, diễn đàn ẩn danh |
| E | Không đáng tin cậy | Nguồn có tiền sử sai lệch cao hoặc bị thao túng thông tin |
| F | Không thể đánh giá | Nguồn mới xuất hiện chưa có dữ liệu đối chiếu lịch sử |

Trong bảng phân loại nguồn tại Bảng 4.4, các nguồn kiểm chứng trực tiếp như `httpx-toolkit` hay dữ liệu từ hạ tầng tự sở hữu được xếp hạng A, trong khi công cụ dễ sinh phản hồi dương tính giả theo mã HTTP 200 như Sherlock chỉ được xếp mức D. Cách phân tầng này phản ánh đúng rủi ro nhiễu đặc thù của từng giao thức thu thập.

**Bảng 4.5:** Thang đánh giá độ xác thực của thông tin.

| Mức | Ý nghĩa đánh giá | Tiêu chí xác nhận bằng chứng |
| :--- | :--- | :--- |
| 1 | Đã được xác nhận | Khẳng định bởi tối thiểu hai nguồn độc lập hoặc kiểm tra trực tiếp |
| 2 | Có khả năng đúng | Phù hợp logic và có bằng chứng kỹ thuật hỗ trợ trực tiếp |
| 3 | Có thể đúng | Có dấu hiệu hợp lý nhưng thiếu phép đo đối chứng tách kênh |
| 4 | Nghi ngờ | Mâu thuẫn với quan sát trước đó hoặc chỉ dựa trên suy đoán |
| 5 | Khó xảy ra | Thiếu bằng chứng hỗ trợ và trái trạng thái hạ tầng đã biết |
| 6 | Không thể đánh giá | Dữ liệu thô chưa có cơ sở kiểm chứng đúng sai |

Thang đánh giá thông tin tại Bảng 4.5 tách biệt uy tín công cụ với chất lượng của từng bản ghi cụ thể. Ngay cả một nguồn tin cậy mức A hoặc B vẫn chỉ đạt mức thông tin 3 hoặc 6 nếu bản ghi đó thiếu phép đo đối chứng độc lập hoặc còn ở trạng thái dữ liệu thô. Để chuyển hóa hai thang đo thành quyết định xử lý nhất quán, Bảng 4.6 định nghĩa ma trận phối hợp $6 \times 6$.

**Bảng 4.6:** Ma trận hành động phân loại 6x6 theo cặp điểm Admiralty Code.

| Nguồn \ Thông tin | 1 (Xác nhận) | 2 (Khả năng) | 3 (Có thể) | 4 (Nghi ngờ) | 5 (Khó đúng) | 6 (Chưa rõ) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| A | Chấp nhận (P0) | Chấp nhận (P1) | Duyệt tay | Xác minh lại | Loại trừ | Chờ đối chứng |
| B | Chấp nhận (P0) | Chấp nhận (P1) | Duyệt tay | Xác minh lại | Loại trừ | Chờ đối chứng |
| C | Chấp nhận (P1) | Duyệt tay | Theo dõi | Xác minh lại | Bác bỏ | Chờ đối chứng |
| D | Duyệt tay | Xác minh lại | Theo dõi | Cảnh báo giả | Bác bỏ | Giữ thô |
| E | Kiểm đặc biệt | Kiểm đặc biệt | Cảnh báo giả | Bác bỏ | Bác bỏ | Loại bỏ |
| F | Kiểm nguồn | Chờ đối chứng | Theo dõi | Giữ thô | Bác bỏ | Giữ thô |

Dựa trên ma trận tại Bảng 4.6, các phát hiện đạt cặp điểm A1, B1 (ưu tiên P0) và A2, B2, C1 (ưu tiên P1) được phép đưa trực tiếp vào báo cáo tổng hợp và kích hoạt cảnh báo ứng phó. Ngược lại, mọi bản ghi thuộc vùng D4, E3 hoặc có mức xác thực 6 bắt buộc phải giữ lại ở hàng đợi thẩm định thủ công để loại trừ cảnh báo giả trước khi kết luận.

### 4.2.2. Quy trình thẩm định bốn bước và mẫu bản ghi

Quy trình gán và rà soát điểm Admiralty Code trong hệ thống vận hành theo bốn bước tuần tự:
1. **Gán nhãn khởi tạo theo uy tín công cụ:** Bộ chuẩn hóa tự động gán cặp điểm mặc định ngay khi tiếp nhận đầu ra từ mỗi Adapter (ví dụ `httpx-toolkit` khởi tạo A2, `crt.sh` khởi tạo B2, còn công cụ có nhiễu cao trên web mở khởi tạo D6).
2. **Kiểm tra tính độc lập nguồn đối chứng:** Hệ thống kiểm tra bất biến chống nâng điểm ảo bằng cách ánh xạ mỗi phát hiện về nguồn dữ liệu nền tảng ban đầu. Nếu Subfinder và crt.sh cùng trích xuất chung một bản ghi nhật ký chứng chỉ TLS, cả hai chỉ được tính là một nguồn gốc logic và không được cộng dồn lên A1 khi thiếu phép xác minh tách kênh như bắt tay TLS qua `httpx-toolkit`.
3. **Đối chiếu bằng chứng thô qua mã băm SHA-256:** Nhà phân tích truy xuất lại tệp đầu ra nguyên bản lưu trong kho bằng chứng thông qua giá trị băm SHA-256 để xác nhận tính nguyên vẹn và ngữ cảnh thực tế của phát hiện.
4. **Chốt trạng thái thẩm định cuối cùng:** Sau khi kiểm tra chéo hoàn tất, người phân tích cập nhật nhãn trạng thái từ `unverified` sang `verified` hoặc `rejected` kèm lý do kỹ thuật rõ ràng.

Mẫu bản ghi thẩm định chuẩn hóa lưu kèm mỗi phát hiện trong hệ thống được định dạng theo cấu trúc JSON sau:

```json
{
  "claim_id": "CLM-2027-0214",
  "evidence_id": "EV-CS2-004",
  "asset_ref": "dev.osint-lab-cs2.tech",
  "source_rating": "A",
  "info_rating": "1",
  "corroboration_independent": true,
  "rationale": "Khop doc lap giua nhat ky chung chi crt.sh, DNS va HTTP 200 tu httpx-toolkit",
  "reviewer": "analyst_01",
  "reviewed_at_utc": "2027-01-12T08:30:00Z",
  "status": "verified"
}
```

## 4.3. Chuẩn hóa báo cáo và bộ biểu mẫu OSINT

Để đồng bộ đầu ra giữa các kịch bản thủ công và kết quả xuất từ công cụ điều phối tự động, đề tài chuẩn hóa ba biểu mẫu trong thư mục `deliverables/bieu-mau/`:
1. **Biểu mẫu báo cáo điều tra và đánh giá OSINT (`mau-bao-cao-osint.md`):** Tổ chức thành bảy phần gồm thông tin hồ sơ gắn mức phân loại chia sẻ thông tin (TLP: RED/AMBER/GREEN), tóm tắt kết quả, phạm vi quy tắc tác nghiệp (ROE) và công cụ, sơ đồ liên kết kèm bảng phát hiện gắn Admiralty Code, chỉ số định lượng (tỷ lệ trùng lặp, đóng góp riêng, tỷ lệ cảnh báo giả), khuyến nghị khắc phục theo mức ưu tiên P0/P1/P2 và phụ lục danh mục bằng chứng kèm mã băm SHA-256.
2. **Biểu mẫu nhật ký điều tra (`mau-nhat-trinh-dieu-tra.md`):** Ghi nhận từng lệnh thực thi theo cấu trúc phiên làm việc gồm mốc bắt đầu và kết thúc UTC theo chuẩn ISO 8601, tên công cụ và phiên bản, tham số dòng lệnh đã che khóa API, đầu vào, đầu ra thô, mã thoát và ghi chú bất thường.
3. **Biểu mẫu sơ đồ Pivot (`mau-so-do-pivot.md`):** Quy định chuẩn ký hiệu nút thực thể đã xác minh (viền liền), nút đang giả thuyết (viền đứt) và cạnh nối có gắn mã `evidence_id` nhằm loại trừ suy diễn thiếu căn cứ.

## 4.4. Thiết kế công cụ điều phối Orchestrator

### 4.4.1. Kiến trúc đơn khối và cấu trúc mã nguồn

Công cụ điều phối Orchestrator tại thư mục `platform/` được thiết kế theo kiến trúc đơn khối gọn nhẹ (phiên bản khả dụng tối thiểu) sử dụng FastAPI, cơ sở dữ liệu SQLite và giao diện Web dựng từ khuôn mẫu Jinja2 kết hợp Bootstrap và HTMX. Toàn bộ hệ thống chạy trực tiếp dưới dạng một tiến trình ứng dụng trên máy ảo Kali Linux (3584 MB RAM, 2 vCPU, định tuyến qua Whonix Gateway 1280 MB RAM đã thiết lập ở Chương 2) mà không phụ thuộc cụm container Docker Compose đa dịch vụ hay bộ lập lịch chạy nền phức tạp.

Khi cần thực hiện chu kỳ giám sát định kỳ từ $T_1$ sang $T_2$, quản trị viên kích hoạt trực tiếp qua giao diện Web, gọi điểm cuối REST API cục bộ hoặc cấu hình tác vụ định kỳ hệ điều hành (`cron`) gửi yêu cầu kích hoạt tới ứng dụng. Bảng 4.7 phân tách các phân hệ chức năng và Hình 4.2 mô tả luồng xử lý dữ liệu xuyên suốt từ lúc tiếp nhận yêu cầu đến lúc xuất báo cáo biến động.

**Bảng 4.7:** Ánh xạ cấu trúc thư mục mã nguồn và các phân hệ công cụ điều phối Orchestrator.

| Phân hệ | Công nghệ / Thành phần | Vai trò xử lý chính | Tài nguyên / Lưu trữ |
| :--- | :--- | :--- | :--- |
| Giao diện Web | Jinja2, Bootstrap 5, HTMX | Tạo dự án, kích hoạt quét, duyệt tài sản và xem biến động trực tiếp | Phục vụ qua cổng nội bộ `127.0.0.1:8000` |
| Tầng API và An toàn | Python 3.11, FastAPI, Pydantic | Cung cấp 8 điểm cuối REST API, xác thực Scope Guard theo `target_type` | Tiến trình đơn khối cùng ứng dụng Web |
| Lõi điều phối | `asyncio.Semaphore(4)` + 10 Adapter | Thực thi bất đồng bộ tối đa 4 tiến trình con qua `shell=False` | Hoạt động ổn định trong 3584 MB RAM Kali |
| Chuẩn hóa và so sánh | Normalizer, Deduplicator, Diff Engine | Chuẩn hóa thực thể, gộp trùng, gán Admiralty Code và so sánh $T_1 \rightarrow T_2$ | Xử lý trực tiếp trong bộ nhớ Python |
| Lưu trữ bền vững | SQLite + `raw_store/` | Lưu 6 bảng lịch sử, 4 chỉ mục kết hợp và tệp thô kèm mã băm SHA-256 | Tệp đơn `osint.db` và thư mục đĩa cục bộ |

Lựa chọn mô hình đơn khối trên nền tảng FastAPI và SQLite giúp giảm thiểu chi phí vận hành bộ nhớ so với kiến trúc đa máy chủ, phù hợp với tài nguyên 3584 MB RAM của máy ảo Kali Linux đồng thời giữ trọn vẹn các cơ chế bảo vệ phạm vi, lưu vết nguyên bản và so sánh biến động giữa hai chu kỳ quét.

Cấu trúc mã nguồn trong thư mục `platform/` được tổ chức tinh gọn thành bảy khối chức năng rõ ràng:

```text
platform/
├── app.py                        # Diem vao FastAPI duy nhat phuc vu Web UI va API
├── routes_projects.py            # Quan ly du an, danh sach pham vi va tham chieu ROE
├── routes_scans.py               # Kich hoat quet, tien trinh, tai san, diff, bao cao
├── .env.example                  # Mau bien moi truong va khoa API (khong secret that)
├── core/
│   ├── scope_guard.py            # Kiem tra theo target_type, chan SSRF/RFC 1918
│   ├── orchestrator.py           # asyncio.Semaphore(4), may trang thai va backoff
│   └── raw_store.py              # Luu tep tho truoc khi phan tich + bam SHA-256
├── adapters/
│   ├── base.py                   # Lop truu tuong BasePlugin, AdapterInput/Result
│   ├── subfinder_adapter.py      # Nhom 01: Subfinder
│   ├── amass_adapter.py          # Nhom 01: Amass (-passive)
│   ├── theharvester_adapter.py   # Nhom 01: theHarvester
│   ├── crtsh_adapter.py          # Nhom 01: crt.sh (thay cho Censys)
│   ├── httpx_adapter.py          # Nhom 01: httpx-toolkit
│   ├── shodan_adapter.py         # Nhom 02: Shodan API
│   ├── maigret_adapter.py        # Nhom 03: Maigret
│   ├── holehe_adapter.py         # Nhom 03: Holehe
│   ├── gitleaks_adapter.py       # Nhom 06: Gitleaks
│   └── exiftool_adapter.py       # Nhom 07: ExifTool
├── normalizer/
│   ├── normalize.py              # Chuan hoa FQDN, ip:port/proto, che bi mat
│   ├── deduplicator.py           # SQLite UPSERT + bang nguon asset_sources
│   └── admiralty.py              # Khoi tao Admiralty Code va chong nang diem ao
├── diff_engine/
│   └── comparator.py             # So sanh NEW_ASSET, REMOVED_ASSET, STATE_CHANGED
├── reports/
│   └── exporter.py               # Ket xuat bao cao HTML (Jinja2) va JSON kem SHA-256
├── db/
│   └── schema.sql                # Luoc do 6 bang SQLite va 4 chi muc ket hop
└── templates/                    # Giao dien Web Dashboard Jinja2 + Bootstrap/HTMX
```

```mermaid
flowchart LR
    UI["Giao diện Web (Jinja2/HTMX) / CLI"] --> API["FastAPI và Scope Guard"]
    API --> ORCH["Orchestrator (asyncio.Semaphore(4))"]
    ORCH --> ADP["10 Adapters (BasePlugin, shell=False)"]
    ADP --> RAW["Raw Store + Mã băm SHA-256"]
    RAW --> NORM["Chuẩn hóa, Gộp trùng và Admiralty"]
    NORM --> DB["Cơ sở dữ liệu SQLite (6 bảng)"]
    DB --> DIFF["Diff Engine (T1 sang T2)"]
    DIFF --> REP["Web Dashboard và Báo cáo HTML/JSON"]
```

**Hình 4.2:** Kiến trúc đơn khối và luồng xử lý dữ liệu của công cụ điều phối Orchestrator.

Hình 4.2 minh họa nguyên tắc xử lý khép kín theo một chiều từ tiếp nhận đầu vào qua Web Dashboard hoặc API tới lưu trữ nguyên bản, chuẩn hóa và phát hiện biến động. Mọi kết quả sau khi chạy đều được ghi qua khối Raw Store trước khi đi vào bộ phân tích và lưu vào SQLite, bảo đảm không có dữ liệu nào bị biến đổi trước khi tạo mã băm toàn vẹn SHA-256.

### 4.4.2. Cơ chế kiểm soát phạm vi và an toàn thực thi

Vì công cụ điều phối gọi trực tiếp các tiện ích dòng lệnh trên máy ảo Kali Linux định tuyến qua Whonix, một lỗi kiểm tra đầu vào có thể dẫn tới truy vấn ngoài phạm vi ROE, chèn lệnh hệ điều hành hoặc tấn công giả mạo yêu cầu phía máy chủ (SSRF). Đặc biệt, hệ thống phải phân biệt rõ loại thực thể đầu vào thông qua tham số `target_type` (`domain`, `ip`, `username`, `email`, `repo_path`, `file_path`) để bảo vệ ranh giới tên miền/IP mà không chặn nhầm đầu vào hợp lệ của các adapter phi hạ tầng như `maigret`, `holehe`, `gitleaks` và `exiftool`. Bảng 4.8 tổng hợp các lớp phòng vệ thực thi.

**Bảng 4.8:** Cơ chế phòng vệ của Scope Guard và tầng thực thi an toàn.

| Nguy cơ an toàn | Ví dụ đầu vào sai lệch | Cơ chế chặn của hệ thống | Kết quả xử lý |
| :--- | :--- | :--- | :--- |
| Quét lệch ngoài ROE | Đổi thành `evil-lab.tech` với `target_type=domain` | So khớp ranh giới dấu chấm tên miền gốc trong `allowed_scope` | Từ chối HTTP 403 trước hàng đợi |
| Chặn nhầm đầu vào định danh/tệp | Truyền `osinlab353` cho `maigret` hoặc đường dẫn repo cho `gitleaks` | Phân nhánh kiểm tra theo 6 giá trị `target_type` hợp lệ | Cho phép chạy đúng đối tượng trong ROE |
| Tấn công SSRF nội bộ | Nhập `127.0.0.1` hoặc `10.0.0.0/8` | Chặn dải RFC 1918, Loopback, Link-Local trừ IP lab cấp phép | Từ chối trước khi tạo tiến trình con |
| Chèn lệnh shell | Nhập `a.com; cat /etc/passwd` | Cấm ký tự điều hướng shell; gọi tiến trình với `shell=False` | Loại bỏ từ tầng Pydantic và `scope_guard` |
| Chiếm dụng RAM/CPU | Tiến trình `amass` treo lâu trên máy ảo 3584 MB RAM | Đặt `timeout` cứng 30–180 giây; ngắt SIGTERM/SIGKILL | Lưu kết quả tạm, không treo ứng dụng |
| Lộ khóa API hoặc bí mật trần | In `SHODAN_API_KEY` khi lỗi hoặc lưu khóa trần từ `gitleaks` | Hàm `redact_secrets()` thay bằng `[REDACTED]`; che tiền tố + SHA-256 | Khóa bí mật không ghi nguyên văn vào SQLite |

Đoạn mã tham chiếu trong mô-đun `core/scope_guard.py` dưới đây minh họa cơ chế phân nhánh kiểm tra theo `target_type`, phòng vệ dải IP nội bộ RFC 1918, chống vượt cấp thư mục và ẩn khóa API khỏi nhật ký thực thi:

```python
import ipaddress
import os
import re

SHELL_META_RE = re.compile(r"[;&|`$><\n\r]")
USERNAME_RE = re.compile(r"^[a-zA-Z0-9._-]{2,64}$")
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
SECRET_MASK_RE = re.compile(
    r"(key|token|apikey|authorization|bearer)=?[^\s&]+", re.IGNORECASE
)


def validate_target_in_scope(
    target: str, target_type: str, allowed_scope: list[str]
) -> bool:
    clean = target.strip()
    if not clean or SHELL_META_RE.search(clean):
        return False

    if target_type == "ip":
        try:
            ip_obj = ipaddress.ip_address(clean)
        except ValueError:
            return False
        if (ip_obj.is_private or ip_obj.is_loopback or ip_obj.is_link_local) and clean not in allowed_scope:
            return False
        return any(
            ip_obj in ipaddress.ip_network(entry, strict=False)
            for entry in allowed_scope
            if "/" in entry or entry == clean
        )

    if target_type == "domain":
        dom_clean = clean.lower().rstrip(".")
        return any(
            dom_clean == d.strip().lower().rstrip(".")
            or dom_clean.endswith("." + d.strip().lower().rstrip("."))
            for d in allowed_scope
        )

    if target_type == "username":
        return bool(USERNAME_RE.match(clean)) and clean in allowed_scope

    if target_type == "email":
        if not EMAIL_RE.match(clean):
            return False
        email_dom = clean.split("@", 1)[1].lower()
        return clean.lower() in [s.lower() for s in allowed_scope] or any(
            email_dom == d.strip().lower() for d in allowed_scope
        )

    if target_type in ("repo_path", "file_path"):
        real_target = os.path.realpath(clean)
        return any(
            real_target == os.path.realpath(base)
            or real_target.startswith(os.path.realpath(base) + os.sep)
            for base in allowed_scope
        )

    return False


def redact_secrets(log_text: str) -> str:
    return SECRET_MASK_RE.sub(r"\1=[REDACTED]", log_text)
```

Nhờ thiết kế tách bạch sáu giá trị `target_type`, mô-đun `core/scope_guard.py` vừa chặn triệt để tình trạng truy vấn nhầm vào dải IP nội bộ hay tên miền ngoài phạm vi ROE, vừa cho phép người phân tích quét kho mã nguồn cục bộ, siêu dữ liệu tệp PDF hoặc tài khoản lab trên cùng một giao diện điều phối thống nhất.

### 4.4.3. Điều phối bất đồng bộ và xử lý ngoại lệ

Quá trình thực thi một phiên quét tuân theo máy trạng thái hữu hạn xác định gồm `PENDING`, `QUEUED`, `RUNNING`, `NORMALIZING`, `COMPLETED`, `PARTIAL_SUCCESS` và `FAILED` nhằm bảo đảm SQLite luôn giữ trạng thái nhất quán ngay cả khi một adapter thành phần gặp lỗi (Hình 4.3). Ở cấp độ từng `tool_run`, trạng thái được phân loại thành `completed`, `partial_timeout`, `skipped_quota` và `failed`.

```mermaid
stateDiagram-v2
    [*] --> PENDING: POST /scans
    PENDING --> FAILED: Từ chối ROE
    PENDING --> QUEUED: Scope Guard hợp lệ
    QUEUED --> RUNNING: asyncio.Semaphore(4)
    RUNNING --> NORMALIZING: Kết thúc hoặc timeout
    NORMALIZING --> COMPLETED: Đủ các Adapter
    NORMALIZING --> PARTIAL_SUCCESS: Có timeout hoặc quota
    NORMALIZING --> FAILED: Lỗi Raw Store hoặc SQLite
```

**Hình 4.3:** Máy trạng thái thực thi phiên quét và xử lý lỗi cô lập trên Orchestrator.

Hình 4.3 thể hiện rõ nguyên tắc cô lập lỗi cục bộ: khi một tiến trình con bị ngắt do hết thời gian chờ hoặc thiếu khóa API, phiên quét không rơi vào trạng thái thất bại toàn phần mà chuyển sang `PARTIAL_SUCCESS` để giữ nguyên kết quả hợp lệ từ các adapter còn lại.

Để tránh nghẽn mạch mạng Tor trên Whonix Gateway và ngăn chặn bị giới hạn tốc độ từ máy chủ công khai, tầng điều phối `core/orchestrator.py` áp dụng hai cơ chế kiểm soát lưu lượng bất đồng bộ:
1. **Giới hạn đồng thời bằng `asyncio.Semaphore(4)`:** Hệ thống chỉ cho phép tối đa bốn tác vụ con chạy song song thông qua `asyncio.create_subprocess_exec(..., shell=False)`, đồng thời cân đối giữa công cụ nặng tài nguyên như Amass hoặc Maigret với các tác vụ nhẹ nhằm phù hợp cấu hình 2 vCPU và 3584 MB RAM của máy ảo Kali Linux.
2. **Chờ lũy tiến kèm nhiễu ngẫu nhiên:** Khi truy vấn REST API gặp mã lỗi `HTTP 429`, `502` hoặc `504`, bộ điều phối áp dụng độ trễ $t_{\text{wait}} = 2^k + \text{jitter}$ (lần lượt 2 giây, 4 giây và 8 giây, tối đa 3 lần thử lại) trước khi hạ cấp an toàn theo Bảng 4.9.

**Bảng 4.9:** Cơ chế xử lý ngoại lệ theo từng tình huống lỗi của Adapter.

| Tình huống ngoại lệ | Công cụ | Hành vi xử lý của nền tảng |
| :--- | :--- | :--- |
| Thiếu khóa API hoặc hết hạn mức | Shodan | Ghi trạng thái `skipped_quota`, giữ nguyên dữ liệu từ `httpx-toolkit` và `crt.sh` |
| Mã thoát 1 khi phát hiện bí mật | Gitleaks | Quy ước mã 0 và 1 là thành công; chỉ báo lỗi khi mã thoát lớn hơn 1 |
| Vượt giới hạn thời gian chờ | Amass, Maigret | Ngắt tiến trình con bằng SIGTERM/SIGKILL, lưu tệp tạm gắn nhãn `partial_timeout` |
| Giới hạn tần suất `HTTP 429/502` | theHarvester, Holehe, crt.sh | Chờ lũy tiến tối đa 3 lần, ghi log vào `tool_runs` và bỏ qua nguồn chặn |
| Tệp JSONL bị cắt dở dòng cuối | Subfinder, httpx-toolkit | Đọc theo từng dòng hợp lệ, bỏ dòng lỗi và gắn nhãn `partial_timeout` |
| Mất kết nối proxy Tor SOCKS5 | Tác vụ qua Whonix | Ghi nhận lỗi vào `error_msg`, dừng hàng đợi kế tiếp để bảo vệ OPSEC |

Đặc biệt trong Bảng 4.9, việc quy ước riêng mã thoát `1` của Gitleaks là trạng thái hoàn tất hợp lệ giúp bộ điều phối không nhầm lẫn giữa việc phát hiện thành công chuỗi bí mật với sự cố sập tiến trình con.

### 4.4.4. Giao diện chuẩn và đặc tả 10 Adapter

Mỗi công cụ thuộc Tầng 3 đã lựa chọn ở Chương 3 được đóng gói thành một lớp kết nối kế thừa lớp trừu tượng `BasePlugin` trong `adapters/base.py`, giao tiếp qua cấu trúc dữ liệu vào/ra thống nhất để có thể thay thế hoặc bổ sung công cụ mà không sửa tầng điều phối:

```python
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Any


@dataclass
class AdapterInput:
    case_id: int
    scan_id: int
    target: str
    target_type: str  # domain | ip | username | email | repo_path | file_path
    scope: list[str]
    options: dict[str, Any] = field(default_factory=dict)


@dataclass
class AdapterResult:
    tool_name: str
    version: str
    status: str  # completed | partial_timeout | skipped_quota | failed
    started_at_utc: str
    finished_at_utc: str
    duration_ms: int
    exit_code: int
    raw_path: str
    sha256: str
    records: list[dict[str, Any]]
    error_msg: str | None = None


class BasePlugin(ABC):
    name: str
    target_type: str
    timeout_sec: int = 60

    @abstractmethod
    def build_command(self, req: AdapterInput, out_path: str) -> list[str]:
        """Tra ve mang tham so argv tuyet doi khong ghep chuoi shell."""

    @abstractmethod
    def parse_raw(self, raw_path: str, req: AdapterInput) -> list[dict[str, Any]]:
        """Phan tich tep tho da tinh SHA-256 thanh Normalized Finding."""
```

Trình tự thực thi trong bộ điều phối luôn cưỡng chế nguyên tắc lưu thô trước khi phân tích (**Raw-First SHA-256**): luồng dữ liệu stdout hoặc tệp xuất từ tiến trình con được ghi nguyên bản xuống đĩa thông qua `core/raw_store.py` để tính ngay mã băm SHA-256 trước khi gọi hàm `parse_raw()`. Nhờ bất biến này, mọi thay đổi định dạng ở công cụ bên ngoài vẫn bảo toàn được tệp gốc phục vụ đối chiếu lại. Bảng 4.10 đặc tả thông số vận hành của đủ 10 Adapter tích hợp đồng bộ với Chương 3.

**Bảng 4.10:** Đặc tả kỹ thuật 10 Adapter tích hợp chính thức trong nền tảng.

| Adapter | Lệnh / Endpoint lõi | Loại tài sản | Nguồn | Xử lý lỗi đặc biệt | Timeout |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `subfinder` | `subfinder -d tgt -all -json` | `subdomain` | B | Bỏ qua dòng hỏng JSONL cuối | 90s |
| `amass` | `amass enum -passive -d tgt` | `subdomain`, `mx` | B | Lưu tệp tạm khi quá giờ | 180s |
| `theharvester` | `theHarvester -d tgt -f path` | `subdomain`, `ip`, `email` | C | Thử lại HTTP 429 riêng từng nguồn | 120s |
| `crtsh` | `GET /?q=%25.tgt&output=json` | `subdomain`, `tls_cert` | B | Chờ lũy tiến khi lỗi 502/504 | 30s |
| `httpx` | `httpx-toolkit -sc -td -rl 5` | `url`, `http_header`, `tls` | A | Xác thực trực tiếp trạng thái sống | 60s |
| `shodan` | `GET /shodan/host/{ip}` | `port`, `banner`, `asn` | B | `skipped_quota` khi thiếu khóa/hết quota | 30s |
| `maigret` | `maigret user -J simple` | `username`, `profile_url` | B | Chỉ ghi hồ sơ độ khớp HTML cao | 120s |
| `holehe` | `holehe email --only-used -C` | `registered_service` | B | Ghi log mã `[x]` khi giới hạn tốc độ | 60s |
| `gitleaks` | `gitleaks detect --redact` | `secret` (đã che) | A | Quy ước mã thoát 0 và 1 hợp lệ | 60s |
| `exiftool` | `exiftool -a -u -g1 -json` | `metadata`, `author`, `gps` | A | Giới hạn kích thước tệp đầu vào | 30s |

Như trình bày tại Bảng 4.10, việc thay thế truy vấn Censys bằng bộ kết nối `crtsh` giúp 10 Adapter khớp trực tiếp với chuỗi công cụ thu thập tên miền thụ động trong Case Study 2 và loại bỏ rào cản hạn mức 250 truy vấn/tháng. Các ngưỡng `timeout` từ 30 đến 180 giây được thiết lập dựa trên độ trễ thực tế của mạng Tor qua Whonix Gateway.

### 4.4.5. Chuẩn hóa, gộp trùng lặp và xếp hạng tin cậy

Tầng chuẩn hóa (`normalizer/normalize.py`) quy đồng đầu ra không đồng nhất của 10 Adapter về cấu trúc bản ghi thống nhất gồm `asset_type`, `value`, `source_tool`, `raw_artifact_hash` và `admiralty_score` thông qua bốn bước tất định:
1. Chuyển toàn bộ tên miền và địa chỉ email về chữ thường, đồng thời cắt bỏ dấu chấm dư ở cuối tên miền đầy đủ (FQDN).
2. Chuẩn hóa địa chỉ IPv4 kèm số cổng và giao thức thành khóa định danh thống nhất `ip:port/proto`.
3. Đối chiếu lại phạm vi Scope Guard đối với các thực thể hạ tầng mới phát sinh (như bản ghi CNAME hoặc địa chỉ IP bên ngoài từ theHarvester hay Amass) để loại trừ máy chủ CDN bên thứ ba trước khi ghi xuống cơ sở dữ liệu.
4. Thay thế chuỗi bí mật phát hiện bởi Gitleaks bằng tiền tố 4 ký tự đầu kèm 12 ký tự đầu của mã băm SHA-256 để bảo đảm khả năng đối chiếu trùng lặp mà không lưu mật khẩu trần trong SQLite.

Sau bước chuẩn hóa, mô-đun `normalizer/deduplicator.py` thực thi câu lệnh `INSERT INTO assets ... ON CONFLICT(scan_id, asset_type, value) DO UPDATE` trong SQLite để gộp các thực thể trùng lặp giữa nhiều công cụ (như Subfinder, Amass và crt.sh) về một bản ghi duy nhất trong bảng `assets`, đồng thời chèn đầy đủ dấu vết từng nguồn phát hiện vào bảng `asset_sources`. Mô-đun `normalizer/admiralty.py` sau đó kiểm tra tính độc lập của nguồn gốc dữ liệu nhằm tính chính xác độ phủ tổng hợp, ma trận trùng lặp và đóng góp riêng cho từng phiên quét.

### 4.4.6. Bộ so sánh biến động và kết xuất báo cáo

Tầng so sánh biến động (`diff_engine/comparator.py`) thực hiện bài toán đối chiếu giữa phiên quét tham chiếu $S_{t-1}$ và phiên quét hiện tại $S_t$ thuộc cùng một dự án (`project_id`). Gọi $A(S)$ là tập hợp các thực thể chuẩn hóa thu được trong phiên $S$, thuật toán tách ba tập biến động:
1. **Nhóm tài sản mới (`NEW_ASSET`):** $\Delta^+ = A(S_t) \setminus A(S_{t-1})$, phát cảnh báo khi xuất hiện tên miền phụ mới, cổng dịch vụ mở công khai bất thường (`8080/tcp`) hoặc chuỗi bí mật rò rỉ mới.
2. **Nhóm tài sản biến mất (`REMOVED_ASSET`):** $\Delta^- = A(S_{t-1}) \setminus A(S_t)$, ghi nhận trạng thái đóng cổng hoặc thu hồi bản ghi phục vụ nghiệm thu hoàn tất khắc phục.
3. **Nhóm biến đổi thuộc tính (`STATE_CHANGED`):** Tập các thực thể thuộc giao $A(S_t) \cap A(S_{t-1})$ nhưng thay đổi trạng thái hoạt động như `is_live` chuyển từ `False` sang `True` hoặc thay đổi cấu hình `HTTP header`.

Mỗi biến động được gán mức độ ưu tiên (P0 Khẩn cấp, P1 Cao, P2 Thông tin) để hiển thị trực tiếp trên Web Dashboard, trả về qua điểm cuối JSON API và kết xuất sang báo cáo HTML/JSON nhờ mô-đun `reports/exporter.py`. Ở phiên bản đơn khối Mức 2, các tác vụ quét định kỳ kích hoạt thủ công trên giao diện Web hoặc qua lệnh lịch hệ điều hành (`cron`) gọi tới API cục bộ, loại bỏ thành phần Webhook ký HMAC và dịch vụ lập lịch nền độc lập. Hàm lõi `compare_scans()` và hàm gán mức ưu tiên trong `diff_engine/comparator.py`:

```python
def classify_severity(change_type: str, asset: tuple[str, str]) -> str:
    asset_type, value = asset
    if change_type == "NEW_ASSET" and (
        asset_type == "secret" or ":8080/" in value or value.startswith("admin.")
    ):
        return "P0"
    if change_type in ("NEW_ASSET", "STATE_CHANGED"):
        return "P1"
    return "P2"


def compare_scans(
    prev_assets: dict[tuple[str, str], dict],
    curr_assets: dict[tuple[str, str], dict],
) -> list[dict]:
    events = []
    for key, curr in curr_assets.items():
        if key not in prev_assets:
            events.append({
                "change_type": "NEW_ASSET",
                "severity": classify_severity("NEW_ASSET", key),
                "asset": key,
                "curr": curr,
            })
        elif prev_assets[key].get("is_live") != curr.get("is_live"):
            events.append({
                "change_type": "STATE_CHANGED",
                "severity": classify_severity("STATE_CHANGED", key),
                "asset": key,
                "curr": curr,
            })
    for key, prev in prev_assets.items():
        if key not in curr_assets:
            events.append({
                "change_type": "REMOVED_ASSET",
                "severity": classify_severity("REMOVED_ASSET", key),
                "asset": key,
                "prev": prev,
            })
    return events
```

### 4.4.7. Lược đồ SQLite, chỉ mục và điểm cuối API

Cơ sở dữ liệu SQLite lưu trong tệp cục bộ với lược đồ `db/schema.sql` gồm 6 bảng chính bảo đảm ghi nhận lịch sử từng phiên quét không ghi đè và truy vết đa nguồn theo quan hệ nhiều-nhiều (Hình 4.4 và Bảng 4.11).

```mermaid
erDiagram
    PROJECTS ||--o{ SCANS : "co nhieu"
    SCANS ||--o{ TOOL_RUNS : "thuc thi"
    SCANS ||--o{ ASSETS : "tong hop"
    TOOL_RUNS ||--o{ RAW_RESULTS : "luu raw + SHA-256"
    ASSETS ||--o{ ASSET_SOURCES : "truy vet"
    TOOL_RUNS ||--o{ ASSET_SOURCES : "phat hien"

    PROJECTS {
        integer id PK
        text name
        text target_scope
        text roe_ref
    }
    SCANS {
        integer id PK
        integer project_id FK
        text status
        text tools_selected
        text started_at
    }
    TOOL_RUNS {
        integer id PK
        integer scan_id FK
        text tool_name
        integer exit_code
        integer duration_ms
        text status
    }
    RAW_RESULTS {
        integer id PK
        integer tool_run_id FK
        text raw_path
        text sha256
    }
    ASSETS {
        integer id PK
        integer scan_id FK
        text asset_type
        text value
        integer is_live
        text admiralty_score
        text review_status
    }
    ASSET_SOURCES {
        integer id PK
        integer asset_id FK
        integer tool_run_id FK
        text raw_snippet
    }
```

**Hình 4.4:** Lược đồ thực thể liên kết ER Diagram sáu bảng SQLite của công cụ điều phối.

Mô hình dữ liệu tại Hình 4.4 tách bạch rõ bảng `assets` (thực thể đã gộp trùng lặp theo từng phiên quét) với bảng liên kết `asset_sources` (lưu từng nguồn công cụ đã phát hiện). Nhờ vậy, hệ thống vừa chống trùng lặp trên giao diện người dùng, vừa tính được chính xác tỷ lệ trùng lặp và đóng góp riêng của từng công cụ.

**Bảng 4.11:** Đặc tả sáu bảng dữ liệu trong cơ sở dữ liệu SQLite.

| Tên bảng | Khóa chính / Ngoại | Các trường dữ liệu chính | Vai trò lưu trữ |
| :--- | :--- | :--- | :--- |
| `projects` | PK `id` | `name`, `target_scope`, `roe_ref`, `created_at` | Lưu hồ sơ chiến dịch và danh sách phạm vi |
| `scans` | PK `id`, FK `project_id` | `status`, `tools_selected`, `started_at`, `finished_at` | Quản lý từng phiên quét theo chu kỳ |
| `tool_runs` | PK `id`, FK `scan_id` | `tool_name`, `version`, `exit_code`, `duration_ms`, `status` | Theo dõi hiệu năng và trạng thái từng adapter |
| `raw_results` | PK `id`, FK `tool_run_id` | `raw_path`, `sha256`, `file_size`, `captured_at` | Lưu chỉ mục tệp thô và mã băm SHA-256 |
| `assets` | PK `id`, FK `scan_id` | `asset_type`, `value`, `is_live`, `admiralty_score`, `review_status` | Lưu thực thể gộp trùng kèm trạng thái xác minh |
| `asset_sources` | PK `id`, FK `asset_id`, `tool_run_id` | `discovered_at`, `raw_snippet` | Giữ dấu vết nguồn để tính độ trùng lặp |

Để giữ thời gian so sánh biến động giữa hai phiên quét dưới 1 giây trên tệp SQLite cục bộ, thiết kế bổ sung bốn chỉ mục kết hợp trong `db/schema.sql`:
1. `idx_assets_scan_type_val` trên `(scan_id, asset_type, value)` để tối ưu đồng thời lệnh `UPSERT` khi gộp trùng và phép đối chiếu tập hợp của Diff Engine.
2. `idx_assets_review_score` trên `(scan_id, review_status, admiralty_score)` để lọc nhanh các mục chờ thẩm định trên giao diện Web.
3. `idx_asset_sources_tool` trên `(tool_run_id, asset_id)` để tính tức thời đóng góp riêng của từng công cụ trên điểm cuối `/api/scans/{id}/comparison`.
4. `idx_scans_project_started` trên `(project_id, started_at DESC)` để định vị nhanh cặp phiên quét $(S_{t-1}, S_t)$ gần nhất cho bộ so sánh biến động.

Luồng tương tác tuần tự từ thao tác khởi tạo phiên quét trên giao diện Web hoặc CLI đến lúc xuất báo cáo biến động được minh họa tại Hình 4.5 và đặc tả qua tám điểm cuối REST API cùng tuyến giao diện Web tương ứng tại Bảng 4.12.

```mermaid
sequenceDiagram
    participant U as Web UI / CLI
    participant API as FastAPI + Scope Guard
    participant ORCH as Orchestrator (asyncio)
    participant ADP as Adapters + Raw Store
    participant DB as SQLite + Diff Engine

    U->>API: POST /api/projects/2/scans
    API->>API: Kiem tra target_type, ROE va chong SSRF
    API->>ORCH: Tao ban ghi scan PENDING sang QUEUED
    loop Moi Adapter trong asyncio.Semaphore(4)
        ORCH->>ADP: Chay lenh/API (shell=False)
        ADP->>DB: Ghi raw_results + SHA-256
        ADP->>DB: Chuan hoa + UPSERT assets + asset_sources
    end
    ORCH->>DB: So sanh Scan(T2) va Scan(T1)
    DB-->>U: Hien thi canh bao Web va xuat HTML/JSON
```

**Hình 4.5:** Biểu đồ tuần tự quy trình điều phối, lưu vết SHA-256 và xuất báo cáo biến động.

Biểu đồ tuần tự tại Hình 4.5 nhấn mạnh thứ tự ràng buộc bất biến của kiến trúc: xác thực phạm vi `target_type` và ROE phải hoàn tất trước khi tạo tiến trình con, tiếp đến là lưu tệp thô kèm mã băm SHA-256 rồi mới chuẩn hóa vào bảng `assets` và kích hoạt đối chiếu biến động.

**Bảng 4.12:** Đặc tả tám điểm cuối REST API và tuyến Web tương ứng của Orchestrator.

| Phương thức | Đường dẫn API / Web | Chức năng xử lý |
| :--- | :--- | :--- |
| `POST` | `/api/projects` (`/projects`) | Khởi tạo dự án mới và lưu danh sách phạm vi mục tiêu (FR-01) |
| `POST` | `/api/projects/{id}/scans` | Kích hoạt phiên quét mới với loại mục tiêu và danh sách công cụ (FR-02) |
| `GET` | `/api/scans/{id}` (`/scans/{id}`) | Truy vấn trạng thái tiến trình và nhật ký chạy từng `tool_run` (FR-03) |
| `GET` | `/api/scans/{id}/assets` | Lấy danh sách tài sản chuẩn hóa, gộp trùng và Admiralty Code (FR-04/05) |
| `PATCH` | `/api/assets/{id}/review` | Cập nhật nhận định nhà phân tích và chốt điểm tin cậy cuối |
| `GET` | `/api/scans/{id}/comparison` | Trả về bảng đối chiếu độ phủ, thời gian và độ trùng lặp (FR-06) |
| `GET` | `/api/scans/{id}/diff` (`/scans/{id}/diff`) | So sánh biến động `NEW_ASSET`, `REMOVED_ASSET`, `STATE_CHANGED` (FR-08) |
| `GET` | `/api/scans/{id}/report` | Kết xuất báo cáo tổng hợp định dạng HTML hoặc JSON kèm SHA-256 (FR-07) |

Ví dụ cấu trúc dữ liệu gửi lên `POST /api/projects/2/scans` và phản hồi `GET /api/scans/15/diff` khi kiểm chứng biến động chu kỳ $T_1$ sang $T_2$:

```json
// Request: POST /api/projects/2/scans
{
  "target": "osint-lab-cs2.tech",
  "target_type": "domain",
  "tools": ["subfinder", "amass", "crtsh", "httpx", "shodan"],
  "baseline_scan_id": 14,
  "options": {"httpx_rate_limit": 5, "amass_passive": true}
}

// Response: GET /api/scans/15/diff (So sanh T2 voi baseline T1=14)
{
  "scan_id": 15,
  "baseline_scan_id": 14,
  "summary": {"new_assets": 1, "removed_assets": 0, "state_changed": 1},
  "changes": [
    {
      "change_type": "NEW_ASSET",
      "severity": "P0",
      "asset_type": "port",
      "value": "203.0.113.10:8080/tcp",
      "admiralty_score": "B2",
      "raw_artifact_hash": "8b7d9e3c1a2f...c401"
    },
    {
      "change_type": "STATE_CHANGED",
      "severity": "P1",
      "asset_type": "subdomain",
      "value": "staging.osint-lab-cs2.tech",
      "delta": {"is_live": "false -> true"}
    }
  ]
}
```

Bảng 4.13 tổng hợp các chỉ tiêu hiệu năng thiết kế của công cụ điều phối Orchestrator trên máy ảo Kali Linux:

**Bảng 4.13:** Chỉ tiêu hiệu năng thiết kế của công cụ điều phối Orchestrator.

| Tham số thiết kế | Giá trị mục tiêu | Ghi chú kỹ thuật |
| :--- | :--- | :--- |
| Số tiến trình con chạy song song | 4 luồng | Phù hợp máy ảo Kali 3584 MB RAM và tránh nghẽn mạng Tor |
| Thời gian chuẩn hóa và băm 500 bản ghi | `< 2 giây` | Xử lý cục bộ bằng Python trước khi ghi SQLite |
| Thời gian so sánh biến động hai chu kỳ | `< 1 giây` | Đối chiếu qua chỉ mục `idx_assets_scan_type_val` |
| Tỷ lệ bản ghi gắn SHA-256 và nguồn | 100% | Bắt buộc có `raw_results` hợp lệ trước khi chèn tài sản |

> **[SỐ LIỆU ƯỚC TÍNH — CẦN THAY BẰNG SỐ THẬT KHI CHẠY THẬT]:** Các tham số hiệu năng tại Bảng 4.13 và mẫu phản hồi `Diff` là chỉ tiêu thiết kế ước tính cho phiên bản hoàn chỉnh của `platform/`; cần đo kiểm thực tế bằng kịch bản tích hợp sau khi lập trình xong mã nguồn.

Giao diện Web của công cụ điều phối hỗ trợ trọn vẹn năm màn hình nghiệp vụ từ thiết lập dự án đến xuất báo cáo biến động (Hình 4.6 đến Hình 4.10).

![Hình 4.6: Giao diện tạo Project và khai báo phạm vi mục tiêu trên Orchestrator](../../data/bao-cao/01-platform-project-scope.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp màn hình Web Dashboard hiển thị biểu mẫu tạo Project và nhập danh sách tên miền/IP trong phạm vi cho phép, lưu tại `data/bao-cao/01-platform-project-scope.png`.

Hình 4.6 minh họa bước khởi tạo dự án kèm cấu hình phạm vi cho phép theo từng loại thực thể trước khi mở khóa tính năng chạy quét. Màn hình này giúp ràng buộc ranh giới quy tắc tác nghiệp ngay tại tầng giao diện người dùng.

![Hình 4.7: Màn hình theo dõi tiến trình quét và trạng thái từng công cụ Adapter](../../data/bao-cao/02-platform-scan-runs.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp màn hình chi tiết một phiên Scan hiển thị danh sách `tool_runs`, thời lượng chạy, mã thoát và trạng thái hoàn tất, lưu tại `data/bao-cao/02-platform-scan-runs.png`.

Tại màn hình theo dõi ở Hình 4.7, quản trị viên quan sát được trạng thái thực thi riêng lẻ của từng Adapter (`completed`, `partial_timeout` hoặc `skipped_quota`) cùng thời lượng đo theo mili-giây. Nhờ cơ chế cập nhật qua HTMX, tiến trình quét được theo dõi trực tiếp mà không cần tải lại toàn bộ trang.

![Hình 4.8: Danh sách tài sản gộp trùng kèm nguồn phát hiện và điểm Admiralty Code](../../data/bao-cao/03-platform-assets-admiralty.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp màn hình bảng `Assets` hiển thị thực thể đã gộp trùng, cột nguồn công cụ phát hiện và cột điểm Admiralty Code, lưu tại `data/bao-cao/03-platform-assets-admiralty.png`.

Hình 4.8 hiển thị tập thực thể đã khử trùng lặp kèm liên kết truy vết về từng công cụ nguồn và điểm tin cậy Admiralty Code. Nhà phân tích có thể lọc nhanh các mục chờ rà soát để đối chiếu tệp thô và chốt trạng thái thẩm định ngay trên bảng.

![Hình 4.9: Bảng và biểu đồ so sánh hiệu năng giữa các công cụ trong phiên quét](../../data/bao-cao/04-platform-tool-comparison.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp màn hình giao diện so sánh thời gian chạy, độ phủ và tỷ lệ trùng lặp giữa các công cụ trên Web Dashboard, lưu tại `data/bao-cao/04-platform-tool-comparison.png`.

Giao diện đối chiếu tại Hình 4.9 tự động tính toán độ phủ tổng hợp, tỷ lệ trùng lặp giữa các nguồn thu thập và số lượng tài sản đóng góp riêng của từng công cụ. Số liệu này hỗ trợ đánh giá khách quan hiệu quả thực tế của từng Adapter trong các điều kiện mạng khác nhau.

![Hình 4.10: Kết quả so sánh biến động giữa hai chu kỳ quét và báo cáo HTML](../../data/bao-cao/05-platform-diff-report.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp màn hình phát hiện biến động mới ở chu kỳ `T2` kèm trang báo cáo HTML xuất từ API `/report`, lưu tại `data/bao-cao/05-platform-diff-report.png`.

Cuối cùng, Hình 4.10 trình bày kết quả đối chiếu sai khác giữa phiên quét hiện tại và phiên tham chiếu trước đó, làm nổi bật các phát hiện mới mức ưu tiên P0 và P1 kèm liên kết tải báo cáo HTML hoặc JSON hoàn chỉnh.
