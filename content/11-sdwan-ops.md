---
id: sdwan-ops
level: 2
port: SD-WAN 2
title: "SD-WAN: vận hành"
summary: Session khi đổi đường, overlay và ADVPN, shaping, và cách lần ra lỗi.
labs:
---

## Session khi đổi đường: failover và fail-back

Bài trước bạn đã biết SD-WAN chọn member nào cho traffic. Bài này trả lời câu hỏi thực tế hơn: link chết hoặc xấu đi thì những session đang chạy sẽ ra sao? Nắm phần này, bạn sẽ hiểu vì sao đôi khi link chính đã sống lại mà traffic vẫn không chịu quay về.

### Session được tra route và policy lúc nào

Nếu FortiGate tra route và policy cho từng gói thì rất tốn CPU. Nên nó chỉ tra ở gói đầu rồi lưu kết quả vào session. Chiều đi: tra route và policy. Chiều về: chỉ tra route, không tra policy. Từ đó về sau không tra lại, trừ khi session bị đánh dấu **dirty**, tức là "kết quả đã lưu có thể không còn đúng".

Dirty xảy ra khi có thay đổi route, firewall policy hoặc interface ảnh hưởng tới session. Với SD-WAN việc này rất hay gặp, vì member chết hoặc chất lượng đổi sẽ làm FIB và policy route đổi theo. Với session không SNAT, quy trình tra lại mặc định như sau:

1. Nếu session đang offload xuống NPU, NPU đẩy gói kế tiếp của mỗi chiều lên CPU.
2. Chiều đi: tra route và policy. Chiều về: chỉ tra route.
3. Cập nhật session, bỏ cờ dirty.
4. Policy vẫn là accept thì cho đi. Nếu giờ là deny thì session bị đánh dấu block, gói bị drop, session nằm đó tới hết hạn.

### Session có SNAT

SNAT đổi IP nguồn của gói, nên đổi đường có thể kéo theo đổi IP nguồn. Đó là lý do SNAT cần xử lý riêng.

- Mặc định, khi route đổi mà route session đang dùng vẫn còn trong FIB thì session **không** bị dirty. Nó ở lại link cũ, và sẽ **không fail-back** khi link chính hồi phục.
- Chỉ khi route đó bị gỡ khỏi FIB thì session mới dirty và được tra lại.
- Bật `snat-route-change` để luôn tra lại session SNAT sau thay đổi route liên quan.

Chỗ này hay nhầm: bật `snat-route-change` không phải lúc nào cũng tốt. Nếu đường mới cho ra **IP SNAT khác**, FortiGate drop gói và xoá session, ứng dụng TCP phải mở kết nối mới. Vì vậy chỉ nên bật khi đường mới dùng cùng IP SNAT, ví dụ cùng một **IP pool** gắn vào policy. Không có IP pool thì IP SNAT là IP của member đang chọn, và nó sẽ đổi theo link.

### preserve-session-route

Thiết lập này đặt trên interface. Khi bật, session ở nguyên member đang dùng miễn là route nó dùng còn trong FIB, và session mang cờ `route_preserve`. Nó rất hợp khi bạn muốn giữ nguyên link. Nhưng nó cũng là lý do hay gặp nhất khi session không chịu quay về link chính. Route bị gỡ thì session vẫn dirty và được tra lại.

[[hinh:sdwan-failover-session]]

### Chiều về và session bất đối xứng

Mạng chỉ chạy ổn khi gói đi và gói về cùng khớp một session. Vì thế mặc định chiều về chỉ xét route qua đúng interface mà chiều đi đã vào, để giữ đối xứng. Hệ quả: chiều về không tự chuyển sang link tốt hơn.

Nếu session dirty do đổi interface chiều về, phần này do CPU xử lý chứ không offload. Lưu lượng lớn có thể làm CPU cao.

**Auxiliary session** (tắt mặc định, bật theo VDOM) giải quyết chuyện này: cho phép chiều về đi link khác mà vẫn offload được. Gói đối xứng khớp session chính, gói bất đối xứng khớp session phụ.

### Session đi qua hai FortiGate khác nhau (dual-hub, ADVPN)

Hình dung spoke đổi từ hub 1 sang hub 2 giữa chừng. Hub 2 chưa từng thấy session này, nhận gói TCP không phải SYN nên drop. Cách xử lý, đặt trên **cả hai hub**:

