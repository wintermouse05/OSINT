# Hướng dẫn Xây dựng và Vận hành Phòng Lab OSINT

## 1. Mục tiêu và Yêu cầu Kỹ thuật

Phòng Lab OSINT được thiết kế nhằm tách biệt hoạt động thu thập thông tin nguồn mở khỏi máy chủ vật lý, đáp ứng bốn yêu cầu kỹ thuật:

1. **Cô lập:** Tách biệt máy ảo thực thi công cụ khỏi hệ điều hành host để ngăn chặn rò rỉ dữ liệu cục bộ và lây nhiễm chéo.
2. **Ẩn danh:** Che giấu địa chỉ IP thực và thông tin định danh thông qua định tuyến Tor bắt buộc ở tầng mạng, hạn chế rủi ro footprinting ngược.
3. **Tái lập:** Khôi phục máy ảo về trạng thái sạch thông qua snapshot trước mỗi kịch bản điều tra.
4. **Toàn vẹn dữ liệu:** Lưu trữ dữ liệu thô theo cấu trúc cố định, ghi nhận dấu thời gian chuẩn `UTC` và tính mã băm `SHA-256` ngay sau khi thu thập.

## 2. Cấu hình Hệ thống và Nguồn Cài đặt

### 2.1. Thành phần phần cứng và phần mềm

Hệ thống sử dụng mô hình hai máy ảo gồm **Whonix Gateway** làm bộ định tuyến Tor bắt buộc và **Kali Linux** làm máy trạm thực thi công cụ, chạy trên nền **Proton VPN** của máy host.

| Thành phần | Phiên bản và tài nguyên | Yêu cầu vận hành | Vị trí lưu trữ |
| :--- | :--- | :--- | :--- |
| Hệ điều hành Host | Windows hoặc Linux 64-bit, CPU hỗ trợ ảo hóa `VT-x` đối với Intel hoặc `AMD-V` đối với AMD, tối thiểu `16 GB RAM`, `80 GB` trống | Chạy phần mềm ảo hóa | Hệ thống vật lý |
| Phần mềm ảo hóa | Oracle VirtualBox `7.1` | Quản lý máy ảo và snapshot | `<VM_STORAGE_DIR>/` |
| Mạng ẩn danh Host | Proton VPN | Bật kết nối và Kill Switch trước khi mở VM | Hệ thống Host |
| Cổng định tuyến Tor | Whonix Gateway CLI, `1280 MB RAM`, `1 vCPU` | Khởi động trước máy trạm Kali Linux | `<VM_STORAGE_DIR>/Whonix-Gateway/` |
| Máy trạm phân tích | Kali Linux VirtualBox Image 64-bit, `3584 MB RAM`, `2 vCPU`, `60 GB` đĩa động | Chỉ kết nối qua mạng nội bộ `Whonix` | `<VM_STORAGE_DIR>/Kali-OSINT/` |
| Trình duyệt | Firefox ESR tích hợp sẵn trên Kali Linux | Dùng Profile mặc định sạch kèm Container riêng | Máy trạm Kali Linux |

### 2.2. Nguồn tải chính thức và kiểm tra toàn vẹn bộ cài

Mọi bộ cài đặt phải được tải trực tiếp từ trang chủ chính thức và đối chiếu mã băm `SHA-256` trước khi giải nén hoặc cài đặt nhằm loại trừ nguy cơ chỉnh sửa mã nguồn từ bên thứ ba.

| Phần mềm | Gói cài đặt chuẩn | Nguồn tải chính thức |
| :--- | :--- | :--- |
| Oracle VirtualBox | `VirtualBox-7.1.x-Win.exe` | `https://www.virtualbox.org/wiki/Downloads` |
| Proton VPN | `ProtonVPN_win_x64.exe` | `https://protonvpn.com/download` |
| Whonix Gateway | `Whonix-CLI-*.ova` | `https://www.whonix.org/wiki/VirtualBox/CLI` |
| Kali Linux VM | `kali-linux-*-virtualbox-amd64.7z` | `https://www.kali.org/get-kali/#kali-virtual-machines` |

