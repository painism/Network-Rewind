---
id: nat
level: 1
port: NAT
title: NAT
summary: Ai đổi địa chỉ, đổi lúc nào, và chiều về tìm đường ra sao.
labs: nat
---

## Ba kiểu cần phân biệt

IP private không route được trên Internet. NAT là chỗ router (hoặc firewall) đổi địa chỉ trong gói để máy private vẫn đi ra ngoài được, và để người ngoài vào được server của bạn. Có ba kiểu:

- **Static NAT**: 1 private ↔ 1 public, hai chiều.
- **Dynamic NAT**: lấy IP từ pool, hết pool thì máy sau không ra được.
- **PAT / overload**: nhiều máy chung 1 IP public, phân biệt bằng source port.

Hai từ nữa bạn sẽ gặp liên tục: **SNAT** đổi nguồn (user ra Internet), **DNAT** đổi đích (Internet vào server).

[[hinh:nat-pat]]

Nguồn: [RFC 2663: thuật ngữ NAT](https://www.rfc-editor.org/rfc/rfc2663.html), [RFC 3022: NAT truyền thống](https://www.rfc-editor.org/rfc/rfc3022.html)

## Cisco: bốn tên gọi

Cisco gọi tên địa chỉ theo hai cặp: máy đó ở trong hay ngoài (inside/outside), và nhìn từ đâu (local là nhìn từ trong, global là nhìn từ Internet). Ghép lại thành bốn tên:

- **Inside local**: IP thật của máy trong (10.0.1.20).
- **Inside global**: IP của máy đó khi nhìn từ Internet (203.0.113.2).
- **Outside global**: IP thật của máy ngoài.
- **Outside local**: IP máy ngoài khi nhìn từ trong, thường trùng outside global.

Ví dụ cấu hình PAT: interface trong gắn `ip nat inside`, interface ngoài gắn `ip nat outside`, ACL chọn subnet được đi ra, và `overload` để dùng chung một IP.

```
interface Gi0/0
 ip nat inside
interface Gi0/1
 ip nat outside
access-list 1 permit 10.0.1.0 0.0.0.255
ip nat inside source list 1 interface Gi0/1 overload
show ip nat translations
```

Nguồn: [Cisco: Configure NAT](https://www.cisco.com/c/en/us/support/docs/ip/network-address-translation-nat/13772-12.html)

## FortiGate: hai chỗ khác nhau

Trên FortiGate, SNAT và DNAT nằm ở hai chỗ khác nhau, không như Cisco gom chung một kiểu lệnh.

- **SNAT** bật ngay trong firewall policy (`set nat enable`), dùng IP của interface ra hoặc IP Pool.
- **DNAT** dùng object **Virtual IP**, rồi đặt VIP đó làm **destination** của policy wan → dmz.

```
config firewall vip
  edit "web-srv"
    set extip 203.0.113.2
    set extintf "wan1"
    set portforward enable
    set extport 8443
    set mappedip "172.16.1.10"
    set mappedport 443
  next
end
```

Chỗ này hay nhầm: service trong policy phải là port **sau** khi đổi (443), không phải 8443, vì DNAT chạy trước khi xét policy. Đây là cách làm mặc định, chưa bật Central NAT.

Nguồn: [Fortinet: VIP đổi port thì policy khớp port sau khi NAT](https://community.fortinet.com/fortigate-3/when-using-port-forwarding-vip-policy-matches-the-port-after-nating-93273)

## Hairpin NAT

Tình huống: user trong LAN truy cập server nội bộ bằng IP public. Nếu client và server cùng subnet mà chỉ có DNAT, server trả lời thẳng cho client bằng IP private. Client đang chờ trả lời từ IP public, không nhận ra gói này nên bỏ nó.

Cách xử lý: thêm SNAT, hoặc dùng split DNS cho gọn. FortiGate có tự SNAT trong trường hợp này hay không thì tài liệu Fortinet ghi khác nhau, nên thử trên đúng phiên bản đang dùng.

[[hinh:nat-hairpin]]

Nguồn: [RFC 4787: mục 6, hairpinning](https://www.rfc-editor.org/rfc/rfc4787.html)

# Quiz

### PAT phân biệt các máy chung một IP public bằng gì?
- [x] Source port
- [ ] VLAN tag
- [ ] MAC
- [ ] TTL
> Mỗi session được gán một source port riêng ở phía public. Gói trả về tới IP chung, router nhìn port để biết trả cho máy nào.

### FortiGate VIP đổi 8443 thành 443. Service trong firewall policy chọn port nào?
- [x] 443
- [ ] 8443
- [ ] Cả hai đều phải có
- [ ] Không cần chọn service
> DNAT xảy ra trước policy nên policy thấy port đã đổi, tức 443.

### Trên FortiGate, VIP phải đặt ở trường nào của policy?
- [x] Destination
- [ ] Source
- [ ] Service
- [ ] Schedule
> VIP là DNAT, tức đổi địa chỉ đích, nên đặt ở destination.

### Inside global là gì?
- [x] IP đại diện cho máy trong khi nhìn từ Internet
- [ ] IP thật của máy trong
- [ ] IP của web server bên ngoài
- [ ] IP của DNS server
> Inside là máy ở trong. Global là cách nhìn từ phía ngoài. Ghép lại: máy trong, nhìn từ Internet.

### User không ra được Internet. Sniffer thấy gói ra wan1 với source 10.0.1.20. Lỗi ở đâu?
- [x] Policy chưa bật NAT
- [ ] Thiếu default route
- [ ] DNS hỏng
- [ ] Sai VLAN
> Gói đã ra đúng cổng nhưng vẫn mang IP private, nên Internet không có đường trả lời về. Bật NAT trong policy.

### Client và server cùng subnet, client gọi server qua IP public, chỉ có DNAT. Vì sao hỏng?
- [x] Server trả lời thẳng cho client bằng IP private
- [ ] Firewall không hỗ trợ DNAT
- [ ] Port bị trùng
- [ ] TTL hết hạn
> Client chờ trả lời từ IP public nhưng nhận gói từ IP private nên bỏ. Cần SNAT thêm hoặc split DNS.