- `tcp-session-without-syn`: cho nhận session TCP mà gói đầu không phải SYN, miễn có policy cho phép. Mặc định tắt. Phải bật ở cấp VDOM trước rồi mới bật ở policy.
- Tắt `anti-replay` trên policy (mặc định bật). Lý do: khi spoke quay lại hub 1, session cũ ở đó (timeout TCP established mặc định 3600 giây) vẫn còn, nhưng số sequence đã lệch nên gói bị drop.

Đổi lại, hub không còn kiểm tra stateful cho TCP. Spoke vẫn kiểm tra nên tài liệu coi là chấp nhận được.

### Khi policy thay đổi

Mặc định (`firewall-session-dirty check-all`), mọi session dùng policy vừa sửa đều bị dirty và tra lại. Nếu số session rất lớn, CPU có thể lên cao. Đặt `check-new` để chỉ session mới bị kiểm theo cấu hình mới. Cấp policy chỉ có hiệu lực khi cấp VDOM đặt `check-policy-option`. Session theo `check-new` có cờ `persistent` và không có `may_dirty`.

Nguồn: SD-WAN 7.0 Study Guide, tr. 119–139, 159, 162, 310–328.

## Overlay IPsec, BGP và ADVPN cùng SD-WAN

Overlay là các tunnel chạy trên các đường Internet hoặc MPLS (underlay), để các site nói chuyện với nhau như trên một mạng riêng. IPsec là giao thức tunnel hay dùng nhất cho việc này. IKE (UDP 500) lo bắt tay, ESP (IP protocol 50) mang dữ liệu. Gặp NAT thì **NAT-T** chuyển sang UDP 4500.

### Chọn IKE version

- IKEv2 hỗ trợ **network ID**, cho phép nhiều tunnel giữa cùng một cặp địa chỉ gateway. Chỉ IKEv2 có. IKEv1 buộc mỗi tunnel phải khác cặp địa chỉ.
- Muốn cắt quyền một spoke mà không dùng chứng chỉ thì cần IKEv1 với XAuth. IKEv2 trên FortiOS chỉ pass-through EAP, nên thu hồi quyền chỉ qua chứng chỉ.
- Dùng ADVPN thì chọn IKEv2. ADVPN thường đi cùng SD-WAN, nên IKEv2 là lựa chọn mặc định hợp lý.

### Thiết kế hub-and-spoke mẫu

Hub là site trung tâm, spoke là các chi nhánh nối vào hub. Mẫu thiết kế dưới đây là điểm khởi đầu:

- Hub làm dial-up server (type dynamic) riêng cho từng underlay, mỗi cái là một overlay điểm-nhiều-điểm. Spoke là static, nối vào tất cả overlay để có nhiều đường tới mọi subnet.
- Nên gom overlay theo ISP: cùng ISP thường có latency thấp hơn đi chéo ISP.
- Hub đặt `net-device` tắt (bắt buộc để đưa tunnel dynamic vào SD-WAN, và cũng tốt cho hiệu năng). Spoke đặt `net-device` bật nếu muốn ADVPN.
- IP của overlay cấp bằng mode-cfg, hoặc dùng tính năng exchange interface IP của FortiGate để đặt IP cố định (chỉ giữa hai FortiGate).
- Phase 2 để mở (selector rộng), vì SD-WAN, FIB và policy mới là nơi quyết định hướng đi.
- Hub nên dùng DPD kiểu on-demand để nhẹ tải.
- Một interface loopback trên hub làm server cho SLA của spoke.
- Routing: IBGP (giữ next hop, cần cho ADVPN) với hub làm **route reflector** để spoke nhận prefix của nhau. Bật `ibgp-multipath` cho ECMP, dùng `neighbor-group` và `neighbor-range` để khỏi khai từng spoke, gắn `interface` và `update-source` để không có peering chéo overlay.
- SD-WAN cần thấy mọi đường, nên bật **additional paths** để hub quảng bá nhiều đường cho mỗi prefix. Mặc định BGP chỉ quảng bá một.
- Từ 7.0.1, routing table hiển thị gộp các route trùng prefix cho gọn. Dữ liệu vẫn đủ trong routing table database.

### Hội tụ nhanh

