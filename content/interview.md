# Phỏng vấn thiết kế

Mỗi đề bắt đầu bằng `## [id] Tên`, rồi tới đề bài và các phần đáp án mẫu (`###`). Đáp án là một phương án hợp lý, không phải phương án duy nhất. Khi đọc, đừng học thuộc sơ đồ. Hãy để ý mỗi lựa chọn trả lời cho vấn đề nào, vì người phỏng vấn thường hỏi "tại sao" nhiều hơn "cái gì".

## [chi-nhanh] Văn phòng 30 người

Công ty mở văn phòng 30 người. Mọi thứ quan trọng (email, ứng dụng) nằm trên cloud, nên văn phòng chỉ cần đường ra Internet ổn định. Ngoài máy tính còn có máy in, camera và khách ghé qua. Ngân sách thấp. Bạn thiết kế thế nào?

### Nên hỏi lại
- Mất Internet bao lâu thì ảnh hưởng doanh thu? Câu này quyết định bạn có cần đường dự phòng hay không.
- Có cần kết nối về trụ sở không? Ai hỗ trợ tại chỗ? Nếu không có ai biết kỹ thuật ở đó thì thiết bị phải đơn giản, dễ thay.

### Phương án mẫu
```
ISP cáp quang ---+
                 FW (Wi-Fi/PoE switch quản lý từ FW)
4G/5G dự phòng --+     |
                    SW 48 port PoE --- AP x2-3, camera, máy in
```
- VLAN: nhân viên, khách, camera/IoT, quản trị. Gateway đặt hết trên firewall, vì như vậy mọi traffic giữa các VLAN đều đi qua một chỗ để kiểm soát.
- Khách chỉ ra Internet, bật client isolation, vì khách không có lý do gì nhìn thấy máy của nhau hay máy nhân viên.
- 4G/5G làm dự phòng vì ứng dụng nằm trên cloud: mất Internet là ngừng việc.

### Đánh đổi cần nói ra
- Một firewall và một switch là điểm hỏng đơn, tức là hỏng một thiết bị thì cả văn phòng ngừng. Chấp nhận được nếu có thiết bị thay thế trong ngày, đổi lại tiết kiệm gần một nửa tiền thiết bị.

### Câu hỏi xoáy
- **Vì sao không mua hai firewall?** Với 30 người, đường Internet hỏng nhiều khả năng xảy ra hơn firewall hỏng, nên tiền dự phòng dành cho đường truyền trước.

## [tru-so] Trụ sở 300 người, 4 tầng

Trụ sở 300 người trong một toà nhà 4 tầng, có phòng server, 60 điện thoại IP, 30 AP, 40 camera. Yêu cầu không ngừng quá 15 phút. Với yêu cầu này, mỗi thiết bị quan trọng đều cần có thiết bị thứ hai đứng sẵn.

### Nên hỏi lại
- 15 phút áp cho mọi dịch vụ hay chỉ một số? Tính cả bảo trì có kế hoạch không? Câu trả lời cho biết bạn phải dự phòng tới mức nào, và dự phòng càng nhiều thì càng tốn.
- Có hai lối cáp vào toà nhà không? Mỗi tầng có tủ mạng và UPS không? Nếu cả hai ISP đi chung một đường cáp thì có hai nhà mạng cũng không giúp được gì.

### Phương án mẫu
```
   ISP1 - WAN-SW1        WAN-SW2 - ISP2
               \  \    /  /
              FW1 ==HA== FW2
                |  \  /  |
             CORE1 ===== CORE2 ---- server (2 NIC)
              /  |  \  /  |  \
           T1    T2     T3    T4     (mỗi tầng 2 uplink 10G LACP)
```
- Collapsed core, hai core chạy stack hoặc MLAG. Tòa nhà chỉ 4 tầng nên gộp lớp core và distribution làm một cho gọn, đỡ tốn thiết bị. Firewall HA active-passive, bật session-pickup để khi máy chính hỏng, các kết nối đang chạy không bị đứt.
- VLAN khách, camera và server đưa gateway lên firewall, vì đây là nhóm cần kiểm soát chặt. VLAN user và voice để ở core, vì traffic giữa chúng nhiều và không cần soi.
- Port: 300 máy + 30 AP + 40 camera = 370, thêm 20% là 444. Phần thêm này để dự phòng mở rộng. Điện thoại dùng chung port với máy tính. Cần khoảng 10 switch 48 port, chia theo tầng.
- Voice VLAN riêng, đánh dấu DSCP EF và ưu tiên hàng đợi, vì tiếng nói rất nhạy với trễ và rớt gói.

