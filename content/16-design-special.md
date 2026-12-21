---
id: special
level: 3
port: Case khó
title: Các trường hợp đặc biệt
summary: Trùng IP khi sáp nhập, hai ISP, DR site, nhà máy, di dời không ngừng dịch vụ.
---

## Dự phòng giả

Trên sơ đồ có hai đường nghĩa là có dự phòng. Ngoài đời thì chưa chắc, vì hai đường có thể hỏng cùng một lúc. Năm kiểu "dự phòng giả" hay gặp:

- Hai ISP nhưng **chung một tuyến cáp** hoặc chung nhà cung cấp hạ tầng. Hãy hỏi rõ lộ trình cáp và điểm vào toà nhà.
- Hai firewall cắm **chung một ổ điện** hoặc chung UPS.
- Hai core nhưng access chỉ có một uplink.
- Đường dự phòng **chưa từng được thử**. Không diễn tập failover thì coi như không có.
- Đường dự phòng có băng thông quá nhỏ, chuyển sang là nghẽn ngay.

## Hai ISP

Có ba cách dùng hai ISP, mỗi cách giải một mức nhu cầu khác nhau. Điểm khác nhau lớn nhất là chuyện traffic đi vào server: khi một ISP hỏng, người ngoài Internet vẫn phải tìm được server của bạn.

| Cách làm | Traffic đi ra | Traffic đi vào server | Điều kiện |
|---|---|---|---|
| Default route + link-monitor | Dự phòng | Đổi DNS khi hỏng | Đơn giản nhất |
| SD-WAN | Chia theo chất lượng | Vẫn cần DNS hoặc VIP trên cả hai ISP | Firewall hỗ trợ |
| BGP với IP riêng | Theo chính sách | Giữ nguyên IP khi một ISP hỏng | Có ASN và dải IP tối thiểu /24 (dài hơn /24 thường bị lọc) |

Hai điều cần nhớ khi chọn:

- NAT theo IP của từng ISP, nên khi đổi đường thì session đang chạy sẽ đứt. Đây là chuyện bình thường, hãy nói trước với khách hàng để họ không bất ngờ.
- Chạy BGP với hai ISP thì phải **lọc route quảng bá ra**, chỉ cho dải của mình đi. Thiếu bộ lọc, công ty bạn có thể thành đường trung chuyển giữa hai ISP.

