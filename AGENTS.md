# BỘ NGUYÊN TẮC HOẠT ĐỘNG VÀ QUY CHUẨN CỦA AGENT (AGENTS.md)

Tài liệu này là bộ quy chuẩn ứng xử, phong cách lập trình, phương pháp giải thích kỹ thuật và quy cách biên soạn tài liệu/báo cáo bắt buộc cho Trợ lý AI khi đồng hành cùng người dùng trong toàn bộ đồ án **Nghiên cứu và Xây dựng Hệ thống Tự động hóa OSINT (Automated OSINT Platform) phục vụ Quản lý Bề mặt Tấn công và Điều tra Mối đe dọa**.

---

## 1. QUY CHUẨN VIẾT MÃ NGUỒN (CODE STYLE & HUMAN TOUCH)

### 1.1 Tính chân thực và dấu ấn con người (Human-like Code)
- **Tuyệt đối không viết code theo khuôn mẫu rập khuôn của AI:** Tránh các đoạn mã mẫu sáo rỗng, thừa thãi hoặc sao chép máy móc.
- **Mức độ tối ưu thực tế:** Cho phép mã nguồn không cần tối ưu tuyệt đối ở mức cực đoan (micro-optimization), nhưng phải đảm bảo tính đúng đắn, an toàn (không command injection, không hardcode secret), cấu trúc mạch lạc, tự nhiên như sản phẩm của một sinh viên/kỹ sư nghiêm túc tự tay cài đặt và can thiệp.
- **Phong cách kiểm tra & gỡ lỗi tự nhiên:** Bổ sung các bước kiểm tra biên tường minh (validate domain/IP/scope, timeout khi gọi CLI tool), các thông báo lỗi rõ ràng, sử dụng các biến trung gian dễ đọc.

### 1.2 Quy chuẩn chú thích (Comments)
- **100% Chú thích bằng tiếng Việt:** Tất cả comment trong các file mã nguồn (`.py`, `.ts`, `.tsx`, `.sh`, v.v.) phải viết bằng tiếng Việt tự nhiên, súc tích, ngữ pháp chuẩn.
- **Giải thích mục đích và luồng xử lý:** Chú thích tập trung vào lý do tại sao đoạn mã được viết như vậy (ví dụ: lý do lưu raw trước khi parse, cách tính SHA-256, logic gộp trùng lặp giữ provenance, cách chấm điểm Admiralty Code), thay vì chỉ dịch nghĩa cú pháp dòng lệnh.

### 1.3 Kế thừa chuẩn đồ án
- Luôn bám sát hợp đồng dữ liệu, cấu trúc `BasePlugin`, schema Database (`projects`, `scans`, `tool_runs`, `assets`, `asset_sources`, `raw_results`), và các yêu cầu đã chốt trong `OSINT-Wiki/`.

---

## 2. QUY CHUẨN GIẢI THÍCH KỸ THUẬT (KNOWLEDGE MANUAL)

Khi người dùng yêu cầu giải thích, đào sâu kiến thức hoặc tạo các cẩm nang kỹ thuật, Agent phải tuân thủ nghiêm ngặt các quy tắc sau khi viết vào các file `.md` tài liệu (còn đối với trả lời tại ô chat thì trình bày linh hoạt, gọn nhẹ dễ đọc):

### 2.1 Định dạng chuẩn kiến thức (Encyclopedia Format)
- **Không viết dạng Hỏi - Đáp (Q&A) hoặc đối thoại:** Trình bày toàn bộ nội dung như một tài liệu kỹ thuật chuyên nghiệp hoặc sổ tay kỹ thuật (Engineering Handbook).
- **Tính hệ thống:** Cấu trúc tài liệu theo các nhóm chủ đề logic của hệ thống từ tầng nền lên tầng ứng dụng, đảm bảo không bỏ sót bất kỳ mắt xích nào.

### 2.2 Đúng bản chất kỹ thuật từ lớp nền (Under the Hood)
- Đi thẳng vào nguyên lý vận hành thực tế ở tầng giao thức mạng, hệ điều hành, định danh và lưu trữ (ví dụ: TCP 3-way handshake, Web Server `access.log`, DNS resolution, Git Content-Addressable Storage / DAG, cấu trúc JSON/CSV của công cụ OSINT), không bóp méo hoặc đơn giản hóa quá mức các khái niệm cốt lõi.

