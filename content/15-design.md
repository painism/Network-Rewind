---
id: design
level: 3
port: Design
title: Thiết kế hạ tầng phổ biến
summary: Từ yêu cầu của doanh nghiệp ra sơ đồ, và biết vì sao chọn sơ đồ đó.
labs: topo, sizing
---

## Hỏi trước, vẽ sau

Đề thiết kế thường cố ý thiếu thông tin. Nếu bạn vẽ ngay, bạn đang vẽ theo giả định của chính mình, và giả định đó có thể sai hoàn toàn. Hỏi lại đúng chỗ thì được điểm hơn vẽ nhanh. Có năm nhóm câu hỏi nên đi qua:

- **Quy mô**: bao nhiêu người, bao nhiêu tầng, bao nhiêu site, 3 năm nữa tăng thế nào?
- **Ứng dụng**: cái gì sống còn, đặt ở đâu (on-prem hay cloud), có voice hay video không?
- **Mức chịu gián đoạn**: ngừng 1 giờ thiệt hại bao nhiêu? Con số này là căn cứ để quyết định chi bao nhiêu tiền cho dự phòng.
- **Bảo mật**: có khách, camera, máy sản xuất, dữ liệu thẻ, quy định phải tuân thủ không?
- **Vận hành**: ai trực, trình độ tới đâu, ngân sách mua và ngân sách duy trì?

Câu hỏi thứ ba cần hai thuật ngữ để nói cho chính xác. **RTO** là thời gian tối đa để đưa một hệ thống chạy lại trước khi thiệt hại vượt mức chấp nhận. **MTD** là tổng thời gian mà nghiệp vụ chịu được, và RTO phải ngắn hơn MTD. **RPO** là lượng dữ liệu tối đa được phép mất, tính bằng thời gian.