### Đánh đổi cần nói ra
- Switch access vẫn là điểm hỏng đơn cho một phần tầng. Giảm rủi ro bằng cách chia AP và máy xen kẽ giữa các switch, để một switch hỏng thì mỗi khu vực chỉ mất một phần, và giữ một switch dự phòng.

### Câu hỏi xoáy
- **Nâng cấp firmware firewall thế nào để không ngừng?** Nâng từng máy trong cluster, theo đúng upgrade path, làm ngoài giờ và kiểm tra failover trước. Làm lần lượt là để lúc nào cũng còn một máy đang phục vụ.
- **Cúp điện thì sao?** Cần biết UPS chịu bao lâu và có máy phát không. Switch access mất điện thì điện thoại PoE cũng tắt.

## [web-public] Ứng dụng web public 3 lớp

Công ty tự đặt website bán hàng tại phòng server, gồm web, app và database. Thiết kế vùng mạng và policy. Ý chính của bài này: web là lớp bị tấn công đầu tiên, nên phải đặt sao cho nếu nó bị chiếm thì kẻ tấn công chưa với tới database.

### Nên hỏi lại
- Lượng truy cập cao điểm? Có lưu dữ liệu thẻ không? Ai cập nhật nội dung, từ đâu? Ba câu này lần lượt quyết định kích cỡ thiết bị, yêu cầu tuân thủ và cách mở đường quản trị.

### Phương án mẫu
```
Internet -> FW -> [DMZ: WAF/LB -> web]
                        | chỉ port app
                     FW -> [APP]
                        | chỉ port database
                     FW -> [DB]
Quản trị: VPN + MFA -> jump host -> các vùng
```
- Mỗi lớp một VLAN, đi qua firewall. Policy chỉ mở đúng nguồn, đích, port giữa hai lớp kề nhau. Nhờ vậy từ web không thể nói chuyện thẳng với database.
- VIP cho 443, bật IPS và giải mã SSL chiều vào bằng chứng chỉ của server. Phải giải mã thì IPS mới nhìn thấy nội dung bên trong traffic HTTPS.
- Server chỉ được ra Internet tới các địa chỉ cập nhật cần thiết, không mở `all`.

### Đánh đổi cần nói ra
- Firewall giữa các lớp thêm độ trễ và thành điểm nghẽn. Đổi lại, web bị chiếm thì database chưa mất ngay.

### Câu hỏi xoáy
- **Bị DDoS thì firewall chặn được không?** Không, nếu đường truyền đã đầy. Traffic rác đã chiếm hết đường trước khi tới firewall, nên phải chặn ở ISP, CDN hoặc dịch vụ chống DDoS.
- **Vì sao chặn chiều server ra Internet?** Mã độc thường cần gọi ra ngoài để tải thêm công cụ và gửi dữ liệu đi. Chặn chiều ra là cắt đường đó.

## [40-chi-nhanh] Nối 40 chi nhánh

Chuỗi bán lẻ có 40 cửa hàng, cần truy cập hệ thống bán hàng tại trụ sở và vài ứng dụng cloud. Hiện mỗi nơi dùng MPLS (đường thuê riêng của nhà mạng), chi phí cao. Bài toán là thay bằng Internet thường mà vẫn đủ ổn định.

### Nên hỏi lại
- Cửa hàng có cần bán hàng khi mất kết nối không? Cửa hàng có gọi thoại với nhau không? Câu đầu cho biết có cần lưu đệm dữ liệu tại cửa hàng, câu sau cho biết có cần đường đi thẳng giữa các cửa hàng.
- Hợp đồng MPLS còn bao lâu? Câu này quyết định bạn được cắt MPLS từ lúc nào.