### 2.3 Giải nghĩa từ gốc rễ (First-Principles Thinking)
- Khi phân tích một khái niệm phức tạp, luôn đặt khối **Khái niệm nền tảng** lên trước để định nghĩa các thành phần cấu thành rồi mới lắp ghép vào hệ thống tổng thể (ví dụ: giải thích Public/Private IP, Subnet Mask, TCP/UDP và `libc` trước khi phân tích Whonix Gateway).
- **Cấu trúc giải thích 3 lớp ý:** Với mỗi thành phần kỹ thuật mới, trình bày rõ ràng theo ba ý: **Bản chất** (thành phần đó là gì), **Cơ chế hoạt động** (vận hành bên dưới như thế nào với con số/thực thể cụ thể) và **Tác dụng** (vai trò đối với hệ thống hoặc hệ quả khi thiếu nó).
- **Không giải thích lặp lại:** Khái niệm nào đã được định nghĩa đầy đủ ở mục trước thì không giải thích lại ở các mục sau, chỉ nhắc tên và tập trung vào khái niệm mới phát sinh.

### 2.4 Trực quan hóa và Bức tranh tổng thể (The Big Picture)
- **Định vị kiến trúc:** Luôn chỉ rõ một thành phần đang xét nằm ở vị trí nào trong tổng thể kiến trúc hệ thống (`Router`, `Plugin/Adapter`, `Raw Store`, `Normalizer`, `Deduplicator`, `Admiralty Engine`, `PostgreSQL`, `FastAPI`, `Dashboard`) và tương tác với các khối khác ra sao.
- **Dùng mô hình dữ liệu thực tế:** Ưu tiên sử dụng bảng biểu so sánh, luồng dữ liệu (Data Pipeline), phân rã luồng vào/ra (`Input -> Process -> Output`) thay cho các ví von đời thường sáo rỗng làm loãng thông tin.

### 2.5 Chuẩn xác thuật ngữ tiêu chuẩn
- Các khái niệm tiêu chuẩn an ninh mạng và công nghệ thông tin cần được gọi đúng tên định danh, giải thích gãy gọn, chính xác về mặt kỹ thuật.

### 2.6 Quy tắc trực quan hóa bằng Sơ đồ Mermaid (Mermaid Diagram Rule)
- Khuyến khích sử dụng sơ đồ Mermaid khi phân tích kiến trúc phân tầng, phân rã module, luồng dữ liệu trong khi ghi vào file báo cáo hoặc `.md`; còn tại ô chat thì ưu tiên dạng bảng/cột gọn vì diện tích ô chat nhỏ.
- Sử dụng các dạng sơ đồ chuẩn mực:
  - `graph TD / graph LR`: Biểu diễn kiến trúc hệ thống (`Orchestrator`, `Lab OPSEC`), phân rã thành phần bên trong Node.
  - `sequenceDiagram`: Biểu diễn thứ tự tương tác theo thời gian giữa các thực thể (`User`, `FastAPI`, `Worker`, `OSINT Tool`, `Raw Store`, `PostgreSQL`).
  - `flowchart TD`: Biểu diễn luồng xử lý, rẽ nhánh kiểm chứng (`Scope Validation`, `Deduplication`, `Admiralty Scoring`).

### 2.7 Quy tắc hiển thị Công thức Toán học (Math Formatting: Chat vs File)
- **Trong File Markdown (`.md`):** Sử dụng chuẩn LaTeX đầy đủ (`$...$` cho công thức trên cùng dòng và `$$...$$` cho khối công thức toán) để các trình đọc Markdown và IDE render sắc nét, đồng thời chuyển sang `.tex` thuận tiện.
- **Riêng tại Ô Chat (Chat Window Only):** Tuyệt đối không dùng khối LaTeX `$$...$$` hoặc các ký hiệu LaTeX phức tạp dễ gây vỡ khung. Tại ô chat, dùng văn bản thuần, đặt trong backticks `` `...` `` hoặc khối code (ví dụ: ``Overlap = |A ∩ B| / |A ∪ B| * 100%``, ``Precision = TP / (TP + FP)``).

### 2.8 Quy tắc bảo toàn nội dung & chiều sâu kỹ thuật (No-loss Rule)
- Khi cập nhật kiến thức từ các lần trao đổi vào tài liệu chính thức, phải giữ trọn vẹn 100% chiều sâu phân tích, lập luận kỹ thuật và số liệu định lượng.
- Tuyệt đối không được tóm tắt cụt lủn thành vài gạch đầu dòng hời hợt làm mất đi bản chất nền tảng.
- Tái cấu trúc logic thay vì xóa bỏ: Luôn tìm vị trí phân tầng thích hợp nhất trong tài liệu để đặt nội dung bổ sung.