Nguồn: [NIST SP 800-34](https://nvlpubs.nist.gov/nistpubs/legacy/sp/nistspecialpublication800-34r1.pdf)

Một lưu ý về cách đọc hai bài thiết kế: câu nào có link là theo tài liệu. Bảng so sánh và lời khuyên không có link là kinh nghiệm thiết kế phổ biến, không phải luật. Hãy dùng chúng để lập luận, đừng đọc như con số chuẩn.

## Năm sơ đồ phải vẽ được

Không có sơ đồ nào tốt cho mọi trường hợp. Mỗi sơ đồ dưới đây giải một cỡ mạng khác nhau, và mỗi cái có một điểm yếu bạn phải nói ra được khi chọn nó.

| Sơ đồ | Hợp với | Điểm yếu |
|---|---|---|
| Một firewall, một switch | Chi nhánh dưới vài chục người | Hỏng một thiết bị là ngừng |
| Collapsed core | Một toà nhà, một hoặc hai cụm phân phối | Core gánh cả vai trò distribution |
| Ba lớp | Nhiều toà nhà, từ ba cụm phân phối | Nhiều thiết bị, nhiều tiền |
| Spine-leaf | Data center, traffic giữa các server | Cần tự động hoá, đội vận hành hiểu BGP/EVPN |
| Hub-spoke / SD-WAN | Nhiều chi nhánh | Hub thành điểm nghẽn nếu không có shortcut |

Vì sao có sơ đồ ba lớp mà vẫn có collapsed core? Ba lớp thêm một tầng core riêng để nối nhiều cụm distribution lại với nhau, nhưng tầng đó tốn thiết bị. Với một toà nhà thì chưa đáng. Cisco gợi ý cân nhắc tách riêng lớp core khi có từ ba cụm distribution trở lên ([Cisco: Campus LAN and Wireless LAN Design Guide](https://www.cisco.com/c/en/us/td/docs/solutions/CVD/Campus/cisco-campus-lan-wlan-design-guide.html)).

## Campus: collapsed core

Collapsed core nghĩa là gộp lớp core và distribution vào cùng một cặp switch. Dưới đây là sơ đồ cho một toà nhà có hai ISP và hai firewall chạy HA:

```
        ISP1            ISP2
          |               |
       WAN-SW1         WAN-SW2
          |  \         /  |
         FW1 ===HA=== FW2
          |  \       /   |
        CORE1 ====== CORE2      (stack, VSS hoặc MLAG)
          |   \     /   |
        ACC-T1        ACC-T2    (mỗi access 2 uplink, LACP)
```

Có ba điểm cần giải thích.

**WAN switch** là thứ hay bị quên. ISP thường chỉ giao một sợi dây, trong khi cả hai firewall HA đều cần nối vào. Nếu bạn cắm thẳng vào một firewall, đến lúc failover thì firewall còn lại không có đường ra. Vì vậy mỗi ISP nên có WAN switch riêng.

Khi hai core chạy như một thiết bị (stack hoặc MLAG), access có thể gộp hai uplink bằng LACP. Nhờ đó STP không phải chặn bớt một đường, và cả hai uplink đều mang traffic.

Nếu không gộp được thì dùng VRRP/HSRP. Chỗ này hay nhầm: bạn phải đặt **STP root trùng với VRRP active** cho từng VLAN. Nếu hai thứ nằm ở hai core khác nhau, traffic sẽ đi vòng qua link giữa hai core ([Cisco: Campus Network for High Availability](https://www.cisco.com/c/dam/en/us/td/docs/solutions/Enterprise/Campus/HA_campus_DG/hacampus-dg.pdf)).

[[hinh:design-collapsed-core]]

## Gateway đặt ở core hay firewall?

Gateway của một VLAN là nơi traffic rời VLAN đó. Đặt nó ở đâu quyết định traffic giữa các VLAN được xử lý bởi ai: switch hay firewall.

| | Gateway trên core | Gateway trên firewall |
|---|---|---|
| Tốc độ giữa các VLAN | Cao, chạy bằng phần cứng switch | Bị giới hạn bởi firewall |
| Kiểm soát giữa các VLAN | Chỉ có ACL stateless | Policy, IPS, log đầy đủ |
| Hợp với | VLAN cần băng thông lớn | VLAN khách, camera, server, OT |

Thực tế người ta hay dùng cách **lai**: VLAN người dùng tin cậy để gateway ở core cho nhanh, còn VLAN nhạy cảm thì đưa thẳng lên firewall để được kiểm soát kỹ.

## Phân vùng và DMZ

Mạng phẳng có một nhược điểm lớn: một máy bị chiếm là kẻ tấn công nhìn thấy mọi máy khác. Phân vùng giúp giới hạn thiệt hại. Bạn nên tách tối thiểu các vùng: user, server, quản trị, khách, voice, camera/IoT, DMZ.

**DMZ** là vùng đệm cho server cần mở ra Internet. Internet vào được DMZ, nhưng DMZ **không** được tự ý vào LAN. Nhờ vậy, nếu web server bị chiếm, kẻ tấn công vẫn bị firewall chặn lại ở DMZ.

Với ứng dụng 3 lớp, web đặt ở DMZ, app và database ở vùng trong. Chỉ mở đúng port giữa hai lớp kề nhau. Mạng quản trị thiết bị thì tách riêng, truy cập qua VPN hoặc jump host, có MFA.

[[hinh:design-dmz]]

Nguồn: [NIST SP 800-41](https://nvlpubs.nist.gov/nistpubs/legacy/sp/nistspecialpublication800-41r1.pdf) (server public đặt ở DMZ, traffic từ DMZ vào trong phải qua firewall)

## Quy hoạch IP để sau này không khóc

Sửa kế hoạch IP khi mạng đã chạy rất đau, nên đáng bỏ thời gian nghĩ trước. Bốn nguyên tắc:

- Mỗi site một khối liền nhau, ví dụ site 1 là `10.1.0.0/16`, site 2 là `10.2.0.0/16`. Nhờ đó mỗi site chỉ cần quảng bá một route.
- Đánh số VLAN theo cùng một quy luật ở mọi site, ví dụ octet thứ ba là VLAN ID (chỉ dùng được khi VLAN ID không quá 255).
- Tránh `192.168.0.0/24` và `192.168.1.0/24`. Hai dải này trùng với router gia đình, người dùng VPN từ nhà sẽ gặp lỗi.
- Chừa chỗ tăng trưởng, nhưng đừng để một broadcast domain quá lớn. Nhiều nơi dừng ở /23 hoặc /24 cho mỗi VLAN.

## Dung lượng: có số thì mới thuyết phục

Nói "mạng này đủ dùng" thì ai cũng nói được. Có con số thì người nghe mới tin. Bốn thứ cần tính:

- **Port** = (máy + AP + camera + điện thoại riêng) × hệ số tăng trưởng.
- **Oversubscription** = tổng băng thông port ÷ tổng uplink. Cisco nêu mức kinh nghiệm khoảng **20:1** ở access lên distribution và **4:1** ở distribution lên core. Đây là điểm khởi đầu, không phải luật ([Cisco: Campus Network for High Availability](https://www.cisco.com/c/dam/en/us/td/docs/solutions/Enterprise/Campus/HA_campus_DG/hacampus-dg.pdf)).
- **PoE**: cộng công suất từng thiết bị rồi so với PoE budget của switch, đừng chỉ đếm port. Chuẩn 802.3af cấp 15,4 W mỗi port, 802.3at cấp 30 W ([Cisco: Configuring PoE](https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9200/software/release/17-16/configuration_guide/int_hw/b_1716_int_and_hw_9200_cg/configuring_poe.html)).
- **Firewall**: chọn theo throughput khi **bật security profile và SSL inspection**, không phải con số firewall throughput to nhất trên datasheet. Ví dụ FortiGate 600E: firewall 36 Gbps, threat protection 7 Gbps ([datasheet](https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/FortiGate_600E.pdf)).

## Data center: spine-leaf

Trong data center, phần lớn traffic đi giữa các server với nhau. Mô hình ba lớp làm traffic này phải leo lên core rồi xuống, đường đi lúc dài lúc ngắn. Spine-leaf giải quyết bằng cách làm mọi đường đi dài bằng nhau.

Mỗi leaf nối với mọi spine, các spine không nối với nhau. Hai server khác leaf luôn cách nhau đúng leaf–spine–leaf. Toàn bộ link chạy Layer 3 với ECMP nên không cần STP chặn link. Muốn thêm băng thông thì thêm spine, muốn thêm port thì thêm leaf.

Khi cần kéo VLAN qua nhiều leaf, người ta phủ **VXLAN** lên trên, dùng **BGP EVPN** làm control plane và **anycast gateway** trên mọi leaf.

Chỗ này hay nhầm: VXLAN thêm 50 byte vào mỗi gói, nên MTU của underlay phải lớn hơn MTU của host ít nhất 50 byte. Nếu không, gói lớn bị rớt mà khó tìm ra nguyên nhân. Cisco khuyên đặt 9216 trên toàn fabric ([Cisco: VXLAN BGP EVPN Design Guide](https://www.cisco.com/c/en/us/td/docs/dcn/whitepapers/cisco-vxlan-bgp-evpn-design-and-implementation-guide.html)).

[[hinh:design-spine-leaf]]

Nguồn: [RFC 7938: Clos và ECMP trong data center](https://www.rfc-editor.org/rfc/rfc7938.html), [RFC 7348: VXLAN](https://www.rfc-editor.org/rfc/rfc7348.html), [RFC 7432: BGP EVPN](https://www.rfc-editor.org/rfc/rfc7432.html)

# Quiz

### Đề bài: "Thiết kế mạng cho công ty 300 người". Việc đầu tiên nên làm?
- [x] Hỏi lại về ứng dụng, mức chịu gián đoạn, số site và ngân sách
- [ ] Vẽ ngay mô hình ba lớp
- [ ] Chọn model firewall
- [ ] Chia VLAN
> Cùng 300 người nhưng nhà máy, ngân hàng và công ty phần mềm cần ba thiết kế khác nhau.

### Một toà nhà 4 tầng, 250 người. Sơ đồ nào hợp lý nhất?
- [x] Collapsed core với hai switch core
- [ ] Ba lớp đủ core, distribution, access
- [ ] Spine-leaf chạy EVPN
- [ ] Nối các switch access thành chuỗi
> Một toà nhà thì chưa cần lớp core riêng. Spine-leaf dành cho data center.

### Hai firewall HA và một ISP chỉ giao một sợi cáp. Cần thêm gì?
- [x] Switch phía WAN để cả hai firewall cùng thấy ISP
- [ ] Không cần gì, cắm vào firewall chính là đủ
- [ ] Thêm một core switch
- [ ] Bật VRRP trên router của ISP
> Cắm thẳng vào một firewall thì khi failover, máy còn lại không có đường ra.

### Đã mua hai core nhưng mỗi switch access chỉ nối một uplink. Đánh giá?
- [x] Core hỏng vẫn làm rớt các tầng nối vào nó
- [ ] Dự phòng đầy đủ
- [ ] STP tự tạo đường dự phòng
- [ ] Chỉ ảnh hưởng tới Wi-Fi
> Dự phòng phải liền mạch từ access lên tới ISP. Thiếu một mắt xích là mất tác dụng.

### VRRP active ở CORE2 nhưng STP root ở CORE1. Hậu quả?
- [x] Traffic đi vòng qua link giữa hai core
- [ ] Hai core cùng ngừng chạy
- [ ] Trùng địa chỉ IP
- [ ] Mất trunk
> Nên đặt root và gateway active cùng một máy cho từng VLAN.

### Chọn firewall theo thông số nào là an toàn nhất?
- [x] Throughput khi bật threat protection và SSL inspection
- [ ] Firewall throughput với gói UDP lớn
- [ ] Số port
- [ ] Dung lượng ổ cứng
> Khi bật kiểm tra nội dung, throughput thấp hơn nhiều so với con số firewall thuần.

### Switch 48 port 1G có 2 uplink 1G. Tỉ lệ oversubscription là bao nhiêu?
- [x] 24:1
- [ ] 48:1
- [ ] 2:1
- [ ] 12:1
> 48 Gbps chia 2 Gbps. Đổi sang uplink 10G thì còn 2,4:1.

### Trong spine-leaf, thiếu port cho server thì thêm gì?
- [x] Leaf
- [ ] Spine
- [ ] Core
- [ ] Link giữa các spine
> Thêm leaf để có port, thêm spine để có băng thông.

### Server web public nên nằm ở đâu?
- [x] DMZ, không được tự ý kết nối vào LAN
- [ ] Chung VLAN với người dùng
- [ ] VLAN quản trị
- [ ] Ngoài firewall
> Nếu web server bị chiếm, kẻ tấn công vẫn bị firewall chặn lại ở DMZ.

### Vì sao cấp cho mỗi site một khối IP liền nhau?
- [x] Gộp được thành một route khi quảng bá
- [ ] Để tăng tốc độ link
- [ ] Vì DHCP bắt buộc
- [ ] Để tắt được NAT
> Bảng route gọn, sự cố trong site cũng ít lan ra ngoài hơn.