### Phương án mẫu
```
   Cửa hàng 1..40: FW nhỏ, Internet + 4G
          \\   ||   //      IPsec tới cả hai hub
        HUB chính   HUB dự phòng (DR)
```
- SD-WAN trên nền IPsec, hai hub. Chạy BGP trên overlay để tự đổi đường khi một hub hỏng, không ai phải vào sửa tay.
- Ứng dụng cloud đi thẳng ra Internet tại cửa hàng, không vòng về trụ sở, vì vòng về chỉ làm chậm và tốn băng thông trụ sở. Bật lọc bảo mật ngay tại chỗ.
- Cấu hình bằng template và zero-touch provisioning (thiết bị mới cắm điện là tự nhận cấu hình). Với 40 nơi, làm tay sẽ sai. Mỗi cửa hàng một dải IP theo công thức, ví dụ `10.100.<số cửa hàng>.0/24`, để nhìn IP là biết cửa hàng nào.
- Giữ MPLS chạy song song ở vài cửa hàng thí điểm, đo đạt rồi mới cắt.

### Đánh đổi cần nói ra
- Internet không có cam kết chất lượng như MPLS. Bù lại bằng hai đường khác nhà mạng và SLA đo liên tục.

### Câu hỏi xoáy
- **Chi nhánh cần nói chuyện trực tiếp thì sao?** Bật ADVPN để tự mở tunnel trực tiếp khi có traffic. Không cần dựng sẵn tunnel giữa mọi cặp cửa hàng.
- **Hub hỏng thì sao?** Cửa hàng có sẵn tunnel tới hub thứ hai, BGP rút route và chuyển sang.

## [data-center] Data center 20 rack

Thiết kế mạng cho data center mới 20 rack, chủ yếu ảo hoá. Máy ảo cần di chuyển giữa các rack mà giữ IP. Đây là lý do mạng thiết kế kiểu cũ (ba lớp) không còn hợp.

### Nên hỏi lại
- Traffic chủ yếu ra vào hay giữa các server? Tốc độ NIC? Storage chạy chung mạng không? Các câu này quyết định cần bao nhiêu băng thông giữa các rack.
- Đội vận hành đã quen BGP/EVPN chưa? Thiết kế đẹp mà không ai vận hành được thì vô ích.

### Phương án mẫu
```
      SPINE1      SPINE2            (mở rộng thành 4 được)
      / | \ \    / / | \
  LEAF1-2   LEAF3-4  ...  BORDER-LEAF1-2 -- FW HA -- WAN
  rack 1     rack 2
```
- Mỗi rack hai leaf, server nối cả hai bằng LACP (MLAG/vPC), để hỏng một leaf thì server vẫn còn đường.
- Underlay Layer 3 chạy OSPF hoặc eBGP, MTU 9216. Overlay VXLAN với BGP EVPN, anycast gateway trên mọi leaf. Overlay là thứ cho phép máy ảo đổi rack mà giữ nguyên IP, còn underlay chỉ lo chuyển gói giữa các switch.
- Firewall nối vào border leaf. Tách khách hàng hoặc môi trường bằng VRF, đi giữa các VRF phải qua firewall.
- Mạng quản trị out-of-band riêng, để khi mạng chính hỏng vẫn còn đường vào sửa.

### Đánh đổi cần nói ra
- EVPN phức tạp. Nếu chỉ có 3–4 rack và đội ít người, hai switch core chạy MLAG dễ vận hành hơn nhiều.

### Câu hỏi xoáy
- **Vì sao không dùng ba lớp truyền thống?** Traffic giữa các server phải đi lên core rồi xuống, và STP chặn bớt link nếu chạy Layer 2, nên băng thông mua về bị bỏ phí.
- **Mất một spine thì sao?** Còn 50% băng thông nếu có 2 spine, 75% nếu có 4. Vì vậy phải tính dung lượng ở trạng thái đã hỏng một máy.

## [sap-nhap] Sáp nhập, hai bên trùng IP

Công ty bạn mua lại một công ty khác. Cả hai đều dùng 192.168.0.0/16. Tuần sau kế toán hai bên phải dùng chung phần mềm. Hai mạng trùng dải nên không nối thẳng được, vì router không biết một địa chỉ thuộc bên nào.

