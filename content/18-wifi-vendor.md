---
id: wifi-vendor
level: 4
port: Cisco Aruba
title: "Cisco và Aruba: kiến trúc wireless"
summary: So khái niệm của hai hãng và chọn giải pháp theo quy mô.
labs:
---

## Ba mô hình quản lý

Một mạng Wi-Fi có hàng chục, hàng trăm AP. Nếu phải đăng nhập từng cái để chỉnh SSID thì không ai làm nổi. Vì vậy các hãng chia ra ba cách quản lý AP.

**Controller-based**: AP là "lightweight", tức là gần như không tự quyết gì, chỉ nhận cấu hình từ controller qua một tunnel. Cisco dùng **CAPWAP**. Aruba AOS 8 dùng **PAPI** để quản lý và GRE để chở dữ liệu.

**Cloud-managed**: AP (và gateway) được quản lý từ cloud, ví dụ Meraki, Aruba Central. Dữ liệu người dùng thường thoát thẳng ra LAN tại chi nhánh, không chạy vòng lên cloud.

**Autonomous**: mỗi AP tự chạy, bạn cấu hình riêng từng cái. Aruba có biến thể **Instant**: một AP trong cụm đóng vai virtual controller cho cả cụm, nên không cần mua controller riêng.

Câu hỏi phỏng vấn kinh điển: "dữ liệu client đi qua controller hay thoát tại AP?" Hai đáp án là **central switching** (tunnel về controller rồi mới ra mạng) và **local switching** (bridge ngay tại AP). Nhớ hai cụm này, phần sau còn gặp lại nhiều.

## CAPWAP và port cần mở (Cisco)

Muốn AP join được controller thì AP phải tìm ra controller trước, rồi hai bên dựng tunnel. Firewall nằm giữa mà không mở đúng port thì AP không bao giờ lên được.

AP tìm controller bằng DHCP option 43, DNS `CISCO-CAPWAP-CONTROLLER`, hoặc cấu hình tay. Sau đó nó dựng CAPWAP tunnel.

Các port cần nhớ:

- **UDP 5246**: control.
- **UDP 5247**: data.
- IPv6 dùng UDP Lite (protocol 136) trên cùng port.
- Mobility giữa các controller dùng port riêng: **UDP 16666** cho control, **UDP 16667** cho data ([Cisco: Mobility Topologies trên 9800](https://www.cisco.com/c/en/us/support/docs/wireless/catalyst-9800-series-wireless-controllers/213913-building-mobility-tunnels-on-catalyst-98.pdf)).

Firewall giữa AP và WLC phải cho cả hai port 5246 và 5247. Nếu bắt tay xong mà AP vẫn không join thì kiểm tra ba thứ: chứng chỉ AP/WLC, đồng hồ (NTP), và MTU.

Nguồn: [Cisco Unified Wireless Network Solution Guide](https://www.cisco.com/c/en/us/products/collateral/wireless/unified-wireless-network-sg.html)

[[hinh:wifi-central-local]]

## Cisco Catalyst 9800

Cùng một WLC nhưng có chi nhánh cần chuyển mạch tại chỗ, có campus thì muốn gom hết về controller. Catalyst 9800 giải quyết bằng hai chế độ cho AP:

- **Local mode**: traffic client đi tunnel CAPWAP về WLC rồi ra VLAN tại WLC. Dùng ở campus.
- **FlexConnect**: AP vẫn thuộc WLC nhưng switch dữ liệu tại chỗ (local switching), và có thể sống tiếp khi mất WLC. Dùng cho chi nhánh qua WAN.

### Mô hình tag

Cấu hình trên 9800 dựa trên **tag**. Mỗi AP được gắn ba tag, mỗi tag lo một mảng:

- **Policy tag**: ghép WLAN profile với policy profile.
- **Site tag**: chứa AP join profile, và quyết định AP chạy local hay Flex.
- **RF tag**: cấu hình radio (RRM).

Hai loại profile bên trong policy tag hay bị lẫn. **WLAN profile** chứa SSID và bảo mật. **Policy profile** chứa VLAN, ACL, QoS, và AAA override.

Chỗ này hay nhầm: tag là thứ gắn vào AP, còn profile là thứ gắn vào tag. Quên gắn tag thì cấu hình đúng đến đâu AP cũng không phát SSID.

### HA SSO và Meraki

**HA SSO**: hai WLC chạy active/standby, chuyển đổi mà AP và client không mất phiên.

**Meraki**: quản lý bằng dashboard cloud, ít tuỳ chỉnh nhưng triển khai nhanh. Phù hợp nhiều chi nhánh nhỏ, ít nhân sự.

Nguồn: [Cisco Catalyst 9800 Configuration Best Practices](https://www.cisco.com/content/en/us/products/collateral/wireless/catalyst-9800-series-wireless-controllers/guide-c07-743627.html)

## Aruba: AOS 8, Instant, AOS 10

Aruba có ba "thế hệ" kiến trúc cùng tồn tại ngoài thực tế, nên bạn sẽ gặp cả ba.

**AOS 8**: **Mobility Conductor** (trước đây gọi là Mobility Master) quản lý cấu hình tập trung. **Managed device** (chính là controller) chạy dữ liệu và là nơi cắm AP.

**Instant**: cụm AP không cần controller, một AP đóng vai virtual controller. Hợp văn phòng nhỏ.

**AOS 10**: AP chạy firmware AOS 10 và được quản lý bằng **Aruba Central**. **Gateway** là tuỳ chọn, không bắt buộc. Bạn cần gateway trong ba trường hợp: muốn tunnel dữ liệu, không kéo được VLAN client tới mọi AP mà vẫn cần roaming mượt, hoặc một vùng roaming vượt **500 AP hay 5000 client**.

### AOS 10 khi có gateway

Khi có gateway, dịch vụ **tunnel orchestrator** trên Central sinh khoá và dựng tunnel giữa AP với gateway. Hai loại traffic đi hai đường khác nhau: **IPsec** chở traffic điều khiển, **GRE** chở dữ liệu client.

Ở campus, GRE mặc định **không** nằm trong IPsec. Dữ liệu vẫn được bảo vệ bằng mã hoá của SSID. Muốn bọc thêm IPsec thì bật **Data Encryption** trên Central (mặc định tắt).

Ở **Microbranch** (AP đặt tại nhà hoặc site nhỏ, nối về qua WAN), GRE chạy trong IPsec.

### Khi AOS 10 mất kết nối Central

Điều này hay bị hỏi: nếu Central không tới được thì mạng có sập không? Câu trả lời là không sập. Client vẫn vào mạng và roam được, AP và gateway chạy tiếp với cấu hình đang có, RADIUS vẫn dùng được nếu còn tới được server.

Cái bạn mất là: không đổi được cấu hình, không có kế hoạch kênh mới, và client mới không vào được nếu SSID dùng dịch vụ xác thực trên cloud.

Nguồn: [HPE Aruba: Tunnel orchestrator](https://arubanetworking.hpe.com/techdocs/aos/aos10/services/oto/), [HPE Aruba: GRE over IPsec](https://arubanetworking.hpe.com/techdocs/central/2.5.8/content/aos10x/cfg/aps/data-encryption.htm), [HPE Aruba: Gateway deployments](https://arubanetworking.hpe.com/techdocs/aos/aos10/design/gateway/), [HPE Aruba: Survivability](https://arubanetworking.hpe.com/techdocs/aos/aos10/survivability/)

## AOS 8: AP nói chuyện với controller

Ở AOS 8, AP và controller trao đổi hai loại thông tin qua hai kênh riêng. Hiểu kênh nào đi qua port nào thì mới cấu hình được firewall ở giữa.

### Dữ liệu và điều khiển

**Dữ liệu client** đi trong **GRE** (IP protocol 47). Mỗi BSSID một tunnel GRE, cộng thêm một tunnel keepalive. Ví dụ 2 SSID phát trên 2 băng tần: 4 + 1 = 5 tunnel.

**Điều khiển** dùng **PAPI** (UDP 8211), và bản thân PAPI không an toàn. Vì vậy có **CPsec** (Control Plane Security, bật mặc định): nó bọc PAPI trong IPsec qua **UDP 4500**. Chỗ này hay nhầm: CPsec chỉ bảo vệ điều khiển, không mã hoá GRE.

### Port trên firewall

Do hai kênh trên, firewall giữa campus AP và controller cần **UDP 4500 và GRE**, cùng UDP 8211. Các nguồn không thống nhất việc bỏ được 8211 khi đã bật CPsec, nên kiểm tra theo bản AOS bạn đang dùng.

Hai trường hợp khác: Remote AP dùng UDP 4500. Giữa hai controller là UDP 500, UDP 4500 và ESP (protocol 50).

### CPsec và allowlist

CPsec chỉ cấp chứng chỉ cho AP nằm trong **allowlist** (bản cũ gọi là whitelist). Tự cấp chứng chỉ (auto cert provisioning) mặc định tắt. AP mới không lên thì kiểm tra allowlist trước.

Nếu bạn bật tự cấp để lắp hàng loạt thì giới hạn dải IP và tắt lại khi xong, kẻo AP lạ cũng được nhận.

### AP tìm controller

AP có bốn cách tìm controller: địa chỉ khai sẵn trên AP, DHCP option 43, ADP (chỉ dùng khi không nhận được option 43), và tên DNS `aruba-master` (AP ra từ 8.9 trở đi dùng `aruba-conductor`). ADP dùng broadcast hoặc multicast nên thường chỉ chạy trong cùng subnet.

### Forwarding mode của virtual AP

Có bốn kiểu:

- **tunnel**: AP chuyển nguyên frame 802.11 về, controller giải mã.
- **decrypt-tunnel**: AP giải mã, gửi frame 802.3 qua GRE.
- **bridge**
- **split-tunnel**

Lệnh để xem: `show ap bss-table`, `show datapath tunnel table`.

Nguồn: [HPE Aruba: Communication Between Aruba Devices](https://arubanetworking.hpe.com/techdocs/ArubaOS/AOS_8x_WebHelp/Content/arubaos-solutions/external-firewallconf/fire-port-conf-arub.htm), [HPE Aruba: Configuring Control Plane Security](https://arubanetworking.hpe.com/techdocs/ArubaOS/AOS_8x_WebHelp/Content/arubaos-solutions/controlplane/conf-cpse.htm), [HPE Aruba: Controller Discovery](https://arubanetworking.hpe.com/techdocs/ArubaOS/AOS_8x_WebHelp/Content/arubaos-solutions/access-points/enab-ctrl-disc.htm), [HPE Aruba: lệnh wlan virtual-ap](https://arubanetworking.hpe.com/techdocs/CLI-Bank/Content/aos8/wlan-virtual-ap.htm). Cách đếm tunnel GRE theo một khoá học ACMA, chưa thấy trong tài liệu hãng.

## Forwarding mode (AOS 10) và role

Forwarding mode quyết định traffic của client đi đâu, và kéo theo một hệ quả quan trọng: **RADIUS server sẽ thấy request đến từ thiết bị nào**. Nếu khai sai nguồn trên RADIUS server thì client đăng nhập không được, dù mọi thứ khác đúng.

### Ba mode

- **Bridge**: AP thả traffic ra VLAN tại chỗ. RADIUS request lấy source IP là AP mà client đang nối, nên RADIUS server phải khai mọi AP hoặc cả dải IP quản lý của AP.
- **Tunnel**: traffic về gateway. RADIUS request đi từ gateway, nên trên RADIUS server khai các gateway là đủ. Có cluster thì khai đủ từng gateway.
- **Mixed**: VLAN gán cho client **có** trên cluster gateway thì tunnel, **không có** thì bridge. Cần VLAN riêng cho hai nhóm, không trùng nhau, và một default VLAN cho client không được gán VLAN. RADIUS thấy IP management của gateway.

Cạm bẫy của mixed ở chi nhánh: nếu AP và gateway không được tách lớp 3 thì client luôn bị tunnel. Cần bridge thì tạo profile bridge riêng.

Chỗ này hay nhầm: forwarding mode **không đổi được** sau khi lưu WLAN profile. Muốn đổi, bạn phải tạo profile mới.

### Role-based firewall

Sau khi xác thực, Aruba gắn cho từng client một **user role**: một tập luật firewall, VLAN, QoS. Role được gán bằng RADIUS (xem bài RADIUS) hoặc luật cục bộ. Nếu role được trả về mà không tồn tại trên AP/gateway (AOS 10) thì client nhận default role.

Bên Cisco, cái tương đương là AAA override trên policy profile, kết hợp ACL, hoặc SGT/TrustSec.

Nguồn: [Aruba: Forwarding modes of operation](https://arubanetworking.hpe.com/techdocs/aos/aos10/design/forwarding/), [Aruba: Tunnel and Mixed Mode Deployment](https://arubanetworking.hpe.com/techdocs/central/latest/content/aos10x/cfg/tunnel-mixed-mode-dep/cfg-wlan-overlay.htm), [HPE Aruba: User VLANs](https://arubanetworking.hpe.com/techdocs/aos/aos10/design/vlans/), [HPE Aruba: AOS-8 Campus to AOS-10](https://arubanetworking.hpe.com/techdocs/VSG/docs/035-campus-migrate/esp-campus-migrate-040-planning-aos8/)

## Bảng khái niệm tương đương

Hai hãng đặt tên khác nhau cho những thứ gần giống nhau. Bảng này là bản dịch để bạn chuyển não từ hãng này sang hãng kia.

| Cisco C9800 | Aruba AOS 8 / AOS 10 |
|---|---|
| WLC | Mobility Conductor + managed device / Gateway |
| CAPWAP | PAPI + GRE (AOS 8), IPsec điều khiển + GRE dữ liệu (AOS 10 có gateway) |
| WLAN profile | SSID profile |
| Policy profile | Virtual AP + AAA profile (AOS 8) |
| Policy tag | AP group (AOS 8) |
| Local mode | Tunnel mode |
| FlexConnect, local switching | Bridge mode |
| AAA override + ACL | User role (firewall policy) |
| RF tag + RRM | RF profile + AirMatch (ARM nếu AOS 8 standalone) |
| HA SSO | Cluster (managed device ở AOS 8, gateway ở AOS 10) |

Bảng là so sánh khái niệm gần đúng để học, không tương đương từng tính năng. Dùng làm bản đồ, không dùng làm tài liệu cấu hình.

## Chọn giải pháp nào khi nào

Không có giải pháp tốt nhất, chỉ có giải pháp hợp với quy mô và đội ngũ. Đây là cách chọn theo từng tình huống:

- **Chi nhánh nhỏ, ít IT**: Meraki hoặc Aruba Instant/Central, bridge mode, thoát Internet tại chỗ.
- **Campus lớn, cần roaming tốt, policy tập trung**: Catalyst 9800 local mode (HA SSO) hoặc Aruba AOS 8 / AOS 10 có gateway.
- **Nhiều site qua WAN**: FlexConnect (Cisco) hoặc bridge/mixed (Aruba). RADIUS đặt trung tâm nhưng phải có phương án khi WAN đứt.

Ngoài quy mô, còn ba yếu tố nữa: giấy phép (cloud thường theo subscription), đội đã quen hãng nào, và đã có sẵn ISE hay ClearPass chưa.

Về RADIUS: ISE hợp với Cisco, ClearPass hợp với Aruba, nhưng **cả hai đều nói RADIUS chuẩn** nên dùng chéo được.

# Quiz

### AP Cisco join WLC qua tường lửa. Cần mở port nào?
- [x] UDP 5246 và UDP 5247
- [ ] TCP 5246 và TCP 5247
- [ ] UDP 1812 và UDP 1813
- [ ] UDP 8211 và IP protocol 47
> CAPWAP control dùng 5246, data dùng 5247, cả hai đều là UDP. 1812/1813 là RADIUS, còn 8211 và GRE là của Aruba AOS 8.

### Chi nhánh có 3 AP, link WAN hay đứt, cần client tiếp tục dùng mạng khi WLC không tới được. Chọn gì?
- [x] FlexConnect với local switching
- [ ] Local mode với central switching
- [ ] Tăng công suất AP lên tối đa
- [ ] Bật HA SSO ở chi nhánh
> FlexConnect cho AP chuyển mạch dữ liệu tại chỗ, nên mất WLC thì client vẫn dùng được mạng.

### Trên Aruba AOS 10, một SSID tunnel mode. RADIUS server thấy request đến từ đâu?
- [x] Địa chỉ management của gateway
- [ ] Địa chỉ từng AP
- [ ] Địa chỉ client
- [ ] Địa chỉ Aruba Central
> Ở tunnel/mixed mode, gateway là authenticator nên request đi ra từ gateway. Ở bridge mode thì authenticator là AP.

### Đã lưu WLAN profile AOS 10 ở bridge mode, nay muốn tunnel. Làm sao?
- [x] Tạo profile mới với forwarding mode tunnel
- [ ] Đổi mode trong profile hiện tại
- [ ] Reboot toàn bộ AP
- [ ] Bật mixed mode trên gateway
> Forwarding mode của profile đã lưu không sửa được, nên phải tạo profile mới.

### Khái niệm nào của Cisco 9800 gắn WLAN profile với policy profile?
- [x] Policy tag
- [ ] RF tag
- [ ] Site tag
- [ ] AP join profile
> Policy tag ghép WLAN profile với policy profile. Site tag lo AP join profile, RF tag lo radio.

### Aruba gán quyền (firewall, VLAN) cho từng client sau 802.1X bằng gì?
- [x] User role
- [ ] RF profile
- [ ] Policy tag
- [ ] Mobility Conductor
> User role là tập luật áp cho từng client sau khi xác thực. Role được gán qua RADIUS hoặc luật cục bộ.