Lệnh đối chiếu mã băm `SHA-256` trên PowerShell của Windows trước khi cài đặt:

```powershell
Get-FileHash .\<ten-tep-cai-dat> -Algorithm SHA256
```

## 3. Kiến trúc Hệ thống Lab

### 3.1. Sơ đồ phân lớp thành phần

```mermaid
graph LR
    Host["Máy Host"] --> VPN["Proton VPN + Kill Switch"]
    VPN --> VBox["Oracle VirtualBox 7.1"]
    VBox --> NAT["Mạng NAT"]
    NAT --> WG["Whonix Gateway (Tor)"]
    WG --> IntNet["Internal Network: Whonix"]
    IntNet --> Kali["Kali Linux VM (10.152.152.11)"]
    Kali --> FF["Firefox ESR (Profile riêng)"]
    FF --> Sock["Tài khoản Sock Puppet"]
```

### 3.2. Luồng đi dữ liệu mạng và cơ chế chống rò rỉ

```mermaid
flowchart TD
    Tools["Công cụ OSINT và Firefox ESR trên Kali Linux (10.152.152.11)"] -->|"Mọi gói tin TCP và DNS"| IntNet["Card Internal Network: Whonix"]
    IntNet --> WG["Whonix Gateway (10.152.152.10)"]
    WG -->|"TCP -> TransPort / DNS -> DNSPort"| Tor["Mạng Tor 3 chặng (Entry -> Middle -> Exit)"]
    WG -->|"Gói tin UDP rò rỉ khác"| Drop["Tường lửa Whonix hủy gói tin (DROP)"]
    Tor --> VBoxNAT["VirtualBox NAT Engine"]
    VBoxNAT --> KS{"Proton VPN Kill Switch"}
    KS -->|"Đường hầm VPN ổn định"| Internet["Internet"]
    KS -->|"VPN mất kết nối"| Block["Ngắt toàn bộ lưu lượng, không lộ IP thật"]
```

## 4. Quy trình Cài đặt và Cấu hình

### 4.1. Chuẩn bị phần mềm và lớp VPN trên Host

1. Kích hoạt ảo hóa phần cứng `VT-x` đối với CPU Intel hoặc `AMD-V` đối với CPU AMD trong BIOS/UEFI, sau đó xác nhận trạng thái `Virtualization: Enabled` trên hệ điều hành host.
2. Cài đặt **Oracle VirtualBox 7.1** và tạo thư mục `<VM_STORAGE_DIR>/` trên phân vùng có đủ dung lượng trống.
3. Cài đặt **Proton VPN**, đăng nhập tài khoản phục vụ lab, kích hoạt tính năng **Kill Switch** trong phần cài đặt mạng để ngắt toàn bộ kết nối nếu đường hầm VPN bị gián đoạn, và chọn giao thức **`WireGuard`** làm mặc định; chỉ chuyển sang `OpenVPN` nếu mạng đang sử dụng chặn lưu lượng UDP.