### Nên hỏi lại
- Chỉ một ứng dụng hay toàn mạng? Ứng dụng dùng tên miền hay IP cứng? Nếu chỉ một ứng dụng thì cách tạm thời đơn giản hơn nhiều.
- Bên kia đã được rà soát bảo mật chưa?

### Phương án mẫu
- Tuần này: VPN giữa hai firewall, NAT **cả hai chiều**: đổi đích (VIP) để gọi server qua IP ảo, và đổi nguồn (IP Pool) sang một dải ảo. Chỗ này hay nhầm: chỉ đổi đích thì server thấy người gọi nằm ngay trong LAN của nó nên không trả lời về firewall. Policy chỉ mở port của ứng dụng đó.
- Ba tháng: DNS chung, quy hoạch lại IP, chọn bên dễ đổi hơn.
- Sau đó: đổi IP theo từng VLAN, gỡ NAT dần.

### Đánh đổi cần nói ra
- NAT làm log và xử lý sự cố khó hơn, một số giao thức nhúng IP bên trong sẽ hỏng. Cần bảng đối chiếu IP thật và IP ảo.

### Câu hỏi xoáy
- **Sao không nối thông hai mạng luôn cho nhanh?** Nếu bên kia đang có mã độc, nó sẽ lan sang. Coi mạng mới mua là không tin cậy cho tới khi kiểm tra xong.

## [nha-may] Nhà máy có dây chuyền tự động

Nhà máy có PLC (bộ điều khiển máy), máy SCADA (máy giám sát dây chuyền) chạy Windows cũ, và văn phòng 100 người đang chung một mạng phẳng. Ban giám đốc sợ ransomware. Mạng phẳng nghĩa là một máy văn phòng dính mã độc thì với tới được cả dây chuyền.

### Nên hỏi lại
- Dây chuyền được dừng khi nào, bao lâu? Nhà cung cấp nào đang truy cập từ xa? Đường truy cập từ xa thường là lối vào bị bỏ quên.
- Hệ thống văn phòng cần dữ liệu gì từ sản xuất?

### Phương án mẫu
```
Văn phòng (IT) -- FW -- [Industrial DMZ: bản sao dữ liệu, jump host, máy cập nhật] -- FW -- OT: SCADA -- PLC
```
- Bước 1: nghe lén traffic qua SPAN để biết máy nào nói chuyện với máy nào. Chưa chặn gì, vì chưa biết thì chặn là đoán, mà chặn nhầm là dừng sản xuất.
- Bước 2: tách IT và OT, dữ liệu sản xuất đẩy sang bản sao trong DMZ cho văn phòng đọc. Văn phòng không cần chạm vào hệ thống thật.
- Bước 3: chia OT theo từng dây chuyền, mở đúng giao thức cần dùng.
- Máy Windows cũ không vá được: cô lập, chặn Internet, dùng danh sách ứng dụng cho phép. Không vá được thì phải giảm đường tiếp cận tới nó.

### Đánh đổi cần nói ra
- Chặn nhầm làm dừng sản xuất. Vì vậy theo dõi trước, chặn sau, và thay đổi đúng kỳ bảo trì.

### Câu hỏi xoáy
- **Dùng một firewall cho cả hai phía DMZ được không?** Được nếu ngân sách hạn chế, nhưng một lỗi cấu hình sẽ ảnh hưởng cả hai ranh giới.

## [dr-site] Xây DR site

Công ty yêu cầu RTO 4 giờ, RPO 15 phút cho hệ thống ERP. Hai site cách nhau 1.000 km. RTO là thời gian tối đa được phép ngừng, RPO là lượng dữ liệu tối đa được phép mất, tính bằng thời gian.

### Nên hỏi lại
- Con số này do ai đưa ra, có tính chi phí chưa? Ngoài ERP, còn gì phải chạy cùng (AD, DNS)? ERP lên được mà không có AD hay DNS thì người dùng vẫn không vào được.