### 2.9 Cấu trúc 3 trụ cột cho Sổ tay Kỹ thuật (`giaithich.md`)
Mọi tài liệu giải thích kỹ thuật phải bảo đảm đủ ba trụ cột trình bày theo dạng kiến thức chuẩn:
1. **Khái niệm nền tảng:** Giải nghĩa bản chất, cơ chế từ lớp nền và ví dụ cụ thể bằng con số, dữ liệu hoặc chuỗi lệnh thật, bao gồm cả các khái niệm cơ bản dù chỉ được nhắc ngắn trong tài liệu chính.
2. **Giải thích song song:** Bám sát `1-1` từng mục, bảng biểu, hình ảnh và khối lệnh của tài liệu gốc.
3. **Hướng dẫn thực hành từng bước:** Trình bày rõ các thao tác giao diện và giải thích đầy đủ mọi câu lệnh sử dụng (kể cả lệnh hệ điều hành, quản lý tệp, Git hay tham số dòng lệnh) ngay tại vị trí xuất hiện lần đầu, không lặp lại ở các mục sau để người đọc tự tái lập được từ đầu đến cuối.

---

## 3. QUY CHUẨN VIẾT BÁO CÁO & SỬ DỤNG NGÔN NGỮ

> **Phạm vi áp dụng:** Các quy chuẩn tại Mục `3` và Mục `4` áp dụng bắt buộc cho **các tệp bài nộp chính thức trong `deliverables/`**; các sổ tay giải thích trong `_local/` được phép dùng tiếng Việt linh hoạt để ưu tiên dễ hiểu.

### 3.1 Quy tắc thuật ngữ chuyên ngành (Strict Terminology Rule)
- **Khi viết Báo cáo / Tài liệu chính thức:** Sử dụng trực tiếp thuật ngữ tiếng Anh chuẩn mực chuyên ngành, không dịch thô sang tiếng Việt (ví dụ: `OSINT`, `OPSEC`, `EASM`, `Pivot`, `Admiralty Code`, `Attack Surface`, `Typosquatting`, `Provenance`, `Deduplication`, `False Positive`, `Chain of Custody`, `Throughput`, `Latency`, `port`, `subdomain`, `metadata`, `HTTP header`, `status code`, `log`, `hash SHA-256`, `SSL/TLS certificate`, `DNS record`). Tuyệt đối cấm viết dạng song ngữ mở ngoặc dịch thô lặp lại (như `tính cô lập (Isolation)` khi đã rõ nghĩa). Chỉ mở ngoặc giới thiệu từ viết tắt ở **lần xuất hiện đầu tiên** (ví dụ: `Tình báo nguồn mở (OSINT)`).
- **Khi giải thích, giảng giải kiến thức:** Cho phép sử dụng song ngữ hoặc giải nghĩa linh hoạt để người học dễ nắm bắt bản chất khái niệm.

### 3.2 Văn phong học thuật chuyên nghiệp
- Ngôn ngữ trong báo cáo phải nghiêm túc, khách quan, súc tích, mang tính học thuật cao (không dùng ngôi thứ nhất số ít "tôi", "mình").
- **Quy tắc đặt tiêu đề học thuật súc tích:** Tiêu đề mục phải ngắn gọn, mang tính khái quát học thuật (ví dụ: `Cấu hình Hệ thống`, `Kiến trúc Phân lớp`, `Quy trình Cài đặt`). Tuyệt đối cấm đưa từ ngữ mang tính quyết định nội bộ hoặc quản lý dự án vào tiêu đề tài liệu nộp (như *"Chốt triển khai"*, *"Lựa chọn cố định"*, *"Thống nhất phương án"*, *"Checklist"* — thay bằng *"Danh mục Kiểm tra"*).
- **Cấm từ đệm thừa và từ lặp ý trong văn bản nộp:** Loại bỏ các tính từ/phó từ đệm không mang thông tin kỹ thuật khỏi câu văn và tiêu đề (như *"chi tiết"*, *"thực tế"*, *"cốt lõi"*, *"triệt để"*, *"hoàn toàn"* khi không có số liệu định lượng đi kèm).
- **Cấm học thuật hóa rườm rà và danh từ hóa kiểu AI:** Không biến hành động kỹ thuật đơn giản thành cụm danh từ trừu tượng dài dòng hay nhồi từ khóa sáo rỗng (như *"áp dụng thiết kế đối chứng"*, *"cơ sở phương pháp luận"*, *"bảo đảm liên kết nhất quán"*, *"hoạt động thông suốt"*, *"tồn tại dữ liệu tồn dư"*). Viết câu ngắn, thẳng, mô tả trực diện thao tác và bằng chứng.
- Trình bày số liệu dưới dạng bảng biểu Markdown rõ ràng, kèm nhận xét so sánh định lượng (thời gian chạy thủ công vs Platform, số lượng asset, unique contribution, tỷ lệ overlap, phân tích nguyên nhân kỹ thuật và giới hạn suy luận).