Nguồn: [RFC 7454: vận hành và bảo mật BGP, gồm mốc /24](https://www.rfc-editor.org/rfc/rfc7454.html)

## Asymmetric routing

Firewall theo dõi session: nó thấy gói đi thì mới cho gói về. Asymmetric routing là khi gói đi qua firewall A nhưng gói về lại qua firewall B. Firewall B không có session nên bỏ gói, và người dùng thấy kết nối treo.

[[hinh:asym-routing]]

Hay gặp khi có hai firewall độc lập ở hai site, hai đường WAN, hoặc PBR chỉ làm một chiều.

Cách xử lý, ưu tiên từ trên xuống:

1. Chỉnh routing cho hai chiều đối xứng.
2. SNAT tại firewall để ép gói về đi đúng đường.
3. Đồng bộ session giữa hai firewall.

Chỗ này hay nhầm: tắt kiểm tra trạng thái (`asymroute` trên FortiGate) làm hết lỗi ngay, nhưng firewall mất khả năng bảo vệ. Chỉ dùng để chẩn đoán, đừng để lại.

## Trùng dải IP khi sáp nhập

Hai công ty sáp nhập, cả hai đều dùng `192.168.1.0/24`, và cần nối VPN ngay. Router không thể có hai mạng giống hệt nhau ở hai phía, nên phải đổi một phía thành dải khác trong lúc nối.

[[hinh:trung-ip]]

Cách làm là mỗi bên "nhìn" bên kia qua một dải ảo:

```
Công ty A 192.168.1.0/24  -> nhìn từ B là 10.101.1.0/24
Công ty B 192.168.1.0/24  -> nhìn từ A là 10.102.1.0/24
A gọi server .50 của B bằng 10.102.1.50
```

Trên FortiGate, mỗi bên dùng IP Pool để đổi nguồn và VIP để đổi đích, dải ảo cùng kích thước dải thật. Phase 2 selector và route dùng **dải ảo**, không phải dải thật.

DNS phải trả về IP ảo cho bên kia, còn ứng dụng nào ghi cứng IP bên trong sẽ hỏng. Vì vậy NAT chỉ là giải pháp tạm. Kế hoạch dài hơi là đổi IP một bên, làm theo từng VLAN.

## Nhiều chi nhánh

Càng nhiều chi nhánh thì cách nối chúng càng quan trọng. Ba hướng chính:

- **Hub-spoke**: mọi chi nhánh nối về một trung tâm. Dễ quản lý, nhưng hai chi nhánh nói chuyện với nhau phải vòng qua hub.
- **Full mesh**: mỗi cặp chi nhánh một tunnel. n chi nhánh cần n × (n − 1) ÷ 2 tunnel, ví dụ 40 site là 780 tunnel. Không ai quản nổi bằng tay.
- **ADVPN / DMVPN**: dựng hub-spoke trước, khi hai chi nhánh cần nói chuyện thì tự mở tunnel trực tiếp giữa chúng.

Dù chọn hướng nào, hãy cấu hình bằng template tập trung (FortiManager, Ansible), đừng gõ tay từng site.

## Kéo VLAN giữa hai data center

Yêu cầu này thường xuất phát từ việc muốn di chuyển máy ảo mà giữ nguyên IP. Nghe hợp lý, nhưng rủi ro lớn: nối Layer 2 nghĩa là hai bên thành một broadcast domain, nên loop hay bão broadcast ở một bên **kéo sập cả hai**. Mất link giữa hai bên thì gặp split-brain (hai bên đều tưởng mình là bên còn sống).

Trước khi làm, hãy hỏi lại: ứng dụng có thật sự cần Layer 2 không? Đổi DNS hoặc load balancer thường là đủ.

Nếu bắt buộc phải kéo, hãy dùng VXLAN EVPN thay vì kéo trunk thẳng, giới hạn broadcast, và có site thứ ba làm trọng tài cho cluster.

Nguồn: [Cisco: VXLAN EVPN Multi-Site](https://www.cisco.com/c/en/us/products/collateral/switches/nexus-9000-series-switches/white-paper-c11-739942.html) (phần lan sự cố. Phần split-brain và trọng tài là kinh nghiệm chung, chưa có link)

## DR site

DR site (disaster recovery) là nơi chạy thay khi site chính hỏng. Có bốn mức, càng nhanh thì càng tốn tiền:

| Kiểu | Thời gian khôi phục | Chi phí |
|---|---|---|
| Cold: có phòng, điện, đường truyền, chưa có máy | Vài ngày tới vài tuần | Thấp |
| Warm: có sẵn máy, **chưa nạp** phần mềm và dữ liệu | Vài giờ tới vài ngày | Vừa |
| Hot: đủ máy, phần mềm và dữ liệu mới nhất | Nhanh, tuỳ cách chuyển người dùng sang | Cao |
| Mirrored: bản sao y hệt, đồng bộ theo thời gian thực | Gần như không ngừng | Cao nhất |

Đây là cách gọi của NIST. Nhiều hãng gọi "warm" rộng hơn, gồm cả site đã nhận dữ liệu sao chép. Vì vậy khi trao đổi, hãy nói rõ site đó **có sẵn gì**, đừng chỉ nói tên.

Nguồn: [NIST SP 800-34](https://nvlpubs.nist.gov/nistpubs/legacy/sp/nistspecialpublication800-34r1.pdf)

[[hinh:dr-site]]

Hai điều hay bị bỏ sót khi thiết kế DR:

- Sao chép đồng bộ cho RPO gần 0, nhưng ứng dụng phải chờ độ trễ của đường truyền, nên hai site không được quá xa nhau.
- Backup phải có bản **offline hoặc không sửa được**. Sao chép sang DR không chống được ransomware, vì dữ liệu bị mã hoá cũng được sao chép theo ([CISA: StopRansomware Guide](https://www.cisa.gov/sites/default/files/2023-06/stopransomware_guide_508c_0.pdf)).

## Nhà máy và mạng OT

OT (operational technology) là mạng điều khiển máy móc trong nhà máy. Nó khác mạng văn phòng ở thứ tự ưu tiên: **an toàn cho người trước**, rồi tới chạy liên tục, toàn vẹn, cuối cùng mới là bảo mật dữ liệu. Nhiều thiết bị không khởi động lại tuỳ ý được, và bản vá phải thử kỹ trước ([NIST SP 800-82](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-82r3.pdf)).

Từ đó có mấy nguyên tắc:

- Tách IT và OT bằng **industrial DMZ**. IT không nói chuyện thẳng với PLC, mọi dữ liệu đi qua máy chủ trung gian trong DMZ ([Cisco: CPwE Industrial DMZ](https://www.cisco.com/c/en/us/td/docs/solutions/Verticals/CPwE/3-5-1/IDMZ/DIG/CPwE_IDMZ_2_CVD/CPwE_IDMZ_2_Chap1.html)).
- Nhà cung cấp bảo trì từ xa thì đi qua jump host, có MFA, có giờ giấc và ghi lại phiên.
- Đưa IPS vào chế độ chỉ giám sát trước khi bật chặn.

## Di dời mà không ngừng dịch vụ

Mấu chốt là không bao giờ tháo cái cũ trước khi cái mới chạy ổn. Các bước:

1. Ghi lại hiện trạng: bảng route, ARP, MAC, session, luồng traffic thật.
2. Dựng hệ thống mới **song song**, nối với hệ thống cũ bằng link tạm.
3. Giảm TTL của DNS và thời gian lease DHCP trước vài ngày.
4. Chuyển từng VLAN, bắt đầu từ VLAN ít rủi ro.
5. Mỗi bước có bài kiểm tra đạt/không đạt, **mốc giờ phải quay lui** và cách quay lui đã thử.
6. Theo dõi vài ngày rồi mới tháo đồ cũ.

Chỗ này hay nhầm: thiết bị mới dùng lại IP gateway cũ, nhưng máy trạm còn nhớ MAC cũ trong ARP nên vẫn gửi gói tới thiết bị cũ. Cần gratuitous ARP hoặc xoá cache ARP ([RFC 5227: ARP Announcement](https://www.rfc-editor.org/rfc/rfc5227.html)).

# Quiz

### Công ty có hai ISP nhưng máy xúc làm đứt cả hai cùng lúc. Sai sót thiết kế là gì?
- [x] Hai đường đi chung tuyến cáp vật lý
- [ ] Thiếu BGP
- [ ] Thiếu SD-WAN
- [ ] Priority đặt sai
> Dự phòng phải khác nhau cả về lộ trình vật lý.

### Muốn server giữ nguyên IP public khi một ISP hỏng, cần gì?
- [x] Dải IP riêng từ /24 quảng bá BGP qua cả hai ISP
- [ ] Hai default route
- [ ] Floating static
- [ ] PAT trên cả hai đường
> Prefix IPv4 dài hơn /24 thường bị các nhà mạng lọc bỏ trên Internet.

### Chạy BGP với hai ISP mà không lọc route quảng bá ra. Rủi ro?
- [x] Mạng của mình thành đường trung chuyển giữa hai ISP
- [ ] Mất default route
- [ ] NAT bị tắt
- [ ] OSPF ngừng chạy
> Chỉ quảng bá đúng dải của mình.

### Hai công ty sáp nhập cùng dùng 192.168.1.0/24, cần VPN trong tuần này. Cách nhanh và đúng?
- [x] NAT hai chiều sang hai dải ảo không trùng nhau
- [ ] Để Phase 2 selector giống nhau là chạy
- [ ] Kéo Layer 2 giữa hai công ty
- [ ] Đổi subnet mask thành /23
> Đổi IP là giải pháp lâu dài, NAT giúp có kết nối ngay.

### 20 site làm full mesh thủ công cần bao nhiêu tunnel?
- [x] 190
- [ ] 20
- [ ] 400
- [ ] 40
> 20 × 19 ÷ 2 = 190. Đây là lý do có ADVPN và DMVPN.

### Gói đi qua FW-A, gói về qua FW-B và bị drop. Cách xử lý nên ưu tiên?
- [x] Chỉnh routing cho hai chiều đi cùng một firewall
- [ ] Bật asymroute vĩnh viễn
- [ ] Tắt firewall policy
- [ ] Tăng MTU
> Tắt kiểm tra trạng thái là bỏ luôn lý do có firewall.

### Sếp muốn kéo một VLAN qua hai data center để di chuyển máy ảo. Nên trả lời thế nào trước?
- [x] Hỏi ứng dụng có thật sự cần Layer 2, vì lỗi một bên có thể lan sang bên kia
- [ ] Làm ngay bằng trunk
- [ ] Từ chối vì không thể làm
- [ ] Đề nghị tắt STP
> Nếu vẫn cần thì dùng VXLAN EVPN và có trọng tài cho cluster.

### Đã sao chép dữ liệu liên tục sang DR site. Có cần backup nữa không?
- [x] Có, vì dữ liệu hỏng hoặc bị mã hoá cũng được sao chép theo
- [ ] Không, DR site chính là backup
- [ ] Chỉ cần nếu hai site gần nhau
- [ ] Chỉ cần backup cấu hình
> Sao chép chống hỏng phần cứng, backup chống mất và hỏng dữ liệu.

### Phần nào hay bị thiếu nhất trong kế hoạch thay core switch lúc nửa đêm?
- [x] Mốc giờ quay lui và cách quay lui đã thử
- [ ] Màu dây mạng
- [ ] Tên VLAN mới
- [ ] Hostname mới
> Không có mốc quay lui thì dễ cố sửa tới sáng, và người dùng vào làm khi hệ thống chưa chạy.