### Phương án mẫu
- DR site có máy chủ, phần mềm và dữ liệu sẵn sàng, sao chép **bất đồng bộ**, trễ dưới 15 phút. NIST gọi kiểu này là hot site, nhiều hãng gọi là warm standby.
- Dùng dải IP khác ở DR, chuyển người dùng bằng DNS có TTL ngắn. Không kéo Layer 2 giữa hai site, vì sự cố ở một bên sẽ lan sang bên kia.
- VPN chi nhánh có sẵn tunnel tới cả hai site, để lúc chuyển không phải dựng tunnel mới.
- AD và DNS chạy sẵn ở DR. Có thêm bản backup không sửa được, phòng khi dữ liệu bị mã hoá hoặc xoá và sự cố đó cũng được sao chép sang DR.
- Diễn tập ít nhất một lần mỗi năm, đo RTO thật. Chưa diễn tập thì con số RTO chỉ là mong muốn.

### Đánh đổi cần nói ra
- Bất đồng bộ nghĩa là có thể mất tới vài phút dữ liệu. Với 1.000 km, riêng ánh sáng trong cáp đã mất khoảng 10 ms khứ hồi, nên đồng bộ sẽ làm chậm mỗi lần ghi.

### Câu hỏi xoáy
- **Ai quyết định chuyển sang DR?** Phải ghi rõ người quyết định và tiêu chí. Tự động chuyển dễ gây split-brain (cả hai site cùng tưởng mình là site chính) khi chỉ đứt đường truyền giữa hai site.

## [bgp-hai-isp] Hai ISP với IP riêng

Công ty có ASN và một dải /23, muốn chạy hai ISP. ISP1 nhanh, ISP2 rẻ và chậm hơn. Mục tiêu là dùng ISP1 là chính, ISP2 là dự phòng, cả chiều vào lẫn chiều ra.

### Nên hỏi lại
- Cần nhận full route hay chỉ default? Router có đủ bộ nhớ không? Full route là toàn bộ bảng định tuyến Internet, rất lớn.