![Hình 1.1: Trạng thái kết nối Proton VPN và cấu hình Kill Switch trên Host](../../data/lab/01-protonvpn-killswitch.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp giao diện Proton VPN trên Windows hiển thị trạng thái đã kết nối VPN và mục `Kill Switch` đang bật, lưu thành `01-protonvpn-killswitch.png`.

```mermaid
graph LR
    HostApp["Lưu lượng Host / VirtualBox NAT"] --> Check{"Kill Switch"}
    Check -->|"VPN hoạt động"| Tunnel["Đường hầm Proton VPN"]
    Check -->|"VPN ngắt kết nối"| Block["Chặn toàn bộ lưu lượng, không lộ IP thật"]
```

### 4.2. Cài đặt và kiểm tra Whonix Gateway

1. Nhập tệp `Whonix-CLI-*.ova` vào VirtualBox tại đường dẫn `<VM_STORAGE_DIR>/Whonix-Gateway/`. Nếu gói `.ova` nhập kèm máy ảo `Whonix-Workstation`, xóa bỏ `Whonix-Workstation` khỏi VirtualBox để tiết kiệm dung lượng đĩa vì Kali Linux đảm nhiệm vai trò máy trạm thay thế.
2. Trong mục **Settings > System**, đặt `Base Memory = 1280 MB` và `Processors = 1`.
3. Trong mục **Settings > Network**:
   - `Adapter 1`: chọn chế độ `NAT` để kết nối ra Internet thông qua Proton VPN trên host.
   - `Adapter 2`: chọn chế độ `Internal Network` và đặt tên mạng là `Whonix`.
4. Khởi động Whonix Gateway, hoàn tất thiết lập mặc định trên giao diện dòng lệnh, cập nhật hệ thống và kiểm tra kết nối mạng Tor:

```bash
sudo apt update && sudo apt full-upgrade -y
whonixcheck
```

![Hình 1.2: Kết quả kiểm tra kết nối Tor và trạng thái hệ thống bằng lệnh whonixcheck](../../data/lab/02-whonix-gateway-check.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp cửa sổ dòng lệnh Whonix Gateway hiển thị kết quả `whonixcheck` báo kết nối Tor thành công và không có cảnh báo lỗi, lưu thành `02-whonix-gateway-check.png`.

```mermaid
graph TD
    WG["Whonix Gateway CLI"] --> Check1["Kiểm tra kết nối Tor Daemon"]
    WG --> Check2["Kiểm tra đồng bộ thời gian hệ thống"]
    WG --> Check3["Kiểm tra cấu hình Transparent Proxy"]
    Check1 --> Pass["whonixcheck: Ready / Connected to Tor"]
    Check2 --> Pass
    Check3 --> Pass
```

### 4.3. Cài đặt Kali Linux và cô lập qua mạng nội bộ

1. Giải nén tệp `kali-linux-*-virtualbox-amd64.7z` vào `<VM_STORAGE_DIR>/Kali-OSINT/` và mở tệp `.vbox` bằng VirtualBox.
2. Trong mục **Settings > System**, đặt `Base Memory = 3584 MB` và `Processors = 2`.
3. Trong mục **Settings > General > Advanced**, đặt tạm `Shared Clipboard = Bidirectional` để sao chép lệnh cài đặt từ máy host trong giai đoạn thiết lập ban đầu, đặt `Drag'n'Drop = Disabled` và bảo đảm mục `Shared Folders` ở trạng thái trống. Trước khi tắt máy ảo để tạo Snapshot sạch, chuyển `Shared Clipboard` về `Disabled`.
4. Trong mục **Settings > Network > Adapter 1**, chọn `Internal Network` với tên mạng là `Whonix` và bấm `Generate New MAC Address`. Không gắn thêm card `NAT` cho máy ảo Kali Linux nhằm ép toàn bộ lưu lượng đi qua Whonix Gateway.

![Hình 1.3: Cấu hình Internal Network Whonix và thiết lập cô lập máy ảo Kali Linux](../../data/lab/03-kali-vm-isolation.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp cửa sổ `Settings > Network` của máy ảo Kali Linux hiển thị `Internal Network: Whonix` và trạng thái tắt `Shared Clipboard`, `Drag'n'Drop`, lưu thành `03-kali-vm-isolation.png`.

```mermaid
graph TD
    Host["Máy Host"] -.->|"Tắt Shared Clipboard & Shared Folders"| Kali["Kali Linux VM"]
    Kali -->|"Chỉ có Adapter 1: Internal Network (Whonix)"| WG["Whonix Gateway (10.152.152.10)"]
```

### 4.4. Cấu hình định tuyến tĩnh trên Kali Linux và kiểm tra rò rỉ

1. Khởi động Whonix Gateway trước, sau đó khởi động Kali Linux và đổi mật khẩu mặc định bằng lệnh `passwd`.
2. Cấu hình địa chỉ IP tĩnh cho giao diện mạng `eth0` trên Kali Linux trỏ qua Whonix Gateway tại địa chỉ `10.152.152.10`:

```bash
sudo nmcli con mod "Wired connection 1" ipv4.method manual ipv4.addresses 10.152.152.11/18 ipv4.gateway 10.152.152.10 ipv4.dns 10.152.152.10
sudo nmcli con up "Wired connection 1"
```

3. Kiểm tra hệ điều hành và địa chỉ IP đầu ra qua mạng Tor:

```bash
uname -a
curl -s https://check.torproject.org/api/ip
```

4. Mở trình duyệt kiểm tra tại `https://dnsleaktest.com` với chế độ **Extended Test** để xác nhận không có máy chủ DNS nào của nhà mạng xuất hiện trong kết quả.

![Hình 1.4: Kiểm tra định tuyến Tor và trạng thái không rò rỉ DNS trên Kali Linux](../../data/lab/04-kali-ip-dns-leak.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp màn hình Kali Linux hiển thị terminal chạy `uname -a`, `check.torproject.org/api/ip` (`IsTor: true`) và kết quả `dnsleaktest.com` không có DNS nhà mạng, lưu thành `04-kali-ip-dns-leak.png`.

```mermaid
sequenceDiagram
    participant Kali as Kali Linux (10.152.152.11)
    participant WG as Whonix Gateway (10.152.152.10)
    participant Check as check.torproject.org / dnsleaktest
    Kali->>WG: Yêu cầu HTTP và truy vấn DNS
    WG-->>Check: Ép toàn bộ TCP/DNS qua Tor Exit Node
    Check-->>Kali: Trả về IsTor: true và DNS của Tor Exit
```

### 4.5. Cấu hình trình duyệt và tài khoản Sock Puppet

1. Sử dụng trực tiếp Profile mặc định của Firefox ESR trên Kali Linux (do toàn bộ máy ảo chỉ dành riêng cho hoạt động OSINT) và tuyệt đối không đăng nhập tài khoản cá nhân hay bật tính năng đồng bộ Firefox Sync.
2. Trong `about:config`, đặt `media.peerconnection.enabled = false` để chặn rò rỉ IP qua WebRTC.
3. Cài đặt tiện ích `Firefox Multi-Account Containers` để tách cookie theo từng kịch bản (`CS1`, `CS2`, `CS3`) và giữ nguyên kích thước cửa sổ trình duyệt mặc định, không phóng to toàn màn hình nhằm hạn chế nhận diện vân tay trình duyệt.
4. Khởi tạo tài khoản Sock Puppet bằng hộp thư ProtonMail riêng của lab, tách biệt từng tài khoản theo từng nền tảng và tuân thủ điều khoản dịch vụ. Trường hợp nền tảng chặn đăng ký mới từ Tor Exit Node bằng CAPTCHA hoặc xác minh số điện thoại, tài khoản được khởi tạo qua lớp Proton VPN bằng hộp thư lab trước khi đưa vào sử dụng trong môi trường Whonix và Kali Linux.

![Hình 1.5: Cấu hình Multi-Account Containers và tắt WebRTC trong about:config](../../data/lab/05-firefox-webrtc-profile.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp cửa sổ Firefox trong Kali Linux hiển thị tiện ích Multi-Account Containers với ba nhóm `CS1`, `CS2`, `CS3` và khóa `media.peerconnection.enabled = false`, lưu thành `05-firefox-webrtc-profile.png`.

```mermaid
graph LR
    FF["Firefox ESR (Profile mặc định sạch)"] --> C1["Container CS1"]
    FF --> C2["Container CS2"]
    FF --> C3["Container CS3"]
    FF --> WebRTC["about:config: media.peerconnection.enabled = false"]
```

### 4.6. Cài đặt công cụ OSINT và tạo Snapshot gốc

1. Cập nhật hệ thống và cài đặt bộ công cụ thu thập trên Kali Linux:

```bash
sudo apt update && sudo apt full-upgrade -y
sudo apt install -y gitleaks subfinder amass httpx-toolkit dnstwist libimage-exiftool-perl whois curl dnsutils macchanger python3-pip pipx git
pipx ensurepath
pipx install sherlock-project
```

2. Kiểm tra phiên bản các công cụ đã cài đặt:

```bash
gitleaks version
subfinder -version
amass -version
httpx-toolkit -version
dnstwist --version
exiftool -ver
sherlock --version
```

3. Dọn tệp tạm bằng lệnh `sudo apt clean` và tắt cả hai máy ảo bằng lệnh `sudo poweroff`. Chuyển thiết lập `Settings > General > Advanced > Shared Clipboard` của Kali Linux về `Disabled`, sau đó mở mục **Snapshots** trên VirtualBox để tạo bản chụp trạng thái sạch đặt tên `clean-baseline` cho cả Whonix Gateway và Kali Linux. Các công cụ chuyên biệt khác được cài đặt bổ sung tương ứng theo từng kịch bản điều tra.

![Hình 1.6: Trình quản lý Snapshot trạng thái sạch clean-baseline trên VirtualBox](../../data/lab/06-clean-snapshot.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp cửa sổ `Snapshots` của VirtualBox hiển thị snapshot `clean-baseline` của máy ảo Kali Linux và Whonix Gateway, lưu thành `06-clean-snapshot.png`.

```mermaid
flowchart LR
    Install["Cài đặt công cụ OSINT"] --> Clean["Dọn tệp tạm và tắt VM"]
    Clean --> Snap["Tạo Snapshot clean-baseline"]
    Snap --> Run["Thực thi Case Study"]
    Run --> Export["Lưu raw + SHA-256 ra ngoài VM"]
    Export --> Revert["Khôi phục Snapshot clean-baseline"]
```

## 5. Quản lý Dữ liệu, Xuất Bằng chứng và Khôi phục Snapshot

Trước khi chạy công cụ thu thập, khởi tạo cấu trúc thư mục quy ước cho từng Case Study trên Kali Linux để chủ động điều hướng đầu ra của các công cụ vào đúng vị trí lưu trữ:

```bash
mkdir -p ~/osint-cases/case-01/{raw,logs,screenshots}
```

Cấu trúc thư mục sau khi thu thập:

```text
~/osint-cases/
└── case-01/
    ├── raw/                 # Output nguyên bản (JSON, CSV, TXT)
    ├── logs/                # stdout, stderr và nhật ký lệnh theo múi giờ UTC
    ├── screenshots/         # Ảnh chụp màn hình minh chứng
    └── evidence.sha256      # Danh sách mã băm SHA-256 của toàn bộ tệp
```

Lệnh tạo tệp kiểm tra toàn vẹn và đóng gói bằng chứng trên Kali Linux:

```bash
cd ~/osint-cases/case-01
find raw/ logs/ screenshots/ -type f | sort | xargs sha256sum > evidence.sha256
tar -czvf case-01-evidence.tar.gz raw/ logs/ screenshots/ evidence.sha256
```

Quy trình xuất gói dữ liệu ra khỏi máy ảo và khôi phục Snapshot:
1. Bỏ tích **Cable Connected** trong mục **Settings > Network > Adapter 1** của Kali Linux để ngắt hoàn toàn kết nối mạng máy ảo.
2. Gắn tạm một thư mục trao đổi riêng trên máy host (`<VM_EXCHANGE_DIR>`) vào mục **Settings > Shared Folders**, sao chép tệp `case-01-evidence.tar.gz` ra ngoài, sau đó gỡ bỏ ngay thư mục chia sẻ này khỏi cài đặt máy ảo.
3. Trong quá trình thử nghiệm liên tiếp cùng một Case Study, máy ảo được giữ nguyên trạng thái để làm việc liên tục. Việc khôi phục cả Whonix Gateway và Kali Linux về Snapshot `clean-baseline` được thực hiện khi kết thúc hoàn toàn một Case Study để chuyển sang kịch bản mới, sau khi truy cập các trang web nghi ngờ chứa mã độc, hoặc khi hệ thống phát sinh lỗi cấu hình.