Hội tụ là thời gian từ lúc đường hỏng tới lúc mạng nhận ra và chuyển sang đường khác. Mặc định nó khá chậm, nên có hai chỗ cần chỉnh:

- BGP: giảm keepalive, hold, connect timer, advertisement interval. Bật link down failover để peering tụt ngay khi interface của nó xuống. Mặc định nó phải đợi hold timer.
- DPD (cơ chế dò gateway IPsec còn sống không): mặc định cần khoảng 80 giây để phát hiện gateway chết (20 giây idle cộng 60 giây cho ba gói DPD không trả lời). Retry count 2 và interval 10 giây giảm còn khoảng 30 giây.

### Overlay stickiness

Spoke-to-spoke mặc định đi qua hub, và hub có thể đẩy chéo sang overlay của ISP khác, làm tăng latency. Policy route giữ traffic trong cùng ISP chỉ là lựa chọn ưu tiên: không có route thì bị bỏ qua. Stickiness cũng giúp ADVPN không cố dựng shortcut qua underlay không với tới nhau (ví dụ Internet với MPLS). Với ADVPN 2.0, việc chọn cặp overlay cho shortcut do `transport-group` lo, xem bên dưới.

[[hinh:advpn-shortcut]]

### ADVPN 1.0 (theo FortiOS 7.0)

Nếu mọi traffic spoke-to-spoke đều đi vòng qua hub, hub thành nút cổ chai và latency tăng. ADVPN sinh ra để tránh chuyện đó.

- ADVPN (của Fortinet) cho spoke tự dựng tunnel trực tiếp, gọi là **shortcut**, giữa các spoke khi cần. Tunnel nối spoke với hub gọi là **parent**.
- Cần `auto-discovery-sender` trên overlay phía hub nối với spoke, `auto-discovery-receiver` trên spoke, `auto-discovery-forwarder` trên link giữa hai hub. Cần routing động (BGP, OSPF, RIPv2).
- Quy trình: hub phát hiện hai spoke nói chuyện, gửi **shortcut offer** cho spoke 1. Spoke 1 gửi **query** qua hub tới spoke 2, spoke 2 gửi **reply** qua hub về. Sau đó hai spoke tự thương lượng IKE.
- Đưa **parent** vào SD-WAN. Khi shortcut lên, nó xuất hiện như sub-interface trong rule, được đưa lên đầu danh sách, và FortiGate bắt đầu đo bằng ping tới IP overlay của spoke kia sau khoảng 10 giây. Vì vậy **phải cho phép ping** trên overlay, nếu không probe thất bại và shortcut bị coi là dead.
- Shortcut kế thừa lifetime của parent (thường vài giờ). Đặt idle timeout để hạ shortcut không dùng (traffic probe không tính). Mặc định shortcut **không** xuống theo parent: dùng `auto-discovery-shortcuts dependent` nếu muốn.
- Khi dual-hub mà parent xuống, shortcut cũ vẫn sống và chiếm cặp địa chỉ, nên shortcut mới qua hub kia không dựng được. Đặt **network ID** khác nhau cho từng overlay để cả hai cùng tồn tại.
- Security: spoke-to-spoke qua shortcut không đi qua hub nữa, nên kiểm tra phải làm ngay tại site.

### ADVPN 2.0 (từ FortiOS 7.4.2)

Vì sao có bản 2.0: bản 1.0 dựng shortcut theo đúng overlay mà traffic đang đi. Nó không biết spoke kia còn link nào khác, link nào đang kém. Muốn giữ cùng underlay thì phải đặt policy route trên hub. Bản 2.0 để spoke tự chọn cặp đường tốt nhất.

- **Edge discovery**: gói shortcut reply mang thêm thông tin WAN của spoke kia, gồm IP, transport group, chất lượng link, cost và thứ tự member. Shortcut lên rồi thì hai bên cập nhật cho nhau mỗi 5 giây bằng UDP.
- **Path management**: spoke khởi tạo tự tính cặp overlay tốt nhất **cho từng rule SD-WAN**, rồi bảo IKE dựng shortcut trên cặp đó.
  - Rule **lowest cost (SLA)**: cùng transport group, rồi đạt SLA, rồi cost thấp nhất, cuối cùng là thứ tự member.
  - Rule **best quality**: cùng transport group, rồi chất lượng tốt nhất, cuối cùng là thứ tự member.
