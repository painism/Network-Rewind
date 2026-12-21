---
id: switching
level: 0
port: VLAN
title: VLAN, ARP và trunk
summary: Vì sao hai máy cạnh nhau mà không ping được nhau.
labs: l2
---

## Câu hỏi đầu tiên của mọi máy: cùng subnet không?

Máy tính không biết đích ở gần hay xa. Nó phải tự trả lời trước khi gửi, nếu không sẽ không biết nên gõ cửa ai. Cách trả lời: so IP đích với mask của chính nó.

- **Cùng subnet**: ARP hỏi MAC của máy đích, gửi thẳng cho máy đó. (ARP là giao thức hỏi "IP này có MAC là gì?".)
- **Khác subnet**: ARP hỏi MAC của **default gateway**, gửi cho gateway và để nó lo tiếp.

Qua mỗi router, MAC nguồn và MAC đích được ghi lại theo chặng mới, còn IP giữ nguyên (trừ khi có NAT).

Nguồn: [RFC 826: ARP](https://www.rfc-editor.org/rfc/rfc826.html), [RFC 1122: chọn gateway](https://www.rfc-editor.org/rfc/rfc1122.html), [RFC 1812: router chuyển gói](https://www.rfc-editor.org/rfc/rfc1812.html), [Cisco: Proxy ARP](https://www.cisco.com/c/en/us/support/docs/ip/dynamic-address-allocation-resolution/13718-5.html)

## VLAN là một broadcast domain

Đây là lý do hai máy cắm cạnh nhau vẫn có thể không ping được. VLAN chia một switch thành nhiều mạng riêng. ARP là broadcast nên không ra khỏi VLAN của nó, và máy bên VLAN khác không bao giờ nghe thấy câu hỏi.

Muốn đi từ VLAN này sang VLAN khác phải có thiết bị Layer 3. Có ba cách: router-on-a-stick, SVI trên switch L3, hoặc subinterface trên FortiGate.

[[hinh:switch-arp-mac]]

## Access và trunk

Một dây giữa hai switch thường phải chở nhiều VLAN cùng lúc. Muốn vậy, frame phải mang nhãn cho biết nó thuộc VLAN nào. Từ đó có hai loại port:

- **Access port**: thuộc một VLAN, frame không có tag. Dùng để nối máy người dùng.
- **Trunk**: chở nhiều VLAN, gắn tag 802.1Q (4 byte).

Trên trunk có hai thứ bạn phải để ý:

- **Native VLAN**: VLAN đi trên trunk không tag. Lệch native giữa hai đầu thì traffic rò sang VLAN khác.
- **Allowed list**: VLAN không có trong danh sách thì không qua được trunk.

```
interface Gi0/1
 switchport mode trunk
 switchport trunk allowed vlan 10,20
! thêm VLAN vào danh sách: phải có chữ add
 switchport trunk allowed vlan add 30
```

Chỗ này hay nhầm: quên chữ `add` là ghi đè cả danh sách, và toàn bộ VLAN cũ bị rớt. Đây là lỗi kinh điển, hầu như ai cũng dính một lần.

Nguồn: [Cisco: Access và Trunk Interfaces](https://www.cisco.com/c/en/us/td/docs/switches/datacenter/sw/5_x/nx-os/interfaces/configuration/guide/if_cli/if_access_trunk.html), [Cisco Community: lệch native VLAN](https://community.cisco.com/t5/switching/how-can-a-native-vlan-mismatch-cause-a-l2-loop/td-p/5255656)

## STP chặn loop

Hai switch nối bằng hai dây mà không có STP hay EtherChannel sẽ tạo loop. Frame Ethernet không có TTL, nên broadcast chạy vòng mãi và không có gì dừng nó lại.

STP giải quyết bằng cách bầu một root bridge (bridge ID thấp nhất), rồi chặn bớt port để mạng không còn vòng.

Hai việc nên làm trong thực tế:

- Chủ động đặt priority cho switch core để nó làm root, đừng để STP tự chọn.
- Bật BPDU Guard ở port nối máy người dùng. Nếu có ai cắm thêm switch vào, port nhận BPDU là chuyển sang err-disabled.

Nguồn: [Cisco: Configuring STP](https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst6500/ios/15-5SY/config_guide/sup2T/15_4_sy_swcg_2T/spanning_tree.html), [Cisco: RSTP](https://www.cisco.com/c/en/us/support/docs/lan-switching/spanning-tree-protocol/24062-146.html), [Cisco: PortFast và BPDU Guard](https://www.cisco.com/c/en/us/support/docs/lan-switching/spanning-tree-protocol/10586-65.html), [RFC 5556: hạn chế của spanning tree](https://www.rfc-editor.org/rfc/rfc5556.html)

[[hinh:switch-stp]]

Bốn lệnh để kiểm tra khi gặp sự cố:

```
show vlan brief
show interfaces trunk
show mac address-table
show spanning-tree vlan 10
```

# Quiz

### Máy 10.0.10.5/24 gửi gói tới 8.8.8.8. Nó ARP hỏi MAC của ai?
- [x] Default gateway
- [ ] 8.8.8.8
- [ ] DNS server
- [ ] Switch gần nhất
> 8.8.8.8 khác subnet với máy này, nên frame phải gửi tới MAC của gateway để nó chuyển tiếp.

### Gói đi qua một router (không NAT). Địa chỉ nào đổi?
- [x] MAC nguồn và MAC đích
- [ ] IP nguồn và IP đích
- [ ] Chỉ IP đích
- [ ] Không địa chỉ nào
> Header Layer 2 (MAC) được viết lại ở mỗi hop, còn IP giữ nguyên. TTL cũng giảm 1.

### Gõ "switchport trunk allowed vlan 30" trên trunk đang cho 10,20. Kết quả?
- [x] Chỉ còn VLAN 30
- [ ] Cho 10,20,30
- [ ] Báo lỗi cú pháp
- [ ] VLAN 30 thành native
> Thiếu "add" nên danh sách bị thay thế hoàn toàn, 10 và 20 bị rớt.

### Hai máy cùng subnet nhưng ở hai VLAN khác nhau, nối chung một switch. Ping được không?
- [x] Không, ARP broadcast không sang VLAN khác
- [ ] Được, vì cùng subnet
- [ ] Được, vì chung switch
- [ ] Được nếu tắt STP
> Mỗi VLAN là một broadcast domain riêng. ARP không sang được VLAN kia, nên máy không biết MAC của nhau.

### STP chọn root bridge theo tiêu chí nào?
- [x] Bridge ID thấp nhất
- [ ] Bridge ID cao nhất
- [ ] Nhiều port nhất
- [ ] Uptime lâu nhất
> Bridge ID gồm priority và MAC. Giá trị thấp nhất thắng và làm root.

### Native VLAN hai đầu trunk lệch nhau thì sao?
- [x] Frame không tag rơi vào VLAN khác ở đầu kia
- [ ] Trunk tự sửa theo đầu có priority cao
- [ ] Mọi port của switch đều tắt
- [ ] Không ảnh hưởng gì
> Frame không tag không mang thông tin VLAN, nên mỗi đầu tự gán nó vào native VLAN của mình. Hai đầu lệch nhau thì frame sang nhầm VLAN.
