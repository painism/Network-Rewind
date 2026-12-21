---
id: acl
level: 1
port: ACL
title: ACL
summary: Đọc từ trên xuống, khớp dòng đầu là dừng, cuối cùng luôn có deny ẩn.
labs: acl
---

## Ba luật bất biến

ACL là danh sách các dòng permit/deny. Thứ tự và vị trí dòng quyết định mọi thứ, nên bạn cần nắm ba luật này trước khi viết dòng nào.

1. Xét **từ trên xuống**, khớp dòng đầu tiên thì dừng.
2. Cuối ACL luôn có **implicit deny** không hiện ra. Ngoại lệ trên IOS: gắn lên interface một ACL **chưa được tạo** thì mọi gói đều qua ([Cisco: IPv4 ACLs](https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/16-11/configuration_guide/sec/b_1611_sec_9300_cg/configuring_ipv4_acls.html)). Vừa gõ dòng đầu tiên cho ACL đó là implicit deny có hiệu lực ngay, nên viết xong ACL rồi mới gắn.
3. Mỗi interface, mỗi chiều, mỗi giao thức (IPv4/IPv6) thường chỉ gắn được **một** ACL.

Hệ quả thực tế: dòng cụ thể đặt trên, dòng tổng quát đặt dưới. Nếu đặt ngược, dòng tổng quát khớp trước và dòng cụ thể không bao giờ được xét tới.

Nguồn: [Cisco: IP Access List Overview](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/sec_data_acl/configuration/15-mt/sec-data-acl-15-mt-book/sec-access-list-ov.html)

## Standard và extended

Có hai loại ACL, khác nhau ở chỗ chúng nhìn được bao nhiêu thông tin trong gói. Khác biệt này quyết định chỗ bạn nên đặt ACL.

| Loại | Số | Lọc theo | Đặt ở |
|---|---|---|---|
| Standard | 1–99, 1300–1999 | Source IP | Gần đích |
| Extended | 100–199, 2000–2699 | Source, đích, protocol, port | Gần nguồn |

Chỗ này hay nhầm: standard đặt gần nguồn sẽ chặn luôn mọi đích khác của máy đó, vì nó không nhìn destination nên không phân biệt được.