- `transport-group` (1 tới 255) đánh dấu loại đường, ví dụ Internet là 1, MPLS là 2. Chỉ các member cùng nhóm mới dựng shortcut với nhau.
- Link bên kia tụt khỏi SLA thì spoke tính lại và dựng shortcut mới trên cặp khác.
- Không còn phụ thuộc một kiểu thiết kế BGP cụ thể (route reflector, BGP per overlay, BGP on loopback). Spoke vẫn cần có route tới LAN của nhau.
- Hub không cần cấu hình riêng cho 2.0, nhưng vẫn phải bật ADVPN trên overlay và có policy cho traffic giữa các spoke như bản 1.0.
- Chỗ này hay nhầm: 2.0 **mặc định tắt**. Nâng lên 7.4.2 xong vẫn chạy kiểu 1.0 cho tới khi bật `advpn-select` trên từng zone. Nên nâng mọi thiết bị lên 7.4.2 trở lên trước khi chuyển. Hai bản chạy lẫn được.
- Chỉ hỗ trợ IPv4 (Administration Guide 7.6.4 vẫn ghi vậy).
- Từ 7.6.0: rule load balance có thể dùng nhiều shortcut cùng lúc, và có `shared-idle-timeout` để hạ chung các shortcut tới cùng một spoke khi hết traffic.

```
config system sdwan
    config zone
        edit "overlay"
            set advpn-select enable
            set advpn-health-check "HUB"
        next
    end
    config members
        edit 1
            set interface "H1_INET"
            set zone "overlay"
            set transport-group 1
        next
        edit 2
            set interface "H1_MPLS"
            set zone "overlay"
            set transport-group 2
        next
    end
end
```

- Đây là phần cấu hình trên spoke, lấy theo ví dụ của Fortinet. Health check `HUB` phải có sẵn. Chưa chạy thử trên thiết bị thật.
- Dùng cost để phân hạng link thì khai ở cả hai nơi: `cost` trên SD-WAN member và `link-cost` trên phase1-interface.
- Xem spoke đã chọn đường nào: `diagnose sys sdwan advpn-session`.

