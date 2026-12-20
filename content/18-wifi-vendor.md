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
- **Autonomous/Instant**: một AP đóng vai virtual controller cho cả cụm, không cần controller riêng.
- Câu hỏi phỏng vấn kinh điển: "dữ liệu client đi qua controller hay thoát tại AP?" Đó là khác biệt giữa **central switching** (tunnel về controller) và **local switching** (bridge tại AP).

## CAPWAP và port cần mở (Cisco)

- AP tìm controller (DHCP option 43, DNS `CISCO-CAPWAP-CONTROLLER`, hoặc cấu hình tay), rồi dựng CAPWAP tunnel.
- **UDP 5246**: control. **UDP 5247**: data. IPv6 dùng UDP Lite (protocol 136) trên cùng port.
- Mobility giữa các controller dùng port riêng (UDP 16666/16667. Chưa đối chiếu với tài liệu hãng).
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
- **AOS 10**: AP chạy firmware AOS 10, quản lý bằng **Aruba Central**. **Gateway** (tuỳ chọn) dùng khi cần tunnel dữ liệu về trung tâm.
- Port AOS 8 (theo cộng đồng Aruba, chưa đối chiếu với tài liệu hãng): **PAPI UDP 8211**, **GRE (IP protocol 47)**, Remote AP dùng IPsec NAT-T (UDP 4500). Giữa controller: IPsec (UDP 500, 4500, ESP protocol 50).
- AOS 10: dịch vụ tunnel orchestrator trên Central dựng tunnel IPsec và GRE giữa AP và gateway.

Nguồn: [Aruba community: minimum firewall config for AP to controller](https://community.arubanetworks.com/t5/Controller-Based-WLANs/What-is-the-minimum-firewall-configuration-to-allow-my-AP-to/ta-p/178046), [Aruba Tunnel orchestrator](https://arubanetworking.hpe.com/techdocs/aos/aos10/services/oto/)

## Forwarding mode (AOS 10) và role

- **Bridge**: AP thả traffic ra VLAN tại chỗ. RADIUS request lấy source IP là AP.
- **Tunnel**: traffic về gateway. RADIUS request lấy source IP là management của gateway (nên chỉ cần khai gateway trên RADIUS server).
- **Mixed**: tuỳ VLAN gán cho client mà bridge hay tunnel. Cần VLAN riêng cho từng nhóm, và một default VLAN.
- Forwarding mode **không đổi được** sau khi lưu WLAN profile. Muốn đổi, tạo profile mới.
- **Role-based firewall**: Aruba gắn **user role** (tập luật firewall, VLAN, QoS) cho từng client sau khi xác thực. Gán role bằng RADIUS (xem bài RADIUS) hoặc luật cục bộ.
- Cisco tương đương: AAA override trên policy profile, kết hợp ACL, hoặc SGT/TrustSec.

Nguồn: [Aruba: Forwarding modes of operation](https://arubanetworking.hpe.com/techdocs/aos/aos10/design/forwarding/), [Aruba: Tunnel and Mixed Mode Deployment](https://arubanetworking.hpe.com/techdocs/central/latest/content/aos10x/cfg/tunnel-mixed-mode-dep/cfg-wlan-overlay.htm)

## Bảng khái niệm tương đương

| Cisco C9800 | Aruba AOS 8 / AOS 10 |
|---|---|
| WLC | Mobility Conductor + managed device / Gateway |
| CAPWAP | PAPI + GRE (AOS 8), IPsec/GRE (AOS 10 gateway) |
| WLAN profile | SSID profile |
| Policy profile | Virtual AP + AAA profile (AOS 8) |
| Local mode | Tunnel mode |
| FlexConnect, local switching | Bridge mode |
| AAA override + ACL | User role (firewall policy) |
| RF tag + RRM | RF profile + AirMatch |
| HA SSO | Cluster (managed device) |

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