### Phương án mẫu
- Quảng bá /23 qua cả hai ISP. Prepend AS path phía ISP2 (thêm AS của mình lặp lại để đường đó trông dài hơn) để traffic vào ưu tiên ISP1.
- Chiều ra: local preference cao cho ISP1, vì đây là cách bạn tự chọn đường đi ra.
- Nhận default route cùng route nội bộ của từng ISP là đủ cho đa số công ty.
- Lọc chiều ra: chỉ dải của mình, để không vô tình thành đường trung chuyển cho người khác. Lọc chiều vào: bỏ dải private, bỏ chính dải của mình. Đặt maximum-prefix. Tạo ROA cho RPKI, đúng với những prefix thật sự quảng bá ([RFC 7454: bảo mật BGP](https://www.rfc-editor.org/rfc/rfc7454.html), [RFC 9319: ROA tối thiểu](https://www.rfc-editor.org/rfc/rfc9319.html)).

### Đánh đổi cần nói ra
- Prepend chỉ là gợi ý. Khách hàng của chính ISP2 vẫn có thể đi vào bằng đường ISP2, vì local preference của họ được xét trước AS path.

### Câu hỏi xoáy
- **Muốn chắc chắn hơn prepend thì làm gì?** Quảng bá hai /24 qua ISP1 và /23 qua cả hai. Longest match (prefix dài hơn thắng) kéo traffic về ISP1, ISP1 hỏng thì còn /23. Nhớ tạo ROA cho cả hai /24: chỉ có ROA cho /23 thì /24 bị coi là invalid ([RFC 6811](https://www.rfc-editor.org/rfc/rfc6811.html)), nhà mạng nào lọc theo RPKI sẽ bỏ.

## [doi-firewall] Thay firewall đang chạy

Thay cặp firewall cũ của hãng khác bằng FortiGate, 600 policy, 25 VPN. Chỉ được ngừng 30 phút tối thứ Bảy. Phần lớn công việc phải xong trước đêm đó, đêm chuyển chỉ là bước cuối.

### Nên hỏi lại
- Policy nào còn được dùng? Đầu kia của 25 VPN do ai quản lý, có người trực đêm đó không? VPN cần hai đầu cùng đổi, nên thiếu người bên kia là kẹt.

### Phương án mẫu
1. Lấy hit count ít nhất 30 ngày, bỏ policy chết và trùng. Đừng bê nguyên 600 dòng sang, vì bạn sẽ mang theo cả rác cũ.
2. Chuyển cấu hình bằng công cụ rồi **rà tay** phần NAT và thứ tự policy, vì hai hãng xử lý khác nhau.
3. Dựng FortiGate song song, thử trước với VLAN của phòng IT.
4. Đêm chuyển: chuyển dây, xoá ARP ở ISP và core, chạy danh sách kiểm tra theo từng ứng dụng.
5. Sau 20 phút chưa đạt thì quay lui. Firewall cũ giữ nguyên, còn bật nguồn, nên quay lui chỉ là cắm dây lại.

### Đánh đổi cần nói ra
- 25 VPN chuyển cùng lúc rủi ro cao. Nếu có IP public dư, chuyển dần từng VPN sang IP mới trước đêm chính.

### Câu hỏi xoáy
- **Vì sao phải xoá ARP ở ISP?** Router ISP còn nhớ MAC của firewall cũ nên gửi nhầm chỗ. Gratuitous ARP thường xử lý được, nhưng nên có số điện thoại ISP sẵn.

## [hybrid-cloud] Nối on-prem với cloud

Công ty chuyển dần hệ thống lên cloud trong 2 năm, database vẫn ở trụ sở giai đoạn đầu. Nghĩa là trong thời gian dài, ứng dụng ở cloud và dữ liệu ở trụ sở phải nói chuyện với nhau qua đường nối này.

### Nên hỏi lại
- Ứng dụng gọi database bao nhiêu lần mỗi thao tác? Băng thông và độ trễ chấp nhận được? Số lần gọi nhân với độ trễ mỗi lần chính là thời gian người dùng phải chờ.

### Phương án mẫu
- Giai đoạn đầu: hai tunnel IPsec chạy BGP tới cloud gateway. Khi lưu lượng ổn định và lớn thì thêm đường riêng, giữ VPN làm dự phòng.
- Quy hoạch dải IP cloud **không trùng** on-prem ngay từ ngày đầu, vì đổi IP sau khi đã chạy rất đau (như bài sáp nhập ở trên).
- Mô hình hub-spoke trên cloud: VPC/VNet trung tâm chứa kết nối và firewall, mỗi ứng dụng một spoke. Chỉ cần một điểm nối về trụ sở, thêm ứng dụng thì thêm spoke.
- DNS phân giải được hai chiều, để cloud tìm được server ở trụ sở và ngược lại.

### Đánh đổi cần nói ra
- Tách app và database ở hai nơi làm mỗi truy vấn gánh thêm độ trễ. Ứng dụng gọi 200 truy vấn tuần tự, mỗi lần 10 ms là thêm 2 giây. Nên chuyển cả cụm cùng lúc.

### Câu hỏi xoáy
- **Chi phí nào hay bị quên?** Phí dữ liệu đi ra khỏi cloud, và phí xử lý của gateway.

## [mang-cham] "Mạng chậm" và yêu cầu nâng cấp

Sếp nói mạng chậm, muốn mua core switch mới 500 triệu. Bạn làm gì? Bài này kiểm tra bạn có đo trước khi tốn tiền hay không. "Chậm" là cảm giác, chưa phải nguyên nhân.

### Nên hỏi lại
- Chậm với ai, ứng dụng nào, giờ nào, từ khi nào? Wi-Fi hay dây? Chậm với một người khác với chậm với cả toà nhà.

### Phương án mẫu
1. Đo trước: băng thông uplink, lỗi CRC và drop trên port, CPU firewall, độ trễ từng chặng.
2. Tách lớp: dây với Wi-Fi, trong LAN với Internet, mạng với ứng dụng. Tách như vậy để biết lỗi nằm ở đâu thay vì nghi ngờ tất cả.
3. Trình bày số đo kèm 2–3 phương án và giá. Sửa rẻ trước: uplink 1G lên 10G, kênh Wi-Fi, chia lại VLAN.

### Đánh đổi cần nói ra
- Nếu số đo cho thấy core chỉ dùng 10%, mua core mới không giải quyết được gì. Nói thẳng điều đó bằng biểu đồ, vì sếp dễ tin hình hơn lời.

### Câu hỏi xoáy
- **Nếu mạng không có lỗi thì sao?** So thời gian bắt tay TCP với thời gian server trả lời trong bản bắt gói. Bắt tay nhanh mà trả lời chậm thì vấn đề ở server hoặc ứng dụng.
