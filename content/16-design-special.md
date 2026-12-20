---
id: special
level: 3
port: Case khó
title: Các trường hợp đặc biệt
summary: Trùng IP khi sáp nhập, hai ISP, DR site, nhà máy, di dời không ngừng dịch vụ.
---

## Dự phòng giả

Trên sơ đồ có hai đường, ngoài đời hỏng cùng lúc:

- Hai ISP nhưng **chung một tuyến cáp** hoặc chung nhà cung cấp hạ tầng. Hỏi rõ lộ trình cáp và điểm vào toà nhà.
- Hai firewall cắm **chung một ổ điện** hoặc chung UPS.
- Hai core nhưng access chỉ có một uplink.
- Đường dự phòng **chưa từng được thử**. Không diễn tập failover thì coi như không có.
- Đường dự phòng có băng thông quá nhỏ, chuyển sang là nghẽn ngay.

## Hai ISP

| Cách làm | Traffic đi ra | Traffic đi vào server | Điều kiện |
|---|---|---|---|
| Default route + link-monitor | Dự phòng | Đổi DNS khi hỏng | Đơn giản nhất |
| SD-WAN | Chia theo chất lượng | Vẫn cần DNS hoặc VIP trên cả hai ISP | Firewall hỗ trợ |
| BGP với IP riêng | Theo chính sách | Giữ nguyên IP khi một ISP hỏng | Có ASN và dải IP từ /24 |

- NAT theo IP của từng ISP nên khi đổi đường, session đang chạy sẽ đứt. Đây là chuyện bình thường, nên nói trước với khách hàng.
- Chạy BGP với hai ISP phải **lọc route quảng bá ra**, chỉ cho dải của mình. Thiếu bộ lọc, công ty bạn có thể thành đường trung chuyển giữa hai ISP.

## Asymmetric routing

Gói đi qua firewall A, gói về qua firewall B. Firewall B không có session nên bỏ gói.

[[hinh:asym-routing]]

- Hay gặp khi: hai firewall độc lập ở hai site, hai đường WAN, PBR chỉ làm một chiều.
- Cách xử lý, ưu tiên từ trên xuống: chỉnh routing cho đối xứng, SNAT tại firewall để ép gói về, đồng bộ session giữa hai firewall.
- Tắt kiểm tra trạng thái (`asymroute` trên FortiGate) làm firewall mất khả năng bảo vệ. Chỉ dùng để chẩn đoán.

## Trùng dải IP khi sáp nhập

Hai công ty đều dùng `192.168.1.0/24`, cần nối VPN ngay.

[[hinh:trung-ip]]

```
Công ty A 192.168.1.0/24  -> nhìn từ B là 10.101.1.0/24
Công ty B 192.168.1.0/24  -> nhìn từ A là 10.102.1.0/24
A gọi server .50 của B bằng 10.102.1.50
```

- Trên FortiGate: mỗi bên dùng IP Pool để đổi nguồn và VIP để đổi đích, dải ảo cùng kích thước dải thật. Phase 2 selector và route dùng **dải ảo**.
- DNS phải trả về IP ảo cho bên kia. Ứng dụng ghi cứng IP bên trong sẽ hỏng.
- NAT chỉ là giải pháp tạm. Kế hoạch dài hơi là đổi IP một bên, làm theo từng VLAN.

## Nhiều chi nhánh

- **Hub-spoke**: dễ quản lý, nhưng chi nhánh nói chuyện với nhau phải vòng qua hub.
- **Full mesh**: n chi nhánh cần n × (n − 1) ÷ 2 tunnel. 40 site là 780 tunnel, không quản nổi bằng tay.
- **ADVPN / DMVPN**: dựng hub-spoke, khi hai chi nhánh cần nói chuyện thì tự mở tunnel trực tiếp.
- Cấu hình bằng template tập trung (FortiManager, Ansible), không gõ tay từng site.

## Kéo VLAN giữa hai data center

Thường xuất phát từ yêu cầu di chuyển máy ảo mà giữ nguyên IP.

- Rủi ro: loop hay bão broadcast ở một bên **kéo sập cả hai**. Mất link giữa hai bên thì gặp split-brain.
- Hỏi lại trước: ứng dụng có thật sự cần Layer 2 không? Đổi DNS hoặc load balancer thường là đủ.
- Nếu bắt buộc: dùng VXLAN EVPN thay vì kéo trunk thẳng, giới hạn broadcast, và có site thứ ba làm trọng tài cho cluster.

## DR site

| Kiểu | Thời gian khôi phục | Chi phí |
|---|---|---|
| Cold: có chỗ, chưa có hệ thống | Ngày tới tuần | Thấp |
| Warm: có hệ thống, dữ liệu sao chép định kỳ | Giờ | Vừa |
| Hot: chạy song song | Phút hoặc ít hơn | Cao |

[[hinh:dr-site]]

- Sao chép đồng bộ cho RPO gần 0 nhưng ứng dụng phải chờ độ trễ của đường truyền, nên hai site không được quá xa nhau.
- Backup phải có bản **offline hoặc không sửa được**. Sao chép sang DR không chống được ransomware, vì dữ liệu bị mã hoá cũng được sao chép theo.

## Nhà máy và mạng OT

- Ưu tiên của OT là **chạy liên tục và an toàn**, trái với IT thường đặt bảo mật dữ liệu lên đầu. Nhiều thiết bị không vá, không khởi động lại được.
- Tách IT và OT bằng **industrial DMZ**. IT không nói chuyện thẳng với PLC, mọi dữ liệu đi qua máy chủ trung gian trong DMZ ([Cisco: CPwE Industrial DMZ](https://www.cisco.com/c/en/us/td/docs/solutions/Verticals/CPwE/3-5-1/IDMZ/DIG/CPwE_IDMZ_2_CVD/CPwE_IDMZ_2_Chap1.html)).
- Nhà cung cấp bảo trì từ xa: qua jump host, có MFA, có giờ giấc và ghi lại phiên.
- Đưa IPS vào chế độ chỉ giám sát trước khi bật chặn.

## Di dời mà không ngừng dịch vụ

1. Ghi lại hiện trạng: bảng route, ARP, MAC, session, luồng traffic thật.
2. Dựng hệ thống mới **song song**, nối với hệ thống cũ bằng link tạm.
3. Giảm TTL của DNS và thời gian lease DHCP trước vài ngày.
4. Chuyển từng VLAN, bắt đầu từ VLAN ít rủi ro.
5. Mỗi bước có bài kiểm tra đạt/không đạt, **mốc giờ phải quay lui** và cách quay lui đã thử.
6. Theo dõi vài ngày rồi mới tháo đồ cũ.

Bẫy hay gặp: thiết bị mới dùng lại IP gateway cũ nhưng máy trạm còn nhớ MAC cũ trong ARP. Cần gratuitous ARP hoặc xoá cache ARP.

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
