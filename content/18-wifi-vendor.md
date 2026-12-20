---
id: wifi-vendor
level: 4
port: Cisco Aruba
title: "Cisco và Aruba: kiến trúc wireless"
summary: So khái niệm của hai hãng và chọn giải pháp theo quy mô.
labs:
---

## Ba mô hình quản lý

- **Controller-based**: AP là "lightweight", nhận cấu hình từ controller qua tunnel. Cisco dùng **CAPWAP**. Aruba AOS 8 dùng **PAPI** (quản lý) và GRE (dữ liệu).
- **Cloud-managed**: AP (và gateway) được quản lý từ cloud, ví dụ Meraki, Aruba Central. Dữ liệu người dùng thường thoát thẳng ra LAN tại chi nhánh.
- **Autonomous**: mỗi AP tự chạy, cấu hình riêng từng cái. **Instant** (Aruba): một AP đóng vai virtual controller cho cả cụm, không cần controller riêng.
- Câu hỏi phỏng vấn kinh điển: "dữ liệu client đi qua controller hay thoát tại AP?" Đó là khác biệt giữa **central switching** (tunnel về controller) và **local switching** (bridge tại AP).

## CAPWAP và port cần mở (Cisco)

- AP tìm controller (DHCP option 43, DNS `CISCO-CAPWAP-CONTROLLER`, hoặc cấu hình tay), rồi dựng CAPWAP tunnel.
- **UDP 5246**: control. **UDP 5247**: data. IPv6 dùng UDP Lite (protocol 136) trên cùng port.
- Mobility giữa các controller dùng port riêng: **UDP 16666** control, **UDP 16667** data ([Cisco: Mobility Topologies trên 9800](https://www.cisco.com/c/en/us/support/docs/wireless/catalyst-9800-series-wireless-controllers/213913-building-mobility-tunnels-on-catalyst-98.pdf)).
- Firewall ở giữa AP và WLC phải cho hai port 5246 và 5247. Bắt tay xong mà không join: kiểm tra chứng chỉ AP/WLC, đồng hồ (NTP), và MTU.

Nguồn: [Cisco Unified Wireless Network Solution Guide](https://www.cisco.com/c/en/us/products/collateral/wireless/unified-wireless-network-sg.html)

[[hinh:wifi-central-local]]

## Cisco Catalyst 9800

- **Local mode**: traffic client đi tunnel CAPWAP về WLC rồi ra VLAN tại WLC. Dùng ở campus.
- **FlexConnect**: AP vẫn thuộc WLC nhưng switch dữ liệu tại chỗ (local switching) và có thể sống tiếp khi mất WLC. Dùng cho chi nhánh qua WAN.
- Mô hình cấu hình dựa trên **tag**. Mỗi AP gắn ba tag:
  - **Policy tag**: ghép WLAN profile với policy profile.
  - **Site tag**: AP join profile, và AP chạy local hay Flex.
  - **RF tag**: cấu hình radio (RRM).
- **WLAN profile**: SSID và bảo mật. **Policy profile**: VLAN, ACL, QoS, và AAA override.
- **HA SSO**: hai WLC chạy active/standby, chuyển đổi mà AP và client không mất phiên.
- **Meraki**: quản lý bằng dashboard cloud, ít tuỳ chỉnh nhưng triển khai nhanh. Phù hợp nhiều chi nhánh nhỏ, ít nhân sự.

Nguồn: [Cisco Catalyst 9800 Configuration Best Practices](https://www.cisco.com/content/en/us/products/collateral/wireless/catalyst-9800-series-wireless-controllers/guide-c07-743627.html)

## Aruba: AOS 8, Instant, AOS 10

- **AOS 8**: **Mobility Conductor** (trước là Mobility Master) quản lý cấu hình tập trung. **Managed device** (controller) chạy dữ liệu và cắm AP.
- **Instant**: cụm AP không controller, một AP là virtual controller. Hợp văn phòng nhỏ.
- **AOS 10**: AP chạy firmware AOS 10, quản lý bằng **Aruba Central**. **Gateway** là tuỳ chọn. Cần gateway khi muốn tunnel dữ liệu, khi không kéo được VLAN client tới mọi AP mà vẫn cần roaming mượt, hoặc khi một vùng roaming vượt **500 AP hay 5000 client**.
- AOS 10 có gateway: dịch vụ **tunnel orchestrator** trên Central sinh khoá và dựng tunnel giữa AP với gateway.
  - **IPsec** chở traffic điều khiển. **GRE** chở dữ liệu client.
  - Ở campus, GRE mặc định **không** nằm trong IPsec. Dữ liệu vẫn được bảo vệ bằng mã hoá của SSID. Muốn bọc thêm IPsec thì bật **Data Encryption** trên Central (mặc định tắt).
  - Ở **Microbranch** (AP tại nhà hoặc site nhỏ, nối về qua WAN), GRE chạy trong IPsec.
- AOS 10 mất kết nối Central: client vẫn vào mạng và roam được, AP và gateway chạy tiếp với cấu hình đang có, RADIUS vẫn dùng được nếu còn tới được server. Không đổi được cấu hình, không có kế hoạch kênh mới, và client mới không vào được nếu SSID dùng dịch vụ xác thực trên cloud.

Nguồn: [HPE Aruba: Tunnel orchestrator](https://arubanetworking.hpe.com/techdocs/aos/aos10/services/oto/), [HPE Aruba: GRE over IPsec](https://arubanetworking.hpe.com/techdocs/central/2.5.8/content/aos10x/cfg/aps/data-encryption.htm), [HPE Aruba: Gateway deployments](https://arubanetworking.hpe.com/techdocs/aos/aos10/design/gateway/), [HPE Aruba: Survivability](https://arubanetworking.hpe.com/techdocs/aos/aos10/survivability/)

## AOS 8: AP nói chuyện với controller

- **Dữ liệu client** đi trong **GRE** (IP protocol 47). Mỗi BSSID một tunnel GRE, cộng một tunnel keepalive. Ví dụ 2 SSID phát trên 2 băng tần: 4 + 1 = 5 tunnel.
- **Điều khiển** dùng **PAPI** (UDP 8211), bản thân nó không an toàn. **CPsec** (Control Plane Security, bật mặc định) bọc PAPI trong IPsec qua **UDP 4500**. CPsec không mã hoá GRE.
- Vì vậy firewall giữa campus AP và controller cần **UDP 4500 và GRE**, cùng UDP 8211. Các nguồn không thống nhất việc bỏ được 8211 khi đã bật CPsec, nên kiểm tra theo bản AOS đang dùng.
- Remote AP: UDP 4500. Giữa hai controller: UDP 500, UDP 4500 và ESP (protocol 50).
- CPsec chỉ cấp chứng chỉ cho AP nằm trong **allowlist** (bản cũ gọi là whitelist). Tự cấp chứng chỉ (auto cert provisioning) mặc định tắt. AP mới không lên thì kiểm tra allowlist. Nếu bật tự cấp để lắp hàng loạt thì giới hạn dải IP và tắt lại khi xong, kẻo AP lạ cũng được nhận.
- AP tìm controller: địa chỉ khai sẵn trên AP, DHCP option 43, ADP (chỉ dùng khi không nhận được option 43), và tên DNS `aruba-master` (AP ra từ 8.9 trở đi dùng `aruba-conductor`). ADP dùng broadcast hoặc multicast nên thường chỉ chạy trong cùng subnet.
- Forwarding mode của virtual AP: **tunnel** (AP chuyển nguyên frame 802.11 về, controller giải mã), **decrypt-tunnel** (AP giải mã, gửi frame 802.3 qua GRE), **bridge**, **split-tunnel**.
- Lệnh xem: `show ap bss-table`, `show datapath tunnel table`.

Nguồn: [HPE Aruba: Communication Between Aruba Devices](https://arubanetworking.hpe.com/techdocs/ArubaOS/AOS_8x_WebHelp/Content/arubaos-solutions/external-firewallconf/fire-port-conf-arub.htm), [HPE Aruba: Configuring Control Plane Security](https://arubanetworking.hpe.com/techdocs/ArubaOS/AOS_8x_WebHelp/Content/arubaos-solutions/controlplane/conf-cpse.htm), [HPE Aruba: Controller Discovery](https://arubanetworking.hpe.com/techdocs/ArubaOS/AOS_8x_WebHelp/Content/arubaos-solutions/access-points/enab-ctrl-disc.htm), [HPE Aruba: lệnh wlan virtual-ap](https://arubanetworking.hpe.com/techdocs/CLI-Bank/Content/aos8/wlan-virtual-ap.htm). Cách đếm tunnel GRE theo một khoá học ACMA, chưa thấy trong tài liệu hãng.

## Forwarding mode (AOS 10) và role

- **Bridge**: AP thả traffic ra VLAN tại chỗ. RADIUS request lấy source IP là AP mà client đang nối, nên RADIUS server phải khai mọi AP hoặc cả dải IP quản lý của AP.
- **Tunnel**: traffic về gateway. RADIUS request đi từ gateway, nên trên RADIUS server khai các gateway là đủ. Có cluster thì khai đủ từng gateway.
- **Mixed**: VLAN gán cho client **có** trên cluster gateway thì tunnel, **không có** thì bridge. Cần VLAN riêng cho hai nhóm, không trùng nhau, và một default VLAN cho client không được gán VLAN. RADIUS thấy IP management của gateway.
- Cạm bẫy của mixed ở chi nhánh: nếu AP và gateway không được tách lớp 3 thì client luôn bị tunnel. Cần bridge thì tạo profile bridge riêng.
- Forwarding mode **không đổi được** sau khi lưu WLAN profile. Muốn đổi, tạo profile mới.
- **Role-based firewall**: Aruba gắn **user role** (tập luật firewall, VLAN, QoS) cho từng client sau khi xác thực. Gán role bằng RADIUS (xem bài RADIUS) hoặc luật cục bộ. Role được trả về mà không tồn tại trên AP/gateway (AOS 10) thì client nhận default role.
- Cisco tương đương: AAA override trên policy profile, kết hợp ACL, hoặc SGT/TrustSec.

Nguồn: [Aruba: Forwarding modes of operation](https://arubanetworking.hpe.com/techdocs/aos/aos10/design/forwarding/), [Aruba: Tunnel and Mixed Mode Deployment](https://arubanetworking.hpe.com/techdocs/central/latest/content/aos10x/cfg/tunnel-mixed-mode-dep/cfg-wlan-overlay.htm), [HPE Aruba: User VLANs](https://arubanetworking.hpe.com/techdocs/aos/aos10/design/vlans/), [HPE Aruba: AOS-8 Campus to AOS-10](https://arubanetworking.hpe.com/techdocs/VSG/docs/035-campus-migrate/esp-campus-migrate-040-planning-aos8/)

## Bảng khái niệm tương đương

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

- Bảng là so sánh khái niệm gần đúng để học, không tương đương từng tính năng. Dùng làm bản đồ, không dùng làm tài liệu cấu hình.

## Chọn giải pháp nào khi nào

- **Chi nhánh nhỏ, ít IT**: Meraki hoặc Aruba Instant/Central, bridge mode, thoát Internet tại chỗ.
- **Campus lớn, cần roaming tốt, policy tập trung**: Catalyst 9800 local mode (HA SSO) hoặc Aruba AOS 8 / AOS 10 có gateway.
- **Nhiều site qua WAN**: FlexConnect (Cisco) hoặc bridge/mixed (Aruba), RADIUS đặt trung tâm nhưng có phương án khi WAN đứt.
- Cân nhắc giấy phép (cloud thường theo subscription), đội đã quen hãng nào, và có sẵn ISE hay ClearPass chưa.
- ISE hợp với Cisco, ClearPass hợp với Aruba, nhưng **cả hai đều nói RADIUS chuẩn** nên dùng chéo được.

# Quiz

### AP Cisco join WLC qua tường lửa. Cần mở port nào?
- [x] UDP 5246 và UDP 5247
- [ ] TCP 5246 và TCP 5247
- [ ] UDP 1812 và UDP 1813
- [ ] UDP 8211 và IP protocol 47
> CAPWAP control là 5246, data là 5247. 1812/1813 là RADIUS, 8211 và GRE là Aruba AOS 8.

### Chi nhánh có 3 AP, link WAN hay đứt, cần client tiếp tục dùng mạng khi WLC không tới được. Chọn gì?
- [x] FlexConnect với local switching
- [ ] Local mode với central switching
- [ ] Tăng công suất AP lên tối đa
- [ ] Bật HA SSO ở chi nhánh
> FlexConnect cho phép AP chuyển mạch tại chỗ.

### Trên Aruba AOS 10, một SSID tunnel mode. RADIUS server thấy request đến từ đâu?
- [x] Địa chỉ management của gateway
- [ ] Địa chỉ từng AP
- [ ] Địa chỉ client
- [ ] Địa chỉ Aruba Central
> Ở tunnel/mixed mode gateway là authenticator, ở bridge mode là AP.

### Đã lưu WLAN profile AOS 10 ở bridge mode, nay muốn tunnel. Làm sao?
- [x] Tạo profile mới với forwarding mode tunnel
- [ ] Đổi mode trong profile hiện tại
- [ ] Reboot toàn bộ AP
- [ ] Bật mixed mode trên gateway
> Forwarding mode của profile đã lưu không đổi được.

### Khái niệm nào của Cisco 9800 gắn WLAN profile với policy profile?
- [x] Policy tag
- [ ] RF tag
- [ ] Site tag
- [ ] AP join profile
> Policy tag ghép WLAN profile với policy profile. Site tag lo AP profile, RF tag lo radio.

### Aruba gán quyền (firewall, VLAN) cho từng client sau 802.1X bằng gì?
- [x] User role
- [ ] RF profile
- [ ] Policy tag
- [ ] Mobility Conductor
> User role là tập luật áp cho client, gán qua RADIUS hoặc luật cục bộ.