Nguồn: [Cisco: IP Access List Overview](https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/sec_data_acl/configuration/15-mt/sec-data-acl-15-mt-book/sec-access-list-ov.html), [Cisco Community: vị trí đặt ACL](https://community.cisco.com/t5/networking-knowledge-base/cisco-access-control-lists-acl/ta-p/4182349)

## Viết và gắn

Ví dụ dưới là một ACL extended cho user VLAN 10. Đọc từng dòng theo thứ tự: cho DHCP, cho hỏi DNS, chặn sang VLAN khác, rồi cho phần còn lại.

```
ip access-list extended USERS-IN
 10 permit udp any any eq 67
 20 permit udp 10.0.10.0 0.0.0.255 host 10.0.99.53 eq 53
 30 deny   ip 10.0.10.0 0.0.0.255 10.0.20.0 0.0.0.255
 40 permit ip 10.0.10.0 0.0.0.255 any
!
interface Vlan10
 ip access-group USERS-IN in

show access-lists USERS-IN     ! xem số lần khớp từng dòng
```

Chỗ này hay nhầm: **in** là gói đi *vào* interface, nhìn từ phía router. Traffic từ user VLAN 10 đi lên là **in** trên Vlan10.

## Stateless: nhớ chiều về

ACL thường không nhớ session. Nghĩa là nếu bạn chặn chiều vào từ Internet, gói trả lời cho máy trong của bạn cũng bị chặn theo. Phải mở riêng cho gói trả lời, ví dụ `permit tcp any any established` (khớp cờ ACK hoặc RST).

FortiGate là **stateful**: chỉ cần policy cho chiều khởi tạo, chiều về đi theo session.

[[hinh:acl-chieu-ve]]

Nguồn: [Cisco: IPv4 ACLs, từ khoá established](https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-16/configuration_guide/sec/b_1716_sec_9300_cg/configuring_ipv4_acls.html), [NIST SP 800-41](https://nvlpubs.nist.gov/nistpubs/legacy/sp/nistspecialpublication800-41r1.pdf)

ACL còn dùng để **chọn** traffic cho NAT, PBR, VPN, route-map. Khi đó "deny" nghĩa là "không chọn", không phải "chặn gói".

## Sửa ACL trên máy đang chạy thật

Gắn sai ACL lên thiết bị từ xa có thể cắt luôn đường quản trị của chính bạn. Ba thói quen giúp tránh chuyện đó:

- Cho phép IP quản trị của mình trước tiên.
- Trên IOS, gõ `reload in 10` trước khi gắn, ổn thì `reload cancel`. Đừng lưu cấu hình trước khi chắc chắn.
- Dùng named ACL có sequence number để chèn dòng, không phải xoá làm lại.

Nguồn: [Cisco: lệnh reload](https://www.cisco.com/E-Learning/bulk/public/tac/cim/cib/using_cisco_ios_software/cmdrefs/reload.htm)

# Quiz

### ACL chỉ có một dòng "deny ip host 10.0.0.5 any". Máy 10.0.0.6 đi qua được không?
- [x] Không, bị implicit deny
- [ ] Có, vì chỉ chặn .5
- [ ] Có, nếu là TCP
- [ ] Tuỳ routing
> ACL không có dòng nào khớp .6, nên implicit deny ở cuối chặn nó. Muốn cho qua phải thêm một dòng permit.

### Dòng 10: permit ip any any. Dòng 20: deny tcp any any eq 23. Telnet có bị chặn không?
- [x] Không, dòng 10 khớp trước
- [ ] Có, deny luôn ưu tiên
- [ ] Có, vì cụ thể hơn
- [ ] Chỉ chặn chiều ra
> Khớp dòng đầu là dừng. Dòng 10 đã permit mọi thứ nên dòng 20 không bao giờ được xét. Phải đưa dòng deny lên trên.

### Standard ACL nên đặt ở đâu?
- [x] Gần đích
- [ ] Gần nguồn
- [ ] Ở router giữa
- [ ] Trên cả hai chiều
> Standard chỉ xem source, nên đặt gần nguồn sẽ chặn luôn cả những đích bạn không định chặn.

### "10.0.0.0 0.0.3.255" khớp dải nào?
- [x] 10.0.0.0 đến 10.0.3.255
- [ ] 10.0.0.0 đến 10.0.0.255
- [ ] 10.0.3.0 đến 10.0.3.255
- [ ] 10.0.0.0 đến 10.3.255.255
> Wildcard 0.0.3.255 tương đương /22, nên dải chạy từ .0.0 đến .3.255.

### Muốn lọc traffic của user VLAN 10 ngay khi họ đi lên router qua interface Vlan10, gắn ACL chiều nào?
- [x] in
- [ ] out
- [ ] Cả hai đều như nhau
- [ ] Không gắn được trên SVI
> Gói từ user đi vào router qua Vlan10, nên là in. Nhớ: chiều được tính từ phía router.

### Sau khi gắn ACL chỉ cho phép source 10.0.10.0/24, máy mới không xin được IP. Thiếu dòng nào?
- [x] permit udp any any eq 67
- [ ] permit tcp any any eq 67
- [ ] permit udp any any eq 53
- [ ] permit icmp any any
> DHCP client chưa có IP nên gửi UDP tới port 67 với source 0.0.0.0. Dòng permit theo subnet 10.0.10.0/24 không khớp gói này.

### Khác biệt lớn nhất giữa ACL thường và firewall policy trên FortiGate?
- [x] ACL stateless, FortiGate theo dõi session
- [ ] ACL không lọc được port
- [ ] FortiGate không có implicit deny
- [ ] ACL xét từ dưới lên
> ACL thường xét từng gói riêng lẻ. FortiGate tự cho chiều về đi theo session đã tạo.

### Trong ACL dùng cho PBR, dòng "deny" có nghĩa gì?
- [x] Không áp policy routing cho traffic đó
- [ ] Drop gói
- [ ] Gửi ICMP unreachable
- [ ] Ghi log rồi drop
> ACL ở đây chỉ để chọn traffic. "deny" nghĩa là không chọn, và gói đó vẫn đi theo routing bình thường.