Nguồn: [Fortinet: ADVPN 2.0 edge discovery and path management](https://docs.fortinet.com/document/fortigate/7.4.0/new-features/637049/advpn-2-0-edge-discovery-and-path-management-7-4-2), [Fortinet: ADVPN 2.0 enhancements 7.6.0](https://docs.fortinet.com/document/fortigate/7.6.0/new-features/905667/advpn-2-0-enhancements), [Fortinet: SD-WAN Deployment for MSSPs, ADVPN 2.0](https://docs.fortinet.com/document/fortigate/7.4.0/sd-wan-deployment-for-mssps/526334/advpn-2-0), [Fortinet Community: chuyển từ ADVPN 1.0 sang 2.0](https://community.fortinet.com/fortigate-3/technical-tip-how-to-configure-advpn-v2-0-on-existing-advpn-v1-0-tunnels-196173)

### FEC và nhân bản gói

Hai tính năng này dành cho đường hay mất gói: thay vì chờ gói gửi lại, ta gửi dư để bên nhận tự bù.

- **FEC** gửi thêm gói parity qua tunnel IPsec để bên nhận khôi phục gói mất. Chỉ chạy giữa hai FortiGate. Đổi lại tốn băng thông và tự tắt hardware offload cho traffic đó. Thông số: `fec-base`, `fec-redundant`, `fec-send-timeout`; chọn chiều bằng `fec-egress` và `fec-ingress`, và bật `fec` trên policy.
- **Packet duplication** gửi bản sao y nguyên qua thêm member khác (bất kể loại). `duplication-max-num` là tổng số bản gồm cả bản gốc. Chế độ `force` luôn nhân bản. Chế độ `on-demand` chỉ nhân bản khi member ra không đạt target nào (hoặc không có target). Phía nhận bật `packet-de-duplication` để chỉ nhận bản đến đầu tiên.

Nguồn: SD-WAN 7.0 Study Guide, tr. 204–257.

## Traffic shaping cơ bản

Link WAN thường nhỏ hơn nhiều so với LAN. Khi nó đầy, video call và backup giành nhau băng thông. Shaping là cách bạn quyết định ai được trước và ai bị giới hạn. Ba khái niệm cần phân biệt:

- **Policing**: drop gói vượt giới hạn.
- **Shaping**: policing cộng chỉnh hàng đợi ưu tiên để đạt mức bảo đảm.
- **Queuing**: gửi theo thứ tự ưu tiên.

Có ba cách áp dụng: shaper theo policy, per-IP, và shaping profile theo interface.

### Shaper và traffic shaping policy

- **Maximum bandwidth**: vượt là drop. **Guaranteed bandwidth**: FortiGate cố đạt mức này bằng cách nâng ưu tiên hàng đợi của luồng khi nó chưa đạt, thay vì drop. Mức bảo đảm phải nhỏ hơn nhiều so với dung lượng interface, nếu không traffic khác bị trễ và rớt. Hai trang của tài liệu mô tả guaranteed hơi khác nhau (một trang nói chỉ drop sau khi vượt mức bảo đảm), nên đừng dựa vào guaranteed để tính chuyện drop.
- **Priority** high, medium, low quyết định ai được trước khi tranh chấp.
- Shared shaper có hai chế độ: chia chung cho mọi policy dùng shaper, hoặc áp riêng từng policy.
- **Per-IP shaper**: giới hạn băng thông và số session đồng thời cho mỗi địa chỉ IP. Một IP cũng được đủ mức đó, mười IP thì tổng gấp mười.
- **Traffic shaping policy** khớp traffic giống firewall policy (cả ứng dụng, nhóm ứng dụng, URL category) rồi chọn hành động: apply shaper, hoặc gán vào một class ID. Muốn theo ứng dụng, firewall policy phải bật application control (và web filter nếu theo URL category).
- Shaper chỉ tác động chiều gốc. Muốn chiều về, bật **reverse shaper**.
- Cơ chế là token bucket. Lúc bắt đầu có traffic, trong giây đầu tốc độ có thể lên tới 2 lần mức cấu hình rồi mới về mức cấu hình.

### Shaping theo interface (hợp SD-WAN)

Mỗi member có tốc độ khác nhau, nên đừng cấu hình bằng số tuyệt đối. Hãy cấu hình theo **phần trăm** băng thông ra của interface:

1. Phân loại traffic vào các class (class ID từ 2 đến 31, tối đa 30 class) bằng traffic shaping policy.
2. Trong shaping profile, mỗi class có guaranteed %, maximum % và priority.
3. Gán profile cho interface đã khai outbound bandwidth.

Ví dụ: class 70% trên link 100 Mbps được bảo đảm 70 Mbps, trên link 80 Mbps được 56 Mbps.

Cách chia: mọi class nhận phần bảo đảm trước, phần còn lại chia cho class priority cao hơn. Nếu nhiều class cùng priority thì chia phần còn lại theo tỉ lệ guaranteed % của chúng.

### Debug

- Cấu hình bằng Kbps nhưng lệnh debug hiển thị KBps. Chỗ này hay nhầm khi đối chiếu số.
- Debug flow: `exceeded shaper limit, drop` khi vượt maximum bandwidth của shaper chung hoặc per-IP. `Denied by quota check` khi một IP vượt số session đồng thời của per-IP shaper.
- Session table có hiện shaper đang áp và bộ đếm gói bị drop.

Nguồn: SD-WAN 7.0 Study Guide, tr. 261–288.

## Quản lý tập trung: FortiManager và FortiAnalyzer

Cấu hình tay từng FortiGate thì với vài site còn làm được, với hàng chục site thì không. Hai công cụ này lo phần triển khai và phần xem log.

### FortiManager

- **FortiManager** giúp triển khai SD-WAN cho nhiều thiết bị: cấp SD-WAN template, CLI template, policy package; zero-touch provisioning; theo dõi trạng thái; lưu revision.
- Hai cách cấu hình: **per-device** (đặt riêng từng thiết bị, đối tượng lưu ở Device Manager nên không dùng lại được) và **central management** (template dùng chung, lưu trong object database của ADOM). Template hợp với nhiều site cùng cấu hình.
- **Meta field**: biến có giá trị riêng cho từng thiết bị. Trong member của SD-WAN template, chỉ dùng được cho interface và gateway. Gõ `$` để chọn từ danh sách. Thiết lập khác (ví dụ source của probe) dùng CLI template tham chiếu meta field.
- Member SD-WAN không dùng normalized interface và phải gõ tên interface thật (hoặc meta field). Policy cho SD-WAN phải tham chiếu **zone**, không tham chiếu member. Còn phía bên kia của policy thường là normalized interface cần có mapping.
- Trước khi cài SD-WAN, gỡ mọi tham chiếu member ở policy, nếu không FortiManager không cài được.
- **VPN Manager** (bật theo ADOM) dựng topology IPsec bằng community: full mesh, star, dial-up. Với SD-WAN phải **tắt VPN Zone** để tunnel không bị nhét vào interface zone (SD-WAN không nhận interface zone làm member). Với ADVPN: tắt Add Route trên hub, bật ADVPN và `net-device` ở spoke bằng script hoặc CLI template.
- SD-WAN Monitor trên FortiManager cần làm mới thủ công (hoặc đặt chu kỳ). Phần trăm sử dụng member tính dựa trên `estimated-upstream-bandwidth` và `estimated-downstream-bandwidth`.

### FortiAnalyzer

- **FortiAnalyzer** gom log từ các FortiGate. Trong log Forward Traffic, bật hai cột **SD-WAN Rule Name** và **SD-WAN Quality** (tắt mặc định) để biết session khớp rule nào, đi member nào và vì sao.
- Mục log riêng cho SD-WAN ghi các lần member đổi trạng thái.
- Một số biểu đồ FortiView cần log SLA, mà log này tắt mặc định. Bật bằng `sla-fail-log-period` và `sla-pass-log-period`.
- Hai báo cáo có sẵn: **Secure SD-WAN Assessment** chạy trước khi triển khai để xem mẫu traffic hiện tại, **Secure SD-WAN Report** chạy sau để xem tình trạng.

Nguồn: SD-WAN 7.0 Study Guide, tr. 33–63, 47–54.

## Lệnh debug và cách đọc

Khi traffic đi sai link, đừng đoán. Chín lệnh dưới đây là bộ đồ nghề chính. Phần sau giải thích từng lệnh cho bạn thấy nên nhìn vào đâu.

```
diagnose sys sdwan member
diagnose sys sdwan zone
diagnose sys sdwan health-check status
diagnose sys sdwan service
diagnose firewall proute list
diagnose sys sdwan sla-log
diagnose sys sdwan internet-service-app-ctrl-list
diagnose sys link-monitor interface
get system session list
```

Cách đọc từng lệnh:

- **`diagnose sys sdwan member`**: seq, gateway (cả gateway FortiGate tự dò), weight của từng member. Seq phải khớp số `edit` trong `config member`.
- **`diagnose sys sdwan zone`**: zone nào chứa member nào. Dùng khi member không nhận route vì nằm sai zone: static route tham chiếu zone, mà member không ở trong zone thì FortiOS không sinh route cho member đó, và rule sẽ bỏ qua member ấy.
- **`diagnose sys sdwan health-check status`**: theo từng performance SLA, mỗi member có state (alive hay dead), loss, latency, jitter và `sla_map`. Đọc `sla_map` theo bitmask ở phần SLA.
- **`diagnose sys sdwan service`**: trạng thái từng rule: tiêu chí khớp, mode, và danh sách member từ **trên xuống dưới**, trên cùng là preferred. Có trường `sla(0x..)` cho biết target nào của rule được đạt. Với Best quality, đọc số metric (đã hiệu chỉnh) để hiểu vì sao member thấp hơn vẫn thua. Với `custom-profile-1`, dòng có link quality index.
- **`diagnose firewall proute list`**: policy route dưới góc nhìn kernel. Phân loại bằng ID (tới 65535 là thường, trên 65535 có `vwl_service` là SD-WAN rule, không có là ISDB). Danh sách member đọc từ **trái sang phải**. Có hit count và lần khớp cuối, dùng để biết rule có thật sự được dùng không.
- **Debug flow**: dòng báo khớp policy route cho ID. ID đó đối chiếu với `proute list`. Nếu khớp một policy route thường thì SD-WAN rule không bao giờ được xét.
- **Session** (`get system session list`): `sdwan_mbr_seq` là member đang dùng, `sdwan_service_id` là rule (0 nghĩa là implicit rule, tức routing thường). Cờ `may_dirty`, `dirty`, `route_preserve`, `persistent` cho biết session có được tra lại hay không. `dev` là chỉ số interface, đổi ra tên bằng `diagnose netlink interface list`.
- **`sla-log`**: số đo 10 phút gần nhất, cần tên performance SLA và seq member.
- **Link monitor** (`diagnose sys link-monitor interface`): cùng dữ liệu health check, cộng băng thông đang dùng. Bản `link-monitor-passive` cho dữ liệu passive.
- **Internet service**: `diagnose internet-service id-summary`, `id`, `info`, `match` cho biết dịch vụ ISDB và IP của nó. `info` và `match` là lệnh global, cần chỉ rõ VDOM.
- **Application cache** (`diagnose sys sdwan internet-service-app-ctrl-list`): từng mục có ID ứng dụng, bộ ba, thời điểm tạo. Dùng `get application name status` để dịch ID sang tên.
- **Tunnel IPsec**: `diagnose vpn tunnel list` để thấy tunnel ID dùng làm gateway.

### Trình tự khi traffic đi sai link

Đi theo thứ tự này sẽ nhanh hơn nhảy lung tung giữa các lệnh:

1. Debug flow: khớp policy route nào? ID thường hay ID của rule?
2. Nếu không khớp rule: route tốt nhất tới đích có phải member không (`get router info routing-table details` rồi `diagnose sys sdwan zone`)?
3. `diagnose sys sdwan service`: member nào ở đầu, có alive, có đạt `sla`?
4. `health-check status`: dead hay alive, số đo hợp lý không? Passive thì nhớ là không bao giờ dead.
5. Session: `sdwan_service_id`, cờ dirty, `route_preserve`, policy có SNAT không?

Nguồn: SD-WAN 7.0 Study Guide, tr. 73, 93–95, 109–110, 146, 156–157, 160–161, 190–191, 284–288, 300–301.

# Quiz

### Session TCP có SNAT đang chạy qua WAN1. WAN1 chết, `snat-route-change` đã bật, policy không có IP pool, WAN2 có IP khác. Kết quả?
- [x] Gói bị drop và session bị xoá, ứng dụng phải kết nối lại
- [ ] Session chuyển sang WAN2 mượt và giữ nguyên kết nối
- [ ] Session ở nguyên WAN1 cho tới khi hết hạn
- [ ] Session được nhân đôi trên cả hai link
> Tra lại session thì ra IP SNAT mới, nên FortiGate drop gói và xoá session. Gắn IP pool cố định vào policy để IP SNAT không đổi theo link.

### Link chính đã hồi phục nhưng session cũ vẫn nằm trên link phụ. Session có cờ `route_preserve`. Thiết lập nào gây ra?
- [x] `preserve-session-route` bật trên interface đang dùng
- [ ] `snat-route-change` đang tắt
- [ ] `hold-down-time` đặt quá thấp
- [ ] `anti-replay` đang bật trên policy
> Cờ `route_preserve` đến từ `preserve-session-route` ở cấp interface. Session ở lại member cũ miễn là route nó dùng còn trong FIB.

### Shortcut ADVPN vừa lên nhưng nhanh chóng bị coi là dead. Overlay trên spoke chưa mở ping. Vì sao ping lại quan trọng?
- [x] SD-WAN đo shortcut bằng ping tới IP overlay của spoke bên kia
- [ ] ADVPN cần ping để dựng IKE phase 2
- [ ] Hub dùng ping để cấp địa chỉ mode-cfg
- [ ] Ping giữ shortcut khỏi bị idle timeout
> Probe SLA của shortcut là ping. Không cho ping thì probe thất bại và shortcut bị đánh dấu dead. Traffic probe cũng không được tính là traffic người dùng, nên không ngăn được idle timeout.

### Shaper có maximum bandwidth 30 Mbps và guaranteed 10 Mbps. Traffic khớp policy lên tới 40 Mbps. Điều gì đúng?
- [x] Phần vượt quá 30 Mbps bị drop
- [ ] Toàn bộ traffic bị drop tới khi về dưới 30 Mbps
- [ ] Shaper không làm gì vì chưa tắc nghẽn
- [ ] Phần vượt 30 Mbps được xếp hàng chờ, không bị drop
> Maximum bandwidth là trần: vượt là drop (cơ chế token bucket). Guaranteed chỉ là mức FortiGate cố đạt bằng cách nâng ưu tiên hàng đợi, không phải trần.