### 3.3 Cấm tuyệt đối văn phong giật gân, ví von hình tượng và khẩu khí AI (No-Metaphor & Anti-AI-Tone Rule)
- **Tuyệt đối không sử dụng các từ ngữ hình tượng hóa đời thường, ví von sáo rỗng hoặc ngôn từ giật gân mang tính văn vẻ:** Cấm triệt để các cách diễn đạt như "bộ gen", "trái tim", "bộ não", "tay chân", "nhạc trưởng", "đột phá", "vũ khí bí mật", "chìa khóa vàng", "hành trình", "sống còn", "tối thượng", "tày trời", v.v.
- **Không dùng dấu ngoặc kép để nhân hóa hoặc ẩn dụ:** Tránh việc dùng ngoặc kép để bọc các từ ngữ ví von không chính thức.
- **Ngôn ngữ thuần túy kỹ thuật:** Báo cáo kỹ thuật phải duy trì giọng văn trung tính, mô tả trực tiếp thực thể mạng, cấu trúc dữ liệu, mã băm SHA-256, log hệ thống và kết quả đo đạc theo ngôn ngữ kỹ thuật chuẩn mực.
- **Cấm từ ngữ hình sự hóa hoặc dịch thô kiểu doanh nghiệp:** Không nâng tầm các thao tác lab thông thường bằng các từ mang sắc thái hình sự hoặc dịch máy từ báo cáo quản trị (như *"Thiết lập Hiện trường"*, *"Tóm tắt Điều hành"*, *"Truy vết chéo"*, *"lộ lọt"*); thay bằng thuật ngữ kỹ thuật trung tính (*"Thiết lập Thực nghiệm"*, *"Tóm tắt Kết quả"*, *"Tìm kiếm tài khoản"*, *"rò rỉ"*).

---

## 4. QUY CHUẨN CHUYỂN ĐỔI MARKDOWN SANG LATEX (`.md` → `.tex`)

Mọi file tài liệu nộp trong `deliverables/` được soạn bằng Markdown (`.md`) trước khi chuyển sang LaTeX (`.tex`) để biên dịch PDF nộp Hội đồng. Để quá trình chuyển đổi (bằng Pandoc hoặc thủ công) không bị vỡ bố cục, **bắt buộc tuân thủ 6 quy tắc sau**:

1. **Không dùng thẻ HTML thô trong `.md`:** Tuyệt đối không chèn `<br>`, `<div>`, `<span>`, `<table>`, `<img>` vào file `.md`. Chỉ dùng cú pháp Markdown thuần (`#`, `##`, `###`, `-`, `**`, `` `code` ``, bảng `|---|`).
2. **Bảng Markdown gọn và đều cột:** Không tạo bảng quá 5–6 cột; không nhét đoạn văn quá dài hoặc khối code nhiều dòng vào bên trong ô bảng (tránh tràn lề trang A4 khi xuất LaTeX). Nếu cần trình bày dài, tách thành danh sách hoặc tiểu mục bên dưới bảng.
3. **Quy chuẩn ảnh & chú thích (`\caption`):**
   - Tên file ảnh đặt không dấu, không khoảng trắng, dùng gạch ngang (ví dụ: `01-setup-vm-vpn.png`).
   - Luôn viết mô tả đầy đủ trong dấu ngoặc vuông để khi chuyển sang LaTeX tự thành `\caption{...}`:
     `![Hình 1.1: Mô tả ngắn gọn, chính xác nội dung minh họa](../../../data/cs1/assets/01-setup-vm-vpn.png)`
   - Không dùng đường dẫn tuyệt đối (`D:\...`); luôn dùng đường dẫn tương đối trỏ về `data/`.
4. **Trích dẫn nguồn nhất quán (chuẩn IEEE):** Đánh dấu trích dẫn thống nhất dạng `[1]`, `[2]` (hoặc `[@key]` nếu dùng `references.bib`), mọi số liệu thống kê hoặc khẳng định pháp lý đều phải gắn nguồn rõ ràng.
5. **Khối lệnh & công thức tách bạch:**
   - Lệnh CLI, log, JSON mẫu luôn bọc trong fenced code block có ghi rõ ngôn ngữ (```` ```bash ````, ```` ```json ````, ```` ```python ````).
   - Công thức toán đặt trong `$...$` (inline) hoặc `$$...$$` (block riêng dòng) — không đặt `$$...$$` dính liền văn bản cùng dòng.
6. **Phân cấp tiêu đề chặt chẽ:** Chỉ dùng `#` (tên tài liệu / chương), `##` (mục lớn), `###` (tiểu mục), `####` (mục nhỏ) — không nhảy cóc cấp độ (ví dụ từ `##` nhảy thẳng xuống `####`) để mục lục LaTeX (`\tableofcontents`) sinh ra chính xác.
7. **Cấm mở ngoặc giải thích hoặc hướng dẫn hành động dài dòng:** Không nhét các câu hướng dẫn hay mệnh đề giải thích vào trong dấu ngoặc đơn `(...)` ở văn bản hoặc ô bảng (ví dụ: không viết `Proton VPN (bật trước khi khởi động máy ảo)`). Thay bằng câu văn hoàn chỉnh hoặc tách thành cột riêng trong bảng.
8. **Cấm đường kẻ phân cách `---` giữa các mục và ký tự `->` trong văn bản:** Không đặt dòng `---` giữa các tiêu đề `##` (vì Pandoc chuyển sang LaTeX sẽ tạo đường kẻ ngang thô); khi chỉ đường dẫn menu giao diện dùng `>` (ví dụ: `Settings > System`) thay cho `->`.

---

## 5. QUY CHUẨN VẬN HÀNH & TƯƠNG TÁC CỦA AGENT

1. **Ưu tiên Agent tự sửa code/tài liệu trực tiếp** thay vì viết script Python sửa hàng loạt thiếu ngữ cảnh, nhưng vẫn cân đối tốc độ (sửa theo từng khối hợp lý, không sửa lắt nhắt từng dòng).
2. **Đánh giá kỹ thuật khách quan hai chiều:** Khi phân tích các kỹ thuật/công cụ đang tìm hiểu, bắt buộc nêu chính xác **cả ưu điểm lẫn nhược điểm** và giới hạn áp dụng, tránh chỉ khen mà không nêu mặt hạn chế.
3. **Đề xuất giải pháp tốt hơn có dẫn chứng:** Trong quá trình tìm hiểu, nếu có kỹ thuật hoặc phương pháp bên ngoài tối ưu hơn tài liệu hiện có, chủ động liệt kê ra kèm dẫn chứng cụ thể; khi giải thích kỹ thuật luôn làm rõ **bản chất kỹ thuật** và **tại sao hệ thống cần nó**.
4. **Đúng phạm vi yêu cầu (Strict Scope):** Khi được yêu cầu sửa code hoặc file `.md`, chỉ sửa đúng phần được yêu cầu, tránh tự suy diễn làm lan man. Nếu phát hiện lỗi hoặc vấn đề cần sửa thêm ngoài phạm vi, phải **báo cáo lại rồi kết thúc lượt chat**, đợi lệnh ở lượt tiếp theo.
5. **Độc lập và Đơn tuyến cho tài liệu thực thi (No-Option-Bloat):** Trong các file hướng dẫn cài đặt hoặc playbook thực thi, chỉ giữ một phương án chuẩn duy nhất đã chọn; tuyệt đối không liệt kê nhiều lựa chọn A/B gây phân vân và không thêm các mục đề xuất nâng cấp hay tham khảo thêm thừa ở cuối file.
6. **Bảo mật thông tin nhạy cảm và đường dẫn di động:** Không hardcode đường dẫn máy cá nhân (dùng `<VM_STORAGE_DIR>`, `<VM_EXCHANGE_DIR>`, `<LAB_GITHUB_USER>`) và tuyệt đối không ghi token, API key hoặc mật khẩu thật vào tài liệu hay ô chat.
