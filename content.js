// File tự sinh từ content/*.md bằng "npm run build". Đừng sửa tay.
const CONTENT = {
 "modules": [
  {
   "id": "subnet",
   "level": 0,
   "port": "Subnet",
   "title": "IP và subnet",
   "summary": "Đọc được mask, network, broadcast và wildcard mà không cần máy tính.",
   "labs": [
    "subnet"
   ],
   "file": "01-subnet.md",
   "lessons": [
    {
     "h": "Prefix chia địa chỉ làm hai phần",
     "html": "<p>Địa chỉ IPv4 có 32 bit. Prefix <strong>/n</strong> nghĩa là n bit đầu là phần <strong>network</strong>, còn lại là phần <strong>host</strong>.</p>\n<ul>\n<li>Số địa chỉ trong subnet: 2 mũ (32 − n). Số host dùng được: trừ 2 (network và broadcast).</li>\n<li>/31 dùng cho link point-to-point: cả 2 địa chỉ đều dùng được (RFC 3021).</li>\n<li>/32 là đúng một host, hay gặp ở loopback và host route.</li>\n</ul>\n<p>Nguồn: <a href=\"https://www.rfc-editor.org/rfc/rfc4632.html\">RFC 4632: CIDR</a>, <a href=\"https://www.rfc-editor.org/rfc/rfc1122.html\">RFC 1122: địa chỉ broadcast</a>, <a href=\"https://www.rfc-editor.org/rfc/rfc3021.html\">RFC 3021: prefix /31</a></p>\n"
    },
    {
     "h": "Tính nhanh bằng block size",
     "html": "<p>Lấy octet mà mask bị cắt giữa chừng: <strong>block = 256 − giá trị mask</strong>. Network luôn là bội số của block.</p>\n<p>Ví dụ <code>192.168.1.77/27</code>: mask .224, block = 32. Bội số 32 gần nhất không vượt quá 77 là 64. Vậy network .64, broadcast .95, host .65 đến .94.</p>\n<div data-fig=\"subnet-cung-khac\"></div>\n"
    },
    {
     "h": "Wildcard mask",
     "html": "<p>Wildcard là mask đảo ngược: bit <strong>0 = phải khớp</strong>, bit <strong>1 = bỏ qua</strong>. /24 có wildcard <code>0.0.0.255</code>, /27 có <code>0.0.0.31</code>.</p>\n<p>ACL và lệnh <code>network</code> của OSPF trên Cisco IOS dùng wildcard. FortiGate dùng mask thường hoặc prefix.</p>\n<p>Nguồn: <a href=\"https://www.cisco.com/c/en/us/support/docs/security/ios-firewall/23602-confaccesslists.html\">Cisco: Configure IP Access Lists</a>, <a href=\"https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/lyr3-fwd/ospf/ospf-configuration-guide/ospf.html\">Cisco: OSPF Configuration Guide</a></p>\n"
    },
    {
     "h": "Địa chỉ private",
     "html": "<ul>\n<li><code>10.0.0.0/8</code></li>\n<li><code>172.16.0.0/12</code> (đến hết 172.31.255.255)</li>\n<li><code>192.168.0.0/16</code></li>\n</ul>\n<p>Thêm hai dải hay gặp khi xử lý sự cố: <code>169.254.0.0/16</code> (máy không xin được DHCP) và <code>100.64.0.0/10</code> (CGNAT của nhà mạng).</p>\n<p>Nguồn: <a href=\"https://www.rfc-editor.org/rfc/rfc1918.html\">RFC 1918: dải private</a>, <a href=\"https://www.rfc-editor.org/rfc/rfc3927.html\">RFC 3927: link-local</a>, <a href=\"https://www.rfc-editor.org/rfc/rfc6598.html\">RFC 6598: dải cho CGN</a></p>\n"
    }
   ],
   "quiz": [
    {
     "id": "subnet-13pbtff",
     "q": "192.168.10.130/26 thuộc network nào?",
     "a": [
      "192.168.10.128",
      "192.168.10.64",
      "192.168.10.0",
      "192.168.10.192"
     ],
     "why": "/26 có block 64: 0, 64, 128, 192. 130 nằm trong khoảng 128–191."
    },
    {
     "id": "subnet-19e37u7",
     "q": "Một subnet /28 có bao nhiêu host dùng được?",
     "a": [
      "14",
      "16",
      "30",
      "12"
     ],
     "why": "2 mũ 4 = 16 địa chỉ, trừ network và broadcast còn 14."
    },
    {
     "id": "subnet-9pbis6",
     "q": "Wildcard của 255.255.255.240 là gì?",
     "a": [
      "0.0.0.15",
      "0.0.0.16",
      "0.0.0.240",
      "0.0.0.31"
     ],
     "why": "255 − 240 = 15."
    },
    {
     "id": "subnet-1y7uwae",
     "q": "Máy trạm nhận IP 169.254.8.20. Nguyên nhân hay gặp nhất?",
     "a": [
      "Không nhận được trả lời từ DHCP server",
      "DNS sai",
      "Trùng default gateway",
      "Không có lỗi, đây là IP bình thường"
     ],
     "why": "169.254.0.0/16 là APIPA: máy tự đặt IP khi DHCP không phản hồi."
    },
    {
     "id": "subnet-l5qrp4",
     "q": "Cần subnet nhỏ nhất chứa 50 host. Chọn prefix nào?",
     "a": [
      "/26",
      "/27",
      "/25",
      "/28"
     ],
     "why": "/26 có 62 host. /27 chỉ có 30."
    },
    {
     "id": "subnet-wg24jl",
     "q": "172.32.5.1 có phải địa chỉ private không?",
     "a": [
      "Không, dải private 172.x chỉ đến 172.31.255.255",
      "Có, mọi 172.x đều là private",
      "Có, vì thuộc 172.16.0.0/12",
      "Chỉ private khi dùng mask /16"
     ],
     "why": "172.16.0.0/12 bao từ 172.16.0.0 đến 172.31.255.255."
    },
    {
     "id": "subnet-1v6729i",
     "q": "Route tổng hợp gọn nhất cho 10.1.4.0/24 đến 10.1.7.0/24?",
     "a": [
      "10.1.4.0/22",
      "10.1.4.0/23",
      "10.1.0.0/21",
      "10.1.4.0/24"
     ],
     "why": "Bốn subnet /24 liên tiếp, bắt đầu ở bội số của 4, gộp thành /22."
    }
   ]
  },
  {
   "id": "switching",
   "level": 0,
   "port": "VLAN",
   "title": "VLAN, ARP và trunk",
   "summary": "Vì sao hai máy cạnh nhau mà không ping được nhau.",
   "labs": [
    "l2"
   ],
   "file": "02-switching.md",
   "lessons": [
    {
     "h": "Câu hỏi đầu tiên của mọi máy: cùng subnet không?",
     "html": "<p>Trước khi gửi, máy so IP đích với mask của chính nó.</p>\n<ul>\n<li><strong>Cùng subnet</strong>: ARP hỏi MAC của máy đích, gửi thẳng.</li>\n<li><strong>Khác subnet</strong>: ARP hỏi MAC của <strong>default gateway</strong>, gửi cho gateway.</li>\n</ul>\n<p>Qua mỗi router, MAC nguồn và đích được ghi lại, còn IP giữ nguyên (trừ khi có NAT).</p>\n<p>Nguồn: <a href=\"https://www.rfc-editor.org/rfc/rfc826.html\">RFC 826: ARP</a>, <a href=\"https://www.rfc-editor.org/rfc/rfc1122.html\">RFC 1122: chọn gateway</a>, <a href=\"https://www.rfc-editor.org/rfc/rfc1812.html\">RFC 1812: router chuyển gói</a>, <a href=\"https://www.cisco.com/c/en/us/support/docs/ip/dynamic-address-allocation-resolution/13718-5.html\">Cisco: Proxy ARP</a></p>\n"
    },
    {
     "h": "VLAN là một broadcast domain",
     "html": "<p>ARP là broadcast nên không ra khỏi VLAN. Muốn đi từ VLAN này sang VLAN khác phải có thiết bị Layer 3: router-on-a-stick, SVI trên switch L3, hoặc subinterface trên FortiGate.</p>\n<div data-fig=\"switch-arp-mac\"></div>\n"
    },
    {
     "h": "Access và trunk",
     "html": "<ul>\n<li><strong>Access port</strong>: thuộc một VLAN, frame không có tag.</li>\n<li><strong>Trunk</strong>: chở nhiều VLAN, gắn tag 802.1Q (4 byte).</li>\n<li><strong>Native VLAN</strong>: VLAN đi trên trunk không tag. Lệch native giữa hai đầu thì traffic rò sang VLAN khác.</li>\n<li><strong>Allowed list</strong>: VLAN không có trong danh sách thì không qua được trunk.</li>\n</ul>\n<pre><code>interface Gi0/1\n switchport mode trunk\n switchport trunk allowed vlan 10,20\n! thêm VLAN vào danh sách: phải có chữ add\n switchport trunk allowed vlan add 30\n</code></pre>\n<p>Quên chữ <code>add</code> là ghi đè cả danh sách, rớt toàn bộ VLAN cũ. Đây là lỗi kinh điển.</p>\n<p>Nguồn: <a href=\"https://www.cisco.com/c/en/us/td/docs/switches/datacenter/sw/5_x/nx-os/interfaces/configuration/guide/if_cli/if_access_trunk.html\">Cisco: Access và Trunk Interfaces</a>, <a href=\"https://community.cisco.com/t5/switching/how-can-a-native-vlan-mismatch-cause-a-l2-loop/td-p/5255656\">Cisco Community: lệch native VLAN</a></p>\n"
    },
    {
     "h": "STP chặn loop",
     "html": "<p>Hai switch nối bằng hai dây mà không có STP hay EtherChannel sẽ tạo loop. Frame Ethernet không có TTL nên broadcast chạy vòng mãi. STP bầu root bridge (bridge ID thấp nhất) rồi chặn bớt port. Nên chủ động đặt priority cho switch core để nó làm root, và bật BPDU Guard ở port nối máy người dùng: có ai cắm thêm switch vào, port nhận BPDU là chuyển sang err-disabled.</p>\n<p>Nguồn: <a href=\"https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst6500/ios/15-5SY/config_guide/sup2T/15_4_sy_swcg_2T/spanning_tree.html\">Cisco: Configuring STP</a>, <a href=\"https://www.cisco.com/c/en/us/support/docs/lan-switching/spanning-tree-protocol/24062-146.html\">Cisco: RSTP</a>, <a href=\"https://www.cisco.com/c/en/us/support/docs/lan-switching/spanning-tree-protocol/10586-65.html\">Cisco: PortFast và BPDU Guard</a>, <a href=\"https://www.rfc-editor.org/rfc/rfc5556.html\">RFC 5556: hạn chế của spanning tree</a></p>\n<div data-fig=\"switch-stp\"></div>\n\n<pre><code>show vlan brief\nshow interfaces trunk\nshow mac address-table\nshow spanning-tree vlan 10\n</code></pre>\n"
    }
   ],
   "quiz": [
    {
     "id": "switching-b1urgz",
     "q": "Máy 10.0.10.5/24 gửi gói tới 8.8.8.8. Nó ARP hỏi MAC của ai?",
     "a": [
      "Default gateway",
      "8.8.8.8",
      "DNS server",
      "Switch gần nhất"
     ],
     "why": "Đích khác subnet nên frame phải gửi tới MAC của gateway."
    },
    {
     "id": "switching-a0vyvb",
     "q": "Gói đi qua một router (không NAT). Địa chỉ nào đổi?",
     "a": [
      "MAC nguồn và MAC đích",
      "IP nguồn và IP đích",
      "Chỉ IP đích",
      "Không địa chỉ nào"
     ],
     "why": "Header Layer 2 được viết lại ở mỗi hop. TTL cũng giảm 1."
    },
    {
     "id": "switching-db0jh6",
     "q": "Gõ &quot;switchport trunk allowed vlan 30&quot; trên trunk đang cho 10,20. Kết quả?",
     "a": [
      "Chỉ còn VLAN 30",
      "Cho 10,20,30",
      "Báo lỗi cú pháp",
      "VLAN 30 thành native"
     ],
     "why": "Thiếu &quot;add&quot; nên danh sách bị thay thế hoàn toàn."
    },
    {
     "id": "switching-njl29p",
     "q": "Hai máy cùng subnet nhưng ở hai VLAN khác nhau, nối chung một switch. Ping được không?",
     "a": [
      "Không, ARP broadcast không sang VLAN khác",
      "Được, vì cùng subnet",
      "Được, vì chung switch",
      "Được nếu tắt STP"
     ],
     "why": "VLAN tách broadcast domain, ARP không tới nơi."
    },
    {
     "id": "switching-1246ylv",
     "q": "STP chọn root bridge theo tiêu chí nào?",
     "a": [
      "Bridge ID thấp nhất",
      "Bridge ID cao nhất",
      "Nhiều port nhất",
      "Uptime lâu nhất"
     ],
     "why": "Bridge ID gồm priority và MAC, thấp nhất thắng."
    },
    {
     "id": "switching-1xl1t68",
     "q": "Native VLAN hai đầu trunk lệch nhau thì sao?",
     "a": [
      "Frame không tag rơi vào VLAN khác ở đầu kia",
      "Trunk tự sửa theo đầu có priority cao",
      "Mọi port của switch đều tắt",
      "Không ảnh hưởng gì"
     ],
     "why": "Mỗi đầu gán frame không tag vào native VLAN của riêng nó."
    }
   ]
  },
  {
   "id": "routing",
   "level": 0,
   "port": "Routing",
   "title": "Routing: chọn đường",
   "summary": "Ba tầng quyết định là administrative distance, metric và longest prefix match.",
   "labs": [
    "route"
   ],
   "file": "03-routing.md",
   "lessons": [
    {
     "h": "Hai pha hay bị nhầm làm một",
     "html": "<p><strong>Pha 1, dựng bảng route.</strong> Nhiều nguồn cùng biết <em>một prefix giống hệt nhau</em> thì so <strong>administrative distance</strong> (AD), thấp hơn thắng. Cùng nguồn thì so <strong>metric</strong>. Chỉ route thắng mới vào bảng.</p>\n<p><strong>Pha 2, chuyển gói.</strong> Tra IP đích trong bảng, chọn prefix <strong>dài nhất</strong> còn khớp. Lúc này AD không còn vai trò gì.</p>\n<p>Hệ quả: route OSPF <code>/24</code> thắng static <code>/16</code>, dù static có AD thấp hơn. Hai prefix khác nhau thì không bao giờ so AD với nhau.</p>\n<div data-fig=\"route-longest-match\"></div>\n\n<p>Nguồn: <a href=\"https://www.cisco.com/c/en/us/support/docs/ip/enhanced-interior-gateway-routing-protocol-eigrp/8651-21.html\">Cisco: Route Selection</a>, <a href=\"https://www.rfc-editor.org/rfc/rfc1812.html\">RFC 1812: longest match</a></p>\n"
    },
    {
     "h": "AD mặc định: Cisco và FortiGate",
     "html": "<table>\n<thead>\n<tr>\n<th>Nguồn route</th>\n<th>Cisco IOS</th>\n<th>FortiOS</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>Connected</td>\n<td>0</td>\n<td>1 (theo handbook 6.0)</td>\n</tr>\n<tr>\n<td>Static</td>\n<td>1</td>\n<td><strong>10</strong></td>\n</tr>\n<tr>\n<td>DHCP gateway</td>\n<td>254</td>\n<td><strong>5</strong></td>\n</tr>\n<tr>\n<td>eBGP</td>\n<td>20</td>\n<td>20</td>\n</tr>\n<tr>\n<td>EIGRP nội bộ</td>\n<td>90</td>\n<td>không có</td>\n</tr>\n<tr>\n<td>OSPF</td>\n<td>110</td>\n<td>110</td>\n</tr>\n<tr>\n<td>RIP</td>\n<td>120</td>\n<td>120</td>\n</tr>\n<tr>\n<td>iBGP</td>\n<td>200</td>\n<td>200</td>\n</tr>\n</tbody></table>\n<p>Ở cả hai hãng, connected luôn thắng static mặc định. Bảng route của FortiGate không in distance cho route connected.</p>\n<p>Nguồn: <a href=\"https://www.cisco.com/c/en/us/support/docs/ip/border-gateway-protocol-bgp/15986-admin-distance.html\">Cisco: Administrative Distance</a>, <a href=\"https://www.cisco.com/c/en/us/support/docs/routers/sd-wan/221891-configure-administrative-distance-for-dh.html\">Cisco: distance của route DHCP</a>, <a href=\"https://docs.fortinet.com/document/fortigate/6.0.0/handbook/691160/routing-concepts\">FortiOS 6.0 Handbook: Routing concepts</a>, <a href=\"https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/139692/routing-concepts\">FortiOS 7.6: Routing concepts</a></p>\n"
    },
    {
     "h": "Floating static: đường dự phòng",
     "html": "<p>Đặt AD của route dự phòng cao hơn route chính. Bình thường nó nằm ngoài bảng, route chính mất thì nó mới vào.</p>\n<pre><code>! Cisco: ISP2 dự phòng\nip route 0.0.0.0 0.0.0.0 203.0.113.1\nip route 0.0.0.0 0.0.0.0 198.51.100.1 250\n</code></pre>\n<p>Bẫy: next-hop chết nhưng interface vẫn up thì route không bị gỡ. Cần IP SLA với track (Cisco) hoặc <code>config system link-monitor</code> (FortiGate).</p>\n<div data-fig=\"route-floating\"></div>\n\n<p>Nguồn: <a href=\"https://www.cisco.com/assets/sol/sb/Switches_Emulators_v2_3_5_xx/help/350_550/tesla_350_550_olh/ts_sla_19_3.html\">Cisco: IP SLA Tracking cho static route</a>, <a href=\"https://docs.fortinet.com/document/fortigate/7.0.2/cli-reference/122620/config-system-link-monitor\">FortiOS: config system link-monitor</a></p>\n"
    },
    {
     "h": "FortiGate có thêm priority",
     "html": "<p>Hai static route cùng prefix, <strong>cùng distance</strong> nhưng khác <strong>priority</strong>: cả hai đều nằm trong bảng route, đường có priority <strong>thấp hơn</strong> được dùng.</p>\n<p>Khác với distance ở chỗ route phụ vẫn <strong>active</strong>, nên gói đi vào từ đường phụ vẫn qua được RPF check. Bài FortiGate sẽ dùng lại điểm này.</p>\n<pre><code>get router info routing-table all        # bảng route đang dùng\nget router info routing-table database   # cả route không được chọn\nget router info routing-table details 8.8.8.8\n\n! Cisco\nshow ip route 8.8.8.8\nshow ip cef 8.8.8.8\n</code></pre>\n"
    }
   ],
   "quiz": [
    {
     "id": "routing-l2zlqi",
     "q": "Bảng có static 10.1.0.0/16 (AD 1) và OSPF 10.1.1.0/24 (AD 110). Gói tới 10.1.1.9 đi đường nào?",
     "a": [
      "OSPF, vì prefix dài hơn",
      "Static, vì AD thấp hơn",
      "Chia tải cả hai",
      "Bị drop do xung đột"
     ],
     "why": "Hai prefix khác nhau, cả hai đều ở trong bảng. Khi tra thì longest match quyết định."
    },
    {
     "id": "routing-14i55p",
     "q": "AD được dùng khi nào?",
     "a": [
      "Nhiều nguồn cùng đưa ra đúng một prefix",
      "Mỗi lần chuyển một gói",
      "Khi hai prefix khác độ dài cùng khớp",
      "Chỉ khi chạy BGP"
     ],
     "why": "AD chỉ so giữa các route cùng prefix và cùng độ dài."
    },
    {
     "id": "routing-poxtje",
     "q": "Static route trên FortiGate có distance mặc định là bao nhiêu?",
     "a": [
      "10",
      "1",
      "5",
      "20"
     ],
     "why": "FortiOS mặc định 10, Cisco IOS là 1."
    },
    {
     "id": "routing-4b8xot",
     "q": "Floating static là gì?",
     "a": [
      "Static có AD cao hơn route chính để làm dự phòng",
      "Static không có next-hop",
      "Static do OSPF quảng bá",
      "Static tự đổi metric theo tải"
     ],
     "why": "Nó chỉ vào bảng khi route chính biến mất."
    },
    {
     "id": "routing-1f1zdl3",
     "q": "FortiGate có hai default route cùng distance 10, priority 1 (wan1) và 5 (wan2). Điều nào đúng?",
     "a": [
      "Cả hai trong bảng route, traffic đi wan1",
      "Chỉ wan1 trong bảng route",
      "Traffic đi wan2",
      "Chia tải đều hai đường"
     ],
     "why": "Cùng distance nên đều active. Priority thấp hơn được ưu tiên."
    },
    {
     "id": "routing-1wg85kx",
     "q": "ISP1 hỏng ở phía xa, interface vẫn up. Floating static không chuyển. Vì sao?",
     "a": [
      "Route chính vẫn hợp lệ vì interface còn up",
      "AD dự phòng quá thấp",
      "Thiếu OSPF",
      "Phải khởi động lại router"
     ],
     "why": "Cần IP SLA kèm track hoặc link-monitor để phát hiện đường chết phía xa."
    },
    {
     "id": "routing-1lx52em",
     "q": "Route 0.0.0.0/0 được dùng khi nào?",
     "a": [
      "Khi không có prefix nào dài hơn khớp",
      "Khi đích là Internet, kể cả có route cụ thể",
      "Luôn được dùng trước",
      "Khi AD bằng 0"
     ],
     "why": "/0 là prefix ngắn nhất nên luôn là lựa chọn cuối."
    }
   ]
  },
  {
   "id": "dynamic",
   "level": 1,
   "port": "OSPF BGP",
   "title": "OSPF và BGP",
   "summary": "OSPF tìm đường rẻ nhất trong một mạng, BGP chọn đường theo chính sách giữa các mạng.",
   "labs": [
    "ospf",
    "bgp"
   ],
   "file": "04-dynamic.md",
   "lessons": [
    {
     "h": "OSPF: mọi router có cùng một bản đồ",
     "html": "<p>Router trong cùng area trao đổi LSA để có chung LSDB, rồi mỗi con tự chạy SPF (Dijkstra) tính đường có tổng cost thấp nhất. <strong>Cost = reference bandwidth ÷ bandwidth</strong>.</p>\n<p>Reference mặc định 100 Mbps trên Cisco IOS nên link 100M, 1G, 10G đều ra cost 1. Cần chỉnh <code>auto-cost reference-bandwidth</code> giống nhau trên mọi router.</p>\n<p>Nguồn: <a href=\"https://www.rfc-editor.org/rfc/rfc2328.html\">RFC 2328: OSPF</a>, <a href=\"https://www.cisco.com/c/en/us/support/docs/ip/open-shortest-path-first-ospf/9237-9.html\">Cisco: OSPF FAQ</a></p>\n"
    },
    {
     "h": "Neighbor không lên Full: dò theo danh sách",
     "html": "<p>Bắt buộc khớp: <strong>area, hello/dead timer, subnet và mask (link point-to-point thì không xét mask), authentication, cờ stub</strong>. Router ID phải <strong>khác</strong> nhau.</p>\n<ul>\n<li>Không thấy neighbor: multicast 224.0.0.5 hoặc IP protocol 89 bị chặn, passive-interface, lệch timer hoặc area.</li>\n<li>Kẹt <strong>INIT</strong>: hello chỉ đi được một chiều.</li>\n<li>Kẹt <strong>EXSTART/EXCHANGE</strong>: thường do lệch MTU.</li>\n<li><strong>2-WAY</strong> giữa hai DROTHER: bình thường, không phải lỗi.</li>\n</ul>\n<p>Mạng broadcast mặc định hello 10 giây, dead 40 giây. DR bầu theo priority cao nhất rồi router ID cao nhất, và không bị chiếm lại khi có router mạnh hơn vào sau.</p>\n<p>Nguồn: <a href=\"https://www.rfc-editor.org/rfc/rfc2328.html\">RFC 2328: mục 10.5 và 10.6, gói Hello và DBD</a>, <a href=\"https://www.cisco.com/c/en/us/support/docs/ip/open-shortest-path-first-ospf/13684-12.html\">Cisco: neighbor kẹt EXSTART</a></p>\n"
    },
    {
     "h": "Area và loại LSA",
     "html": "<p>Mọi area phải nối về area 0, trực tiếp hoặc qua virtual link. ABR nằm giữa hai area, ASBR đưa route từ ngoài vào.</p>\n<ul>\n<li>Type 1 (router) và Type 2 (network, do DR tạo): chỉ chạy trong area.</li>\n<li>Type 3: route giữa các area, do ABR tạo.</li>\n<li>Type 5: route external, do ASBR tạo. Stub area chặn loại này, NSSA dùng Type 7 thay thế.</li>\n</ul>\n<p>Thứ tự ưu tiên: intra-area, inter-area, E1, E2. Thứ tự này xét <strong>trước</strong> cost.</p>\n<div data-fig=\"ospf-area\"></div>\n\n<p>Nguồn: <a href=\"https://www.rfc-editor.org/rfc/rfc2328.html\">RFC 2328: mục 3 và 16.4</a>, <a href=\"https://www.rfc-editor.org/rfc/rfc3101.html\">RFC 3101: NSSA</a></p>\n"
    },
    {
     "h": "BGP: chính sách trước, tốc độ sau",
     "html": "<p>BGP chạy TCP 179. eBGP giữa hai AS khác nhau, iBGP trong cùng AS. Best path trên Cisco xét lần lượt, dừng ở tiêu chí đầu tiên phân thắng bại:</p>\n<div data-fig=\"bgp-as\"></div>\n\n<ol>\n<li>Weight cao nhất</li>\n<li>Local preference cao nhất</li>\n<li>Route do chính router sinh ra</li>\n<li>AS path ngắn nhất</li>\n<li>Origin thấp nhất</li>\n<li>MED thấp nhất (mặc định chỉ so giữa các đường đến từ <strong>cùng AS láng giềng</strong>)</li>\n<li>eBGP hơn iBGP</li>\n<li>IGP metric tới next-hop thấp nhất</li>\n<li>Các tie-break cuối, trong đó có router ID thấp nhất</li>\n</ol>\n<p>Cách dùng:</p>\n<ul>\n<li>Muốn lái traffic <strong>đi ra</strong>: chỉnh local preference.</li>\n<li>Muốn lái traffic <strong>đi vào</strong>: AS path prepend, MED hoặc community, nhưng bên kia vẫn có quyền quyết định.</li>\n<li>iBGP không quảng bá lại route học từ iBGP, nên cần full mesh hoặc route reflector.</li>\n<li>Kẹt <strong>Active</strong>: không dựng được TCP. Kiểm tra route tới peer, port 179, đúng neighbor IP và AS.</li>\n</ul>\n<p>Nguồn: <a href=\"https://www.rfc-editor.org/rfc/rfc4271.html\">RFC 4271: BGP-4</a>, <a href=\"https://www.rfc-editor.org/rfc/rfc4456.html\">RFC 4456: route reflector</a>, <a href=\"https://www.cisco.com/c/en/us/support/docs/ip/border-gateway-protocol-bgp/13753-25.html\">Cisco: BGP Best Path</a></p>\n<pre><code>! Cisco\nshow ip ospf neighbor\nshow ip bgp summary\nshow ip bgp 10.1.0.0/16\n\n# FortiGate\nget router info ospf neighbor\nget router info bgp summary\nget router info bgp network 10.1.0.0/16\n</code></pre>\n"
    }
   ],
   "quiz": [
    {
     "id": "dynamic-7symq2",
     "q": "OSPF neighbor kẹt ở EXSTART/EXCHANGE. Kiểm tra gì trước?",
     "a": [
      "MTU hai đầu",
      "Hostname hai đầu",
      "Local preference",
      "Default route"
     ],
     "why": "Hello nhỏ nên vẫn qua. Gói DBD bị từ chối khi MTU lệch."
    },
    {
     "id": "dynamic-9a6xnz",
     "q": "Hai router OSPF đang là DROTHER và hiện 2-WAY với nhau. Đây là?",
     "a": [
      "Trạng thái bình thường",
      "Lỗi MTU",
      "Lỗi area",
      "Lỗi authentication"
     ],
     "why": "DROTHER chỉ lên Full với DR và BDR."
    },
    {
     "id": "dynamic-c8nyaz",
     "q": "Muốn toàn AS đi ra Internet qua ISP1, chỉnh thuộc tính nào?",
     "a": [
      "Tăng local preference cho route nhận từ ISP1",
      "Tăng MED cho route nhận từ ISP1",
      "Prepend AS path khi quảng bá ra ISP1",
      "Đổi BGP router ID"
     ],
     "why": "Local preference được chia sẻ trong toàn AS và cao hơn thắng."
    },
    {
     "id": "dynamic-sxh2lj",
     "q": "BGP neighbor kẹt ở trạng thái Active. Nghĩa là?",
     "a": [
      "Không dựng được phiên TCP 179",
      "Phiên đang chạy tốt",
      "Đang tính best path",
      "Đã đầy bảng route"
     ],
     "why": "Active nghĩa là đang cố kết nối. Chạy tốt là Established."
    },
    {
     "id": "dynamic-1p0yp4f",
     "q": "Vì sao iBGP cần full mesh hoặc route reflector?",
     "a": [
      "Route học từ iBGP không được quảng bá lại cho iBGP khác",
      "iBGP không dùng TCP",
      "Để giảm AD",
      "Vì iBGP không hỗ trợ MED"
     ],
     "why": "Đây là cơ chế chống loop trong AS, vì AS path không đổi bên trong."
    },
    {
     "id": "dynamic-25knri",
     "q": "OSPF có route intra-area cost 100 và inter-area cost 10 tới cùng prefix. Chọn đường nào?",
     "a": [
      "Intra-area cost 100",
      "Inter-area cost 10",
      "Chia tải",
      "Đường có router ID cao"
     ],
     "why": "Loại route được xét trước cost."
    },
    {
     "id": "dynamic-1jnhdzl",
     "q": "AS path prepend dùng để làm gì?",
     "a": [
      "Làm đường đó kém hấp dẫn với traffic đi vào",
      "Tăng tốc hội tụ",
      "Ép traffic đi ra theo đường đó",
      "Mã hoá AS path"
     ],
     "why": "AS path dài hơn thì bên ngoài ít chọn hơn."
    },
    {
     "id": "dynamic-yvmuiw",
     "q": "Link 1G và 10G cùng có OSPF cost 1 trên Cisco IOS. Cách xử lý?",
     "a": [
      "Tăng auto-cost reference-bandwidth trên mọi router",
      "Đổi area",
      "Đổi router ID",
      "Tắt ECMP"
     ],
     "why": "Reference mặc định 100 Mbps quá nhỏ, trong khi cost tối thiểu là 1."
    }
   ]
  },
  {
   "id": "acl",
   "level": 1,
   "port": "ACL",
   "title": "ACL",
   "summary": "Đọc từ trên xuống, khớp dòng đầu là dừng, cuối cùng luôn có deny ẩn.",
   "labs": [
    "acl"
   ],
   "file": "05-acl.md",
   "lessons": [
    {
     "h": "Ba luật bất biến",
     "html": "<ol>\n<li>Xét <strong>từ trên xuống</strong>, khớp dòng đầu tiên thì dừng.</li>\n<li>Cuối ACL luôn có <strong>implicit deny</strong> không hiện ra. Ngoại lệ trên IOS: gắn lên interface một ACL <strong>chưa được tạo</strong> thì mọi gói đều qua (<a href=\"https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/16-11/configuration_guide/sec/b_1611_sec_9300_cg/configuring_ipv4_acls.html\">Cisco: IPv4 ACLs</a>). Vừa gõ dòng đầu tiên cho ACL đó là implicit deny có hiệu lực ngay, nên viết xong ACL rồi mới gắn.</li>\n<li>Mỗi interface, mỗi chiều, mỗi giao thức (IPv4/IPv6) thường chỉ gắn được <strong>một</strong> ACL.</li>\n</ol>\n<p>Vì vậy: dòng cụ thể đặt trên, dòng tổng quát đặt dưới.</p>\n<p>Nguồn: <a href=\"https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/sec_data_acl/configuration/15-mt/sec-data-acl-15-mt-book/sec-access-list-ov.html\">Cisco: IP Access List Overview</a></p>\n"
    },
    {
     "h": "Standard và extended",
     "html": "<table>\n<thead>\n<tr>\n<th>Loại</th>\n<th>Số</th>\n<th>Lọc theo</th>\n<th>Đặt ở</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>Standard</td>\n<td>1–99, 1300–1999</td>\n<td>Source IP</td>\n<td>Gần đích</td>\n</tr>\n<tr>\n<td>Extended</td>\n<td>100–199, 2000–2699</td>\n<td>Source, đích, protocol, port</td>\n<td>Gần nguồn</td>\n</tr>\n</tbody></table>\n<p>Standard đặt gần nguồn sẽ chặn luôn mọi đích khác, vì nó không nhìn destination.</p>\n<p>Nguồn: <a href=\"https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/sec_data_acl/configuration/15-mt/sec-data-acl-15-mt-book/sec-access-list-ov.html\">Cisco: IP Access List Overview</a>, <a href=\"https://community.cisco.com/t5/networking-knowledge-base/cisco-access-control-lists-acl/ta-p/4182349\">Cisco Community: vị trí đặt ACL</a></p>\n"
    },
    {
     "h": "Viết và gắn",
     "html": "<pre><code>ip access-list extended USERS-IN\n 10 permit udp any any eq 67\n 20 permit udp 10.0.10.0 0.0.0.255 host 10.0.99.53 eq 53\n 30 deny   ip 10.0.10.0 0.0.0.255 10.0.20.0 0.0.0.255\n 40 permit ip 10.0.10.0 0.0.0.255 any\n!\ninterface Vlan10\n ip access-group USERS-IN in\n\nshow access-lists USERS-IN     ! xem số lần khớp từng dòng\n</code></pre>\n<p><strong>in</strong> là gói đi <em>vào</em> interface, nhìn từ phía router. Traffic từ user VLAN 10 đi lên là <strong>in</strong> trên Vlan10.</p>\n"
    },
    {
     "h": "Stateless: nhớ chiều về",
     "html": "<p>ACL thường không nhớ session. Chặn chiều vào từ Internet thì phải mở cho gói trả lời, ví dụ <code>permit tcp any any established</code> (khớp cờ ACK hoặc RST).</p>\n<p>FortiGate là <strong>stateful</strong>: chỉ cần policy cho chiều khởi tạo, chiều về đi theo session.</p>\n<div data-fig=\"acl-chieu-ve\"></div>\n\n<p>Nguồn: <a href=\"https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-16/configuration_guide/sec/b_1716_sec_9300_cg/configuring_ipv4_acls.html\">Cisco: IPv4 ACLs, từ khoá established</a>, <a href=\"https://nvlpubs.nist.gov/nistpubs/legacy/sp/nistspecialpublication800-41r1.pdf\">NIST SP 800-41</a></p>\n<p>ACL còn dùng để <strong>chọn</strong> traffic cho NAT, PBR, VPN, route-map. Khi đó &quot;deny&quot; nghĩa là &quot;không chọn&quot;, không phải &quot;chặn gói&quot;.</p>\n"
    },
    {
     "h": "Sửa ACL trên máy đang chạy thật",
     "html": "<ul>\n<li>Cho phép IP quản trị của mình trước tiên.</li>\n<li>Trên IOS, gõ <code>reload in 10</code> trước khi gắn, ổn thì <code>reload cancel</code>. Đừng lưu cấu hình trước khi chắc chắn.</li>\n<li>Dùng named ACL có sequence number để chèn dòng, không phải xoá làm lại.</li>\n</ul>\n<p>Nguồn: <a href=\"https://www.cisco.com/E-Learning/bulk/public/tac/cim/cib/using_cisco_ios_software/cmdrefs/reload.htm\">Cisco: lệnh reload</a></p>\n"
    }
   ],
   "quiz": [
    {
     "id": "acl-1clmul8",
     "q": "ACL chỉ có một dòng &quot;deny ip host 10.0.0.5 any&quot;. Máy 10.0.0.6 đi qua được không?",
     "a": [
      "Không, bị implicit deny",
      "Có, vì chỉ chặn .5",
      "Có, nếu là TCP",
      "Tuỳ routing"
     ],
     "why": "Thiếu dòng permit ở cuối nên mọi thứ còn lại đều bị chặn."
    },
    {
     "id": "acl-1c159aw",
     "q": "Dòng 10: permit ip any any. Dòng 20: deny tcp any any eq 23. Telnet có bị chặn không?",
     "a": [
      "Không, dòng 10 khớp trước",
      "Có, deny luôn ưu tiên",
      "Có, vì cụ thể hơn",
      "Chỉ chặn chiều ra"
     ],
     "why": "First match thắng. Phải đưa dòng deny lên trên."
    },
    {
     "id": "acl-fp29se",
     "q": "Standard ACL nên đặt ở đâu?",
     "a": [
      "Gần đích",
      "Gần nguồn",
      "Ở router giữa",
      "Trên cả hai chiều"
     ],
     "why": "Nó chỉ xem source, đặt gần nguồn sẽ chặn quá tay."
    },
    {
     "id": "acl-1aty2a5",
     "q": "&quot;10.0.0.0 0.0.3.255&quot; khớp dải nào?",
     "a": [
      "10.0.0.0 đến 10.0.3.255",
      "10.0.0.0 đến 10.0.0.255",
      "10.0.3.0 đến 10.0.3.255",
      "10.0.0.0 đến 10.3.255.255"
     ],
     "why": "Wildcard 0.0.3.255 tương đương /22."
    },
    {
     "id": "acl-qbnr6a",
     "q": "Muốn lọc traffic của user VLAN 10 ngay khi họ đi lên router qua interface Vlan10, gắn ACL chiều nào?",
     "a": [
      "in",
      "out",
      "Cả hai đều như nhau",
      "Không gắn được trên SVI"
     ],
     "why": "Gói từ user đi vào router nên là in."
    },
    {
     "id": "acl-1gkze1c",
     "q": "Sau khi gắn ACL chỉ cho phép source 10.0.10.0/24, máy mới không xin được IP. Thiếu dòng nào?",
     "a": [
      "permit udp any any eq 67",
      "permit tcp any any eq 67",
      "permit udp any any eq 53",
      "permit icmp any any"
     ],
     "why": "DHCP client gửi UDP tới port 67 với source 0.0.0.0, nên dòng permit theo subnet không khớp."
    },
    {
     "id": "acl-1in1hug",
     "q": "Khác biệt lớn nhất giữa ACL thường và firewall policy trên FortiGate?",
     "a": [
      "ACL stateless, FortiGate theo dõi session",
      "ACL không lọc được port",
      "FortiGate không có implicit deny",
      "ACL xét từ dưới lên"
     ],
     "why": "FortiGate tự cho chiều về đi theo session đã tạo."
    },
    {
     "id": "acl-1d7uio3",
     "q": "Trong ACL dùng cho PBR, dòng &quot;deny&quot; có nghĩa gì?",
     "a": [
      "Không áp policy routing cho traffic đó",
      "Drop gói",
      "Gửi ICMP unreachable",
      "Ghi log rồi drop"
     ],
     "why": "ACL ở đây chỉ để chọn traffic. Gói không được chọn vẫn đi theo routing bình thường."
    }
   ]
  },
  {
   "id": "nat",
   "level": 1,
   "port": "NAT",
   "title": "NAT",
   "summary": "Ai đổi địa chỉ, đổi lúc nào, và chiều về tìm đường ra sao.",
   "labs": [
    "nat"
   ],
   "file": "06-nat.md",
   "lessons": [
    {
     "h": "Ba kiểu cần phân biệt",
     "html": "<ul>\n<li><strong>Static NAT</strong>: 1 private ↔ 1 public, hai chiều.</li>\n<li><strong>Dynamic NAT</strong>: lấy IP từ pool, hết pool thì máy sau không ra được.</li>\n<li><strong>PAT / overload</strong>: nhiều máy chung 1 IP public, phân biệt bằng source port.</li>\n</ul>\n<p><strong>SNAT</strong> đổi nguồn (user ra Internet). <strong>DNAT</strong> đổi đích (Internet vào server).</p>\n<div data-fig=\"nat-pat\"></div>\n\n<p>Nguồn: <a href=\"https://www.rfc-editor.org/rfc/rfc2663.html\">RFC 2663: thuật ngữ NAT</a>, <a href=\"https://www.rfc-editor.org/rfc/rfc3022.html\">RFC 3022: NAT truyền thống</a></p>\n"
    },
    {
     "h": "Cisco: bốn tên gọi",
     "html": "<ul>\n<li><strong>Inside local</strong>: IP thật của máy trong (10.0.1.20).</li>\n<li><strong>Inside global</strong>: IP của máy đó khi nhìn từ Internet (203.0.113.2).</li>\n<li><strong>Outside global</strong>: IP thật của máy ngoài.</li>\n<li><strong>Outside local</strong>: IP máy ngoài khi nhìn từ trong, thường trùng outside global.</li>\n</ul>\n<pre><code>interface Gi0/0\n ip nat inside\ninterface Gi0/1\n ip nat outside\naccess-list 1 permit 10.0.1.0 0.0.0.255\nip nat inside source list 1 interface Gi0/1 overload\nshow ip nat translations\n</code></pre>\n<p>Nguồn: <a href=\"https://www.cisco.com/c/en/us/support/docs/ip/network-address-translation-nat/13772-12.html\">Cisco: Configure NAT</a></p>\n"
    },
    {
     "h": "FortiGate: hai chỗ khác nhau",
     "html": "<ul>\n<li><strong>SNAT</strong> bật ngay trong firewall policy (<code>set nat enable</code>), dùng IP của interface ra hoặc IP Pool.</li>\n<li><strong>DNAT</strong> dùng object <strong>Virtual IP</strong>, rồi đặt VIP đó làm <strong>destination</strong> của policy wan → dmz.</li>\n</ul>\n<pre><code>config firewall vip\n  edit &quot;web-srv&quot;\n    set extip 203.0.113.2\n    set extintf &quot;wan1&quot;\n    set portforward enable\n    set extport 8443\n    set mappedip &quot;172.16.1.10&quot;\n    set mappedport 443\n  next\nend\n</code></pre>\n<p>Service trong policy phải là port <strong>sau</strong> khi đổi (443), vì DNAT chạy trước khi xét policy. Đây là cách làm mặc định, chưa bật Central NAT.</p>\n<p>Nguồn: <a href=\"https://community.fortinet.com/fortigate-3/when-using-port-forwarding-vip-policy-matches-the-port-after-nating-93273\">Fortinet: VIP đổi port thì policy khớp port sau khi NAT</a></p>\n"
    },
    {
     "h": "Hairpin NAT",
     "html": "<p>User trong LAN truy cập server nội bộ bằng IP public. Nếu client và server cùng subnet mà chỉ DNAT, server trả lời thẳng cho client bằng IP private, client không nhận ra và bỏ gói. Cần SNAT thêm, hoặc dùng split DNS cho gọn. FortiGate có tự SNAT trong trường hợp này hay không thì tài liệu Fortinet ghi khác nhau, nên thử trên đúng phiên bản đang dùng.</p>\n<div data-fig=\"nat-hairpin\"></div>\n\n<p>Nguồn: <a href=\"https://www.rfc-editor.org/rfc/rfc4787.html\">RFC 4787: mục 6, hairpinning</a></p>\n"
    }
   ],
   "quiz": [
    {
     "id": "nat-rfc0t5",
     "q": "PAT phân biệt các máy chung một IP public bằng gì?",
     "a": [
      "Source port",
      "VLAN tag",
      "MAC",
      "TTL"
     ],
     "why": "Mỗi session được gán một source port ở phía public."
    },
    {
     "id": "nat-1trhjmg",
     "q": "FortiGate VIP đổi 8443 thành 443. Service trong firewall policy chọn port nào?",
     "a": [
      "443",
      "8443",
      "Cả hai đều phải có",
      "Không cần chọn service"
     ],
     "why": "DNAT xảy ra trước policy nên policy thấy port đã đổi."
    },
    {
     "id": "nat-xv29fb",
     "q": "Trên FortiGate, VIP phải đặt ở trường nào của policy?",
     "a": [
      "Destination",
      "Source",
      "Service",
      "Schedule"
     ],
     "why": "VIP là DNAT, dùng làm destination address."
    },
    {
     "id": "nat-187ofla",
     "q": "Inside global là gì?",
     "a": [
      "IP đại diện cho máy trong khi nhìn từ Internet",
      "IP thật của máy trong",
      "IP của web server bên ngoài",
      "IP của DNS server"
     ],
     "why": "Inside: máy ở trong. Global: nhìn từ phía ngoài."
    },
    {
     "id": "nat-zmzi3q",
     "q": "User không ra được Internet. Sniffer thấy gói ra wan1 với source 10.0.1.20. Lỗi ở đâu?",
     "a": [
      "Policy chưa bật NAT",
      "Thiếu default route",
      "DNS hỏng",
      "Sai VLAN"
     ],
     "why": "Gói đã ra đúng cổng nhưng vẫn mang IP private, không có đường trả lời."
    },
    {
     "id": "nat-hsulcu",
     "q": "Client và server cùng subnet, client gọi server qua IP public, chỉ có DNAT. Vì sao hỏng?",
     "a": [
      "Server trả lời thẳng cho client bằng IP private",
      "Firewall không hỗ trợ DNAT",
      "Port bị trùng",
      "TTL hết hạn"
     ],
     "why": "Client chờ trả lời từ IP public. Cần SNAT thêm hoặc split DNS."
    }
   ]
  },
  {
   "id": "forti",
   "level": 1,
   "port": "FortiGate",
   "title": "FortiGate nền tảng",
   "summary": "Gói tin qua FortiGate phải vượt những chốt nào, và hỏng ở chốt nào thì log ra sao.",
   "labs": [
    "forti"
   ],
   "file": "07-fortigate.md",
   "lessons": [
    {
     "h": "Đường đi của gói đầu tiên",
     "html": "<p>Thuộc thứ tự này là dò được phần lớn sự cố:</p>\n<ol>\n<li>Vào interface</li>\n<li>DNAT (VIP)</li>\n<li>RPF check và routing</li>\n<li>Firewall policy</li>\n<li>Security profile</li>\n<li>SNAT</li>\n<li>Ra interface</li>\n</ol>\n<p>Gói đầu tạo <strong>session</strong>. Các gói sau khớp session thì đi theo session đó. Khi bạn sửa policy, mặc định FortiGate xét lại mọi session đang dùng policy đó. Nếu <code>firewall-session-dirty</code> đặt là <code>check-new</code> thì chỉ session mới theo cấu hình mới, session cũ vẫn chạy như trước.</p>\n<p>Thứ tự trên là bản rút gọn. Bản đầy đủ của Fortinet còn DoS policy, IPsec, NP offload...</p>\n<div data-fig=\"fgt-goi-dau\"></div>\n"
    },
    {
     "h": "Firewall policy",
     "html": "<ul>\n<li>Khớp theo: interface vào, interface ra, source (kèm user), destination, service, schedule.</li>\n<li>Xét từ trên xuống, dừng ở dòng đầu khớp (policy có VIP là ngoại lệ, xem mục Deny policy và VIP). Không khớp gì thì rơi vào <strong>implicit deny, policy 0</strong>.</li>\n<li><strong>Policy ID không phải thứ tự.</strong> Thứ tự là vị trí trong danh sách.</li>\n<li>Traffic tới <strong>chính FortiGate</strong> (GUI, SSH, ping, VPN) không đi qua firewall policy mà qua <strong>local-in policy</strong>, <code>allowaccess</code> và trusted host.</li>\n</ul>\n<pre><code>config firewall policy\n  edit 0\n    set name &quot;LAN-Internet&quot;\n    set srcintf &quot;lan&quot;\n    set dstintf &quot;wan1&quot;\n    set srcaddr &quot;LAN-NET&quot;\n    set dstaddr &quot;all&quot;\n    set action accept\n    set schedule &quot;always&quot;\n    set service &quot;HTTP&quot; &quot;HTTPS&quot; &quot;DNS&quot;\n    set nat enable\n    set logtraffic all\n  next\nend\n</code></pre>\n<p><code>edit 0</code> nghĩa là tạo mới với ID trống kế tiếp.</p>\n"
    },
    {
     "h": "RPF check (chống giả mạo nguồn)",
     "html": "<p>FortiGate kiểm tra có đường về source qua đúng interface gói đi vào hay không.</p>\n<ul>\n<li><strong>Feasible</strong> (mặc định): chỉ cần <strong>có một route active</strong> về source qua interface đó.</li>\n<li><strong>Strict</strong>: phải là đường về <strong>tốt nhất</strong>.</li>\n</ul>\n<p>Case hay gặp: hai đường WAN, wan2 đặt <strong>distance</strong> cao hơn nên route không active, mọi gói từ Internet vào wan2 bị drop. Cách sửa: cùng distance, khác <strong>priority</strong>.</p>\n<p>Nguồn: <a href=\"https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/139692/routing-concepts\">FortiOS 7.6: Routing concepts, Reverse path look-up</a></p>\n<div data-fig=\"fgt-vip-rpf\"></div>\n"
    },
    {
     "h": "Deny policy và VIP",
     "html": "<p>Policy deny với destination <code>all</code> có thể <strong>không chặn</strong> được traffic vào VIP, vì policy có VIP, hoặc có bật <code>match-vip</code>, được <strong>ưu tiên hơn</strong> các policy khác dù nằm thấp hơn trong danh sách. Bật <code>set match-vip enable</code> trong policy deny đó. Từ FortiOS 7.2.4, tuỳ chọn này bật sẵn cho policy deny <strong>tạo mới</strong>.</p>\n<p>Nguồn: <a href=\"https://docs.fortinet.com/document/fortigate/7.4.0/best-practices/862226/policies\">FortiOS: Best practices cho policy</a></p>\n"
    },
    {
     "h": "Security profile và SSL inspection",
     "html": "<ul>\n<li>Profile (AV, IPS, web filter, application control, DNS filter) chỉ chạy trên policy <strong>ACCEPT</strong>.</li>\n<li><strong>Certificate inspection</strong>: chỉ xem chứng chỉ và tên miền.</li>\n<li><strong>Deep inspection</strong>: giải mã, xem được nội dung, cần cài CA của FortiGate lên máy client. Thiếu nó thì AV gần như không thấy gì trong HTTPS.</li>\n<li><strong>Flow-based</strong>: quét khi gói đi qua, nhẹ hơn.</li>\n<li><strong>Proxy-based</strong>: giữ lại để dựng đủ nội dung, có thêm tính năng, tốn tài nguyên hơn.</li>\n</ul>\n"
    },
    {
     "h": "Bộ lệnh debug phải thuộc",
     "html": "<pre><code># 1. Gói có tới không, ra cổng nào\ndiagnose sniffer packet any &#39;host 8.8.8.8 and icmp&#39; 4 10\n\n# 2. Vì sao bị drop\ndiagnose debug reset\ndiagnose debug flow filter addr 8.8.8.8\ndiagnose debug flow show function-name enable\ndiagnose debug flow trace start 10\ndiagnose debug enable\n#   ...thử lại kết nối...\ndiagnose debug disable\n\n# 3. Session: LUÔN đặt filter trước khi clear\ndiagnose sys session filter src 10.0.1.20\ndiagnose sys session list\ndiagnose sys session clear\n</code></pre>\n<p><strong>Nguy hiểm:</strong> <code>session clear</code> không có filter sẽ xoá toàn bộ session, cả công ty rớt kết nối. Ngoài ra, session đã offload xuống chip NP có thể không hiện trên sniffer.</p>\n"
    },
    {
     "h": "VDOM và phiên bản",
     "html": "<ul>\n<li><strong>VDOM</strong>: chia một máy thành nhiều firewall ảo. Muốn hai VDOM nói chuyện thì cần VDOM link hoặc nối dây ngoài.</li>\n<li><strong>FortiOS 7.6.3</strong> bỏ SSL VPN tunnel mode, thay bằng IPsec. Cấu hình cũ <strong>không</strong> tự chuyển khi nâng cấp, phải migrate trước.</li>\n</ul>\n"
    }
   ],
   "quiz": [
    {
     "id": "forti-1lkbqc0",
     "q": "Debug flow báo &quot;Denied by forward policy check (policy 0)&quot;. Nghĩa là?",
     "a": [
      "Không policy nào khớp, rơi vào implicit deny",
      "Policy do admin tạo có ID 0 đang chặn",
      "Thiếu route",
      "RPF fail"
     ],
     "why": "Policy 0 là implicit deny. Kiểm tra interface vào/ra, source, destination, service."
    },
    {
     "id": "forti-6i65cy",
     "q": "Debug flow báo &quot;reverse path check fail, drop&quot;. Xem chỗ nào?",
     "a": [
      "Route về source qua interface gói đi vào",
      "Security profile",
      "NAT trong policy",
      "DNS"
     ],
     "why": "RPF cần có route active về source qua đúng interface đó."
    },
    {
     "id": "forti-72jsga",
     "q": "DNAT của VIP xảy ra lúc nào?",
     "a": [
      "Trước khi tra route và xét policy",
      "Sau khi xét policy",
      "Sau SNAT",
      "Chỉ ở gói trả lời"
     ],
     "why": "Vì thế route và policy đều nhìn thấy địa chỉ đã đổi."
    },
    {
     "id": "forti-16k913",
     "q": "Muốn giới hạn ai được SSH vào FortiGate, cấu hình ở đâu?",
     "a": [
      "Trusted host hoặc local-in policy",
      "Firewall policy lan → wan",
      "Static route",
      "Web filter"
     ],
     "why": "Traffic tới chính firewall không đi qua firewall policy."
    },
    {
     "id": "forti-1vddmww",
     "q": "wan2 có distance 20, wan1 distance 10. Ping từ Internet vào IP của wan2 không được. Cách sửa?",
     "a": [
      "Đặt cùng distance, cho wan2 số priority lớn hơn",
      "Tăng distance wan2 lên 30",
      "Bật NAT trên wan2",
      "Bật strict RPF"
     ],
     "why": "Route wan2 phải active thì RPF mới qua. Số priority lớn hơn nghĩa là kém ưu tiên, wan1 vẫn là đường chính."
    },
    {
     "id": "forti-3y84fs",
     "q": "Policy ID 50 nằm trên policy ID 3 trong danh sách. Cái nào được xét trước?",
     "a": [
      "ID 50",
      "ID 3",
      "ID nhỏ hơn luôn xét trước",
      "Xét đồng thời"
     ],
     "why": "Vị trí quyết định, ID chỉ là tên."
    },
    {
     "id": "forti-1eiejqa",
     "q": "AV profile đã bật nhưng không bắt được file độc tải qua HTTPS. Nguyên nhân hay gặp?",
     "a": [
      "Chỉ dùng certificate inspection",
      "Policy bật NAT",
      "Thiếu VDOM",
      "Sai route priority"
     ],
     "why": "Cần deep inspection mới thấy nội dung bên trong HTTPS."
    },
    {
     "id": "forti-1ow8yi6",
     "q": "Trước khi gõ &quot;diagnose sys session clear&quot; phải làm gì?",
     "a": [
      "Đặt session filter",
      "Tắt HA",
      "Xoá policy",
      "Khởi động lại"
     ],
     "why": "Không filter là xoá toàn bộ session đang chạy."
    },
    {
     "id": "forti-19vsgz2",
     "q": "&quot;iprope_in_check() check failed on policy 0, drop&quot; thường nghĩa là gì?",
     "a": [
      "FortiGate coi gói là gửi cho chính nó và không cho phép",
      "Policy lan → wan bị thiếu",
      "Route bị trùng",
      "IPS chặn"
     ],
     "why": "Đây là chốt local-in. Xem trusted host, allowaccess, hoặc VIP chưa được áp dụng."
    }
   ]
  },
  {
   "id": "pbr",
   "level": 2,
   "port": "PBR",
   "title": "Policy-based routing",
   "summary": "Chọn đường theo nguồn, port hoặc interface vào, thay vì chỉ theo đích.",
   "labs": [
    "pbr"
   ],
   "file": "08-pbr.md",
   "lessons": [
    {
     "h": "Khi nào cần PBR",
     "html": "<p>Routing thường chỉ nhìn <strong>đích</strong>. PBR nhìn thêm source, protocol, port, interface vào. Ví dụ: phòng kế toán đi ISP1, khách đi ISP2, backup đi đường rẻ.</p>\n<p>Đừng dùng PBR khi static route giải quyết được. PBR nằm ngoài bảng route nên người sau xem <code>show ip route</code> sẽ không hiểu vì sao gói đi lối khác.</p>\n"
    },
    {
     "h": "Cisco: route-map gắn vào interface vào",
     "html": "<pre><code>ip access-list extended PBR-KETOAN\n 10 deny   ip 10.0.1.0 0.0.0.255 10.0.0.0 0.255.255.255\n 20 permit ip 10.0.1.0 0.0.0.255 any\n!\nroute-map PBR permit 10\n match ip address PBR-KETOAN\n set ip next-hop 198.51.100.1\n!\ninterface Vlan10\n ip policy route-map PBR\n\nshow route-map PBR\nshow ip policy\n</code></pre>\n<ul>\n<li>Gắn ở interface gói <strong>đi vào</strong>.</li>\n<li>Không khớp dòng nào, hoặc khớp route-map <code>deny</code>: đi theo routing bình thường, <strong>không bị drop</strong>.</li>\n<li>Traffic do chính router sinh ra không bị ảnh hưởng. Muốn áp thì dùng <code>ip local policy route-map</code>.</li>\n<li>Phải loại đích nội bộ ra trước. Thiếu dòng <code>deny</code> đầu tiên thì traffic nội bộ cũng bị đẩy ra ISP.</li>\n</ul>\n"
    },
    {
     "h": "next-hop và default next-hop",
     "html": "<ul>\n<li><code>set ip next-hop</code>: PBR thắng, bỏ qua bảng route.</li>\n<li><code>set ip default next-hop</code>: có route cụ thể thì theo bảng route. Không có route cụ thể (chỉ còn default route) thì mới dùng PBR.</li>\n</ul>\n<p>Hỗ trợ tuỳ dòng máy. Hai ví dụ từ tài liệu Cisco:</p>\n<ul>\n<li>Catalyst 9500 (IOS XE 17.11, mục VRF-aware PBR) liệt kê <code>set ip default next-hop</code> trong phần hạn chế.</li>\n<li>Catalyst 2960-X (15.2(6)E) không hỗ trợ <code>set default next-hop</code>, và không hỗ trợ <strong>route-map</strong> đánh dấu <code>deny</code>. Đây là <code>route-map ... deny</code>, khác với dòng <code>deny</code> trong ACL như ví dụ trên.</li>\n</ul>\n<p>Tra tài liệu đúng model và đúng bản IOS trước khi làm.</p>\n<p>Nguồn: <a href=\"https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9500/software/release/17-11/configuration_guide/rtng/b_1711_rtng_9500_cg/configuring_vrf_aware_pbr.html\">Cisco: VRF-aware PBR trên Catalyst 9500</a>, <a href=\"https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst2960x/software/15_2_6_e/configuration_guide/b_1526e_consolidated_2960x_cg/b_1526e_consolidated_2960x_cg_chapter_01010000.html\">Cisco: PBR trên Catalyst 2960-X</a></p>\n<p>Next-hop chết mà router vẫn đẩy gói vào: dùng <code>set ip next-hop verify-availability</code> kèm track.</p>\n"
    },
    {
     "h": "FortiGate: thứ tự tra đường",
     "html": "<ol>\n<li>Policy route</li>\n<li>ISDB route</li>\n<li>SD-WAN rule</li>\n<li>Routing table (FIB)</li>\n</ol>\n<p>Ba loại đầu đều hiện trong <code>diagnose firewall proute list</code>. Khớp loại đứng trước thì không xét loại sau.</p>\n<div data-fig=\"pbr-hai-wan\"></div>\n\n<pre><code>config router policy\n  edit 1\n    set input-device &quot;lan&quot;\n    set src &quot;10.0.1.0/255.255.255.0&quot;\n    set dst &quot;10.0.0.0/255.0.0.0&quot;\n    set action deny            # GUI: Stop policy routing\n  next\n  edit 2\n    set input-device &quot;lan&quot;\n    set src &quot;10.0.1.0/255.255.255.0&quot;\n    set gateway 198.51.100.1\n    set output-device &quot;wan2&quot;\n  next\nend\n</code></pre>\n<ul>\n<li><strong>Stop policy routing</strong> (<code>deny</code> trong CLI) không chặn gói, chỉ trả gói về routing table. Theo lưu đồ của Fortinet, gói cũng bỏ qua luôn các SD-WAN rule (SD-WAN 7.0 Study Guide, tr. 108).</li>\n<li>Bỏ trống gateway hoặc interface ra thì FortiGate phải tìm route phù hợp trong bảng. Không có thì policy route coi như không khớp.</li>\n</ul>\n"
    },
    {
     "h": "Ba thứ hay quên sau khi đổi đường",
     "html": "<ol>\n<li><strong>Firewall policy</strong> cho cặp interface mới (lan → wan2). PBR chọn đường, không cấp quyền.</li>\n<li><strong>NAT</strong> trên policy mới.</li>\n<li><strong>Chiều về</strong>: gói trả lời có đi đúng đường không, tránh asymmetric routing.</li>\n</ol>\n"
    }
   ],
   "quiz": [
    {
     "id": "pbr-1vnqxz5",
     "q": "PBR trên Cisco được gắn vào interface nào?",
     "a": [
      "Interface gói đi vào",
      "Interface gói đi ra",
      "Loopback",
      "Interface nào cũng được"
     ],
     "why": "Quyết định đường đi diễn ra khi gói vào router."
    },
    {
     "id": "pbr-1g3n4ul",
     "q": "Gói không khớp dòng nào trong route-map của PBR. Điều gì xảy ra?",
     "a": [
      "Đi theo routing table bình thường",
      "Bị drop",
      "Bị gửi lại nguồn",
      "Đi theo next-hop cuối cùng"
     ],
     "why": "Không khớp PBR không có nghĩa là bị chặn như ACL lọc gói."
    },
    {
     "id": "pbr-d0zbyl",
     "q": "Thứ tự tra đường đúng trên FortiGate?",
     "a": [
      "Policy route → ISDB → SD-WAN rule → FIB",
      "FIB → policy route → SD-WAN rule → ISDB",
      "SD-WAN rule → policy route → ISDB → FIB",
      "ISDB → FIB → SD-WAN rule → policy route"
     ],
     "why": "Theo tài liệu FortiOS: policy route, ISDB route, SD-WAN rule, sau đó mới tới bảng route."
    },
    {
     "id": "pbr-1yv4pox",
     "q": "Vừa thêm policy route đẩy LAN ra wan2, user mất Internet. wan2 vẫn tốt. Kiểm tra gì trước?",
     "a": [
      "Có firewall policy lan → wan2 kèm NAT chưa",
      "OSPF area",
      "Serial number HA",
      "Native VLAN"
     ],
     "why": "PBR chỉ chọn đường. Thiếu policy thì bị implicit deny."
    },
    {
     "id": "pbr-b3z5zr",
     "q": "&quot;Stop policy routing&quot; trên FortiGate làm gì?",
     "a": [
      "Bỏ qua các policy route còn lại, quay về routing table",
      "Drop gói",
      "Tắt toàn bộ policy route",
      "Chặn interface"
     ],
     "why": "Dùng để loại traffic nội bộ khỏi các dòng PBR bên dưới."
    },
    {
     "id": "pbr-427bkj",
     "q": "Đích có route cụ thể vẫn theo bảng route, phần còn lại đi next-hop riêng. Dùng lệnh nào (nếu máy hỗ trợ)?",
     "a": [
      "set ip default next-hop",
      "set ip next-hop",
      "set interface Null0",
      "set metric"
     ],
     "why": "default next-hop chỉ có tác dụng khi không có route cụ thể."
    },
    {
     "id": "pbr-9xomu0",
     "q": "Ping từ chính router để kiểm tra PBR nhưng gói vẫn đi đường cũ. Vì sao?",
     "a": [
      "ip policy không áp cho gói do router sinh ra",
      "PBR cần reload",
      "ICMP không hỗ trợ PBR",
      "Thiếu OSPF"
     ],
     "why": "Cần ip local policy, hoặc ping từ một máy thật trong LAN."
    },
    {
     "id": "pbr-1wfn7il",
     "q": "Bật PBR xong, user không vào được file server nội bộ. Lỗi điển hình?",
     "a": [
      "Traffic nội bộ cũng bị đẩy ra ISP",
      "DNS cache",
      "PAT hết port",
      "STP chặn"
     ],
     "why": "Phải loại đích nội bộ ra trước, bằng deny trong ACL hoặc Stop policy routing."
    }
   ]
  },
  {
   "id": "vpn",
   "level": 2,
   "port": "IPsec",
   "title": "IPsec VPN",
   "summary": "Phase 1, Phase 2, route, policy: hỏng ở đâu thì sửa ở đó.",
   "labs": [
    "vpn"
   ],
   "file": "09-ipsec.md",
   "lessons": [
    {
     "h": "Hai phase",
     "html": "<ul>\n<li><strong>Phase 1 (IKE SA)</strong>: hai gateway xác thực nhau và dựng kênh điều khiển an toàn. Cần khớp: IKE version, encryption, hash, DH group, PSK hoặc certificate.</li>\n<li><strong>Phase 2 (IPsec SA)</strong>: kênh chở dữ liệu. Cần khớp: proposal, PFS, và <strong>selector đối xứng</strong>. IKEv2 có thể tự thu hẹp selector, nhưng đừng trông vào đó.</li>\n</ul>\n<p><strong>PFS lệch thì triệu chứng tuỳ IKE version:</strong></p>\n<ul>\n<li>IKEv1: Phase 2 không lên ngay từ đầu.</li>\n<li>IKEv2: tunnel vẫn lên và chạy bình thường, tới lần <strong>rekey</strong> mới rớt. Tunnel chập chờn đều đặn theo lifetime thì nghi chỗ này. Nếu khai nhiều selector, chỉ cặp đầu lên được.</li>\n</ul>\n<p>Nguồn: <a href=\"https://community.fortinet.com/fortigate-3/troubleshooting-tip-ikev2-ipsec-tunnel-flaps-at-every-ipsec-rekey-149843\">Fortinet: Tunnel IKEv2 rớt mỗi lần rekey</a></p>\n<p>Lifetime lệch thường không làm tunnel chết ngay, nhưng nên đặt giống nhau.</p>\n<div data-fig=\"ipsec-hai-phase\"></div>\n"
    },
    {
     "h": "Port và giao thức",
     "html": "<ul>\n<li>UDP <strong>500</strong>: IKE.</li>\n<li>UDP <strong>4500</strong>: khi có NAT ở giữa (NAT-T), ESP được bọc trong UDP.</li>\n<li>IP protocol <strong>50</strong>: ESP khi không có NAT.</li>\n</ul>\n"
    },
    {
     "h": "Route-based: tunnel là một interface",
     "html": "<p>Cách mặc định trên FortiGate. Tunnel up chưa đủ, cần thêm:</p>\n<ol>\n<li>Static route tới subnet bên kia, device là tunnel.</li>\n<li>Policy <strong>hai chiều</strong> lan ↔ tunnel nếu cả hai bên đều chủ động kết nối.</li>\n<li>Thường <strong>không</strong> bật NAT trên policy VPN.</li>\n<li>Nên thêm blackhole route cùng đích, distance 254, để lúc tunnel down traffic không rò ra default route.</li>\n</ol>\n"
    },
    {
     "h": "Debug",
     "html": "<pre><code># FortiGate\ndiagnose vpn ike gateway list\ndiagnose vpn tunnel list\ndiagnose debug application ike -1\ndiagnose debug enable\n\n! Cisco\nshow crypto ikev2 sa\nshow crypto ipsec sa      ! xem encaps / decaps\n</code></pre>\n<p>Đọc bộ đếm: <strong>encaps tăng, decaps đứng yên</strong> nghĩa là mình gửi được nhưng không nhận được. Hỏng ở đầu kia hoặc trên đường về.</p>\n<p>Ping được nhưng web, file bị treo: nghi MTU. Hạ MSS bằng <code>set tcp-mss-sender</code> và <code>set tcp-mss-receiver</code> trong policy FortiGate, hoặc <code>ip tcp adjust-mss</code> trên Cisco.</p>\n"
    }
   ],
   "quiz": [
    {
     "id": "vpn-1kk4v6e",
     "q": "Phase 1 up, Phase 2 down. Kiểm tra gì?",
     "a": [
      "Phase 2 proposal, PFS và selector",
      "Pre-shared key",
      "IKE version",
      "IP public của peer"
     ],
     "why": "Phase 1 đã xong nghĩa là PSK, IKE version và peer đều đúng. Riêng với IKEv2, PFS lệch chỉ lộ ra khi rekey hoặc ở cặp selector thứ hai trở đi."
    },
    {
     "id": "vpn-1isggwj",
     "q": "Có thiết bị NAT giữa hai gateway. IPsec chở ESP qua port nào?",
     "a": [
      "UDP 4500",
      "TCP 22",
      "UDP 53",
      "TCP 179"
     ],
     "why": "NAT-T bọc ESP trong UDP 4500."
    },
    {
     "id": "vpn-1nxzt91",
     "q": "Tunnel up, sniffer thấy gói tới subnet xa đi ra wan1. Thiếu gì?",
     "a": [
      "Route tới subnet xa qua tunnel",
      "PSK",
      "PFS",
      "Certificate"
     ],
     "why": "Không có route riêng nên gói theo default route."
    },
    {
     "id": "vpn-1qn324d",
     "q": "encaps tăng đều, decaps bằng 0. Kết luận?",
     "a": [
      "Gửi được nhưng không nhận được gói về",
      "PSK sai",
      "Đầu mình thiếu route đi",
      "Phase 1 down"
     ],
     "why": "Kiểm tra route và policy ở đầu kia."
    },
    {
     "id": "vpn-12b0jl2",
     "q": "Đầu A có local selector 10.0.1.0/24, remote 10.0.2.0/24. Đầu B phải là?",
     "a": [
      "Local 10.0.2.0/24, remote 10.0.1.0/24",
      "Giống hệt đầu A",
      "Local và remote đều là 10.0.1.0/24",
      "Local và remote đều là 10.0.2.0/24"
     ],
     "why": "Hai đầu là ảnh gương của nhau."
    },
    {
     "id": "vpn-13h6zgn",
     "q": "Qua VPN ping được nhưng mở trang web bị treo. Nghi gì trước?",
     "a": [
      "MTU/MSS",
      "PSK",
      "DH group",
      "Router ID"
     ],
     "why": "Header IPsec chiếm chỗ, gói lớn bị rơi trong khi ping nhỏ vẫn qua."
    }
   ]
  },
  {
   "id": "sdwan",
   "level": 2,
   "port": "SD-WAN",
   "title": "SD-WAN: chọn đường",
   "summary": "FortiGate đo chất lượng từng đường WAN và chọn đường cho traffic ra sao.",
   "labs": [
    "sdwan"
   ],
   "file": "10-sdwan.md",
   "lessons": [
    {
     "h": "SD-WAN là gì, gồm những mảnh nào",
     "html": "<p>SD-WAN là cách chọn đường ra theo <strong>chính sách</strong> trên nhiều kết nối WAN cùng lúc. Bản của Fortinet gọi là <strong>secure SD-WAN</strong> vì chạy ngay trên FortiOS, dùng chung IPsec, ADVPN, ISDB, traffic shaping, UTM với phần firewall.</p>\n<div data-fig=\"sdwan-underlay\"></div>\n\n<p>Một điều phải nhớ từ đầu: SD-WAN chỉ điều khiển chiều <strong>đi ra</strong>. Gói trả lời có thể về qua link khác.</p>\n<p>Các mảnh ghép:</p>\n<ol>\n<li><strong>Member</strong>: interface (hoặc tunnel) được đưa vào SD-WAN.</li>\n<li><strong>Zone</strong>: nhóm member, dùng trong firewall policy.</li>\n<li><strong>Performance SLA</strong>: đo trạng thái và chất lượng từng member. CLI gọi là <code>health-check</code>.</li>\n<li><strong>Rule</strong>: traffic nào dùng chiến lược chọn member nào. CLI gọi là <code>service</code>.</li>\n<li><strong>Route</strong> và <strong>firewall policy</strong>: SD-WAN chỉ chọn đường, không mở đường và không cho phép traffic.</li>\n</ol>\n<p>Toàn bộ cấu hình SD-WAN nằm dưới <code>config system sdwan</code>.</p>\n<p>Các tình huống dùng phổ biến:</p>\n<ul>\n<li><strong>DIA</strong> (direct internet access, còn gọi local breakout): mỗi site ra Internet trực tiếp qua nhiều đường ISP. Các đường ISP này gọi là <strong>underlay</strong>.</li>\n<li><strong>Site-to-site</strong>: các site nối nhau bằng tunnel IPsec chạy trên underlay (Internet, MPLS). Tunnel gọi là <strong>overlay</strong>. Thường là hub-and-spoke.</li>\n<li><strong>RIA</strong> (remote internet access): traffic Internet của spoke đi qua overlay về hub rồi mới ra ngoài. Dùng để kiểm tra tập trung ở hub, hoặc làm đường dự phòng cho DIA.</li>\n<li><strong>Cloud on-ramp</strong>: dựng overlay tới điểm gần nhất của nhà cung cấp cloud, hoặc tới một FortiGate VM trong cloud.</li>\n</ul>\n<p>Lợi ích chính: dùng nhiều đường Internet rẻ cho phần lớn traffic, để đường đắt như MPLS cho traffic quan trọng hoặc làm dự phòng.</p>\n<p>Nguồn: SD-WAN 7.0 Study Guide, tr. 6–15, 22.</p>\n"
    },
    {
     "h": "Member và zone",
     "html": "<p><strong>Member</strong> là interface có sẵn của FortiOS: cổng vật lý, VLAN, LAG, USB modem, FortiExtender hoặc tunnel IPsec. Tối đa 512 member mỗi VDOM.</p>\n<ul>\n<li>Muốn thêm interface làm member, phải gỡ mọi tham chiếu tới nó (policy, route, DHCP...) trước. Với cấu hình lớn, dùng <strong>Integrate Interface</strong> trên GUI: FortiGate tự thay tham chiếu bằng zone, chỗ nào không thay được thì để nguyên.</li>\n<li>Một member thuộc đúng một zone.</li>\n</ul>\n<p><strong>Zone</strong> là nhóm member cần cùng bộ policy. Hai zone có sẵn, không xoá được:</p>\n<ul>\n<li><code>virtual-wan-link</code>: nơi member mới rơi vào. Khi nâng cấp từ bản chưa có zone, mọi member cũng vào đây.</li>\n<li><code>SASE</code>: dành cho tích hợp với FortiSASE.</li>\n</ul>\n<p>Vì sao cần zone: firewall policy <strong>chỉ tham chiếu được zone, không tham chiếu member</strong>. Thường tách underlay và overlay thành hai zone: underlay bật NAT và kiểm tra chặt vì traffic rời hẳn khỏi công ty, overlay tắt NAT vì đầu kia còn kiểm tra tiếp. Muốn một member có policy riêng, đặt nó vào một zone riêng.</p>\n<p>Thông số của member:</p>\n<ul>\n<li><strong>Gateway</strong>: next hop của member, mỗi member một gateway. Đặt <code>0.0.0.0</code> với interface DHCP, PPPoE hoặc IPsec thì FortiGate tự lấy. Với IPsec, từ 7.0 FortiGate dùng <strong>tunnel ID</strong> (thường là địa chỉ <code>remote-gw</code> của phase 1) thay cho gateway.</li>\n<li><strong>Cost</strong>: mặc định 0. Là tie-breaker của chiến lược Lowest cost.</li>\n<li><strong>Priority</strong>: mặc định 0, số càng lớn càng kém ưu tiên. Chỉ là priority của các static route sinh ra từ zone. Đừng nhầm với &quot;thứ tự member trong rule&quot;, xem phần chiến lược.</li>\n<li><strong>Source</strong>: IP nguồn của gói probe. <code>0.0.0.0</code> nghĩa là dùng IP chính của interface. Cần đặt khi tunnel không có IP.</li>\n<li><strong>Status</strong>: tắt thì member bị loại khỏi SD-WAN.</li>\n</ul>\n<p>Nhiều lệnh diagnose và cấu hình gọi member bằng <strong>số thứ tự cấu hình (seq)</strong> chứ không bằng tên. Hãy biết seq của từng member trước khi debug.</p>\n<pre><code>diagnose sys sdwan member\ndiagnose sys sdwan zone\nshow full-configuration system sdwan\n</code></pre>\n<p>Lệnh cuối hiện cả giá trị mặc định, vì <code>show</code> thường chỉ in phần khác mặc định.</p>\n<p>Nguồn: SD-WAN 7.0 Study Guide, tr. 17, 21, 23, 67–73.</p>\n"
    },
    {
     "h": "Performance SLA: dò trạng thái và chất lượng",
     "html": "<p>Một performance SLA gồm hai thứ khác nhau, đừng gộp:</p>\n<ul>\n<li><strong>Health check</strong>: quyết định member <strong>alive hay dead</strong>, và đo packet loss, latency, jitter.</li>\n<li><strong>SLA target</strong>: ngưỡng tối thiểu để một member alive được xem là &quot;đạt&quot;. Chỉ rule dùng Lowest cost (SLA) hoặc Maximize bandwidth (SLA) mới cần. Một performance SLA có thể có nhiều target.</li>\n</ul>\n<p>Cấu hình performance SLA là tuỳ chọn, nhưng thiếu nó thì SD-WAN không có dữ liệu để chọn đường. FortiGate có sẵn vài entry đo tới dịch vụ quen thuộc (FortiGuard, Google Search, AWS).</p>\n<div data-fig=\"sdwan-probe\"></div>\n\n<p><strong>Ba kiểu dò (detection mode)</strong></p>\n<ul>\n<li><strong>Active</strong>: gửi probe định kỳ qua member tới tối đa hai server. Nên đặt hai server để lỗi của server không bị nhầm thành lỗi của link.</li>\n<li><strong>Passive</strong>: không probe, đo ngay trên traffic TCP thật đi qua member. Latency lấy từ RTT lúc bắt tay và đóng kết nối TCP, jitter và loss lấy từ header TCP. Đổi lại: <strong>passive không bao giờ phát hiện được member chết</strong>, member luôn là alive. Phải bật <code>passive-wan-health-measurement</code> trên firewall policy, và việc này tắt hardware offload của policy đó.</li>\n<li><strong>Prefer passive</strong>: dùng passive khi có traffic TCP. Sau 3 phút không thấy TCP thì chuyển sang probe active. Có TCP lại thì quay về passive ngay. Trạng thái alive/dead chỉ cập nhật trong lúc đang active. 3 phút là cố định, không đổi được.</li>\n</ul>\n<p>Có thêm <strong>per-application passive</strong>: bật <code>passive-measurement</code> trong rule để đo chất lượng theo từng ứng dụng mà rule chọn. Nếu rule có nhiều ứng dụng, FortiGate lấy trung bình.</p>\n<p><strong>Giá trị mặc định của active</strong></p>\n<ul>\n<li>Ban đầu mọi member đều alive.</li>\n<li>Probe gửi mỗi <strong>500 ms</strong>.</li>\n<li><strong>5 probe liên tiếp</strong> thất bại thì member thành dead.</li>\n<li>Đã dead thì cần <strong>5 probe liên tiếp</strong> thành công để alive lại.</li>\n<li><code>probe-timeout</code> 500 ms: quá thời gian này coi như mất gói.</li>\n<li>Latency và jitter tính trên <strong>30 probe gần nhất</strong> (<code>probe-count</code>). Packet loss luôn tính trên <strong>100 probe gần nhất</strong>.</li>\n<li>Tắt probe chỉ nên để troubleshoot: FortiGate giữ nguyên số đo cuối và không thấy thay đổi nào nữa.</li>\n</ul>\n<p><strong>Giao thức probe</strong></p>\n<ul>\n<li>Dùng chung: ping (ICMP), TCP echo và UDP echo (server nghe port 7, trả lại đúng dữ liệu), TWAMP (chính xác nhất, FortiGate làm client với port mặc định 862, tự làm server thì mặc định 8008), TCP connect (đo RTT SYN/SYN-ACK với <code>half-open</code>, hoặc FIN/FIN-ACK với <code>half-close</code>).</li>\n<li>Theo ứng dụng: HTTP (GET một đường dẫn, có thể kiểm chuỗi trong nội dung, phân biệt hoa thường), DNS (hỏi bản ghi A, mặc định hỏi <code>example.com</code>, có thể kiểm IP trả về), FTP (đăng nhập, có thể tải file).</li>\n<li>IPv6 không hỗ trợ TCP echo, HTTP và TWAMP.</li>\n<li>Danh sách trên theo FortiOS 7.0. Từ 7.4.1 có thêm HTTPS.</li>\n<li>Khi ISP chặn hoặc giới hạn ICMP, đổi sang giao thức khác ping.</li>\n</ul>\n<p><strong>Đạt SLA hay không</strong></p>\n<p><code>diagnose sys sdwan health-check status</code> có trường <code>sla_map</code> là một bitmask hex. Target cấu hình đầu tiên là bit 0, target thứ hai là bit 1, và cứ thế. Bit bằng 1 nghĩa là member đạt target đó. Ví dụ <code>0x6</code> là đạt target 2 và 3, trượt target 1. <code>0x0</code> có hai nghĩa: không đạt target nào, hoặc chưa cấu hình target nào. Hãy xem cấu hình để phân biệt.</p>\n<p><strong>Khi member chết</strong></p>\n<ul>\n<li>Bật <strong>Update Static Route</strong>: các static route trùng gateway của member chuyển sang inactive và biến mất khỏi routing table. Route active lại khi member alive.</li>\n<li>Bật <strong>Cascade Interfaces</strong> và chọn alert interface (thường là cổng LAN): tất cả member dead thì FortiGate hạ các alert interface xuống, còn có ít nhất một member alive thì giữ chúng lên. Mục đích là buộc thiết bị phía sau (VRRP, routing động) chuyển sang đường khác.</li>\n</ul>\n<p>FortiOS giữ số đo 10 phút gần nhất cho GUI và FortiManager vẽ đồ thị. Thiết lập <code>sla-fail-log-period</code> và <code>sla-pass-log-period</code> (mặc định 0, nghĩa là không ghi log) nếu muốn FortiAnalyzer có log SLA.</p>\n<p>Nguồn: SD-WAN 7.0 Study Guide, tr. 18, 50, 76–100.</p>\n"
    },
    {
     "h": "Routing: điều kiện để SD-WAN hoạt động",
     "html": "<p>SD-WAN rule thực chất là <strong>policy route</strong>. Năm nguyên tắc cần thuộc:</p>\n<ol>\n<li>Khi tạo rule, kernel tạo một policy route tương ứng.</li>\n<li><strong>Policy route thường thắng SD-WAN rule.</strong> Một policy route khớp quá rộng sẽ nuốt traffic đáng lẽ thuộc SD-WAN. Hãy thu hẹp tiêu chí.</li>\n<li>Tra route làm cho session mới và session <strong>dirty</strong> (xem phần session), cả chiều đi lẫn chiều về.</li>\n<li>Mặc định, rule bị <strong>bỏ qua</strong> nếu route tốt nhất tới đích không đi qua một member SD-WAN. Nếu đi qua member, thì member được chọn trong rule còn phải có route hợp lệ tới đích, không thì bị bỏ qua, xét member kế. Hết member thì bỏ qua cả rule.</li>\n<li><strong>Implicit rule chính là tra FIB thường.</strong> Nếu route tốt nhất là ECMP thì FortiGate chia tải.</li>\n</ol>\n<p><strong>Thứ tự tra đường</strong></p>\n<ol>\n<li>Policy route thường (ID từ 1 đến 65535).</li>\n<li>ISDB route.</li>\n<li>SD-WAN rule.</li>\n<li>Route cache rồi FIB. FIB là bảng routing nhìn từ kernel, gồm routing table cộng các mục hệ thống. Không khớp mục nào: drop và gửi ICMP net unreachable về nguồn.</li>\n</ol>\n<p>Theo lưu đồ của Fortinet, policy route có action <strong>Stop Policy Routing</strong> làm FortiGate nhảy thẳng tới route cache, nên các ISDB route và SD-WAN rule bên dưới cũng bị bỏ qua.</p>\n<p>Policy route action Forward Traffic còn phải qua bước kiểm FIB:</p>\n<ul>\n<li>Có cả interface ra và gateway: cần một route connected khớp cả hai.</li>\n<li>Chỉ có interface ra: cần một route bất kỳ tới đích đi qua interface đó. Gateway lấy từ route ấy.</li>\n<li>Chỉ có gateway: cần một route connected chứa gateway đó. Interface lấy từ route ấy.</li>\n<li>Không thoả: policy route bị bỏ qua.</li>\n</ul>\n<p><code>diagnose firewall proute list</code> in cả ba loại. ID <strong>không lớn hơn 65535</strong> là policy route thường. ID lớn hơn là ISDB route hoặc SD-WAN rule, và chỉ SD-WAN rule có trường <code>vwl_service</code> (ID và tên rule).</p>\n<p><strong>Static route cho SD-WAN</strong></p>\n<ul>\n<li>Static route có thể tham chiếu <strong>zone</strong>: FortiOS sinh một route cho mỗi member của zone, cùng distance nên thành <strong>ECMP</strong>. Không cần khai gateway vì lấy từ member. Theo tài liệu, distance mặc định của kiểu route này là 1.</li>\n<li>Cũng có thể tham chiếu <strong>từng member</strong> để kiểm soát chi tiết hơn. Kiểu này phải tự khai gateway nếu loại interface cần.</li>\n<li>Member priority (số lớn là kém ưu tiên) chỉ tác động lên route sinh từ zone. Route theo từng member dùng priority của chính route đó. Đặt priority lớn cho overlay thì traffic không khớp rule chỉ dùng underlay, overlay chỉ lên khi underlay chết.</li>\n<li>Đã có route tham chiếu zone tới một đích thì không thêm được route tham chiếu interface tới đúng đích đó (route trùng). Route chồng lấn nhưng khác prefix thì được.</li>\n<li>Interface DHCP hoặc PPPoE khi thành member thì các default route tự sinh của chúng bị gỡ khỏi routing table.</li>\n<li>Nên làm cho mỗi site biết <strong>mọi đường</strong> tới mọi đích mà SD-WAN cần chọn. Thiếu route thì SD-WAN chọn không được, dù member vẫn đạt SLA.</li>\n</ul>\n<p>Với health check active, FortiGate không dùng routing table cho probe. Nó thêm vào FIB một route tới server qua từng member, đánh dấu <code>proto=17</code>. Số này chỉ là nhãn riêng của Fortinet, không liên quan UDP.</p>\n<p>Nguồn: SD-WAN 7.0 Study Guide, tr. 104–117.</p>\n"
    },
    {
     "h": "Rule: khớp traffic, điều kiện dùng member và implicit rule",
     "html": "<p>Rule xét từ trên xuống, dừng ở dòng đầu khớp, giống firewall policy. Khác ở chỗ rule <strong>điều hướng</strong> chứ không cho phép: vẫn cần firewall policy cho traffic đó.</p>\n<p><strong>Tiêu chí khớp</strong></p>\n<ul>\n<li>Nguồn: IP, user, user group, và interface vào (chỉ có trên CLI, thiết lập <code>input-device</code>).</li>\n<li>Đích: IP, port, internet service (ISDB), BGP route tag.</li>\n<li>Ứng dụng, giao thức IP, ToS.</li>\n</ul>\n<p><strong>Quy trình tra rule</strong></p>\n<ol>\n<li>So gói với tiêu chí. Không khớp thì sang rule kế.</li>\n<li>Khớp, và nếu <code>default</code> và <code>gateway</code> đang tắt (mặc định): tra FIB cho IP đích. Interface của route tốt nhất không phải member SD-WAN thì bỏ qua rule này.</li>\n<li>Là member: duyệt danh sách interface ra (oif list) của rule từ trên xuống, lấy member <strong>acceptable</strong> đầu tiên. Acceptable là member đang alive và có route tới đích.</li>\n<li>Không có member nào acceptable: sang rule kế.</li>\n<li>Hết rule: dùng implicit rule.</li>\n</ol>\n<p>Hai cờ trong rule đổi hành vi này:</p>\n<ul>\n<li><code>default</code>: bỏ bước kiểm &quot;route tốt nhất có phải member không&quot;.</li>\n<li><code>gateway</code>: bỏ bước kiểm &quot;member có route tới đích không&quot;, dùng gateway đã khai hoặc đã dò được của member.</li>\n</ul>\n<p>Trường hợp cần cả hai: RIA mà default route chỉ nằm trên underlay (không phải member), còn overlay là member. Không bật <code>default</code> thì mọi rule bị bỏ qua. Bật <code>default</code> mà không bật <code>gateway</code> thì overlay không có route tới đích nên vẫn bị bỏ qua.</p>\n<div data-fig=\"sdwan-rule-lookup\"></div>\n\n<p><strong>Đích động</strong></p>\n<p>Đích tĩnh là address object. Đích động là internet service hoặc <strong>route tag</strong>. Với route tag: hub gắn community cho prefix khi quảng bá BGP, spoke dùng route map biến community đó thành tag, rule trỏ vào tag. Thêm subnet mới chỉ cần sửa trên hub. Rule dùng tag mà chưa có prefix nào mang tag đó thì bị disable vì không có đích. Sau khi sửa route map hay access list, phải soft reset BGP để thay đổi có hiệu lực.</p>\n<p><strong>Application steering</strong></p>\n<ul>\n<li>Cần bật application control trên firewall policy cho traffic đó. Ứng dụng con của TLS (ví dụ chat trong một mạng xã hội) cần thêm full SSL inspection, ứng dụng cha thì thường không.</li>\n<li>FortiGate phải nhận diện ứng dụng trước (giai đoạn học). Để nhanh hơn, nó giữ <strong>ISDB application cache</strong>: mỗi mục ghi bộ ba (IP đích, giao thức, port đích) tới ứng dụng và rule. Cache tối đa 512 mục, mỗi mục sống 8 giờ, đầy thì ghi đè mục cũ.</li>\n<li>Gói đầu của session vẫn luôn được gửi tới IPS. Nếu ứng dụng khác với dự đoán trong cache, session đi sai member một lúc rồi mới sang đúng. Session có SNAT thì mặc định không được tra lại sau khi nhận diện, nên giữ nguyên member cũ. Session mới cùng bộ ba sẽ đi đúng ngay.</li>\n</ul>\n<p><strong>Local-out</strong></p>\n<p>Traffic do chính FortiGate sinh ra (DNS hệ thống, FortiGuard, ping) mặc định tra FIB. Muốn dùng SD-WAN rule: đặt <code>interface-select-method sdwan</code> ở tính năng đó. Khi đó nguyên tắc route vẫn áp dụng, và địa chỉ nguồn của rule phải khớp IP FortiGate dùng, thường đặt <code>all</code>.</p>\n<p><strong>Implicit rule</strong></p>\n<p>Traffic không khớp rule nào đi theo FIB. Với route ECMP, FortiGate chia tải theo thuật toán đặt ở implicit rule:</p>\n<ul>\n<li><strong>Source IP</strong> (mặc định): cùng IP nguồn đi cùng member.</li>\n<li><strong>Sessions</strong> (<code>weight-based</code>): chia session theo weight.</li>\n<li><strong>Spillover</strong> (<code>usage-based</code>): dùng hết member đầu tới ngưỡng băng thông rồi mới sang member sau.</li>\n<li><strong>Source-Destination IP</strong>: cùng cặp IP nguồn và đích đi cùng member.</li>\n<li><strong>Volume</strong> (<code>measured-volume-based</code>): chia theo weight nhưng dựa trên số byte đã đo của từng member.</li>\n</ul>\n<p>Ví dụ weight 5 và 10: trong 15 session, 5 session sang member A và 10 sang B. Weight chỉ áp cho <strong>static</strong> ECMP. Route động thì chia đều. Băng thông thực tế không tỉ lệ với weight vì mỗi session nặng nhẹ khác nhau, và session đã gán không bị dời dù vượt ngưỡng spillover hay volume.</p>\n<p>Khi bật SD-WAN, <code>v4-ecmp-mode</code> bị ẩn, thay bằng <code>load-balance-mode</code> dưới <code>config system sdwan</code>. Weight và ngưỡng spillover được đặt ngay trên member.</p>\n<p>Nguồn: SD-WAN 7.0 Study Guide, tr. 143–152, 154–167, 332–340.</p>\n"
    },
    {
     "h": "Chiến lược chọn member",
     "html": "<p>Mỗi rule có danh sách member theo thứ tự cấu hình. <strong>Thứ tự này là priority của member trong rule</strong> (đừng nhầm với trường Priority của member ở phần trên). Từ danh sách đó FortiGate dựng ra <strong>oif list</strong> thay đổi theo thời gian. Member đứng đầu oif list mà acceptable là <strong>preferred member</strong>. Chỉ một chiến lược chia traffic ra nhiều member, còn lại luôn một member.</p>\n<p><strong>1. Manual</strong></p>\n<p>oif list theo thứ tự cấu hình, bỏ qua mọi số đo. Chỉ có một điều kiện: member phải alive. Member dead bị đẩy xuống cuối. Nên link đầu danh sách lossy 30% mà vẫn alive thì vẫn được chọn.</p>\n<p><strong>2. Best quality</strong></p>\n<ul>\n<li>Chọn theo một metric: latency (mặc định), jitter, packet loss, bandwidth vào, ra hoặc hai chiều, hoặc <code>custom-profile-1</code>. Latency, jitter, loss: càng thấp càng tốt. Bandwidth càng nhiều càng tốt. <code>custom-profile-1</code> là chỉ số tổng hợp (link quality index) tính từ latency, jitter, loss, bandwidth hai chiều theo weight bạn đặt, weight 0 là bỏ metric đó, chỉ số càng thấp càng tốt.</li>\n<li><strong>SLA target không được xét.</strong></li>\n<li><code>link-cost-threshold</code> là phần trăm, mặc định <strong>10</strong>, chỉ đặt được trên CLI. Nó cho member ưu tiên cao hơn một <strong>lợi thế</strong>: member thấp hơn phải thắng cả lợi thế này mới đứng lên trên. Mục đích là chống đổi link liên tục vì số đo dao động nhẹ, mỗi lần đổi là một lần tra lại session.</li>\n<li>Đặt <code>link-cost-threshold</code> bằng 0: so sánh thẳng, không lợi thế. Hai member bằng nhau thì priority quyết định.</li>\n<li>Cách tính lợi thế khác nhau theo metric. Với packet loss: loss của member thấp hơn được <strong>cộng thêm</strong> giá trị threshold, rồi mới so với loss của member ưu tiên cao hơn.</li>\n<li>Latency, jitter, <code>custom-profile-1</code>: số đo hiệu chỉnh của member ưu tiên cao = số đo thật ÷ (1 + threshold/100). Member thấp hơn vượt lên khi số đo của nó tốt hơn số hiệu chỉnh này.</li>\n<li>Lúc tụt lại xuống thì có hai trường hợp (tr. 176–178):<ul>\n<li>So với member <strong>ưu tiên cao nhất</strong>: tụt ngay khi số đo không còn tốt hơn số <strong>hiệu chỉnh</strong>. Member cao nhất được trả chỗ sớm.</li>\n<li>So với các member <strong>còn lại</strong>: chỉ tụt khi số đo không còn tốt hơn số đo <strong>thật</strong>, không tính lợi thế. Vì vậy chuyển về chậm hơn.</li>\n</ul>\n</li>\n<li><code>hold-down-time</code> (giây) cũng áp dụng cho chiến lược này.</li>\n</ul>\n<p><strong>3. Lowest cost (SLA)</strong></p>\n<p>Cần chọn một hoặc nhiều SLA target, mỗi target thuộc một performance SLA khác nhau. Xếp hạng:</p>\n<ol>\n<li>Số target mà member đạt, càng nhiều càng tốt.</li>\n<li>Cost, càng thấp càng tốt (mặc định 0).</li>\n<li>Thứ tự cấu hình trong rule.</li>\n</ol>\n<p>Hệ quả: nếu không member nào đạt target, danh sách vẫn được dựng theo cost rồi thứ tự. Member không đạt SLA không bị loại, chỉ bị xuống dưới. Chỉ một member được dùng.</p>\n<p><strong>4. Maximize bandwidth (SLA)</strong></p>\n<p>Member đạt <strong>nhiều target nhất</strong> đều là preferred. FortiGate chia session cho tất cả chúng bằng <code>hash-mode</code> (chỉ có trên CLI): <code>round-robin</code> (mặc định), <code>source-ip-based</code>, <code>source-dest-ip-based</code>, <code>inbandwidth</code>, <code>outbandwidth</code>, <code>bibandwidth</code>. Cost và thứ tự cấu hình <strong>không được xét</strong>. Nếu không member nào đạt target nào thì tất cả bằng nhau và đều được dùng.</p>\n<p><strong>Cài đặt bổ trợ</strong></p>\n<ul>\n<li><code>hold-down-time</code>: sau khi member hồi phục, đợi bấy nhiêu giây mới trả nó về vị trí cũ trong oif list. Mặc định 0 (không đợi). Chỉ tác động Lowest cost và Best quality. Tài liệu khuyến nghị tối thiểu 20 giây khi dùng Lowest cost với ADVPN. Chống link &quot;brownout&quot; (lên mà chất lượng chập chờn) làm session bị đổi qua lại.</li>\n<li><code>minimum-sla-meet-members</code> (mặc định 0, tức không xét): số member tối thiểu phải đạt ít nhất một target để rule còn hiệu lực. Ít hơn thì rule bị tắt và bỏ qua khi tra. Dùng cho Maximize bandwidth để chắc có đủ băng thông, nếu không để rule bên dưới (ví dụ chạy thêm đường đắt) lo.</li>\n<li><code>tie-break</code> (trong rule) và <code>service-sla-tie-break</code> (trong zone): quyết định tiêu chí phân thắng bại đầu tiên. Mặc định rule đặt <code>zone</code>, zone đặt <code>cfg-order</code> (thứ tự cấu hình), áp dụng cả với Manual. Đặt <code>fib-best-match</code> thì chỉ member có route cụ thể nhất tới đích mới là ứng viên. Nhờ vậy site đầu kia quảng bá route tốt hơn là đổi được member mà không phải sửa cấu hình ở đây. Nên đổi ở cấp rule để khỏi ảnh hưởng mọi rule dùng chung zone. Zone-level không áp dụng cho Maximize bandwidth.</li>\n<li>Băng thông tối đa để tính available bandwidth lấy từ <code>estimated-upstream-bandwidth</code> và <code>estimated-downstream-bandwidth</code> của interface, nếu trống thì dùng tốc độ vật lý (tunnel và VLAN dùng của interface cha). Bandwidth khả dụng cập nhật mỗi 10 giây.</li>\n</ul>\n<p>Nguồn: SD-WAN 7.0 Study Guide, tr. 169–200, 254, 341–346.</p>\n"
    }
   ],
   "quiz": [
    {
     "id": "sdwan-18mpcmq",
     "q": "Chiến lược Lowest cost (SLA) chọn link nào?",
     "a": [
      "Link rẻ nhất trong số đạt SLA",
      "Link rẻ nhất bất kể chất lượng",
      "Link có latency thấp nhất",
      "Link băng thông lớn nhất"
     ],
     "why": "SLA lọc trước, cost quyết định sau. Chính xác hơn: member đạt nhiều SLA target nhất đứng trên, cost là tie-breaker, rồi tới thứ tự cấu hình. Không member nào đạt thì vẫn xếp theo cost."
    },
    {
     "id": "sdwan-12ylhbt",
     "q": "Policy route và SD-WAN rule cùng khớp một traffic. Cái nào thắng?",
     "a": [
      "Policy route",
      "SD-WAN rule",
      "Chia tải",
      "Cái tạo trước"
     ],
     "why": "Policy route được tra trước SD-WAN rule. Khớp policy route thường (và qua kiểm FIB) thì SD-WAN rule không được xét."
    },
    {
     "id": "sdwan-tcmdw8",
     "q": "Lệnh nào cho biết từng link SD-WAN có đạt SLA không?",
     "a": [
      "diagnose sys sdwan health-check status",
      "get system ha status",
      "diagnose vpn tunnel list",
      "show vlan brief"
     ],
     "why": "Lệnh này in state alive/dead, latency, jitter, loss và <code>sla_map</code> cho biết target nào đang đạt."
    },
    {
     "id": "sdwan-d57kwr",
     "q": "Rule SD-WAN khớp traffic, nhưng route tốt nhất tới đích đi qua một interface không phải member. Mặc định chuyện gì xảy ra?",
     "a": [
      "Rule bị bỏ qua, traffic đi theo rule kế hoặc implicit rule",
      "Rule vẫn chạy và FortiGate tự thêm interface đó làm member",
      "Gói bị drop vì route và rule mâu thuẫn nhau",
      "Rule chạy nhưng bỏ qua phần kiểm tra SLA"
     ],
     "why": "Mặc định FortiGate chỉ để SD-WAN lo traffic mà route tốt nhất của nó đã đi qua member. Bật <code>default</code> trong rule để bỏ kiểm tra này."
    },
    {
     "id": "sdwan-1od797v",
     "q": "Health check active với giá trị mặc định: bao lâu gửi một probe, và cần bao nhiêu probe liên tiếp lỗi để coi member là dead?",
     "a": [
      "Mỗi 500 ms, 5 probe liên tiếp lỗi",
      "Mỗi 1 giây, 3 probe liên tiếp lỗi",
      "Mỗi 500 ms, 3 probe liên tiếp lỗi",
      "Mỗi 5 giây, 5 probe liên tiếp lỗi"
     ],
     "why": "Mặc định: interval 500 ms, 5 lần lỗi liên tiếp thì dead, 5 lần thành công liên tiếp thì alive lại."
    },
    {
     "id": "sdwan-yhwfn0",
     "q": "ISP phía sau modem WAN1 mất kết nối, nhưng cổng WAN1 vẫn up. Health check đặt <code>detect-mode passive</code>. Trạng thái member là gì?",
     "a": [
      "Vẫn alive, vì passive không phát hiện được member chết",
      "Thành dead sau 5 gói TCP lỗi liên tiếp",
      "Thành dead sau 3 phút không có traffic",
      "Tự chuyển sang active để dò"
     ],
     "why": "Passive chỉ đo trên traffic TCP thật nên member luôn alive. Nếu chính cổng WAN1 down thì khác: FortiGate thấy ngay. Muốn phát hiện link chết phải dùng active, hoặc prefer passive (chỉ dò trạng thái khi đang ở pha active)."
    },
    {
     "id": "sdwan-1ui7an0",
     "q": "Rule Best quality dùng packet loss, <code>link-cost-threshold</code> mặc định 10. Member ưu tiên cao A có loss 6%, member ưu tiên thấp B có loss 0%. Member nào đứng đầu?",
     "a": [
      "A, vì loss của B được cộng thêm 10 nên không thấp hơn 6",
      "B, vì loss 0% luôn tốt hơn",
      "B, vì A vượt ngưỡng 5%",
      "Hai member bằng nhau nên chia tải"
     ],
     "why": "Với packet loss, loss của member thấp hơn được cộng giá trị threshold (0 + 10 = 10) rồi so với loss của A (6). Chưa thấp hơn nên A vẫn đứng đầu. Đặt threshold 0 thì B thắng."
    },
    {
     "id": "sdwan-p15g1b",
     "q": "Rule Lowest cost (SLA): cả hai member đều alive nhưng không member nào đạt SLA target. Cost của A là 10, B là 5. Traffic đi đâu?",
     "a": [
      "B, vì danh sách vẫn xếp theo cost rồi tới thứ tự cấu hình",
      "A, vì không đạt SLA thì dùng member đầu danh sách",
      "Không đi đâu, rule bị bỏ qua vì không member nào đạt",
      "Chia đều cho A và B"
     ],
     "why": "Member không đạt SLA không bị loại, chỉ đứng dưới các member đạt. Khi không ai đạt thì cost, rồi thứ tự cấu hình quyết định."
    },
    {
     "id": "sdwan-6biugj",
     "q": "Chiến lược nào của SD-WAN rule là chiến lược duy nhất chia session cho nhiều member cùng lúc?",
     "a": [
      "Maximize bandwidth (SLA)",
      "Lowest cost (SLA)",
      "Best quality",
      "Manual"
     ],
     "why": "Maximize bandwidth dùng mọi member đạt nhiều SLA target nhất và chia session bằng hash-mode (mặc định round-robin). Ba chiến lược còn lại luôn chọn một member."
    },
    {
     "id": "sdwan-8w85kq",
     "q": "Một member có <code>sla_map=0x5</code>, rule có ba SLA target. Target nào đang đạt?",
     "a": [
      "Target 1 và 3",
      "Target 2 và 3",
      "Chỉ target 3",
      "Cả ba target"
     ],
     "why": "0x5 là nhị phân 101: bit 0 (target 1) và bit 2 (target 3) bằng 1, bit 1 (target 2) bằng 0."
    }
   ]
  },
  {
   "id": "sdwan-ops",
   "level": 2,
   "port": "SD-WAN 2",
   "title": "SD-WAN: vận hành",
   "summary": "Session khi đổi đường, overlay và ADVPN, shaping, và cách lần ra lỗi.",
   "labs": [],
   "file": "11-sdwan-ops.md",
   "lessons": [
    {
     "h": "Session khi đổi đường: failover và fail-back",
     "html": "<p>Session mới: FortiGate tra route và policy ở gói đầu chiều đi, tra route (không tra policy) ở gói đầu chiều về, rồi lưu kết quả vào session. Sau đó không tra lại nữa, trừ khi session bị đánh dấu <strong>dirty</strong>.</p>\n<p>Dirty xảy ra khi có thay đổi route, firewall policy hoặc interface ảnh hưởng tới session. Với SD-WAN việc này rất thường vì member chết hoặc chất lượng đổi làm FIB và policy route đổi. Quy trình tra lại mặc định cho session không SNAT:</p>\n<ol>\n<li>Nếu session đang offload xuống NPU, NPU chuyển gói kế tiếp mỗi chiều lên CPU.</li>\n<li>Chiều đi: tra route và policy. Chiều về: chỉ tra route.</li>\n<li>Cập nhật session, bỏ cờ dirty.</li>\n<li>Policy vẫn là accept thì cho đi. Nếu giờ là deny thì session bị đánh dấu block, gói bị drop, session nằm đó tới hết hạn.</li>\n</ol>\n<p><strong>Session có SNAT</strong></p>\n<ul>\n<li>Mặc định, khi route đổi mà route session đang dùng vẫn còn trong FIB thì session <strong>không</strong> bị dirty. Nó ở lại link cũ, và sẽ <strong>không fail-back</strong> khi link chính hồi phục.</li>\n<li>Chỉ khi route đó bị gỡ khỏi FIB thì session mới dirty và được tra lại.</li>\n<li>Bật <code>snat-route-change</code> để luôn tra lại session SNAT sau thay đổi route liên quan.</li>\n<li>Cẩn thận: nếu đường mới cho ra <strong>IP SNAT khác</strong>, FortiGate drop gói và xoá session. Ứng dụng TCP phải mở kết nối mới. Vì vậy chỉ nên bật khi đường mới dùng cùng IP SNAT, ví dụ cùng một <strong>IP pool</strong> gắn vào policy. Không có IP pool, IP SNAT là IP của member đang chọn và sẽ đổi theo link.</li>\n</ul>\n<p><strong>preserve-session-route</strong></p>\n<p>Đặt trên interface. Khi bật, session ở nguyên member đang dùng miễn là route nó dùng còn trong FIB. Session có cờ <code>route_preserve</code>. Rất hợp để giữ nguyên link, nhưng cũng là lý do hay gặp khi session không chịu quay về link chính. Route bị gỡ thì session vẫn dirty và tra lại.</p>\n<div data-fig=\"sdwan-failover-session\"></div>\n\n<p><strong>Chiều về và session bất đối xứng</strong></p>\n<ul>\n<li>Mặc định chiều về chỉ xét route qua đúng interface mà chiều đi đã vào, để giữ đối xứng. Hệ quả: chiều về không tự chuyển sang link tốt hơn.</li>\n<li>Dirty do đổi interface chiều về do CPU xử lý, không offload. Lưu lượng lớn có thể làm CPU cao.</li>\n<li><strong>Auxiliary session</strong> (tắt mặc định, bật theo VDOM) cho phép chiều về đi link khác và vẫn offload được: gói đối xứng khớp session chính, gói bất đối xứng khớp session phụ.</li>\n</ul>\n<p><strong>Session đi qua hai FortiGate khác nhau (dual-hub, ADVPN)</strong></p>\n<p>Spoke đổi từ hub 1 sang hub 2 giữa chừng. Hub 2 chưa có session, thấy gói TCP không phải SYN nên drop. Cách xử lý, đặt trên <strong>cả hai hub</strong>:</p>\n<ul>\n<li><code>tcp-session-without-syn</code>: cho nhận session TCP mà gói đầu không phải SYN, miễn có policy cho phép. Mặc định tắt. Phải bật ở cấp VDOM trước rồi mới ở policy.</li>\n<li>Tắt <code>anti-replay</code> trên policy (mặc định bật). Lý do: khi spoke quay lại hub 1, session cũ ở đó (timeout TCP established mặc định 3600 giây) vẫn còn nhưng số sequence đã lệch nên gói bị drop.</li>\n</ul>\n<p>Đổi lại hub không còn kiểm tra stateful cho TCP, nhưng spoke vẫn kiểm tra nên tài liệu coi là chấp nhận được.</p>\n<p><strong>Khi policy thay đổi</strong></p>\n<p>Mặc định (<code>firewall-session-dirty check-all</code>) mọi session dùng policy vừa sửa đều bị dirty và tra lại, có thể làm CPU cao nếu số session rất lớn. Đặt <code>check-new</code> để chỉ session mới bị kiểm theo cấu hình mới. Cấp policy chỉ có hiệu lực khi cấp VDOM đặt <code>check-policy-option</code>. Session theo <code>check-new</code> có cờ <code>persistent</code> và không có <code>may_dirty</code>.</p>\n<p>Nguồn: SD-WAN 7.0 Study Guide, tr. 119–139, 159, 162, 310–328.</p>\n"
    },
    {
     "h": "Overlay IPsec, BGP và ADVPN cùng SD-WAN",
     "html": "<p>IPsec là giao thức tunnel hay dùng nhất cho overlay. IKE (UDP 500) lo bắt tay, ESP (IP protocol 50) mang dữ liệu. Gặp NAT thì <strong>NAT-T</strong> chuyển sang UDP 4500.</p>\n<p><strong>Chọn IKE version</strong></p>\n<ul>\n<li>IKEv2 hỗ trợ <strong>network ID</strong>, cho phép nhiều tunnel giữa cùng một cặp địa chỉ gateway. Chỉ IKEv2 có. IKEv1 buộc mỗi tunnel phải khác cặp địa chỉ.</li>\n<li>Muốn cắt quyền một spoke mà không dùng chứng chỉ thì cần IKEv1 với XAuth. IKEv2 trên FortiOS chỉ pass-through EAP, nên thu hồi quyền chỉ qua chứng chỉ.</li>\n<li>Dùng ADVPN thì chọn IKEv2. Vì ADVPN thường đi cùng SD-WAN, IKEv2 là lựa chọn mặc định hợp lý.</li>\n</ul>\n<p><strong>Thiết kế hub-and-spoke mẫu</strong></p>\n<ul>\n<li>Hub làm dial-up server (type dynamic) riêng cho từng underlay, mỗi cái là một overlay điểm-nhiều-điểm. Spoke là static, nối vào tất cả overlay để có nhiều đường tới mọi subnet.</li>\n<li>Nên gom overlay theo ISP: cùng ISP thường có latency thấp hơn đi chéo ISP.</li>\n<li>Hub đặt <code>net-device</code> tắt (bắt buộc để đưa tunnel dynamic vào SD-WAN, và cũng tốt cho hiệu năng). Spoke đặt <code>net-device</code> bật nếu muốn ADVPN.</li>\n<li>IP của overlay cấp bằng mode-cfg, hoặc dùng tính năng exchange interface IP của FortiGate để đặt IP cố định (chỉ giữa hai FortiGate).</li>\n<li>Phase 2 để mở (selector rộng), vì SD-WAN, FIB và policy mới là nơi quyết định hướng đi.</li>\n<li>Hub nên dùng DPD kiểu on-demand để nhẹ tải.</li>\n<li>Một interface loopback trên hub làm server cho SLA của spoke.</li>\n<li>Routing: IBGP (giữ next hop, cần cho ADVPN) với hub làm <strong>route reflector</strong> để spoke nhận prefix của nhau, bật <code>ibgp-multipath</code> cho ECMP, dùng <code>neighbor-group</code> và <code>neighbor-range</code> để khỏi khai từng spoke, gắn <code>interface</code> và <code>update-source</code> để không có peering chéo overlay.</li>\n<li>SD-WAN cần thấy mọi đường, nên bật <strong>additional paths</strong> để hub quảng bá nhiều đường cho mỗi prefix. Mặc định BGP chỉ quảng bá một.</li>\n<li>Từ 7.0.1, routing table hiển thị gộp các route trùng prefix cho gọn. Dữ liệu vẫn đủ trong routing table database.</li>\n</ul>\n<p><strong>Hội tụ nhanh</strong></p>\n<ul>\n<li>BGP: giảm keepalive, hold, connect timer, advertisement interval. Bật link down failover để peering tụt ngay khi interface của nó xuống, mặc định phải đợi hold timer.</li>\n<li>DPD mặc định cần khoảng 80 giây phát hiện gateway chết (20 giây idle cộng 60 giây cho ba gói DPD không trả lời). Retry count 2 và interval 10 giây giảm còn khoảng 30 giây.</li>\n</ul>\n<p><strong>Overlay stickiness</strong></p>\n<p>Spoke-to-spoke mặc định đi qua hub, và hub có thể đẩy chéo sang overlay của ISP khác, làm tăng latency. Policy route giữ traffic trong cùng ISP chỉ là lựa chọn ưu tiên: không có route thì bị bỏ qua. Stickiness cũng giúp ADVPN không cố dựng shortcut qua underlay không với tới nhau (ví dụ Internet với MPLS). Với ADVPN 2.0, việc chọn cặp overlay cho shortcut do <code>transport-group</code> lo, xem bên dưới.</p>\n<div data-fig=\"advpn-shortcut\"></div>\n\n<p><strong>ADVPN 1.0</strong> (theo FortiOS 7.0)</p>\n<ul>\n<li>ADVPN (của Fortinet) cho spoke tự dựng tunnel trực tiếp, gọi là <strong>shortcut</strong>, giữa các spoke khi cần. Tunnel nối spoke với hub gọi là <strong>parent</strong>.</li>\n<li>Cần <code>auto-discovery-sender</code> trên overlay phía hub nối với spoke, <code>auto-discovery-receiver</code> trên spoke, <code>auto-discovery-forwarder</code> trên link giữa hai hub. Cần routing động (BGP, OSPF, RIPv2).</li>\n<li>Quy trình: hub phát hiện hai spoke nói chuyện, gửi <strong>shortcut offer</strong> cho spoke 1, spoke 1 gửi <strong>query</strong> qua hub tới spoke 2, spoke 2 gửi <strong>reply</strong> qua hub về. Sau đó hai spoke tự thương lượng IKE.</li>\n<li>Đưa <strong>parent</strong> vào SD-WAN. Khi shortcut lên, nó xuất hiện như sub-interface trong rule, được đưa lên đầu danh sách và FortiGate bắt đầu đo bằng ping tới IP overlay của spoke kia sau khoảng 10 giây. Vì vậy <strong>phải cho phép ping</strong> trên overlay, nếu không probe thất bại và shortcut bị coi là dead.</li>\n<li>Shortcut kế thừa lifetime của parent (thường vài giờ). Đặt idle timeout để hạ shortcut không dùng (traffic probe không tính). Mặc định shortcut <strong>không</strong> xuống theo parent: dùng <code>auto-discovery-shortcuts dependent</code> nếu muốn.</li>\n<li>Khi dual-hub mà parent xuống, shortcut cũ vẫn sống và chiếm cặp địa chỉ nên shortcut mới qua hub kia không dựng được. Đặt <strong>network ID</strong> khác nhau cho từng overlay để cả hai tồn tại.</li>\n<li>Security: spoke-to-spoke qua shortcut không đi qua hub nữa, nên kiểm tra phải làm ngay tại site.</li>\n</ul>\n<p><strong>ADVPN 2.0</strong> (từ FortiOS 7.4.2)</p>\n<ul>\n<li>Vì sao có: bản 1.0 dựng shortcut theo đúng overlay mà traffic đang đi. Nó không biết spoke kia còn link nào khác, link nào đang kém. Muốn giữ cùng underlay phải đặt policy route trên hub.</li>\n<li><strong>Edge discovery</strong>: gói shortcut reply mang thêm thông tin WAN của spoke kia, gồm IP, transport group, chất lượng link, cost và thứ tự member. Shortcut lên rồi thì hai bên cập nhật cho nhau mỗi 5 giây bằng UDP.</li>\n<li><strong>Path management</strong>: spoke khởi tạo tự tính cặp overlay tốt nhất <strong>cho từng rule SD-WAN</strong>, rồi bảo IKE dựng shortcut trên cặp đó.<ul>\n<li>Rule <strong>lowest cost (SLA)</strong>: cùng transport group, rồi đạt SLA, rồi cost thấp nhất, cuối cùng là thứ tự member.</li>\n<li>Rule <strong>best quality</strong>: cùng transport group, rồi chất lượng tốt nhất, cuối cùng là thứ tự member.</li>\n</ul>\n</li>\n<li><code>transport-group</code> (1 tới 255) đánh dấu loại đường, ví dụ Internet là 1, MPLS là 2. Chỉ các member cùng nhóm mới dựng shortcut với nhau.</li>\n<li>Link bên kia tụt khỏi SLA thì spoke tính lại và dựng shortcut mới trên cặp khác.</li>\n<li>Không còn phụ thuộc một kiểu thiết kế BGP cụ thể (route reflector, BGP per overlay, BGP on loopback). Spoke vẫn cần có route tới LAN của nhau.</li>\n<li>Hub không cần cấu hình riêng cho 2.0, nhưng vẫn phải bật ADVPN trên overlay và có policy cho traffic giữa các spoke như bản 1.0.</li>\n<li><strong>Mặc định tắt.</strong> Nâng lên 7.4.2 xong vẫn chạy kiểu 1.0 cho tới khi bật <code>advpn-select</code> trên từng zone. Nên nâng mọi thiết bị lên 7.4.2 trở lên trước khi chuyển. Hai bản chạy lẫn được.</li>\n<li>Chỉ hỗ trợ IPv4 (Administration Guide 7.6.4 vẫn ghi vậy).</li>\n<li>Từ 7.6.0: rule load balance có thể dùng nhiều shortcut cùng lúc, và có <code>shared-idle-timeout</code> để hạ chung các shortcut tới cùng một spoke khi hết traffic.</li>\n</ul>\n<pre><code>config system sdwan\n    config zone\n        edit &quot;overlay&quot;\n            set advpn-select enable\n            set advpn-health-check &quot;HUB&quot;\n        next\n    end\n    config members\n        edit 1\n            set interface &quot;H1_INET&quot;\n            set zone &quot;overlay&quot;\n            set transport-group 1\n        next\n        edit 2\n            set interface &quot;H1_MPLS&quot;\n            set zone &quot;overlay&quot;\n            set transport-group 2\n        next\n    end\nend\n</code></pre>\n<ul>\n<li>Đây là phần cấu hình trên spoke, lấy theo ví dụ của Fortinet. Health check <code>HUB</code> phải có sẵn. Chưa chạy thử trên thiết bị thật.</li>\n<li>Dùng cost để phân hạng link thì khai ở cả hai nơi: <code>cost</code> trên SD-WAN member và <code>link-cost</code> trên phase1-interface.</li>\n<li>Xem spoke đã chọn đường nào: <code>diagnose sys sdwan advpn-session</code>.</li>\n</ul>\n<p>Nguồn: <a href=\"https://docs.fortinet.com/document/fortigate/7.4.0/new-features/637049/advpn-2-0-edge-discovery-and-path-management-7-4-2\">Fortinet: ADVPN 2.0 edge discovery and path management</a>, <a href=\"https://docs.fortinet.com/document/fortigate/7.6.0/new-features/905667/advpn-2-0-enhancements\">Fortinet: ADVPN 2.0 enhancements 7.6.0</a>, <a href=\"https://docs.fortinet.com/document/fortigate/7.4.0/sd-wan-deployment-for-mssps/526334/advpn-2-0\">Fortinet: SD-WAN Deployment for MSSPs, ADVPN 2.0</a>, <a href=\"https://community.fortinet.com/fortigate-3/technical-tip-how-to-configure-advpn-v2-0-on-existing-advpn-v1-0-tunnels-196173\">Fortinet Community: chuyển từ ADVPN 1.0 sang 2.0</a></p>\n<p><strong>FEC và nhân bản gói</strong></p>\n<ul>\n<li><strong>FEC</strong> gửi thêm gói parity qua tunnel IPsec để bên nhận khôi phục gói mất. Chỉ chạy giữa hai FortiGate. Đổi lại tốn băng thông và tự tắt hardware offload cho traffic đó. Thông số: <code>fec-base</code>, <code>fec-redundant</code>, <code>fec-send-timeout</code>; chọn chiều bằng <code>fec-egress</code> và <code>fec-ingress</code>, và bật <code>fec</code> trên policy.</li>\n<li><strong>Packet duplication</strong> gửi bản sao y nguyên qua thêm member khác (bất kể loại). <code>duplication-max-num</code> là tổng số bản gồm cả bản gốc. Chế độ <code>force</code> luôn nhân bản. Chế độ <code>on-demand</code> chỉ nhân bản khi member ra không đạt target nào (hoặc không có target). Phía nhận bật <code>packet-de-duplication</code> để chỉ nhận bản đến đầu tiên.</li>\n</ul>\n<p>Nguồn: SD-WAN 7.0 Study Guide, tr. 204–257.</p>\n"
    },
    {
     "h": "Traffic shaping cơ bản",
     "html": "<ul>\n<li><strong>Policing</strong>: drop gói vượt giới hạn. <strong>Shaping</strong>: policing cộng chỉnh hàng đợi ưu tiên để đạt mức bảo đảm. <strong>Queuing</strong>: gửi theo thứ tự ưu tiên.</li>\n<li>Ba cách: shaper theo policy, per-IP, và shaping profile theo interface.</li>\n</ul>\n<p><strong>Shaper và traffic shaping policy</strong></p>\n<ul>\n<li><strong>Maximum bandwidth</strong>: vượt là drop. <strong>Guaranteed bandwidth</strong>: FortiGate cố đạt mức này bằng cách nâng ưu tiên hàng đợi của luồng khi nó chưa đạt, thay vì drop. Mức bảo đảm phải nhỏ hơn nhiều so với dung lượng interface, nếu không traffic khác bị trễ và rớt. Hai trang của tài liệu mô tả guaranteed hơi khác nhau (một trang nói chỉ drop sau khi vượt mức bảo đảm), nên đừng dựa vào guaranteed để tính chuyện drop.</li>\n<li><strong>Priority</strong> high, medium, low quyết định ai được trước khi tranh chấp.</li>\n<li>Shared shaper có hai chế độ: chia chung cho mọi policy dùng shaper, hoặc áp riêng từng policy.</li>\n<li><strong>Per-IP shaper</strong>: giới hạn băng thông và số session đồng thời cho mỗi địa chỉ IP. Một IP cũng được đủ mức đó, mười IP thì tổng gấp mười.</li>\n<li><strong>Traffic shaping policy</strong> khớp traffic giống firewall policy (cả ứng dụng, nhóm ứng dụng, URL category) rồi chọn hành động: apply shaper, hoặc gán vào một class ID. Muốn theo ứng dụng, firewall policy phải bật application control (và web filter nếu theo URL category).</li>\n<li>Shaper chỉ tác động chiều gốc. Muốn chiều về, bật <strong>reverse shaper</strong>.</li>\n<li>Cơ chế là token bucket. Lúc bắt đầu có traffic, trong giây đầu tốc độ có thể lên tới 2 lần mức cấu hình rồi mới về mức cấu hình.</li>\n</ul>\n<p><strong>Shaping theo interface (hợp SD-WAN)</strong></p>\n<p>Mỗi member có tốc độ khác nhau, nên cấu hình theo <strong>phần trăm</strong> băng thông ra của interface:</p>\n<ol>\n<li>Phân loại traffic vào các class (class ID từ 2 đến 31, tối đa 30 class) bằng traffic shaping policy.</li>\n<li>Trong shaping profile, mỗi class có guaranteed %, maximum % và priority.</li>\n<li>Gán profile cho interface đã khai outbound bandwidth.</li>\n</ol>\n<p>Ví dụ: class 70% trên link 100 Mbps được bảo đảm 70 Mbps, trên link 80 Mbps được 56 Mbps.</p>\n<p>Cách chia: mọi class nhận phần bảo đảm trước, phần còn lại chia cho class priority cao hơn. Nếu nhiều class cùng priority thì chia phần còn lại theo tỉ lệ guaranteed % của chúng.</p>\n<p><strong>Debug</strong></p>\n<ul>\n<li>Cấu hình bằng Kbps nhưng lệnh debug hiển thị KBps.</li>\n<li>Debug flow: <code>exceeded shaper limit, drop</code> khi vượt maximum bandwidth của shaper chung hoặc per-IP. <code>Denied by quota check</code> khi một IP vượt số session đồng thời của per-IP shaper.</li>\n<li>Session table có hiện shaper đang áp và bộ đếm gói bị drop.</li>\n</ul>\n<p>Nguồn: SD-WAN 7.0 Study Guide, tr. 261–288.</p>\n"
    },
    {
     "h": "Quản lý tập trung: FortiManager và FortiAnalyzer",
     "html": "<ul>\n<li><strong>FortiManager</strong> giúp triển khai SD-WAN cho nhiều thiết bị: cấp SD-WAN template, CLI template, policy package; zero-touch provisioning; theo dõi trạng thái; lưu revision.</li>\n<li>Hai cách cấu hình: <strong>per-device</strong> (đặt riêng từng thiết bị, đối tượng lưu ở Device Manager nên không dùng lại được) và <strong>central management</strong> (template dùng chung, lưu trong object database của ADOM). Template hợp với nhiều site cùng cấu hình.</li>\n<li><strong>Meta field</strong>: biến có giá trị riêng cho từng thiết bị. Trong member của SD-WAN template, chỉ dùng được cho interface và gateway. Gõ <code>$</code> để chọn từ danh sách. Thiết lập khác (ví dụ source của probe) dùng CLI template tham chiếu meta field.</li>\n<li>Member SD-WAN không dùng normalized interface và phải gõ tên interface thật (hoặc meta field). Policy cho SD-WAN phải tham chiếu <strong>zone</strong>, không member. Còn phía bên kia của policy thường là normalized interface cần có mapping.</li>\n<li>Trước khi cài SD-WAN, gỡ mọi tham chiếu member ở policy, nếu không FortiManager không cài được.</li>\n<li><strong>VPN Manager</strong> (bật theo ADOM) dựng topology IPsec bằng community: full mesh, star, dial-up. Với SD-WAN phải <strong>tắt VPN Zone</strong> để tunnel không bị nhét vào interface zone (SD-WAN không nhận interface zone làm member). Với ADVPN: tắt Add Route trên hub, bật ADVPN và <code>net-device</code> ở spoke bằng script hoặc CLI template.</li>\n<li>SD-WAN Monitor trên FortiManager cần làm mới thủ công (hoặc đặt chu kỳ). Phần trăm sử dụng member tính dựa trên <code>estimated-upstream-bandwidth</code> và <code>estimated-downstream-bandwidth</code>.</li>\n<li><strong>FortiAnalyzer</strong> gom log từ các FortiGate. Trong log Forward Traffic, bật hai cột <strong>SD-WAN Rule Name</strong> và <strong>SD-WAN Quality</strong> (tắt mặc định) để biết session khớp rule nào, đi member nào và vì sao. Mục log riêng cho SD-WAN ghi các lần member đổi trạng thái. Một số biểu đồ FortiView cần log SLA, mà log này tắt mặc định, bật bằng <code>sla-fail-log-period</code> và <code>sla-pass-log-period</code>.</li>\n<li>Hai báo cáo có sẵn: <strong>Secure SD-WAN Assessment</strong> chạy trước khi triển khai để xem mẫu traffic hiện tại, <strong>Secure SD-WAN Report</strong> chạy sau để xem tình trạng.</li>\n</ul>\n<p>Nguồn: SD-WAN 7.0 Study Guide, tr. 33–63, 47–54.</p>\n"
    },
    {
     "h": "Lệnh debug và cách đọc",
     "html": "<pre><code>diagnose sys sdwan member\ndiagnose sys sdwan zone\ndiagnose sys sdwan health-check status\ndiagnose sys sdwan service\ndiagnose firewall proute list\ndiagnose sys sdwan sla-log\ndiagnose sys sdwan internet-service-app-ctrl-list\ndiagnose sys link-monitor interface\nget system session list\n</code></pre>\n<p>Cách đọc từng lệnh:</p>\n<ul>\n<li><strong><code>diagnose sys sdwan member</code></strong>: seq, gateway (cả gateway FortiGate tự dò), weight của từng member. Seq phải khớp số <code>edit</code> trong <code>config member</code>.</li>\n<li><strong><code>diagnose sys sdwan zone</code></strong>: zone nào chứa member nào. Dùng khi member không nhận route vì nằm sai zone: static route tham chiếu zone, mà member không ở trong zone thì FortiOS không sinh route cho member đó, và rule sẽ bỏ qua member ấy.</li>\n<li><strong><code>diagnose sys sdwan health-check status</code></strong>: theo từng performance SLA, mỗi member có state (alive hay dead), loss, latency, jitter và <code>sla_map</code>. Đọc <code>sla_map</code> theo bitmask ở phần SLA.</li>\n<li><strong><code>diagnose sys sdwan service</code></strong>: trạng thái từng rule: tiêu chí khớp, mode, và danh sách member từ <strong>trên xuống dưới</strong>, trên cùng là preferred. Có trường <code>sla(0x..)</code> cho biết target nào của rule được đạt. Với Best quality, đọc số metric (đã hiệu chỉnh) để hiểu vì sao member thấp hơn vẫn thua. Với <code>custom-profile-1</code>, dòng có link quality index.</li>\n<li><strong><code>diagnose firewall proute list</code></strong>: policy route dưới góc nhìn kernel. Phân loại bằng ID (tới 65535 là thường, trên 65535 có <code>vwl_service</code> là SD-WAN rule, không có là ISDB). Danh sách member đọc từ <strong>trái sang phải</strong>. Có hit count và lần khớp cuối, dùng để biết rule có thật sự được dùng không.</li>\n<li><strong>Debug flow</strong>: dòng báo khớp policy route cho ID. ID đó đối chiếu với <code>proute list</code>. Nếu khớp một policy route thường thì SD-WAN rule không bao giờ được xét.</li>\n<li><strong>Session</strong> (<code>get system session list</code>): <code>sdwan_mbr_seq</code> là member đang dùng, <code>sdwan_service_id</code> là rule (0 nghĩa là implicit rule, tức routing thường). Cờ <code>may_dirty</code>, <code>dirty</code>, <code>route_preserve</code>, <code>persistent</code> cho biết session có được tra lại hay không. <code>dev</code> là chỉ số interface, đổi ra tên bằng <code>diagnose netlink interface list</code>.</li>\n<li><strong><code>sla-log</code></strong>: số đo 10 phút gần nhất, cần tên performance SLA và seq member.</li>\n<li><strong>Link monitor</strong> (<code>diagnose sys link-monitor interface</code>): cùng dữ liệu health check, cộng băng thông đang dùng. Bản <code>link-monitor-passive</code> cho dữ liệu passive.</li>\n<li><strong>Internet service</strong>: <code>diagnose internet-service id-summary</code>, <code>id</code>, <code>info</code>, <code>match</code> cho biết dịch vụ ISDB và IP của nó. <code>info</code> và <code>match</code> là lệnh global, cần chỉ rõ VDOM.</li>\n<li><strong>Application cache</strong> (<code>diagnose sys sdwan internet-service-app-ctrl-list</code>): từng mục có ID ứng dụng, bộ ba, thời điểm tạo. Dùng <code>get application name status</code> để dịch ID sang tên.</li>\n<li><strong>Tunnel IPsec</strong>: <code>diagnose vpn tunnel list</code> để thấy tunnel ID dùng làm gateway.</li>\n</ul>\n<p>Trình tự khi traffic đi sai link:</p>\n<ol>\n<li>Debug flow: khớp policy route nào? ID thường hay ID của rule?</li>\n<li>Nếu không khớp rule: route tốt nhất tới đích có phải member không (<code>get router info routing-table details</code> rồi <code>diagnose sys sdwan zone</code>)?</li>\n<li><code>diagnose sys sdwan service</code>: member nào ở đầu, có alive, có đạt <code>sla</code>?</li>\n<li><code>health-check status</code>: dead hay alive, số đo hợp lý không? Passive thì nhớ là không bao giờ dead.</li>\n<li>Session: <code>sdwan_service_id</code>, cờ dirty, <code>route_preserve</code>, policy có SNAT không?</li>\n</ol>\n<p>Nguồn: SD-WAN 7.0 Study Guide, tr. 73, 93–95, 109–110, 146, 156–157, 160–161, 190–191, 284–288, 300–301.</p>\n"
    }
   ],
   "quiz": [
    {
     "id": "sdwan-ops-11il8ew",
     "q": "Session TCP có SNAT đang chạy qua WAN1. WAN1 chết, <code>snat-route-change</code> đã bật, policy không có IP pool, WAN2 có IP khác. Kết quả?",
     "a": [
      "Gói bị drop và session bị xoá, ứng dụng phải kết nối lại",
      "Session chuyển sang WAN2 mượt và giữ nguyên kết nối",
      "Session ở nguyên WAN1 cho tới khi hết hạn",
      "Session được nhân đôi trên cả hai link"
     ],
     "why": "Tra lại session cho ra IP SNAT mới nên FortiGate drop gói và xoá session. Gắn IP pool cố định vào policy để IP SNAT không đổi theo link."
    },
    {
     "id": "sdwan-ops-f3z0ma",
     "q": "Link chính đã hồi phục nhưng session cũ vẫn nằm trên link phụ. Session có cờ <code>route_preserve</code>. Thiết lập nào gây ra?",
     "a": [
      "<code>preserve-session-route</code> bật trên interface đang dùng",
      "<code>snat-route-change</code> đang tắt",
      "<code>hold-down-time</code> đặt quá thấp",
      "<code>anti-replay</code> đang bật trên policy"
     ],
     "why": "Cờ <code>route_preserve</code> do <code>preserve-session-route</code> ở cấp interface. Session ở lại member cũ miễn là route nó dùng còn trong FIB."
    },
    {
     "id": "sdwan-ops-r0qpya",
     "q": "Shortcut ADVPN vừa lên nhưng nhanh chóng bị coi là dead. Overlay trên spoke chưa mở ping. Vì sao ping lại quan trọng?",
     "a": [
      "SD-WAN đo shortcut bằng ping tới IP overlay của spoke bên kia",
      "ADVPN cần ping để dựng IKE phase 2",
      "Hub dùng ping để cấp địa chỉ mode-cfg",
      "Ping giữ shortcut khỏi bị idle timeout"
     ],
     "why": "Probe SLA của shortcut là ping, không có access ping thì probe thất bại và shortcut bị đánh dấu dead. Traffic probe cũng không được tính là traffic người dùng nên không ngăn idle timeout."
    },
    {
     "id": "sdwan-ops-208m6x",
     "q": "Shaper có maximum bandwidth 30 Mbps và guaranteed 10 Mbps. Traffic khớp policy lên tới 40 Mbps. Điều gì đúng?",
     "a": [
      "Phần vượt quá 30 Mbps bị drop",
      "Toàn bộ traffic bị drop tới khi về dưới 30 Mbps",
      "Shaper không làm gì vì chưa tắc nghẽn",
      "Phần vượt 30 Mbps được xếp hàng chờ, không bị drop"
     ],
     "why": "Maximum bandwidth là trần: vượt là drop (cơ chế token bucket). Guaranteed chỉ là mức FortiGate cố đạt bằng cách nâng ưu tiên hàng đợi, không phải trần."
    }
   ]
  },
  {
   "id": "ha",
   "level": 2,
   "port": "HA",
   "title": "HA trên FortiGate",
   "summary": "Máy nào làm primary, và điều gì xảy ra khi một máy chết.",
   "labs": [
    "ha"
   ],
   "file": "12-ha.md",
   "lessons": [
    {
     "h": "HA: bầu primary",
     "html": "<p>FGCP so lần lượt, dừng ở tiêu chí đầu tiên phân thắng bại:</p>\n<ul>\n<li><strong>Override tắt (mặc định)</strong>: monitored port → HA uptime → priority → serial.</li>\n<li><strong>Override bật</strong>: monitored port → priority → HA uptime → serial.</li>\n</ul>\n<p>Uptime chênh không quá <strong>5 phút</strong> thì coi như bằng nhau (mặc định 300 giây, chỉnh bằng <code>ha-uptime-diff-margin</code>). Chênh hơn thì máy chạy lâu hơn thắng. Đây là lý do đặt priority cao mà máy đó vẫn không làm primary. Máy khởi động lại hoặc rớt monitored port thì HA uptime về 0.</p>\n<div data-fig=\"ha-failover\"></div>\n"
    },
    {
     "h": "HA: điều cần nhớ khi vận hành",
     "html": "<ul>\n<li><strong>Active-passive</strong>: một máy chạy. <strong>Active-active</strong>: mặc định chỉ chia tải phần quét security profile kiểu proxy-based, không nhân đôi mọi thứ. Muốn chia mọi session TCP phải bật <code>load-balance-all</code>, mặc định tắt.</li>\n<li>Muốn giữ session TCP khi failover phải bật <code>session-pickup</code>.</li>\n<li>Hai máy phải cùng model và cùng firmware.</li>\n<li>Override và priority <strong>không đồng bộ</strong>, phải đặt riêng trên từng máy.</li>\n<li>Nên có ít nhất 2 heartbeat link. Mất hết heartbeat gây <strong>split-brain</strong>: cả hai cùng làm primary.</li>\n</ul>\n<pre><code>get system ha status\ndiagnose sys ha checksum cluster   # kiểm tra đồng bộ cấu hình\n</code></pre>\n<p>Nguồn: <a href=\"https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/996846/ha-primary-unit-selection-criteria\">FortiOS 7.6: HA primary unit selection criteria</a>, <a href=\"https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/849059/ha-heartbeat-interface\">FortiOS 7.6: HA heartbeat interface</a>, <a href=\"https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/955521/session-pickup\">FortiOS 7.6: Session pickup</a></p>\n"
    }
   ],
   "quiz": [
    {
     "id": "ha-qj0666",
     "q": "HA override tắt. FW-A priority 200 vừa khởi động, FW-B priority 100 đã chạy 30 ngày. Ai là primary?",
     "a": [
      "FW-B, vì HA uptime lâu hơn",
      "FW-A, vì priority cao hơn",
      "Cả hai",
      "Máy có serial cao hơn"
     ],
     "why": "Override tắt thì uptime xét trước priority."
    },
    {
     "id": "ha-1aq7ayj",
     "q": "Mất toàn bộ heartbeat link giữa hai máy HA thì sao?",
     "a": [
      "Split-brain, cả hai cùng làm primary",
      "Cả hai tắt",
      "Secondary tự khoá lại",
      "Không ảnh hưởng"
     ],
     "why": "Mỗi máy tưởng máy kia đã chết."
    },
    {
     "id": "ha-1h29ijv",
     "q": "HA failover xong, các phiên TCP đang chạy bị đứt. Thiếu gì?",
     "a": [
      "session-pickup",
      "override",
      "Priority cao hơn",
      "VDOM"
     ],
     "why": "Session chỉ được đồng bộ khi bật session-pickup."
    },
    {
     "id": "ha-17x7t5g",
     "q": "Bạn bật override và đặt priority 200 trên FW-A. Vì sao vẫn phải vào FW-B chỉnh riêng?",
     "a": [
      "Override và priority không đồng bộ giữa hai máy",
      "FW-B không nhận cấu hình khi đang là secondary",
      "HA chỉ đồng bộ firewall policy",
      "Hai máy phải có cùng priority"
     ],
     "why": "Phần lớn cấu hình được đồng bộ, nhưng override và priority là thiết lập riêng của từng máy."
    },
    {
     "id": "ha-ck1txx",
     "q": "Chuyển từ active-passive sang active-active để tăng gấp đôi throughput. Nhận định nào đúng?",
     "a": [
      "Không đúng, active-active chủ yếu chia tải phần quét security profile",
      "Đúng, mỗi máy xử lý một nửa traffic",
      "Đúng, nhưng chỉ khi tắt heartbeat",
      "Không đúng, vì active-active không có failover"
     ],
     "why": "Primary vẫn nhận traffic trước rồi mới chia phần cần quét. Muốn thêm throughput thì nên chọn model lớn hơn."
    }
   ]
  },
  {
   "id": "fmg",
   "level": 2,
   "port": "FMG",
   "title": "FortiManager: đồng bộ và install",
   "summary": "Quản lý nhiều FortiGate từ một chỗ, và đọc trạng thái để không ghi đè nhầm.",
   "labs": [
    "fmg"
   ],
   "file": "13-fortimanager.md",
   "lessons": [
    {
     "h": "FortiManager dùng để làm gì, khi nào đáng dùng",
     "html": "<p><strong>FortiManager (FMG)</strong> là máy chủ quản lý tập trung cho thiết bị Fortinet. Bạn sửa cấu hình và policy ở FMG, rồi FMG đẩy xuống các <strong>FortiGate</strong> (firewall của Fortinet). FMG cũng lưu lịch sử cấu hình của từng thiết bị.</p>\n<p>Tài liệu hãng nhắm FMG vào hai nhóm:</p>\n<ul>\n<li>Doanh nghiệp nhiều chi nhánh (retail, chuỗi cửa hàng): rất nhiều FortiGate nhỏ, có khi hàng trăm. Kỹ thuật viên nạp một cấu hình tối thiểu đủ để firewall liên lạc về FMG. Phần còn lại do trung tâm vận hành đẩy xuống.</li>\n<li>MSSP (nhà cung cấp dịch vụ bảo mật): mỗi khách hàng một vùng riêng, cần lưu revision và dọn object không còn dùng.</li>\n</ul>\n<p>Việc FMG làm được:</p>\n<ul>\n<li>Cấp phát firewall policy hàng loạt, đặt lịch đẩy thay đổi.</li>\n<li>Lưu <strong>revision history</strong>: mỗi lần cấu hình đổi đều có một bản, so sánh và quay lại được.</li>\n<li>Dựng IPsec VPN dạng mesh hoặc star.</li>\n<li>Làm máy chủ FortiGuard nội bộ để thiết bị tải signature từ FMG thay vì ra Internet.</li>\n<li>Nâng firmware theo lịch, chạy script, có JSON API cho portal hoặc tự động hoá.</li>\n</ul>\n<p><strong>FMG và FortiAnalyzer (FAZ)</strong> chạy trên cùng nền phần cứng và phần mềm. FMG cũng nhận log và làm báo cáo, nhưng có giới hạn tốc độ log và phải chia tài nguyên cho việc quản lý cấu hình. Log ít thì dùng FMG được. Log nhiều thì dùng FAZ riêng. FMG có thể hiển thị log lấy từ FAZ trong cùng giao diện, còn dữ liệu và cấu hình log vẫn nằm ở FAZ.</p>\n<p>Có thể kết luận gì cho công việc: nếu chỉ có 2–3 firewall và ít người sửa, FMG thêm một hệ thống phải vận hành. Nếu cần kiểm toán thay đổi, rollout theo lịch hoặc cùng một policy cho nhiều site thì FMG bắt đầu đáng tiền. Đây là nhận định của người viết bài này, không phải số liệu của hãng.</p>\n<p>Vì FMG giữ cấu hình của mọi firewall, nó phải đặt trong mạng riêng, sau một firewall, chỉ mở những cổng cần thiết. Quản trị qua HTTPS hoặc SSH, giới hạn bằng trusted host. Cổng quản lý mặc định là port1, địa chỉ 192.168.1.99/24, tài khoản <code>admin</code> mật khẩu trống. Đổi mật khẩu ngay lần đầu đăng nhập.</p>\n<p>Nguồn: FortiManager 7.2 Study Guide, tr. 7–8, 13–14, 21–24, 26, 32–33.</p>\n"
    },
    {
     "h": "Kiến trúc: FGFM, ba tầng dữ liệu",
     "html": "<p>FMG tổ chức dữ liệu thành ba tầng:</p>\n<ol>\n<li><strong>Tầng device manager</strong>: cấu hình cấp thiết bị (interface, route, DNS, HA, VDOM), revision history và trạng thái của từng FortiGate. Dữ liệu này nằm trong <strong>device database</strong>.</li>\n<li><strong>Tầng ADOM</strong>: <strong>policy package</strong> và một <strong>object database</strong> dùng chung cho cả ADOM (address, service, security profile). ADOM là nhóm thiết bị, giải thích ở mục sau.</li>\n<li><strong>Tầng global ADOM</strong>: object và policy dùng chung cho nhiều ADOM, gồm cả policy header và footer.</li>\n</ol>\n<p>Policy package là bộ chứa firewall policy. Policy tham chiếu object trong database của ADOM. Khi bạn install, FMG sao chép phần ADOM (policy và object) xuống device database, rồi mới đẩy xuống thiết bị. Vì vậy xem ở tầng thiết bị sẽ chưa thấy policy mới cho tới khi đã install.</p>\n<div data-fig=\"fmg-ba-tang\"></div>\n\n<p>Kênh nói chuyện giữa FMG và FortiGate là <strong>FGFM</strong> (FortiGate to FortiManager protocol):</p>\n<ul>\n<li>Chạy trên <strong>TCP 541</strong>, tiến trình <code>fgfmd</code> bên FortiGate và <code>fgfmsd</code> bên FMG.</li>\n<li>Tunnel dựng được từ phía nào cũng được, nên một trong hai bên đứng sau NAT theo cổng vẫn chạy.</li>\n<li>Lần đầu cần user và mật khẩu FortiGate. Sau đó FMG và FortiGate xác thực nhau bằng serial number.</li>\n<li>FortiGate gửi keepalive định kỳ. Trong keepalive có <strong>checksum</strong> cấu hình. FMG dùng checksum này để biết cấu hình thật có khác bản mới nhất mình lưu không.</li>\n<li>Hai tham số thời gian: <code>fgfm-sock-timeout</code> (thời gian socket im lặng tối đa) và <code>fgfm_keepalive_itvl</code> (chu kỳ keepalive). Im quá timeout thì tunnel sập và cả hai bên thử dựng lại.</li>\n<li>Trên FortiGate phải bật truy cập <strong>FMG-Access</strong> ở interface hướng về FMG.</li>\n<li>Offline mode trên FMG tắt FGFM. Restore backup cũng làm việc này tạm thời.</li>\n</ul>\n<p>Khi đẩy cấu hình, FMG gửi cả lệnh <code>set</code> (áp thay đổi) lẫn lệnh <code>unset</code> (để gỡ). FortiGate áp lệnh <code>set</code> chỉ trong bộ nhớ, rồi thử lại FGFM. Nếu tunnel không lên lại, sau 15 phút (cố định, không chỉnh được) nó chạy <code>unset</code>. Nếu <code>rollback-allow-reboot</code> bật trên FMG (mặc định tắt) mà tunnel vẫn chết, FortiGate khởi động lại để lấy cấu hình cũ từ file. Cơ chế này để khôi phục khi một thay đổi làm mất liên lạc với FMG. Tài liệu 7.6 vẫn ghi 900 giây, tức 15 phút (<a href=\"https://docs.fortinet.com/document/fortimanager/7.6.0/fortigate-fortimanager-communications-protocol-guide/679515/example\">FGFM: ví dụ rollback</a>).</p>\n<p>Nguồn: FortiManager 7.2 Study Guide, tr. 16–17, 91, 142, 280–281, 306.</p>\n"
    },
    {
     "h": "ADOM, workspace và khoá",
     "html": "<p><strong>ADOM</strong> (administrative domain) là một nhóm thiết bị có database riêng, dùng để chia quyền quản trị. ADOM tắt mặc định. Chỉ <code>admin</code> hoặc profile Super_User bật được, và bật xong bạn bị đăng xuất.</p>\n<p>Điểm cần nhớ:</p>\n<ul>\n<li><strong>Loại và phiên bản</strong>: ADOM FortiGate gắn với một phiên bản FortiOS. Phiên bản này quyết định cú pháp CLI và schema database. Không sửa trực tiếp được sau khi tạo, chỉ nâng lên bằng ADOM upgrade. Đừng đưa FortiGate phiên bản cao vào ADOM thấp.</li>\n<li><strong>Cách chia</strong>: ưu tiên loại thiết bị, rồi phiên bản firmware, sau đó mới tới vùng địa lý, khách hàng, người quản trị, production hay test.</li>\n<li><strong>Hai phiên bản trong một ADOM</strong> (ví dụ 7.0 và 7.2) là cách tạm khi đang nâng cấp, không phải trạng thái lâu dài. Nâng FMG không tự nâng ADOM.</li>\n<li><strong>Nâng ADOM</strong>: mỗi lần một phiên bản. Trước khi nâng, install hết thay đổi đang chờ cho đồng bộ. Sau khi nâng, chạy install preview để xem upgrade đã đổi gì. Nếu ADOM dùng object từ global ADOM thì nâng cả global ADOM cùng phiên bản, không thì mất cấu hình.</li>\n<li><strong>Chuyển thiết bị sang ADOM khác</strong>: policy và object không đi theo, phải chạy Import Policy lại. VPN Manager phải cấu hình lại. Hãng khuyên tránh, ưu tiên nâng ADOM tại chỗ.</li>\n<li><strong>Backup mode</strong>: ADOM chỉ đọc, dùng cho trường hợp mọi thay đổi vẫn làm trực tiếp trên firewall và FMG chỉ lưu revision. Không có device-level install.</li>\n<li><strong>Auto-Push-Policy</strong>: nếu bật, thiết bị offline sẽ được install policy package và device settings khi online lại.</li>\n</ul>\n<p><strong>Workspace mode</strong> chống hai người sửa cùng lúc. Mặc định tắt (<code>workspace-mode disabled</code>), nên hai admin sửa cùng thiết bị thì người lưu sau ghi đè người trước. Khi bật chế độ normal:</p>\n<ul>\n<li>ADOM ở trạng thái chỉ đọc cho tới khi bạn <strong>khoá</strong> ADOM, device hoặc policy package.</li>\n<li>Icon khoá: xám là chưa ai khoá, xanh là bạn đang giữ, đỏ là người khác đang giữ.</li>\n<li>Khoá ADOM tự gỡ các khoá device và policy package nhỏ hơn mà bạn đã giữ trong ADOM đó.</li>\n<li>Phải <strong>save</strong> thay đổi trước khi install.</li>\n<li>Khoá policy package cho phép hai người làm hai package khác nhau trong cùng ADOM. Khoá được cả từng policy riêng, trừ policy đang nằm trong policy block.</li>\n<li>Khoá nhả khi logout hoặc timeout. Nếu trình duyệt chết giữa chừng, ADOM vẫn khoá tới khi phiên hết hạn hoặc ai đó xoá phiên đó.</li>\n<li>Không khoá từng device được nếu ADOM ở device mode Advanced.</li>\n</ul>\n<p><strong>Workflow mode</strong> thêm một bước phê duyệt: người sửa tạo session, submit, và người trong approval group duyệt (approve, reject, discard, xem diff) rồi mới install được. Bật workflow đăng xuất mọi admin. Profile Super_Admin không đủ để duyệt, phải nằm trong approval group.</p>\n<p>Nguồn: FortiManager 7.2 Study Guide, tr. 49–55, 62–64, 70–74, 78–84, 239–247.</p>\n"
    },
    {
     "h": "Đăng ký thiết bị vào FMG",
     "html": "<p>Có hai hướng:</p>\n<ul>\n<li><strong>FMG đi tìm</strong>: trong Device Manager bấm Add Device. Chọn <em>Discover Device</em> nếu firewall đang online, hoặc <em>Add Model Device</em> nếu chưa có máy.</li>\n<li><strong>FortiGate tự gọi</strong>: bạn khai địa chỉ FMG trên FortiGate (mục central management). Thiết bị xuất hiện trong <strong>Unauthorized Devices</strong> của root ADOM. Admin kiểm tra rồi authorize, và có thể chọn ADOM khác root nếu ADOM đó cùng loại FortiGate.</li>\n</ul>\n<pre><code>config system central-management\n    set type fortimanager\n    set fmg 198.51.100.10\nend\n</code></pre>\n<p>Khi discover, mặc định FMG dùng đăng nhập OAuth qua cửa sổ trình duyệt. Nếu firewall sau NAT mà trình duyệt không tới được địa chỉ trong, hoặc FortiOS là 6.4 trở xuống, dùng <em>legacy device login</em> với user và mật khẩu có quyền đọc-ghi đầy đủ.</p>\n<p>Quá trình add gồm hai bước. <strong>Discovery</strong>: lấy thông tin tối thiểu (model, firmware, serial, HA mode). <strong>Adding</strong>: lấy toàn bộ cấu hình và lưu thành revision đầu tiên, gồm cả object không dùng. Sau đó chọn:</p>\n<ul>\n<li><strong>Import Now</strong>: chạy Import Policy wizard ngay, tạo một policy package mới và nạp object vào database của ADOM.</li>\n<li><strong>Import Later</strong>: chỉ nạp cấu hình cấp thiết bị. Policy và object phải import sau.</li>\n</ul>\n<p>Thiết bị qua đường unauthorized hoặc add-multiple không tự có policy package. Phải chạy Import Policy.</p>\n<p>Trong wizard:</p>\n<ul>\n<li><strong>Interface mapping</strong>: đặt tên chung cho interface (ví dụ port1 thành WAN). Tên phân biệt hoa thường: <code>WAN</code> và <code>wan</code> là hai interface khác nhau.</li>\n<li>Chọn import tất cả policy hay chỉ một số, tất cả object hay chỉ object được policy tham chiếu (mặc định: tất cả policy, chỉ object phụ thuộc).</li>\n<li><strong>Object conflict</strong>: cùng tên khác giá trị. Cột Use Value From: mặc định chọn giá trị của FortiGate. Chọn FortiManager thì lần install tới ghi giá trị của FMG xuống firewall.</li>\n<li>Cuối cùng tải <strong>import report</strong>. Báo cáo chỉ tải được ở trang cuối này.</li>\n</ul>\n<p><strong>Model device</strong> là thiết bị khai trước khi máy tới. Liên kết bằng serial number (bắt buộc với FortiGate) hoặc pre-shared key nếu khai nhiều máy. Firewall phải có địa chỉ FMG trong central management. Dùng pre-shared key thì còn phải chạy <strong>lệnh register trên CLI của FortiGate</strong>, kèm serial của FMG và key đó (tr. 131). Khi nó lên mạng, FMG tự nhận và bạn install cấu hình đã chuẩn bị. Device blueprint (7.2) gói trước firmware, device group, template và policy package cho từng model để onboarding nhanh.</p>\n<p>Về giấy phép: một cụm HA tính là một thiết bị, còn mỗi VDOM tính là một thiết bị. FMG xem cụm HA như một thiết bị, không kiểm tra HA có đồng bộ không. Cấu hình HA được đọc về nhưng không bị ghi đè khi install, và thay đổi HA không làm checksum đổi nên không gây out-of-sync.</p>\n<p>Nếu discover không thành, kiểm lần lượt: hai bên ping được nhau; offline mode đang tắt; cả hai chiều gói tin tới nơi (sniffer cả hai máy); user và mật khẩu đúng; FMG-Access bật ở interface hướng FMG; thiết bị đang nằm ở danh sách unauthorized; đồng hồ hai máy khớp.</p>\n<p>Nguồn: FortiManager 7.2 Study Guide, tr. 113–134, 137–138, 142–145.</p>\n"
    },
    {
     "h": "Các trạng thái: đọc đúng để biết phải làm gì",
     "html": "<p>FMG so sánh ba thứ với nhau: <strong>running config</strong> trên FortiGate, <strong>revision mới nhất</strong> FMG lưu cho thiết bị đó, và <strong>device database</strong> hay <strong>policy package</strong> trong FMG. Mỗi phép so sánh ra một trạng thái riêng. Đừng gộp chúng làm một.</p>\n<p><strong>Config Status</strong> (running config so với revision mới nhất):</p>\n<ul>\n<li><strong>Synchronized</strong>: bản revision mới nhất (do install, retrieve hay auto-update tạo ra) khớp với cấu hình đang chạy.</li>\n<li><strong>Out-of-Sync</strong>: không khớp, do ai đó sửa trực tiếp trên FortiGate mà FMG chưa lấy, hoặc do một lần install hỏng giữa chừng. Nên <strong>retrieve</strong>.</li>\n<li><strong>Conflict</strong>: vừa có sửa cục bộ chưa lấy về, vừa có sửa trên FMG. Cũng có thể là dấu hiệu install lỗi. Tuỳ thay đổi mà retrieve hoặc install.</li>\n<li><strong>Unknown</strong>: FMG không xác định được, vì thiết bị không liên lạc được, hoặc install lỗi một phần, hoặc đây là model device chưa có revision.</li>\n</ul>\n<p><strong>Device Settings Status</strong> (device database so với revision mới nhất):</p>\n<ul>\n<li><strong>Modified</strong>: bạn đã sửa cấu hình cấp thiết bị trên FMG, chưa install. Install xong thì về trạng thái đồng bộ.</li>\n<li><strong>Auto-Updated</strong>: thay đổi làm trực tiếp trên FortiGate và FMG đã tự lấy về database.</li>\n<li><strong>Modified (recent auto-updated)</strong>: FMG có thay đổi chưa install, và đồng thời FMG cũng vừa tự lấy một thay đổi cục bộ.</li>\n</ul>\n<p><strong>Policy Package Status</strong>:</p>\n<ul>\n<li><strong>Imported</strong>: package được import thành công cho thiết bị.</li>\n<li><strong>Synchronized</strong> (sau khi install hiện là Installed): policy và object khớp giữa FMG và thiết bị.</li>\n<li><strong>Never Installed</strong>: thiết bị chưa có package nào được import hay install.</li>\n<li><strong>Modified</strong>: bạn đã sửa package trên FMG, chưa đẩy.</li>\n<li><strong>Out-of-sync</strong>: package không còn khớp với cấu hình policy và object trong revision mới nhất, vì có sửa cục bộ hoặc một lần install hỏng giữa chừng. Cách xử lý của hãng: retrieve, rồi import policy.</li>\n<li><strong>Conflict</strong>: sửa policy cục bộ chưa import, và cũng sửa trên FMG. Import package hoặc install, tuỳ thay đổi nào cần giữ.</li>\n<li><strong>Unknown</strong>: FMG không xác định được. Tài liệu 7.6 nêu một ca hay gặp: cấu hình được retrieve về sau khi đã import hoặc install, ví dụ sau khi nâng FortiOS (<a href=\"https://docs.fortinet.com/document/fortimanager/7.6.0/administration-guide/641479/viewing-policy-package-status\">FortiManager 7.6: Policy package status</a>).</li>\n</ul>\n<p>Trạng thái policy package độc lập với Config Status. Bạn có thể thấy config đồng bộ mà package là Modified, nghĩa là chỉ policy cần đẩy.</p>\n<p>Trên CLI, <code>diagnose dvm device list</code> cho từng thiết bị hoặc VDOM: serial, IP kết nối, firmware, HA mode và trạng thái. Trường <code>db</code> cho biết device database có thay đổi chưa đẩy không (<code>modified</code> hoặc <code>not modified</code>). Trường <code>cond</code> là <code>pending</code> khi có thay đổi chờ và <code>OK</code> sau khi install. Cùng dòng đó có trạng thái policy package. Muốn kiểm tunnel dùng <code>diagnose fgfm session-list</code>.</p>\n<div data-fig=\"fmg-man-hinh\"></div>\n\n<p>Nguồn: FortiManager 7.2 Study Guide, tr. 155–160, 221–222.</p>\n"
    },
    {
     "h": "Luồng install và khi có người sửa tại chỗ",
     "html": "<p>Sửa trong Device Manager hoặc Policy &amp; Objects chưa tác động lên firewall. Chỉ khi install mới đổi.</p>\n<p>Luồng chuẩn:</p>\n<ol>\n<li>Sửa trên FMG (và save nếu workspace bật).</li>\n<li>Mở <strong>Install Wizard</strong>. Chọn <em>Install Device Settings (only)</em> để đẩy cấu hình cấp thiết bị, hoặc <em>Install Policy Package &amp; Device Settings</em> để đẩy cả policy.</li>\n<li>Chọn thiết bị đích. Preview được tối đa 10 thiết bị một lần.</li>\n<li>Validation: package phải hợp với thiết bị đích (ví dụ interface mapping phải tồn tại trên thiết bị).</li>\n<li><strong>Install Preview</strong>: xem đúng các lệnh sẽ gửi. Có thể tải file txt. Thấy khác ý định thì huỷ ở đây.</li>\n<li>Install. Xem <strong>install log</strong>: lệnh nào FortiGate nhận, lệnh nào từ chối. FMG tạo một revision mới.</li>\n</ol>\n<p>Ngoài ra: <em>Quick Install</em> chỉ cài cấu hình <strong>cấp thiết bị</strong>, không cài policy. Nó bỏ qua preview và không huỷ được sau khi bắt đầu, chỉ dùng khi chắc chắn. <em>Re-install Policy</em> cài lại package đã gán, không hỏi gì nhưng vẫn xem trước được thay đổi. Nó không dùng được khi trạng thái là Never Installed. Lần install policy đầu tiên thường có nhiều thay đổi, vì object bị đổi tên lúc import và object thừa bị gỡ. Có thể tạo ADOM revision hoặc đặt lịch install ngay trong wizard.</p>\n<p>Hai điểm dễ thiệt hại:</p>\n<ul>\n<li>Nếu lúc import bạn chỉ chọn một phần policy, phần không import sẽ <strong>bị xoá khỏi firewall</strong> ở lần install sau, vì package không chứa chúng. Object thừa không gắn policy cũng bị gỡ.</li>\n<li>Mỗi thiết bị chỉ có một policy package đang hoạt động. Gán package mới thì wizard cảnh báo tên package cũ.</li>\n</ul>\n<p><strong>Khi ai đó sửa trực tiếp trên FortiGate:</strong></p>\n<ul>\n<li>Mặc định <strong>auto-update</strong> bật: FMG thấy checksum đổi, kéo cấu hình về, tạo revision mới và cập nhật device database. Chỉ phần cấp thiết bị được cập nhật. Policy và object thì không tự vào package.</li>\n<li>Hệ quả: FMG không còn chắc package khớp với policy đang chạy, nên <strong>Policy Package Status chuyển Out-of-sync</strong>. Chạy <strong>Import Policy</strong> để đồng bộ, nếu không install lần sau có thể xoá thay đổi cục bộ đó.</li>\n<li>Tắt auto-update thì thay đổi cục bộ không tự về. Admin FMG chọn chấp nhận hoặc từ chối, và trong lúc chờ Config Status là Out-of-Sync.</li>\n<li><strong>Retrieve Config</strong> tạo revision mới từ running config nếu có khác biệt. Nó chỉ kéo từ thiết bị về, không đẩy gì xuống. Policy vẫn cần Import Policy.</li>\n<li><strong>Revert</strong> trong revision history đặt device database về bản cũ. Bạn vẫn phải install thì mới tác động firewall, và install đó lại sinh revision mới là bản sao của bản cũ. Revert chỉ quay lại cấp thiết bị, không quay lại policy package.</li>\n<li>Revision Diff so hai revision (hoặc với factory default), xuất toàn bộ, chỉ phần khác, hoặc thành script. Cột Installation và Created by cho biết ai hay quy trình nào tạo revision.</li>\n<li>Chỉ nhập lại được file cấu hình đã tải từ chính FMG.</li>\n</ul>\n<p>Nguồn: FortiManager 7.2 Study Guide, tr. 165–170, 174–181, 188, 224–229, 281.</p>\n"
    }
   ],
   "quiz": [
    {
     "id": "fmg-1pp6k5p",
     "q": "FMG nhận log từ rất nhiều firewall với tốc độ cao. Hướng nào hợp với tài liệu hãng?",
     "a": [
      "Dùng một FortiAnalyzer riêng cho log, FMG lo cấu hình",
      "Giữ FMG làm nơi nhận log chính, vì cùng phần cứng",
      "Tắt báo cáo trên FMG và để thiết bị tự lưu",
      "Đặt FMG ở chế độ Backup ADOM để chịu tải"
     ],
     "why": "FMG nhận log được nhưng bị giới hạn tốc độ và phải chia tài nguyên với việc quản lý cấu hình. Log nhiều thì dùng FAZ riêng."
    },
    {
     "id": "fmg-1swm2bn",
     "q": "Tunnel quản lý giữa FMG và FortiGate dùng gì, và ai dựng được?",
     "a": [
      "TCP 541, một trong hai bên đều dựng được",
      "UDP 541, chỉ FortiGate dựng",
      "TCP 5199, chỉ FMG dựng",
      "TCP 443, chỉ FMG dựng"
     ],
     "why": "FGFM chạy trên TCP 541. Cổng 5199 là heartbeat HA của FMG, cổng 443 dùng để tải gói FortiGuard."
    },
    {
     "id": "fmg-bpcgqw",
     "q": "Bạn thêm một static route cho FortiGate ngay trong Device Manager. Điều gì đúng?",
     "a": [
      "Device Settings Status là Modified, firewall chưa đổi gì",
      "Route có hiệu lực ngay vì FGFM đang kết nối",
      "Config Status chuyển Conflict",
      "Policy Package Status chuyển Out-of-sync"
     ],
     "why": "Thay đổi nằm trong device database. Chỉ khi install, FMG mới gửi lệnh xuống thiết bị."
    },
    {
     "id": "fmg-1wf2elt",
     "q": "Config Status của một FortiGate là Out-of-Sync. Nguyên nhân nào hợp lý nhất?",
     "a": [
      "Ai đó sửa trên firewall mà FMG chưa lấy, hoặc một lần install hỏng giữa chừng",
      "Bạn vừa sửa policy package trên FMG và chưa install",
      "FortiGate đang là model device chưa online",
      "ADOM đang bật workspace mode"
     ],
     "why": "Out-of-Sync nghĩa là running config không khớp revision mới nhất. Sửa package chưa install làm package Modified, model device cho Unknown."
    },
    {
     "id": "fmg-4uoi8l",
     "q": "Auto-update đang bật. Một kỹ sư thêm policy trực tiếp trên FortiGate. Sau đó bạn mở FMG, trạng thái nào là hệ quả?",
     "a": [
      "Revision mới được tạo, policy package chuyển Out-of-sync",
      "Policy mới tự vào package, mọi thứ Synchronized",
      "Revision mới được tạo, FMG xoá policy khỏi firewall ngay",
      "Không có gì thay đổi, vì auto-update chỉ chạy lúc install"
     ],
     "why": "Auto-update kéo phần cấp thiết bị về, nhưng policy và object cần Import Policy. Nếu không import, lần install sau có thể xoá policy đó."
    },
    {
     "id": "fmg-u45b7g",
     "q": "Chọn Install Device Settings (only) trong wizard sẽ làm gì?",
     "a": [
      "Chỉ đẩy thay đổi cấp thiết bị, policy package giữ nguyên trạng thái",
      "Đẩy cả policy package và object",
      "Chỉ tạo revision, không gửi lệnh nào",
      "Cài lại toàn bộ cấu hình từ factory default"
     ],
     "why": "Muốn đẩy cả policy phải chọn Install Policy Package &amp; Device Settings. Chọn nhầm kiểu là lý do hay gặp khiến rule mới chưa tới firewall."
    },
    {
     "id": "fmg-y2q70q",
     "q": "Bạn Revert một revision cũ trong revision history rồi install. Điều gì đúng?",
     "a": [
      "Chỉ cấu hình cấp thiết bị quay lại, và có thêm một revision mới là bản sao",
      "Policy package cũng tự quay về bản tại thời điểm đó",
      "Revert có hiệu lực ngay trên firewall, không cần install",
      "Các revision sau bản đó bị xoá"
     ],
     "why": "Revert đặt device database về bản cũ, phải install, và không đụng tới policy package. Muốn quay policy phải import hoặc dùng ADOM revision."
    },
    {
     "id": "fmg-1t1vhw0",
     "q": "Lúc import bạn chỉ chọn 40 trong 60 policy của firewall. Sau đó bạn install package. Kết quả?",
     "a": [
      "20 policy không import bị xoá khỏi firewall",
      "20 policy giữ nguyên vì FMG không biết chúng",
      "Install bị chặn cho tới khi import đủ",
      "20 policy chuyển sang disabled"
     ],
     "why": "Package không chứa policy đó nên install làm firewall khớp với package. Vì vậy cần xem install preview ở lần đầu."
    },
    {
     "id": "fmg-h7beap",
     "q": "Một install xong, tunnel FGFM không lên lại. Điều gì xảy ra trên FortiGate nếu không ai can thiệp?",
     "a": [
      "Sau 15 phút nó chạy lệnh unset, và có thể reboot nếu rollback-allow-reboot bật",
      "Giữ cấu hình mới vĩnh viễn vì đã áp xong",
      "Hoàn tác ngay lập tức khi tunnel mất",
      "Chờ đúng bằng fgfm-sock-timeout rồi hoàn tác"
     ],
     "why": "Lệnh set chỉ áp trong bộ nhớ. 15 phút là cố định và không dựa vào sock timeout."
    }
   ]
  },
  {
   "id": "fmg-ops",
   "level": 2,
   "port": "FMG 2",
   "title": "FortiManager: vận hành",
   "summary": "Dùng chung object và template cho nhiều site, sao lưu, và lần ra lỗi.",
   "labs": [],
   "file": "14-fortimanager-ops.md",
   "lessons": [
    {
     "h": "Object, dynamic mapping, biến meta, interface chuẩn hoá",
     "html": "<p>Mọi object trong ADOM nằm trong một database, dùng chung cho các policy package. Một cảnh báo hay bị bỏ sót: package có thể nhân bản để giữ nhiều phiên bản rule, nhưng object chỉ có giá trị hiện tại. Quay về package cũ sẽ gỡ rule mới thêm, không trả lại giá trị object đã sửa. Muốn quay cả hai thì dùng <strong>ADOM revision</strong>, một snapshot toàn bộ Policy &amp; Objects của ADOM (làm nặng file backup).</p>\n<p><strong>Dynamic mapping</strong>: một object logic, giá trị khác nhau theo thiết bị. Ví dụ address <code>BRANCH-LAN</code> có giá trị mặc định 172.16.0.0/16, riêng thiết bị Branch-A map thành 172.16.10.0/24. Thiết bị không có mapping dùng giá trị mặc định. Dùng được cho address, interface, VIP, IP pool.</p>\n<div data-fig=\"fmg-mapping\"></div>\n\n<p><strong>Biến meta (meta variable)</strong>: giá trị theo từng thiết bị (ví dụ <code>branch_id</code>) đặt trong object, CLI template hay script. Khi install, FMG thay biến bằng giá trị của thiết bị đó. Bạn có thể đánh dấu meta field là bắt buộc để admin không bỏ sót. Template hay script dùng biến sẽ báo thiếu giá trị ở bước validate.</p>\n<p><strong>Normalized interface</strong>: tên interface chung trong policy. Ví dụ <code>LAN</code> map sang port2 trên máy nhỏ và port5 trên máy lớn. Policy cùng một package install được lên nhiều model. Khi install, tên chuẩn hoá được dịch thành interface thật. Zone đã có sẵn trên thiết bị thì giữ nguyên.</p>\n<p>Một số thao tác cần thận trọng:</p>\n<ul>\n<li>Xoá một object đang được dùng: FMG cảnh báo và có nút <em>Where Used</em>. Nếu vẫn xoá, chỗ tham chiếu bị thay bằng object <strong>none</strong> (giá trị null), traffic khớp policy đó sẽ bị chặn, trừ khi có policy khác rộng hơn cho qua (tr. 214).</li>\n<li><em>Find Unused Objects</em> và <em>Find Duplicate Objects</em> giúp dọn. Duplicate có thể gộp.</li>\n<li><em>Policy Check</em> chỉ khuyến nghị (trùng lặp, bị che, chồng lấn, mồ côi), không tự sửa.</li>\n<li><em>Install On</em> của từng policy cho phép dùng chung một package nhưng một số rule chỉ cài lên vài thiết bị.</li>\n<li>Đừng tự đặt object bắt đầu bằng chữ <code>g</code>: tên đó dành cho object global.</li>\n<li>Import hỏng một phần: nếu hai thiết bị có address cùng tên và khác giá trị, FMG tạo được dynamic mapping, nhưng interface gắn kèm không được khác nhau. Nếu khác, address đó và policy dùng nó không vào package. Package thiếu chúng, nên install sau đó xoá chúng khỏi firewall. Cách sửa: bỏ ràng buộc interface cho khớp, hoặc đổi tên address cho không trùng. Làm bằng script chạy trực tiếp trên firewall hoặc đăng nhập cục bộ.</li>\n</ul>\n<p>Nguồn: FortiManager 7.2 Study Guide, tr. 39–42, 123–128, 204–217, 315–316.</p>\n"
    },
    {
     "h": "Template và script, và script chạy ở đâu",
     "html": "<p><strong>Provisioning template</strong> là cấu hình cấp thiết bị dùng lại cho nhiều máy: system, IPsec tunnel, SD-WAN, static route, certificate, threat weight, CLI, NSX-T, firmware. Template gắn với phiên bản ADOM nên một số tuỳ chọn có thể không có. System template tên <code>default</code> có DNS, alert email, admin settings. Bạn có thể tạo template từ một thiết bị có sẵn, gán cho nhiều thiết bị trong ADOM, và xuất/nhập sang ADOM khác cùng phiên bản. <strong>CLI template</strong> có nút validate (báo biến thiếu) và preview. Lỗi khi install báo số dòng, tên template, lý do.</p>\n<p>Khi template và cấu hình cục bộ có giá trị giống nhau, install bỏ qua dòng đó và chỉ gửi dòng khác. Template system và thay đổi cấp ADOM không xuất hiện trong install preview cấp thiết bị.</p>\n<p><strong>Script</strong> gồm hai loại:</p>\n<ul>\n<li><strong>CLI script</strong>: lệnh FortiOS như gõ trên console. Đi qua tunnel FGFM.</li>\n<li><strong>TCL script</strong>: dòng đầu <code>#!</code>, không có <code>exit</code>. Phải bật <code>show_tcl_script</code>. TCL đi qua SSH nên cần user và mật khẩu đúng của thiết bị trong Device Manager.</li>\n</ul>\n<p>Script chạy ở một trong ba nơi:</p>\n<ul>\n<li><strong>Device Database</strong> (mặc định, nên dùng): thay đổi vào database của thiết bị, bạn xem preview rồi install bằng wizard.</li>\n<li><strong>Policy Package, ADOM Database</strong>: cho thay đổi cấp ADOM (policy, object). Cũng phải install. Không đặt lịch được.</li>\n<li><strong>Remote FortiGate Directly (via CLI)</strong>: chạy thẳng trên firewall, không có preview. FMG thấy thay đổi qua auto-update, tạo revision mới và cập nhật device database. Dùng cho script lấy thông tin (<code>show</code>, <code>get</code>), vì chạy lên database thì không ra thông tin gì.</li>\n</ul>\n<p>Tóm lại: chạy vào database mà quên install thì firewall không đổi gì, dù script báo thành công.</p>\n<p>Ghi chú khác: lịch chạy dùng cho script nhắm device; có Advanced Device Filter để chỉ chạy trên thiết bị khớp điều kiện; script history có execution log và nút chạy lại. Khi viết script, dùng lệnh đầy đủ, dòng <code>#</code> là comment, đặt console output của FortiGate ở <code>standard</code>. Lỗi hay gặp: <code>command parse error</code> (sai từ khoá hoặc định dạng), <code>unknown action</code> (dòng trước không chạy), <code>Device &lt;name&gt; failed-1</code> (thiếu hoặc sai dòng kết thúc, hoặc thiết bị chưa đồng bộ).</p>\n<p><strong>Device group</strong> gom thiết bị làm một đích cho script, nâng firmware và đổi cấu hình. Muốn xoá nhóm phải gỡ hết thiết bị khỏi nhóm trước.</p>\n<p>Nguồn: FortiManager 7.2 Study Guide, tr. 106–109, 185–196.</p>\n"
    },
    {
     "h": "Global ADOM: policy header và footer",
     "html": "<p><strong>Global ADOM</strong> là nơi giữ object và policy dùng chung cho nhiều ADOM. Hai ứng dụng điển hình: nhà mạng muốn khách hàng đi xuyên mạng nhưng không được vào hạ tầng của nhà mạng, hoặc doanh nghiệp muốn một quy tắc bảo mật cấm mọi nơi (ví dụ chặn telnet).</p>\n<ul>\n<li><strong>Header policy</strong> nằm đầu policy package của ADOM, <strong>footer policy</strong> nằm cuối, bao quanh policy của ADOM.</li>\n<li>Tạo trong <em>Global Database ADOM</em>, rồi gán (<strong>Assignment</strong>) cho ADOM và cho từng package trong ADOM.</li>\n<li>Sau khi thêm ADOM, trạng thái là <em>Pending changes</em>. Bấm <strong>Assign</strong> để đẩy package global và object dùng tới package của ADOM, hoặc <strong>Assign Selected</strong> để chọn thêm: chỉ object đang dùng hay tất cả, và có tự install lên thiết bị không. Sau đó trạng thái là <em>Up to date</em>.</li>\n<li>Một package ADOM chỉ nhận <strong>một</strong> global package. Gán cái thứ hai sẽ gỡ policy của cái trước.</li>\n<li>Admin của ADOM không sửa hay di chuyển được header và footer.</li>\n<li>Policy global chưa tới firewall khi chưa install package.</li>\n<li>Object global bắt đầu bằng chữ <code>g</code>, chỉ sửa và xoá ở global ADOM.</li>\n</ul>\n<p>Nguồn: FortiManager 7.2 Study Guide, tr. 80, 254–259.</p>\n"
    },
    {
     "h": "HA, backup và FortiGuard nội bộ",
     "html": "<p><strong>Backup</strong>. Tạo từ widget System Information, hoặc đặt lịch bằng CLI. Mặc định mã hoá bằng mật khẩu và phải nhập lại đúng mật khẩu khi restore (bộ phận hỗ trợ của hãng thường xin bản không mã hoá). Backup không chứa log, cache FortiGuard và file firmware. Restore khởi động lại FMG, model và firmware phải khớp với file backup. Tuỳ chọn <em>Overwrite current IP, routing, and HA settings</em> mặc định bật: bỏ chọn nếu muốn giữ mạng và HA hiện tại. Restore tạm tắt FGFM tới mọi thiết bị, để tránh FMG thứ hai nhận quản lý nhầm. Có thể chuyển sang model khác bằng lệnh CLI migrate (FTP, SCP, SFTP). Cách này giữ danh sách thiết bị và task database nhưng không giữ system settings. Muốn xoá sạch: <code>reset all-settings</code> rồi <code>format disk</code>. Trước khi bán hoặc thay đĩa nên xoá sâu (deep-erase).</p>\n<p><strong>HA của FMG</strong>:</p>\n<ul>\n<li>Tối đa 5 máy cùng model và firmware: một primary, tối đa 4 secondary. Mỗi máy có IP riêng, heartbeat chạy trên <strong>TCP 5199</strong>.</li>\n<li>Hoạt động kiểu active-passive. Thay đổi chỉ làm trên primary và được đồng bộ sang secondary: cấu hình, device database, policy database. Vài thiết lập riêng, cơ sở dữ liệu FortiGuard và log không đồng bộ. Gói FortiGuard thì mỗi máy tự tải.</li>\n<li>Secondary chỉ đọc. Muốn sửa phải làm ở primary.</li>\n<li><strong>Manual failover</strong>: primary chết thì bạn đổi tay một secondary lên primary và trỏ các secondary còn lại tới nó. Không cần khởi động lại.</li>\n<li><strong>VRRP failover (tự động)</strong>: cần virtual IP (VIP), interface gắn VIP, priority 1–253 (cao hơn làm primary), monitored IP. Mặc định dùng multicast, có thể chọn unicast. FortiGate trỏ tới VIP, không trỏ tới IP thật.</li>\n<li>Phát hiện sự cố sau <code>heartbeat interval × failover threshold</code>, cấu hình trên primary.</li>\n<li>Primary cập nhật serial của mọi thành viên HA vào central management của FortiGate.</li>\n<li>Nâng firmware trên primary nâng cả cụm và khởi động lại tất cả, nên cần cửa sổ bảo trì.</li>\n<li>Kiểm tra: <code>Pending Module Data</code> phải bằng 0. Cần ép đồng bộ thì chạy lệnh resync trên primary (đồng bộ tất cả) hoặc trên một secondary (chỉ máy đó).</li>\n</ul>\n<p><strong>FMG làm máy chủ FortiGuard</strong>: FMG đồng bộ gói antivirus, IPS, web filter, antispam từ FortiGuard công cộng qua TCP 443 và phát lại cho thiết bị trong mạng. Phải bật <em>service access</em> theo từng interface, và bật từng dịch vụ. Lịch cập nhật mặc định 10 phút. <em>Allow Push Update</em> cho FDN báo tin khi có gói mới. Nếu FMG sau NAT, cấu hình IP và cổng (mặc định UDP 9443) của thiết bị NAT. Mạng kín thì tắt liên lạc với FortiGuard và tải gói lên thủ công. Firewall không do FMG quản lý vẫn dùng được FMG làm nguồn cập nhật qua <code>server-list</code> trong central management. Hợp đồng hết hạn hoặc trial hiển thị là 99, thiết bị đó không nhận được cập nhật.</p>\n<p>Nguồn: FortiManager 7.2 Study Guide, tr. 88–92, 328–338, 342–349, 362–363, 367.</p>\n"
    },
    {
     "h": "Xử lý sự cố bằng lệnh",
     "html": "<p>Đi theo triệu chứng, không chạy lệnh ngẫu nhiên.</p>\n<p><strong>Thiết bị không lên hoặc mất kết nối</strong></p>\n<ul>\n<li><code>execute ping</code> từ hai phía.</li>\n<li><code>diagnose dvm device list</code>: thiết bị nằm ở danh sách managed hay unregistered, HA, trạng thái.</li>\n<li><code>diagnose fgfm session-list</code>: tunnel còn sống bao lâu, IP kết nối, địa chỉ link-level.</li>\n<li>Sniffer trên FMG, lọc TCP 541, thấy gói hai chiều hay không.</li>\n<li>Trên FortiGate: <code>diagnose debug cli 8</code> và <code>diagnose debug enable</code> khi đang discover.</li>\n<li>Trên FMG: <code>diagnose debug application depmanager 255</code> rồi <code>diagnose debug enable</code>. Output dài, có lẫn các thiết bị khác. Reset mọi debug cũ trước khi bật cái mới.</li>\n<li>Nút <em>Refresh Device</em> thử kết nối một lần và kéo về serial, firmware, hợp đồng, thành viên HA. Khi có NAT, ai dựng lại tunnel phụ thuộc phía nào đứng sau NAT. FMG sau NAT: mặc định chỉ FMG dựng lại, vì FortiGate chưa biết địa chỉ đã NAT của FMG. Khai địa chỉ đó trong central management của FortiGate thì cả hai bên đều dựng lại được. FortiGate sau NAT: chỉ FortiGate chủ động dựng lại, FMG coi thiết bị là không tới được. Nút Refresh Device ép FMG thử một lần.</li>\n</ul>\n<p><strong>Trạng thái sai so với kỳ vọng</strong></p>\n<ul>\n<li>So sánh bằng <code>execute fmpolicy print-device-database</code> (device database, gồm sửa cấp thiết bị từ FMG, không gồm system template và policy ADOM) và install preview. Policy mới sửa ở cấp ADOM chỉ xuất hiện ở device database sau khi install.</li>\n<li>Trên FortiGate, <code>get system mgmt-csum</code> hiển thị checksum cấu hình mà keepalive gửi đi.</li>\n</ul>\n<p><strong>Install hoặc import hỏng</strong></p>\n<ul>\n<li><em>View Install Log</em> và verification report: lệnh nào bị từ chối, khác biệt giữa kỳ vọng và thực tế.</li>\n<li>Nguyên nhân thường gặp: ADOM và FortiOS lệch phiên bản nên sai cú pháp; ADOM vừa nâng làm hỏng object; sai thứ tự thao tác, ví dụ đẩy policy dùng SD-WAN khi SD-WAN chưa bật.</li>\n<li>Lỗi <strong>copy</strong> (bước sao chép từ ADOM xuống device database) thường do object phụ thuộc thiếu hoặc database không nhất quán. Khi copy lỗi, device database trả về trạng thái trước đó.</li>\n<li>Lỗi <strong>reload</strong> khi lấy cấu hình: FMG tải file cấu hình và nạp lại device database. Thành công thì database cập nhật nhưng không có revision mới. Lỗi thì lệnh cho biết dòng nào nạp hỏng.</li>\n<li>Quy trình sửa của hãng: kiểm tra phiên bản FortiGate với ADOM; retrieve để database có cú pháp đúng; thử một thay đổi nhỏ cấp thiết bị rồi install để loại trừ lỗi device database; install lại. Bước cuối cùng: tạo ADOM mới đúng phiên bản, chuyển thiết bị sang, retrieve, import lại.</li>\n</ul>\n<p><strong>FMG chậm hoặc task kẹt</strong></p>\n<ul>\n<li><code>get system performance</code>, <code>execute top</code>, <code>execute iotop</code>, <code>diagnose system print df</code>, crash log.</li>\n<li>Task Monitor: huỷ hoặc xoá task kẹt. Không được thì <code>diagnose dvm task repair</code> (giữ log) hoặc <code>diagnose dvm task reset</code> (xoá sạch log). Cả hai khởi động lại FMG.</li>\n<li>Tắt máy đột ngột có thể hỏng file system và database. Backup trước khi sửa, dùng UPS, tắt máy đúng cách. Nâng firmware theo đúng đường nâng cấp, mọi admin đã đăng xuất. Lệnh kiểm tra tính toàn vẹn database sẽ sửa lỗi khi chạy, nên backup trước và chạy lại lần hai để xác nhận.</li>\n</ul>\n<p><strong>Thay thiết bị hỏng (RMA)</strong>: ghi tên thiết bị cũ, xoá bản ghi unregistered của máy mới nếu nó đã kịp gọi FMG, rồi chạy <code>execute device replace sn &lt;tên&gt; &lt;serial mới&gt;</code> trước khi máy mới liên lạc. Sau đó cho máy mới đăng ký và install lại cấu hình. Với thành viên cụm HA, FMG học serial mới qua tunnel.</p>\n<p>Nguồn: FortiManager 7.2 Study Guide, tr. 120, 144–145, 159–161, 277–279, 283, 287–300, 306–310, 314–321.</p>\n"
    }
   ],
   "quiz": [
    {
     "id": "fmg-ops-16oyluo",
     "q": "Script chạy với đích Device Database báo thành công nhưng firewall không đổi. Lý do?",
     "a": [
      "Script chỉ thay đổi database trong FMG, chưa install",
      "Script TCL không chạy qua FGFM nên bị chặn",
      "FortiGate từ chối lệnh nhưng FMG không ghi log",
      "Đích Remote FortiGate Directly bị khoá bởi workspace"
     ],
     "why": "Chạy lên database rồi install bằng wizard mới đẩy xuống. Chạy trực tiếp trên thiết bị thì không cần install nhưng không có preview."
    },
    {
     "id": "fmg-ops-zxlwwl",
     "q": "Địa chỉ BRANCH-LAN có giá trị mặc định 172.16.0.0/16 và mapping riêng cho Branch-A. Thiết bị Branch-B không có mapping. Nó nhận giá trị nào?",
     "a": [
      "Giá trị mặc định 172.16.0.0/16",
      "Giá trị của Branch-A, vì map đầu tiên",
      "Không nhận gì, install báo lỗi",
      "Giá trị rỗng, policy dùng nó bị bỏ qua"
     ],
     "why": "Dynamic mapping chỉ ghi đè cho thiết bị được map. Các thiết bị còn lại dùng giá trị mặc định của object."
    },
    {
     "id": "fmg-ops-1i61ld0",
     "q": "Bạn xoá một address đang được policy dùng, bỏ qua cảnh báo. Điều gì xảy ra với policy đó?",
     "a": [
      "Tham chiếu thành object none, policy chặn traffic khớp nó",
      "Policy bị xoá cùng address",
      "Policy tự chuyển sang address <code>all</code>",
      "FMG từ chối xoá và giữ nguyên"
     ],
     "why": "Object none là null. Dùng Where Used trước khi xoá để biết policy nào bị ảnh hưởng."
    },
    {
     "id": "fmg-ops-1r7fare",
     "q": "Bạn gán global policy package thứ hai cho một policy package của ADOM đã có global package khác. Kết quả?",
     "a": [
      "Policy header và footer của package trước bị thay bằng package sau",
      "Hai bộ header và footer cùng tồn tại",
      "Gán thất bại và báo lỗi",
      "Policy của ADOM bị xoá"
     ],
     "why": "Mỗi package ADOM chỉ nhận một global package. Gán thêm sẽ gỡ policy đã gán trước đó."
    },
    {
     "id": "fmg-ops-2nmk0a",
     "q": "Cụm FMG HA có primary và hai secondary. Điều nào đúng?",
     "a": [
      "Sửa cấu hình chỉ ở primary, secondary đồng bộ từ đó",
      "Sửa ở máy nào cũng được, cụm tự gộp",
      "Cơ sở dữ liệu FortiGuard được đồng bộ từ primary",
      "Heartbeat chạy trên TCP 541"
     ],
     "why": "Secondary chỉ đọc. FortiGuard database và log không đồng bộ, mỗi máy tự tải. Heartbeat dùng TCP 5199."
    }
   ]
  },
  {
   "id": "design",
   "level": 3,
   "port": "Design",
   "title": "Thiết kế hạ tầng phổ biến",
   "summary": "Từ yêu cầu của doanh nghiệp ra sơ đồ, và biết vì sao chọn sơ đồ đó.",
   "labs": [
    "topo",
    "sizing"
   ],
   "file": "15-design.md",
   "lessons": [
    {
     "h": "Hỏi trước, vẽ sau",
     "html": "<p>Người phỏng vấn thường cố ý ra đề thiếu thông tin. Hỏi lại đúng chỗ ghi điểm hơn vẽ nhanh.</p>\n<ul>\n<li><strong>Quy mô</strong>: bao nhiêu người, bao nhiêu tầng, bao nhiêu site, 3 năm nữa tăng thế nào?</li>\n<li><strong>Ứng dụng</strong>: cái gì sống còn, đặt ở đâu (on-prem, cloud), có voice hay video không?</li>\n<li><strong>Mức chịu gián đoạn</strong>: ngừng 1 giờ thiệt hại bao nhiêu? Đây là căn cứ để chi tiền cho dự phòng.</li>\n<li><strong>Bảo mật</strong>: có khách, camera, máy sản xuất, dữ liệu thẻ, quy định phải tuân thủ không?</li>\n<li><strong>Vận hành</strong>: ai trực, trình độ tới đâu, ngân sách mua và ngân sách duy trì?</li>\n</ul>\n<p><strong>RTO</strong> là thời gian tối đa để đưa một hệ thống chạy lại trước khi thiệt hại vượt mức chấp nhận. Tổng thời gian nghiệp vụ chịu được gọi là <strong>MTD</strong>, và RTO phải ngắn hơn MTD. <strong>RPO</strong> là lượng dữ liệu tối đa được phép mất, tính bằng thời gian.</p>\n<p>Nguồn: <a href=\"https://nvlpubs.nist.gov/nistpubs/legacy/sp/nistspecialpublication800-34r1.pdf\">NIST SP 800-34</a></p>\n<p>Trong hai bài thiết kế, câu nào có link là theo tài liệu. Bảng so sánh và lời khuyên không có link là kinh nghiệm thiết kế phổ biến, không phải luật: hãy dùng để lập luận, đừng đọc như con số chuẩn.</p>\n"
    },
    {
     "h": "Năm sơ đồ phải vẽ được",
     "html": "<table>\n<thead>\n<tr>\n<th>Sơ đồ</th>\n<th>Hợp với</th>\n<th>Điểm yếu</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>Một firewall, một switch</td>\n<td>Chi nhánh dưới vài chục người</td>\n<td>Hỏng một thiết bị là ngừng</td>\n</tr>\n<tr>\n<td>Collapsed core</td>\n<td>Một toà nhà, một hoặc hai cụm phân phối</td>\n<td>Core gánh cả vai trò distribution</td>\n</tr>\n<tr>\n<td>Ba lớp</td>\n<td>Nhiều toà nhà, từ ba cụm phân phối</td>\n<td>Nhiều thiết bị, nhiều tiền</td>\n</tr>\n<tr>\n<td>Spine-leaf</td>\n<td>Data center, traffic giữa các server</td>\n<td>Cần tự động hoá, đội vận hành hiểu BGP/EVPN</td>\n</tr>\n<tr>\n<td>Hub-spoke / SD-WAN</td>\n<td>Nhiều chi nhánh</td>\n<td>Hub thành điểm nghẽn nếu không có shortcut</td>\n</tr>\n</tbody></table>\n<p>Cisco gợi ý cân nhắc tách riêng lớp core khi có từ ba cụm distribution trở lên (<a href=\"https://www.cisco.com/c/en/us/td/docs/solutions/CVD/Campus/cisco-campus-lan-wlan-design-guide.html\">Cisco: Campus LAN and Wireless LAN Design Guide</a>).</p>\n"
    },
    {
     "h": "Campus: collapsed core",
     "html": "<pre><code>        ISP1            ISP2\n          |               |\n       WAN-SW1         WAN-SW2\n          |  \\         /  |\n         FW1 ===HA=== FW2\n          |  \\       /   |\n        CORE1 ====== CORE2      (stack, VSS hoặc MLAG)\n          |   \\     /   |\n        ACC-T1        ACC-T2    (mỗi access 2 uplink, LACP)\n</code></pre>\n<ul>\n<li><strong>WAN switch</strong> là thứ hay bị quên: ISP thường chỉ giao một dây, trong khi cả hai firewall HA đều cần nối vào. Mỗi ISP nên có WAN switch riêng.</li>\n<li>Hai core chạy như một (stack hoặc MLAG) thì access gộp hai uplink bằng LACP, không bị STP chặn bớt một đường.</li>\n<li>Không gộp được thì dùng VRRP/HSRP. Nhớ đặt <strong>STP root trùng với VRRP active</strong> cho từng VLAN, nếu không traffic đi vòng qua link giữa hai core (<a href=\"https://www.cisco.com/c/dam/en/us/td/docs/solutions/Enterprise/Campus/HA_campus_DG/hacampus-dg.pdf\">Cisco: Campus Network for High Availability</a>).</li>\n</ul>\n<div data-fig=\"design-collapsed-core\"></div>\n"
    },
    {
     "h": "Gateway đặt ở core hay firewall?",
     "html": "<table>\n<thead>\n<tr>\n<th></th>\n<th>Gateway trên core</th>\n<th>Gateway trên firewall</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>Tốc độ giữa các VLAN</td>\n<td>Cao, chạy bằng phần cứng switch</td>\n<td>Bị giới hạn bởi firewall</td>\n</tr>\n<tr>\n<td>Kiểm soát giữa các VLAN</td>\n<td>Chỉ có ACL stateless</td>\n<td>Policy, IPS, log đầy đủ</td>\n</tr>\n<tr>\n<td>Hợp với</td>\n<td>VLAN cần băng thông lớn</td>\n<td>VLAN khách, camera, server, OT</td>\n</tr>\n</tbody></table>\n<p>Cách hay dùng là <strong>lai</strong>: VLAN người dùng tin cậy để ở core, VLAN nhạy cảm đưa thẳng lên firewall.</p>\n"
    },
    {
     "h": "Phân vùng và DMZ",
     "html": "<ul>\n<li>Tách tối thiểu: user, server, quản trị, khách, voice, camera/IoT, DMZ.</li>\n<li>Server mở ra Internet nằm trong <strong>DMZ</strong>. Internet vào được DMZ, DMZ <strong>không</strong> được tự ý vào LAN.</li>\n<li>Ứng dụng 3 lớp: web ở DMZ, app và database ở vùng trong. Chỉ mở đúng port giữa hai lớp kề nhau.</li>\n<li>Mạng quản trị thiết bị tách riêng, truy cập qua VPN hoặc jump host, có MFA.</li>\n</ul>\n<div data-fig=\"design-dmz\"></div>\n\n<p>Nguồn: <a href=\"https://nvlpubs.nist.gov/nistpubs/legacy/sp/nistspecialpublication800-41r1.pdf\">NIST SP 800-41</a> (server public đặt ở DMZ, traffic từ DMZ vào trong phải qua firewall)</p>\n"
    },
    {
     "h": "Quy hoạch IP để sau này không khóc",
     "html": "<ul>\n<li>Mỗi site một khối liền nhau, ví dụ site 1 là <code>10.1.0.0/16</code>, site 2 là <code>10.2.0.0/16</code>. Nhờ đó mỗi site chỉ cần quảng bá một route.</li>\n<li>Đánh số VLAN theo cùng một quy luật ở mọi site, ví dụ octet thứ ba là VLAN ID (chỉ dùng được khi VLAN ID không quá 255).</li>\n<li>Tránh <code>192.168.0.0/24</code> và <code>192.168.1.0/24</code>: trùng router gia đình, người dùng VPN sẽ gặp lỗi.</li>\n<li>Chừa chỗ tăng trưởng, nhưng đừng để một broadcast domain quá lớn. Nhiều nơi dừng ở /23 hoặc /24 cho mỗi VLAN.</li>\n</ul>\n"
    },
    {
     "h": "Dung lượng: có số thì mới thuyết phục",
     "html": "<ul>\n<li><strong>Port</strong> = (máy + AP + camera + điện thoại riêng) × hệ số tăng trưởng.</li>\n<li><strong>Oversubscription</strong> = tổng băng thông port ÷ tổng uplink. Cisco nêu mức kinh nghiệm khoảng <strong>20:1</strong> ở access lên distribution và <strong>4:1</strong> ở distribution lên core. Đây là điểm khởi đầu, không phải luật (<a href=\"https://www.cisco.com/c/dam/en/us/td/docs/solutions/Enterprise/Campus/HA_campus_DG/hacampus-dg.pdf\">Cisco: Campus Network for High Availability</a>).</li>\n<li><strong>PoE</strong>: cộng công suất từng thiết bị rồi so với PoE budget của switch, đừng chỉ đếm port. Chuẩn 802.3af cấp 15,4 W mỗi port, 802.3at cấp 30 W (<a href=\"https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9200/software/release/17-16/configuration_guide/int_hw/b_1716_int_and_hw_9200_cg/configuring_poe.html\">Cisco: Configuring PoE</a>).</li>\n<li><strong>Firewall</strong>: chọn theo throughput khi <strong>bật security profile và SSL inspection</strong>, không phải con số firewall throughput to nhất trên datasheet. Ví dụ FortiGate 600E: firewall 36 Gbps, threat protection 7 Gbps (<a href=\"https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/FortiGate_600E.pdf\">datasheet</a>).</li>\n</ul>\n"
    },
    {
     "h": "Data center: spine-leaf",
     "html": "<ul>\n<li>Mỗi leaf nối với mọi spine, các spine không nối với nhau. Hai server khác leaf luôn cách nhau leaf–spine–leaf.</li>\n<li>Toàn bộ link chạy Layer 3 với ECMP, không cần STP chặn link. Thêm băng thông thì thêm spine, thêm port thì thêm leaf.</li>\n<li>Cần kéo VLAN qua nhiều leaf thì phủ <strong>VXLAN</strong>, dùng <strong>BGP EVPN</strong> làm control plane, và <strong>anycast gateway</strong> trên mọi leaf.</li>\n<li>VXLAN thêm 50 byte, nên MTU của underlay phải lớn hơn MTU của host ít nhất 50 byte. Cisco khuyên đặt 9216 trên toàn fabric (<a href=\"https://www.cisco.com/c/en/us/td/docs/dcn/whitepapers/cisco-vxlan-bgp-evpn-design-and-implementation-guide.html\">Cisco: VXLAN BGP EVPN Design Guide</a>).</li>\n</ul>\n<div data-fig=\"design-spine-leaf\"></div>\n\n<p>Nguồn: <a href=\"https://www.rfc-editor.org/rfc/rfc7938.html\">RFC 7938: Clos và ECMP trong data center</a>, <a href=\"https://www.rfc-editor.org/rfc/rfc7348.html\">RFC 7348: VXLAN</a>, <a href=\"https://www.rfc-editor.org/rfc/rfc7432.html\">RFC 7432: BGP EVPN</a></p>\n"
    }
   ],
   "quiz": [
    {
     "id": "design-17n9cl4",
     "q": "Đề bài: &quot;Thiết kế mạng cho công ty 300 người&quot;. Việc đầu tiên nên làm?",
     "a": [
      "Hỏi lại về ứng dụng, mức chịu gián đoạn, số site và ngân sách",
      "Vẽ ngay mô hình ba lớp",
      "Chọn model firewall",
      "Chia VLAN"
     ],
     "why": "Cùng 300 người nhưng nhà máy, ngân hàng và công ty phần mềm cần ba thiết kế khác nhau."
    },
    {
     "id": "design-3zuaqr",
     "q": "Một toà nhà 4 tầng, 250 người. Sơ đồ nào hợp lý nhất?",
     "a": [
      "Collapsed core với hai switch core",
      "Ba lớp đủ core, distribution, access",
      "Spine-leaf chạy EVPN",
      "Nối các switch access thành chuỗi"
     ],
     "why": "Một toà nhà thì chưa cần lớp core riêng. Spine-leaf dành cho data center."
    },
    {
     "id": "design-mxc9sy",
     "q": "Hai firewall HA và một ISP chỉ giao một sợi cáp. Cần thêm gì?",
     "a": [
      "Switch phía WAN để cả hai firewall cùng thấy ISP",
      "Không cần gì, cắm vào firewall chính là đủ",
      "Thêm một core switch",
      "Bật VRRP trên router của ISP"
     ],
     "why": "Cắm thẳng vào một firewall thì khi failover, máy còn lại không có đường ra."
    },
    {
     "id": "design-1asx4e2",
     "q": "Đã mua hai core nhưng mỗi switch access chỉ nối một uplink. Đánh giá?",
     "a": [
      "Core hỏng vẫn làm rớt các tầng nối vào nó",
      "Dự phòng đầy đủ",
      "STP tự tạo đường dự phòng",
      "Chỉ ảnh hưởng tới Wi-Fi"
     ],
     "why": "Dự phòng phải liền mạch từ access lên tới ISP. Thiếu một mắt xích là mất tác dụng."
    },
    {
     "id": "design-1fpxye8",
     "q": "VRRP active ở CORE2 nhưng STP root ở CORE1. Hậu quả?",
     "a": [
      "Traffic đi vòng qua link giữa hai core",
      "Hai core cùng ngừng chạy",
      "Trùng địa chỉ IP",
      "Mất trunk"
     ],
     "why": "Nên đặt root và gateway active cùng một máy cho từng VLAN."
    },
    {
     "id": "design-1idj0sv",
     "q": "Chọn firewall theo thông số nào là an toàn nhất?",
     "a": [
      "Throughput khi bật threat protection và SSL inspection",
      "Firewall throughput với gói UDP lớn",
      "Số port",
      "Dung lượng ổ cứng"
     ],
     "why": "Khi bật kiểm tra nội dung, throughput thấp hơn nhiều so với con số firewall thuần."
    },
    {
     "id": "design-ad97mr",
     "q": "Switch 48 port 1G có 2 uplink 1G. Tỉ lệ oversubscription là bao nhiêu?",
     "a": [
      "24:1",
      "48:1",
      "2:1",
      "12:1"
     ],
     "why": "48 Gbps chia 2 Gbps. Đổi sang uplink 10G thì còn 2,4:1."
    },
    {
     "id": "design-1t8ks4v",
     "q": "Trong spine-leaf, thiếu port cho server thì thêm gì?",
     "a": [
      "Leaf",
      "Spine",
      "Core",
      "Link giữa các spine"
     ],
     "why": "Thêm leaf để có port, thêm spine để có băng thông."
    },
    {
     "id": "design-19cscwl",
     "q": "Server web public nên nằm ở đâu?",
     "a": [
      "DMZ, không được tự ý kết nối vào LAN",
      "Chung VLAN với người dùng",
      "VLAN quản trị",
      "Ngoài firewall"
     ],
     "why": "Nếu web server bị chiếm, kẻ tấn công vẫn bị firewall chặn lại ở DMZ."
    },
    {
     "id": "design-1juhvjj",
     "q": "Vì sao cấp cho mỗi site một khối IP liền nhau?",
     "a": [
      "Gộp được thành một route khi quảng bá",
      "Để tăng tốc độ link",
      "Vì DHCP bắt buộc",
      "Để tắt được NAT"
     ],
     "why": "Bảng route gọn, sự cố trong site cũng ít lan ra ngoài hơn."
    }
   ]
  },
  {
   "id": "special",
   "level": 3,
   "port": "Case khó",
   "title": "Các trường hợp đặc biệt",
   "summary": "Trùng IP khi sáp nhập, hai ISP, DR site, nhà máy, di dời không ngừng dịch vụ.",
   "labs": [],
   "file": "16-design-special.md",
   "lessons": [
    {
     "h": "Dự phòng giả",
     "html": "<p>Trên sơ đồ có hai đường, ngoài đời hỏng cùng lúc:</p>\n<ul>\n<li>Hai ISP nhưng <strong>chung một tuyến cáp</strong> hoặc chung nhà cung cấp hạ tầng. Hỏi rõ lộ trình cáp và điểm vào toà nhà.</li>\n<li>Hai firewall cắm <strong>chung một ổ điện</strong> hoặc chung UPS.</li>\n<li>Hai core nhưng access chỉ có một uplink.</li>\n<li>Đường dự phòng <strong>chưa từng được thử</strong>. Không diễn tập failover thì coi như không có.</li>\n<li>Đường dự phòng có băng thông quá nhỏ, chuyển sang là nghẽn ngay.</li>\n</ul>\n"
    },
    {
     "h": "Hai ISP",
     "html": "<table>\n<thead>\n<tr>\n<th>Cách làm</th>\n<th>Traffic đi ra</th>\n<th>Traffic đi vào server</th>\n<th>Điều kiện</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>Default route + link-monitor</td>\n<td>Dự phòng</td>\n<td>Đổi DNS khi hỏng</td>\n<td>Đơn giản nhất</td>\n</tr>\n<tr>\n<td>SD-WAN</td>\n<td>Chia theo chất lượng</td>\n<td>Vẫn cần DNS hoặc VIP trên cả hai ISP</td>\n<td>Firewall hỗ trợ</td>\n</tr>\n<tr>\n<td>BGP với IP riêng</td>\n<td>Theo chính sách</td>\n<td>Giữ nguyên IP khi một ISP hỏng</td>\n<td>Có ASN và dải IP từ /24</td>\n</tr>\n</tbody></table>\n<ul>\n<li>NAT theo IP của từng ISP nên khi đổi đường, session đang chạy sẽ đứt. Đây là chuyện bình thường, nên nói trước với khách hàng.</li>\n<li>Chạy BGP với hai ISP phải <strong>lọc route quảng bá ra</strong>, chỉ cho dải của mình. Thiếu bộ lọc, công ty bạn có thể thành đường trung chuyển giữa hai ISP.</li>\n</ul>\n<p>Nguồn: <a href=\"https://www.rfc-editor.org/rfc/rfc7454.html\">RFC 7454: vận hành và bảo mật BGP, gồm mốc /24</a></p>\n"
    },
    {
     "h": "Asymmetric routing",
     "html": "<p>Gói đi qua firewall A, gói về qua firewall B. Firewall B không có session nên bỏ gói.</p>\n<div data-fig=\"asym-routing\"></div>\n\n<ul>\n<li>Hay gặp khi: hai firewall độc lập ở hai site, hai đường WAN, PBR chỉ làm một chiều.</li>\n<li>Cách xử lý, ưu tiên từ trên xuống: chỉnh routing cho đối xứng, SNAT tại firewall để ép gói về, đồng bộ session giữa hai firewall.</li>\n<li>Tắt kiểm tra trạng thái (<code>asymroute</code> trên FortiGate) làm firewall mất khả năng bảo vệ. Chỉ dùng để chẩn đoán.</li>\n</ul>\n"
    },
    {
     "h": "Trùng dải IP khi sáp nhập",
     "html": "<p>Hai công ty đều dùng <code>192.168.1.0/24</code>, cần nối VPN ngay.</p>\n<div data-fig=\"trung-ip\"></div>\n\n<pre><code>Công ty A 192.168.1.0/24  -&gt; nhìn từ B là 10.101.1.0/24\nCông ty B 192.168.1.0/24  -&gt; nhìn từ A là 10.102.1.0/24\nA gọi server .50 của B bằng 10.102.1.50\n</code></pre>\n<ul>\n<li>Trên FortiGate: mỗi bên dùng IP Pool để đổi nguồn và VIP để đổi đích, dải ảo cùng kích thước dải thật. Phase 2 selector và route dùng <strong>dải ảo</strong>.</li>\n<li>DNS phải trả về IP ảo cho bên kia. Ứng dụng ghi cứng IP bên trong sẽ hỏng.</li>\n<li>NAT chỉ là giải pháp tạm. Kế hoạch dài hơi là đổi IP một bên, làm theo từng VLAN.</li>\n</ul>\n"
    },
    {
     "h": "Nhiều chi nhánh",
     "html": "<ul>\n<li><strong>Hub-spoke</strong>: dễ quản lý, nhưng chi nhánh nói chuyện với nhau phải vòng qua hub.</li>\n<li><strong>Full mesh</strong>: n chi nhánh cần n × (n − 1) ÷ 2 tunnel. 40 site là 780 tunnel, không quản nổi bằng tay.</li>\n<li><strong>ADVPN / DMVPN</strong>: dựng hub-spoke, khi hai chi nhánh cần nói chuyện thì tự mở tunnel trực tiếp.</li>\n<li>Cấu hình bằng template tập trung (FortiManager, Ansible), không gõ tay từng site.</li>\n</ul>\n"
    },
    {
     "h": "Kéo VLAN giữa hai data center",
     "html": "<p>Thường xuất phát từ yêu cầu di chuyển máy ảo mà giữ nguyên IP.</p>\n<ul>\n<li>Rủi ro: loop hay bão broadcast ở một bên <strong>kéo sập cả hai</strong>. Mất link giữa hai bên thì gặp split-brain.</li>\n<li>Hỏi lại trước: ứng dụng có thật sự cần Layer 2 không? Đổi DNS hoặc load balancer thường là đủ.</li>\n<li>Nếu bắt buộc: dùng VXLAN EVPN thay vì kéo trunk thẳng, giới hạn broadcast, và có site thứ ba làm trọng tài cho cluster.</li>\n</ul>\n<p>Nguồn: <a href=\"https://www.cisco.com/c/en/us/products/collateral/switches/nexus-9000-series-switches/white-paper-c11-739942.html\">Cisco: VXLAN EVPN Multi-Site</a> (phần lan sự cố. Phần split-brain và trọng tài là kinh nghiệm chung, chưa có link)</p>\n"
    },
    {
     "h": "DR site",
     "html": "<table>\n<thead>\n<tr>\n<th>Kiểu</th>\n<th>Thời gian khôi phục</th>\n<th>Chi phí</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>Cold: có phòng, điện, đường truyền, chưa có máy</td>\n<td>Vài ngày tới vài tuần</td>\n<td>Thấp</td>\n</tr>\n<tr>\n<td>Warm: có sẵn máy, <strong>chưa nạp</strong> phần mềm và dữ liệu</td>\n<td>Vài giờ tới vài ngày</td>\n<td>Vừa</td>\n</tr>\n<tr>\n<td>Hot: đủ máy, phần mềm và dữ liệu mới nhất</td>\n<td>Nhanh, tuỳ cách chuyển người dùng sang</td>\n<td>Cao</td>\n</tr>\n<tr>\n<td>Mirrored: bản sao y hệt, đồng bộ theo thời gian thực</td>\n<td>Gần như không ngừng</td>\n<td>Cao nhất</td>\n</tr>\n</tbody></table>\n<p>Đây là cách gọi của NIST. Nhiều hãng gọi &quot;warm&quot; rộng hơn, gồm cả site đã nhận dữ liệu sao chép. Khi trao đổi nên nói rõ site đó <strong>có sẵn gì</strong>, đừng chỉ nói tên.</p>\n<p>Nguồn: <a href=\"https://nvlpubs.nist.gov/nistpubs/legacy/sp/nistspecialpublication800-34r1.pdf\">NIST SP 800-34</a></p>\n<div data-fig=\"dr-site\"></div>\n\n<ul>\n<li>Sao chép đồng bộ cho RPO gần 0 nhưng ứng dụng phải chờ độ trễ của đường truyền, nên hai site không được quá xa nhau.</li>\n<li>Backup phải có bản <strong>offline hoặc không sửa được</strong>. Sao chép sang DR không chống được ransomware, vì dữ liệu bị mã hoá cũng được sao chép theo (<a href=\"https://www.cisa.gov/sites/default/files/2023-06/stopransomware_guide_508c_0.pdf\">CISA: StopRansomware Guide</a>).</li>\n</ul>\n"
    },
    {
     "h": "Nhà máy và mạng OT",
     "html": "<ul>\n<li>Ưu tiên của OT là <strong>an toàn cho người trước</strong>, rồi tới chạy liên tục, toàn vẹn, cuối cùng mới là bảo mật dữ liệu. Nhiều thiết bị không khởi động lại tuỳ ý được, và bản vá phải thử kỹ trước (<a href=\"https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-82r3.pdf\">NIST SP 800-82</a>).</li>\n<li>Tách IT và OT bằng <strong>industrial DMZ</strong>. IT không nói chuyện thẳng với PLC, mọi dữ liệu đi qua máy chủ trung gian trong DMZ (<a href=\"https://www.cisco.com/c/en/us/td/docs/solutions/Verticals/CPwE/3-5-1/IDMZ/DIG/CPwE_IDMZ_2_CVD/CPwE_IDMZ_2_Chap1.html\">Cisco: CPwE Industrial DMZ</a>).</li>\n<li>Nhà cung cấp bảo trì từ xa: qua jump host, có MFA, có giờ giấc và ghi lại phiên.</li>\n<li>Đưa IPS vào chế độ chỉ giám sát trước khi bật chặn.</li>\n</ul>\n"
    },
    {
     "h": "Di dời mà không ngừng dịch vụ",
     "html": "<ol>\n<li>Ghi lại hiện trạng: bảng route, ARP, MAC, session, luồng traffic thật.</li>\n<li>Dựng hệ thống mới <strong>song song</strong>, nối với hệ thống cũ bằng link tạm.</li>\n<li>Giảm TTL của DNS và thời gian lease DHCP trước vài ngày.</li>\n<li>Chuyển từng VLAN, bắt đầu từ VLAN ít rủi ro.</li>\n<li>Mỗi bước có bài kiểm tra đạt/không đạt, <strong>mốc giờ phải quay lui</strong> và cách quay lui đã thử.</li>\n<li>Theo dõi vài ngày rồi mới tháo đồ cũ.</li>\n</ol>\n<p>Bẫy hay gặp: thiết bị mới dùng lại IP gateway cũ nhưng máy trạm còn nhớ MAC cũ trong ARP. Cần gratuitous ARP hoặc xoá cache ARP (<a href=\"https://www.rfc-editor.org/rfc/rfc5227.html\">RFC 5227: ARP Announcement</a>).</p>\n"
    }
   ],
   "quiz": [
    {
     "id": "special-wj27o1",
     "q": "Công ty có hai ISP nhưng máy xúc làm đứt cả hai cùng lúc. Sai sót thiết kế là gì?",
     "a": [
      "Hai đường đi chung tuyến cáp vật lý",
      "Thiếu BGP",
      "Thiếu SD-WAN",
      "Priority đặt sai"
     ],
     "why": "Dự phòng phải khác nhau cả về lộ trình vật lý."
    },
    {
     "id": "special-1s1pkkp",
     "q": "Muốn server giữ nguyên IP public khi một ISP hỏng, cần gì?",
     "a": [
      "Dải IP riêng từ /24 quảng bá BGP qua cả hai ISP",
      "Hai default route",
      "Floating static",
      "PAT trên cả hai đường"
     ],
     "why": "Prefix IPv4 dài hơn /24 thường bị các nhà mạng lọc bỏ trên Internet."
    },
    {
     "id": "special-1x673r",
     "q": "Chạy BGP với hai ISP mà không lọc route quảng bá ra. Rủi ro?",
     "a": [
      "Mạng của mình thành đường trung chuyển giữa hai ISP",
      "Mất default route",
      "NAT bị tắt",
      "OSPF ngừng chạy"
     ],
     "why": "Chỉ quảng bá đúng dải của mình."
    },
    {
     "id": "special-1j0oqz3",
     "q": "Hai công ty sáp nhập cùng dùng 192.168.1.0/24, cần VPN trong tuần này. Cách nhanh và đúng?",
     "a": [
      "NAT hai chiều sang hai dải ảo không trùng nhau",
      "Để Phase 2 selector giống nhau là chạy",
      "Kéo Layer 2 giữa hai công ty",
      "Đổi subnet mask thành /23"
     ],
     "why": "Đổi IP là giải pháp lâu dài, NAT giúp có kết nối ngay."
    },
    {
     "id": "special-1upnvrd",
     "q": "20 site làm full mesh thủ công cần bao nhiêu tunnel?",
     "a": [
      "190",
      "20",
      "400",
      "40"
     ],
     "why": "20 × 19 ÷ 2 = 190. Đây là lý do có ADVPN và DMVPN."
    },
    {
     "id": "special-rcj23d",
     "q": "Gói đi qua FW-A, gói về qua FW-B và bị drop. Cách xử lý nên ưu tiên?",
     "a": [
      "Chỉnh routing cho hai chiều đi cùng một firewall",
      "Bật asymroute vĩnh viễn",
      "Tắt firewall policy",
      "Tăng MTU"
     ],
     "why": "Tắt kiểm tra trạng thái là bỏ luôn lý do có firewall."
    },
    {
     "id": "special-mxwcww",
     "q": "Sếp muốn kéo một VLAN qua hai data center để di chuyển máy ảo. Nên trả lời thế nào trước?",
     "a": [
      "Hỏi ứng dụng có thật sự cần Layer 2, vì lỗi một bên có thể lan sang bên kia",
      "Làm ngay bằng trunk",
      "Từ chối vì không thể làm",
      "Đề nghị tắt STP"
     ],
     "why": "Nếu vẫn cần thì dùng VXLAN EVPN và có trọng tài cho cluster."
    },
    {
     "id": "special-1qo56s7",
     "q": "Đã sao chép dữ liệu liên tục sang DR site. Có cần backup nữa không?",
     "a": [
      "Có, vì dữ liệu hỏng hoặc bị mã hoá cũng được sao chép theo",
      "Không, DR site chính là backup",
      "Chỉ cần nếu hai site gần nhau",
      "Chỉ cần backup cấu hình"
     ],
     "why": "Sao chép chống hỏng phần cứng, backup chống mất và hỏng dữ liệu."
    },
    {
     "id": "special-1yxmp6s",
     "q": "Phần nào hay bị thiếu nhất trong kế hoạch thay core switch lúc nửa đêm?",
     "a": [
      "Mốc giờ quay lui và cách quay lui đã thử",
      "Màu dây mạng",
      "Tên VLAN mới",
      "Hostname mới"
     ],
     "why": "Không có mốc quay lui thì dễ cố sửa tới sáng, và người dùng vào làm khi hệ thống chưa chạy."
    }
   ]
  },
  {
   "id": "wifi",
   "level": 4,
   "port": "Wi-Fi",
   "title": "Wi-Fi: nền tảng và thiết kế",
   "summary": "Băng tần, SNR, roaming, bảo mật và cách khảo sát trước khi lắp AP.",
   "labs": [],
   "file": "17-wifi.md",
   "lessons": [
    {
     "h": "Băng tần và kênh",
     "html": "<ul>\n<li><strong>2.4 GHz</strong>: tầm xa, xuyên tường tốt, nhưng chỉ có 3 kênh không chồng nhau (1, 6, 11 với độ rộng 20 MHz). Nhiễu từ Bluetooth, lò vi sóng.</li>\n<li><strong>5 GHz</strong>: nhiều kênh hơn, một số kênh (DFS) phải nhường radar. AP phải đổi kênh khi gặp radar nên client có thể bị gián đoạn.</li>\n<li><strong>6 GHz</strong> (Wi-Fi 6E trở lên): kênh rộng, sạch, không có thiết bị đời cũ. Tầm ngắn hơn 5 GHz.</li>\n<li>Độ rộng kênh 40/80/160 MHz tăng tốc độ nhưng làm giảm số kênh. Môi trường đông AP nên giữ 20 MHz (2.4 GHz) và 20 hoặc 40 MHz (5 GHz).</li>\n</ul>\n<p>Đọc thêm: bảng kênh và quy định công suất khác nhau theo quốc gia (regulatory domain). Đặt đúng country code trên controller.</p>\n<p>Nguồn: <a href=\"https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/technical-reference/wireless-rf-reference-guide.html\">Cisco: Wireless RF Reference Guide</a>, <a href=\"https://www.cisco.com/c/en/us/products/collateral/wireless/access-points/enterprise-best-practices-ios-ipados-wp.pdf\">Cisco: Best Practices cho thiết bị Apple</a></p>\n"
    },
    {
     "h": "Co-channel và airtime",
     "html": "<ul>\n<li><strong>Co-channel interference (CCI)</strong>: hai AP cùng kênh nghe thấy nhau thì phải <strong>chia nhau airtime</strong>, dù không gây lỗi gói. Đây là lý do &quot;thêm AP mà Wi-Fi chậm hơn&quot;.</li>\n<li><strong>Adjacent-channel</strong>: kênh lệch nhau (ví dụ 1 và 3) chồng phổ. AP không đọc được frame của bên kia nên không nhường nhau được, mỗi bên chỉ là nhiễu của bên còn lại. Vì vậy nên tránh hẳn, dùng 1, 6, 11.</li>\n<li>Cách giảm: tắt data rate thấp (1, 2, 5.5 Mbps) để beacon và ACK tốn ít airtime hơn (đừng tắt ở nơi AP thưa, client ở xa sẽ mất sóng), hạ công suất AP, bỏ SSID thừa (mỗi SSID thêm beacon chiếm airtime). Meraki khuyên không quá 3 SSID trên mỗi AP, chỉ lên tới 5 khi thật cần.</li>\n<li>RRM (Cisco) và ARM/AirMatch (Aruba) tự chọn kênh và công suất. Vẫn nên kiểm tra kết quả, đừng tin mù.</li>\n<li>Trên Aruba AOS 8: <strong>ARM</strong> chạy ở controller standalone, từng AP tự quyết kênh và công suất. <strong>AirMatch</strong> chỉ có khi dùng Mobility Conductor: Conductor tính cho toàn mạng rồi áp mỗi ngày một lần, mặc định 5 giờ sáng. Hai cơ chế không dùng cùng lúc.</li>\n</ul>\n<p>Nguồn: <a href=\"https://arubanetworking.hpe.com/techdocs/ArubaOS/AOS_8x_WebHelp/Content/arubaos-solutions/arm/rf-plan-chan-mgmt.htm\">HPE Aruba: RF Planning and Channel Management</a>, <a href=\"https://arubanetworking.hpe.com/techdocs/CLI-Bank/Content/aos8/airmatch-prof.htm\">HPE Aruba: lệnh airmatch profile</a></p>\n<p>Nguồn về nhiễu và số SSID: <a href=\"https://www.cisco.com/c/en/us/td/docs/wireless/controller/8-5/Enterprise-Mobility-8-5-Design-Guide/Enterprise_Mobility_8-5_Deployment_Guide/wlanrf.html\">Cisco: WLAN RF Design Considerations</a>, <a href=\"https://documentation.meraki.com/MR/WiFi_Basics_and_Best_Practices/Multi-SSID_Deployment_Considerations\">Meraki: Multi-SSID Deployment Considerations</a></p>\n<div data-fig=\"wifi-co-channel\"></div>\n"
    },
    {
     "h": "RSSI, SNR và mốc thiết kế",
     "html": "<ul>\n<li><strong>RSSI</strong>: mức tín hiệu thu, đơn vị dBm (số âm, càng gần 0 càng mạnh).</li>\n<li><strong>SNR</strong> = tín hiệu trừ nền nhiễu (noise floor). Ví dụ -65 dBm và noise -95 dBm cho SNR 30 dB.</li>\n<li>Mốc của Cisco cho <strong>voice</strong>: tại mép cell RSSI từ -67 dBm, SNR từ 25 dB. Vùng chồng lấp cell khoảng 15 tới 20 % ở 5 GHz, ít nhất 20 % ở 2.4 GHz. Tài liệu cho từng dòng điện thoại có thể đòi cao hơn.</li>\n<li>Mốc của Aruba cho campus Wi-Fi 6/6E: chọn RSSI mục tiêu trong khoảng -55 tới -65 dBm, tuỳ nhu cầu dung lượng.</li>\n<li>Client thường phát yếu hơn AP. Ví dụ minh hoạ: AP phát 20 dBm, điện thoại chỉ phát 12 dBm. Đặt công suất AP cao hơn client quá nhiều thì client nghe được AP, còn AP không nghe được client.</li>\n</ul>\n<p>Nguồn: <a href=\"https://www.cisco.com/c/en/us/support/docs/wireless/5500-series-wireless-controllers/116057-site-survey-guidelines-wlan-00.html\">Cisco: Site Survey Guidelines for WLAN Deployment</a>, <a href=\"https://www.cisco.com/c/en/us/td/docs/wireless/technology/vowlan/troubleshooting/vowlan_troubleshoot/8_Site_Survey_RF_Design_Valid.pdf\">Cisco: VoWLAN Troubleshooting Guide, Site Survey RF Design</a>, <a href=\"https://arubanetworking.hpe.com/techdocs/VSG/docs/010-campus-design/esp-campus-design-047-rf-design/\">HPE Aruba: Campus RF Design</a></p>\n"
    },
    {
     "h": "Chuẩn Wi-Fi 5, 6, 6E, 7",
     "html": "<ul>\n<li><strong>Wi-Fi 5 (802.11ac)</strong>: chỉ 5 GHz.</li>\n<li><strong>Wi-Fi 6 (802.11ax)</strong>: 2.4 và 5 GHz. Thêm <strong>OFDMA</strong> (chia kênh cho nhiều client cùng lúc), <strong>BSS coloring</strong>, <strong>TWT</strong> (hẹn giờ ngủ). Lợi ở nơi đông client, không chỉ tốc độ đỉnh.</li>\n<li><strong>Wi-Fi 6E</strong>: Wi-Fi 6 mở rộng sang 6 GHz.</li>\n<li><strong>Wi-Fi 7 (802.11be)</strong>: kênh 320 MHz ở 6 GHz, 4096-QAM, <strong>MLO</strong> (một client dùng nhiều băng cùng lúc).</li>\n<li>Client đời cũ hoặc ở xa, chạy tốc độ thấp, <strong>chiếm nhiều airtime hơn</strong> cho cùng lượng dữ liệu, nên các client khác còn ít thời gian để truyền. Nó không ép client khác xuống tốc độ của nó. Đo bằng số client thật, đừng chỉ nhìn nhãn &quot;Gbps&quot; trên hộp.</li>\n</ul>\n"
    },
    {
     "h": "Roaming: 802.11k, v, r",
     "html": "<ul>\n<li><strong>802.11k</strong>: AP đưa cho client danh sách AP lân cận, đỡ phải scan.</li>\n<li><strong>802.11v</strong>: AP gợi ý client chuyển sang AP tốt hơn (BSS transition).</li>\n<li><strong>802.11r</strong> (Fast Transition): bỏ bước 4-way handshake đầy đủ khi chuyển AP, quan trọng với voice. Với 802.1X, nếu không bật 11r hoặc OKC/PMK caching thì mỗi lần roam phải qua RADIUS lại, gây trễ.</li>\n<li>Một số client cũ không nhận được beacon có 802.11r. Nếu thấy một nhóm máy không kết nối được sau khi bật FT, thử tắt 11r hoặc dùng chế độ mixed (Cisco hiện khuyên mixed thay cho adaptive).</li>\n<li>Client là bên <strong>quyết định</strong> roam. AP chỉ gợi ý. Client &quot;sticky&quot; bám AP xa là lỗi phổ biến.</li>\n</ul>\n<p>Nguồn: <a href=\"https://www.cisco.com/c/en/us/support/docs/wireless/catalyst-9800-series-wireless-controllers/221671-understand-802-11r-11k-11v-fast-roams-on.html\">Cisco: 802.11r/k/v trên 9800</a>, <a href=\"https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/technical-reference/c9800-best-practices.html\">Cisco: Catalyst 9800 Best Practices</a></p>\n<div data-fig=\"wifi-roaming\"></div>\n"
    },
    {
     "h": "Bảo mật: WPA2, WPA3, OWE",
     "html": "<ul>\n<li><strong>WPA2-Personal</strong> dùng PSK, <strong>WPA2-Enterprise</strong> dùng 802.1X (xem bài RADIUS).</li>\n<li><strong>WPA3-Personal</strong> dùng <strong>SAE</strong> thay PSK, chống đoán mật khẩu offline. <strong>WPA3-Enterprise</strong> bắt buộc PMF.</li>\n<li><strong>OWE</strong> (Enhanced Open): mạng mở nhưng mã hoá từng client, không cần mật khẩu.</li>\n<li><strong>PMF</strong> (802.11w): bảo vệ management frame, chống deauth giả.</li>\n<li><strong>6 GHz</strong>: không cho WPA2. Phải WPA3 hoặc OWE, PMF bắt buộc, và SAE phải dùng hash-to-element (H2E). Enhanced Open transition mode không dùng ở 6 GHz.</li>\n<li>SSID WPA2 và WPA3 chung (transition mode) giúp client cũ, nhưng chỉ ở 2.4 và 5 GHz.</li>\n</ul>\n<p>Nguồn: <a href=\"https://www.cisco.com/c/en/us/products/collateral/wireless/catalyst-9100ax-access-points/wpa3-dep-guide-og.html\">Cisco WPA3 Deployment Guide</a>, <a href=\"https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Encryption_and_Authentication/WPA3_Encryption_and_Configuration_Guide\">Meraki WPA3 Guide</a></p>\n"
    },
    {
     "h": "Quy trình thiết kế và khảo sát",
     "html": "<ol>\n<li><strong>Yêu cầu</strong>: số client, loại ứng dụng (voice, video, IoT), băng tần cần, dung lượng mỗi client.</li>\n<li><strong>Predictive survey</strong> trên bản vẽ (Ekahau, hoặc công cụ của hãng) để ước lượng số AP và vị trí.</li>\n<li><strong>Pre-install/AP-on-a-stick survey</strong> ở những chỗ khó (kho, hành lang kim loại) để đo thật.</li>\n<li>Lắp, rồi <strong>post-install survey</strong>: kiểm tra RSSI, SNR, overlap, roaming bằng thiết bị thật của người dùng.</li>\n</ol>\n<ul>\n<li>Tính dung lượng, không chỉ vùng phủ: một AP phủ kín phòng họp vẫn nghẽn nếu 50 người cùng gọi video.</li>\n<li>Vật liệu: bê tông, thang máy, kính low-E suy hao mạnh. Cisco ghi mức điển hình: tường thạch cao 3 dB, gạch 10 dB, bê tông 12 dB (<a href=\"https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/technical-reference/wireless-rf-reference-guide.html\">RF Reference Guide</a>). Thực tế lệch nhiều, hãy đo.</li>\n</ul>\n"
    },
    {
     "h": "Lỗi hay gặp và cách chẩn đoán",
     "html": "<ul>\n<li><strong>Kết nối được nhưng chậm</strong>: nhìn SNR, retry %, channel utilization, rồi co-channel. Ít khi là lỗi WAN.</li>\n<li><strong>Rớt khi đi bộ</strong>: roaming (11r chưa bật, client sticky, vùng chồng quá ít).</li>\n<li><strong>Không join được SSID, chỉ một loại máy</strong>: bảo mật không khớp (WPA3-only, 11r, PMF).</li>\n<li><strong>Không có IP</strong>: lỗi DHCP hoặc VLAN trên uplink AP, không phải radio.</li>\n<li><strong>Nhiều máy cùng rớt giờ cố định</strong>: radar DFS, hoặc thiết bị nhiễu (lò vi sóng, camera).</li>\n<li>Công cụ: lệnh <code>show</code> trên controller theo client MAC, Wi-Fi analyzer trên laptop, capture 802.11 (monitor mode).</li>\n<li>Đọc log của client (Windows: <code>netsh wlan show wlanreport</code>) để thấy lý do rớt (<a href=\"https://learn.microsoft.com/en-us/troubleshoot/windows-client/networking/wireless-network-connectivity-issues-troubleshooting\">Microsoft: wireless network report</a>).</li>\n</ul>\n"
    }
   ],
   "quiz": [
    {
     "id": "wifi-9tw12h",
     "q": "Hai AP cùng kênh 36 nghe thấy nhau. Hậu quả chính?",
     "a": [
      "Chúng chia nhau airtime nên thông lượng mỗi cell giảm",
      "Gói bị lỗi CRC liên tục như nhiễu kênh lân cận",
      "Controller tự tắt một trong hai AP",
      "Client không thể roam giữa hai AP"
     ],
     "why": "Co-channel không phá gói nhưng bắt hai AP chờ nhau (CSMA/CA)."
    },
    {
     "id": "wifi-154yh7w",
     "q": "Client báo RSSI -65 dBm, noise floor -95 dBm. SNR là bao nhiêu?",
     "a": [
      "30 dB",
      "160 dB",
      "65 dB",
      "95 dB"
     ],
     "why": "SNR = -65 trừ (-95) = 30 dB."
    },
    {
     "id": "wifi-mdhhj9",
     "q": "Sau khi bật 802.11r, một nhóm laptop đời cũ không kết nối được SSID. Nên làm gì trước?",
     "a": [
      "Thử tắt 11r hoặc dùng chế độ FT mixed cho SSID đó",
      "Giảm công suất phát của AP xuống 5 dBm",
      "Đổi băng tần từ 5 GHz sang 2.4 GHz",
      "Thêm một SSID mới cho mỗi laptop"
     ],
     "why": "Client cũ có thể không hiểu thông tin FT trong beacon."
    },
    {
     "id": "wifi-a4lmf9",
     "q": "Điều nào đúng với SSID chạy trên 6 GHz?",
     "a": [
      "Bắt buộc WPA3 hoặc OWE, và PMF",
      "Cho phép WPA2-Personal nếu mật khẩu dài",
      "Chỉ cần WPA2 kèm PMF tuỳ chọn",
      "Không cần mã hoá vì 6 GHz ít nhiễu"
     ],
     "why": "6 GHz không cho WPA2. PMF bắt buộc."
    },
    {
     "id": "wifi-efykx0",
     "q": "Ai là bên quyết định chuyển sang AP khác khi roam?",
     "a": [
      "Client",
      "AP đang phục vụ",
      "Controller",
      "RADIUS server"
     ],
     "why": "11k và 11v chỉ gợi ý. Client mới là bên quyết định."
    },
    {
     "id": "wifi-1kooiya",
     "q": "Người dùng báo Wi-Fi chậm, SNR tốt, channel utilization 85 %. Nghi gì trước?",
     "a": [
      "Airtime bị chiếm bởi co-channel, data rate thấp hoặc quá nhiều SSID",
      "Mật khẩu PSK sai",
      "Sai VLAN trên cổng switch",
      "Chứng chỉ RADIUS server hết hạn"
     ],
     "why": "SNR tốt nhưng airtime đầy cho thấy vấn đề ở cạnh tranh kênh, không phải kết nối."
    }
   ]
  },
  {
   "id": "wifi-vendor",
   "level": 4,
   "port": "Cisco Aruba",
   "title": "Cisco và Aruba: kiến trúc wireless",
   "summary": "So khái niệm của hai hãng và chọn giải pháp theo quy mô.",
   "labs": [],
   "file": "18-wifi-vendor.md",
   "lessons": [
    {
     "h": "Ba mô hình quản lý",
     "html": "<ul>\n<li><strong>Controller-based</strong>: AP là &quot;lightweight&quot;, nhận cấu hình từ controller qua tunnel. Cisco dùng <strong>CAPWAP</strong>. Aruba AOS 8 dùng <strong>PAPI</strong> (quản lý) và GRE (dữ liệu).</li>\n<li><strong>Cloud-managed</strong>: AP (và gateway) được quản lý từ cloud, ví dụ Meraki, Aruba Central. Dữ liệu người dùng thường thoát thẳng ra LAN tại chi nhánh.</li>\n<li><strong>Autonomous</strong>: mỗi AP tự chạy, cấu hình riêng từng cái. <strong>Instant</strong> (Aruba): một AP đóng vai virtual controller cho cả cụm, không cần controller riêng.</li>\n<li>Câu hỏi phỏng vấn kinh điển: &quot;dữ liệu client đi qua controller hay thoát tại AP?&quot; Đó là khác biệt giữa <strong>central switching</strong> (tunnel về controller) và <strong>local switching</strong> (bridge tại AP).</li>\n</ul>\n"
    },
    {
     "h": "CAPWAP và port cần mở (Cisco)",
     "html": "<ul>\n<li>AP tìm controller (DHCP option 43, DNS <code>CISCO-CAPWAP-CONTROLLER</code>, hoặc cấu hình tay), rồi dựng CAPWAP tunnel.</li>\n<li><strong>UDP 5246</strong>: control. <strong>UDP 5247</strong>: data. IPv6 dùng UDP Lite (protocol 136) trên cùng port.</li>\n<li>Mobility giữa các controller dùng port riêng: <strong>UDP 16666</strong> control, <strong>UDP 16667</strong> data (<a href=\"https://www.cisco.com/c/en/us/support/docs/wireless/catalyst-9800-series-wireless-controllers/213913-building-mobility-tunnels-on-catalyst-98.pdf\">Cisco: Mobility Topologies trên 9800</a>).</li>\n<li>Firewall ở giữa AP và WLC phải cho hai port 5246 và 5247. Bắt tay xong mà không join: kiểm tra chứng chỉ AP/WLC, đồng hồ (NTP), và MTU.</li>\n</ul>\n<p>Nguồn: <a href=\"https://www.cisco.com/c/en/us/products/collateral/wireless/unified-wireless-network-sg.html\">Cisco Unified Wireless Network Solution Guide</a></p>\n<div data-fig=\"wifi-central-local\"></div>\n"
    },
    {
     "h": "Cisco Catalyst 9800",
     "html": "<ul>\n<li><strong>Local mode</strong>: traffic client đi tunnel CAPWAP về WLC rồi ra VLAN tại WLC. Dùng ở campus.</li>\n<li><strong>FlexConnect</strong>: AP vẫn thuộc WLC nhưng switch dữ liệu tại chỗ (local switching) và có thể sống tiếp khi mất WLC. Dùng cho chi nhánh qua WAN.</li>\n<li>Mô hình cấu hình dựa trên <strong>tag</strong>. Mỗi AP gắn ba tag:<ul>\n<li><strong>Policy tag</strong>: ghép WLAN profile với policy profile.</li>\n<li><strong>Site tag</strong>: AP join profile, và AP chạy local hay Flex.</li>\n<li><strong>RF tag</strong>: cấu hình radio (RRM).</li>\n</ul>\n</li>\n<li><strong>WLAN profile</strong>: SSID và bảo mật. <strong>Policy profile</strong>: VLAN, ACL, QoS, và AAA override.</li>\n<li><strong>HA SSO</strong>: hai WLC chạy active/standby, chuyển đổi mà AP và client không mất phiên.</li>\n<li><strong>Meraki</strong>: quản lý bằng dashboard cloud, ít tuỳ chỉnh nhưng triển khai nhanh. Phù hợp nhiều chi nhánh nhỏ, ít nhân sự.</li>\n</ul>\n<p>Nguồn: <a href=\"https://www.cisco.com/content/en/us/products/collateral/wireless/catalyst-9800-series-wireless-controllers/guide-c07-743627.html\">Cisco Catalyst 9800 Configuration Best Practices</a></p>\n"
    },
    {
     "h": "Aruba: AOS 8, Instant, AOS 10",
     "html": "<ul>\n<li><strong>AOS 8</strong>: <strong>Mobility Conductor</strong> (trước là Mobility Master) quản lý cấu hình tập trung. <strong>Managed device</strong> (controller) chạy dữ liệu và cắm AP.</li>\n<li><strong>Instant</strong>: cụm AP không controller, một AP là virtual controller. Hợp văn phòng nhỏ.</li>\n<li><strong>AOS 10</strong>: AP chạy firmware AOS 10, quản lý bằng <strong>Aruba Central</strong>. <strong>Gateway</strong> là tuỳ chọn. Cần gateway khi muốn tunnel dữ liệu, khi không kéo được VLAN client tới mọi AP mà vẫn cần roaming mượt, hoặc khi một vùng roaming vượt <strong>500 AP hay 5000 client</strong>.</li>\n<li>AOS 10 có gateway: dịch vụ <strong>tunnel orchestrator</strong> trên Central sinh khoá và dựng tunnel giữa AP với gateway.<ul>\n<li><strong>IPsec</strong> chở traffic điều khiển. <strong>GRE</strong> chở dữ liệu client.</li>\n<li>Ở campus, GRE mặc định <strong>không</strong> nằm trong IPsec. Dữ liệu vẫn được bảo vệ bằng mã hoá của SSID. Muốn bọc thêm IPsec thì bật <strong>Data Encryption</strong> trên Central (mặc định tắt).</li>\n<li>Ở <strong>Microbranch</strong> (AP tại nhà hoặc site nhỏ, nối về qua WAN), GRE chạy trong IPsec.</li>\n</ul>\n</li>\n<li>AOS 10 mất kết nối Central: client vẫn vào mạng và roam được, AP và gateway chạy tiếp với cấu hình đang có, RADIUS vẫn dùng được nếu còn tới được server. Không đổi được cấu hình, không có kế hoạch kênh mới, và client mới không vào được nếu SSID dùng dịch vụ xác thực trên cloud.</li>\n</ul>\n<p>Nguồn: <a href=\"https://arubanetworking.hpe.com/techdocs/aos/aos10/services/oto/\">HPE Aruba: Tunnel orchestrator</a>, <a href=\"https://arubanetworking.hpe.com/techdocs/central/2.5.8/content/aos10x/cfg/aps/data-encryption.htm\">HPE Aruba: GRE over IPsec</a>, <a href=\"https://arubanetworking.hpe.com/techdocs/aos/aos10/design/gateway/\">HPE Aruba: Gateway deployments</a>, <a href=\"https://arubanetworking.hpe.com/techdocs/aos/aos10/survivability/\">HPE Aruba: Survivability</a></p>\n"
    },
    {
     "h": "AOS 8: AP nói chuyện với controller",
     "html": "<ul>\n<li><strong>Dữ liệu client</strong> đi trong <strong>GRE</strong> (IP protocol 47). Mỗi BSSID một tunnel GRE, cộng một tunnel keepalive. Ví dụ 2 SSID phát trên 2 băng tần: 4 + 1 = 5 tunnel.</li>\n<li><strong>Điều khiển</strong> dùng <strong>PAPI</strong> (UDP 8211), bản thân nó không an toàn. <strong>CPsec</strong> (Control Plane Security, bật mặc định) bọc PAPI trong IPsec qua <strong>UDP 4500</strong>. CPsec không mã hoá GRE.</li>\n<li>Vì vậy firewall giữa campus AP và controller cần <strong>UDP 4500 và GRE</strong>, cùng UDP 8211. Các nguồn không thống nhất việc bỏ được 8211 khi đã bật CPsec, nên kiểm tra theo bản AOS đang dùng.</li>\n<li>Remote AP: UDP 4500. Giữa hai controller: UDP 500, UDP 4500 và ESP (protocol 50).</li>\n<li>CPsec chỉ cấp chứng chỉ cho AP nằm trong <strong>allowlist</strong> (bản cũ gọi là whitelist). Tự cấp chứng chỉ (auto cert provisioning) mặc định tắt. AP mới không lên thì kiểm tra allowlist. Nếu bật tự cấp để lắp hàng loạt thì giới hạn dải IP và tắt lại khi xong, kẻo AP lạ cũng được nhận.</li>\n<li>AP tìm controller: địa chỉ khai sẵn trên AP, DHCP option 43, ADP (chỉ dùng khi không nhận được option 43), và tên DNS <code>aruba-master</code> (AP ra từ 8.9 trở đi dùng <code>aruba-conductor</code>). ADP dùng broadcast hoặc multicast nên thường chỉ chạy trong cùng subnet.</li>\n<li>Forwarding mode của virtual AP: <strong>tunnel</strong> (AP chuyển nguyên frame 802.11 về, controller giải mã), <strong>decrypt-tunnel</strong> (AP giải mã, gửi frame 802.3 qua GRE), <strong>bridge</strong>, <strong>split-tunnel</strong>.</li>\n<li>Lệnh xem: <code>show ap bss-table</code>, <code>show datapath tunnel table</code>.</li>\n</ul>\n<p>Nguồn: <a href=\"https://arubanetworking.hpe.com/techdocs/ArubaOS/AOS_8x_WebHelp/Content/arubaos-solutions/external-firewallconf/fire-port-conf-arub.htm\">HPE Aruba: Communication Between Aruba Devices</a>, <a href=\"https://arubanetworking.hpe.com/techdocs/ArubaOS/AOS_8x_WebHelp/Content/arubaos-solutions/controlplane/conf-cpse.htm\">HPE Aruba: Configuring Control Plane Security</a>, <a href=\"https://arubanetworking.hpe.com/techdocs/ArubaOS/AOS_8x_WebHelp/Content/arubaos-solutions/access-points/enab-ctrl-disc.htm\">HPE Aruba: Controller Discovery</a>, <a href=\"https://arubanetworking.hpe.com/techdocs/CLI-Bank/Content/aos8/wlan-virtual-ap.htm\">HPE Aruba: lệnh wlan virtual-ap</a>. Cách đếm tunnel GRE theo một khoá học ACMA, chưa thấy trong tài liệu hãng.</p>\n"
    },
    {
     "h": "Forwarding mode (AOS 10) và role",
     "html": "<ul>\n<li><strong>Bridge</strong>: AP thả traffic ra VLAN tại chỗ. RADIUS request lấy source IP là AP mà client đang nối, nên RADIUS server phải khai mọi AP hoặc cả dải IP quản lý của AP.</li>\n<li><strong>Tunnel</strong>: traffic về gateway. RADIUS request đi từ gateway, nên trên RADIUS server khai các gateway là đủ. Có cluster thì khai đủ từng gateway.</li>\n<li><strong>Mixed</strong>: VLAN gán cho client <strong>có</strong> trên cluster gateway thì tunnel, <strong>không có</strong> thì bridge. Cần VLAN riêng cho hai nhóm, không trùng nhau, và một default VLAN cho client không được gán VLAN. RADIUS thấy IP management của gateway.</li>\n<li>Cạm bẫy của mixed ở chi nhánh: nếu AP và gateway không được tách lớp 3 thì client luôn bị tunnel. Cần bridge thì tạo profile bridge riêng.</li>\n<li>Forwarding mode <strong>không đổi được</strong> sau khi lưu WLAN profile. Muốn đổi, tạo profile mới.</li>\n<li><strong>Role-based firewall</strong>: Aruba gắn <strong>user role</strong> (tập luật firewall, VLAN, QoS) cho từng client sau khi xác thực. Gán role bằng RADIUS (xem bài RADIUS) hoặc luật cục bộ. Role được trả về mà không tồn tại trên AP/gateway (AOS 10) thì client nhận default role.</li>\n<li>Cisco tương đương: AAA override trên policy profile, kết hợp ACL, hoặc SGT/TrustSec.</li>\n</ul>\n<p>Nguồn: <a href=\"https://arubanetworking.hpe.com/techdocs/aos/aos10/design/forwarding/\">Aruba: Forwarding modes of operation</a>, <a href=\"https://arubanetworking.hpe.com/techdocs/central/latest/content/aos10x/cfg/tunnel-mixed-mode-dep/cfg-wlan-overlay.htm\">Aruba: Tunnel and Mixed Mode Deployment</a>, <a href=\"https://arubanetworking.hpe.com/techdocs/aos/aos10/design/vlans/\">HPE Aruba: User VLANs</a>, <a href=\"https://arubanetworking.hpe.com/techdocs/VSG/docs/035-campus-migrate/esp-campus-migrate-040-planning-aos8/\">HPE Aruba: AOS-8 Campus to AOS-10</a></p>\n"
    },
    {
     "h": "Bảng khái niệm tương đương",
     "html": "<table>\n<thead>\n<tr>\n<th>Cisco C9800</th>\n<th>Aruba AOS 8 / AOS 10</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>WLC</td>\n<td>Mobility Conductor + managed device / Gateway</td>\n</tr>\n<tr>\n<td>CAPWAP</td>\n<td>PAPI + GRE (AOS 8), IPsec điều khiển + GRE dữ liệu (AOS 10 có gateway)</td>\n</tr>\n<tr>\n<td>WLAN profile</td>\n<td>SSID profile</td>\n</tr>\n<tr>\n<td>Policy profile</td>\n<td>Virtual AP + AAA profile (AOS 8)</td>\n</tr>\n<tr>\n<td>Policy tag</td>\n<td>AP group (AOS 8)</td>\n</tr>\n<tr>\n<td>Local mode</td>\n<td>Tunnel mode</td>\n</tr>\n<tr>\n<td>FlexConnect, local switching</td>\n<td>Bridge mode</td>\n</tr>\n<tr>\n<td>AAA override + ACL</td>\n<td>User role (firewall policy)</td>\n</tr>\n<tr>\n<td>RF tag + RRM</td>\n<td>RF profile + AirMatch (ARM nếu AOS 8 standalone)</td>\n</tr>\n<tr>\n<td>HA SSO</td>\n<td>Cluster (managed device ở AOS 8, gateway ở AOS 10)</td>\n</tr>\n</tbody></table>\n<ul>\n<li>Bảng là so sánh khái niệm gần đúng để học, không tương đương từng tính năng. Dùng làm bản đồ, không dùng làm tài liệu cấu hình.</li>\n</ul>\n"
    },
    {
     "h": "Chọn giải pháp nào khi nào",
     "html": "<ul>\n<li><strong>Chi nhánh nhỏ, ít IT</strong>: Meraki hoặc Aruba Instant/Central, bridge mode, thoát Internet tại chỗ.</li>\n<li><strong>Campus lớn, cần roaming tốt, policy tập trung</strong>: Catalyst 9800 local mode (HA SSO) hoặc Aruba AOS 8 / AOS 10 có gateway.</li>\n<li><strong>Nhiều site qua WAN</strong>: FlexConnect (Cisco) hoặc bridge/mixed (Aruba), RADIUS đặt trung tâm nhưng có phương án khi WAN đứt.</li>\n<li>Cân nhắc giấy phép (cloud thường theo subscription), đội đã quen hãng nào, và có sẵn ISE hay ClearPass chưa.</li>\n<li>ISE hợp với Cisco, ClearPass hợp với Aruba, nhưng <strong>cả hai đều nói RADIUS chuẩn</strong> nên dùng chéo được.</li>\n</ul>\n"
    }
   ],
   "quiz": [
    {
     "id": "wifi-vendor-nr8vh7",
     "q": "AP Cisco join WLC qua tường lửa. Cần mở port nào?",
     "a": [
      "UDP 5246 và UDP 5247",
      "TCP 5246 và TCP 5247",
      "UDP 1812 và UDP 1813",
      "UDP 8211 và IP protocol 47"
     ],
     "why": "CAPWAP control là 5246, data là 5247. 1812/1813 là RADIUS, 8211 và GRE là Aruba AOS 8."
    },
    {
     "id": "wifi-vendor-gc7y4b",
     "q": "Chi nhánh có 3 AP, link WAN hay đứt, cần client tiếp tục dùng mạng khi WLC không tới được. Chọn gì?",
     "a": [
      "FlexConnect với local switching",
      "Local mode với central switching",
      "Tăng công suất AP lên tối đa",
      "Bật HA SSO ở chi nhánh"
     ],
     "why": "FlexConnect cho phép AP chuyển mạch tại chỗ."
    },
    {
     "id": "wifi-vendor-iojzcc",
     "q": "Trên Aruba AOS 10, một SSID tunnel mode. RADIUS server thấy request đến từ đâu?",
     "a": [
      "Địa chỉ management của gateway",
      "Địa chỉ từng AP",
      "Địa chỉ client",
      "Địa chỉ Aruba Central"
     ],
     "why": "Ở tunnel/mixed mode gateway là authenticator, ở bridge mode là AP."
    },
    {
     "id": "wifi-vendor-14vjh09",
     "q": "Đã lưu WLAN profile AOS 10 ở bridge mode, nay muốn tunnel. Làm sao?",
     "a": [
      "Tạo profile mới với forwarding mode tunnel",
      "Đổi mode trong profile hiện tại",
      "Reboot toàn bộ AP",
      "Bật mixed mode trên gateway"
     ],
     "why": "Forwarding mode của profile đã lưu không đổi được."
    },
    {
     "id": "wifi-vendor-1lgq5li",
     "q": "Khái niệm nào của Cisco 9800 gắn WLAN profile với policy profile?",
     "a": [
      "Policy tag",
      "RF tag",
      "Site tag",
      "AP join profile"
     ],
     "why": "Policy tag ghép WLAN profile với policy profile. Site tag lo AP profile, RF tag lo radio."
    },
    {
     "id": "wifi-vendor-1dw2owb",
     "q": "Aruba gán quyền (firewall, VLAN) cho từng client sau 802.1X bằng gì?",
     "a": [
      "User role",
      "RF profile",
      "Policy tag",
      "Mobility Conductor"
     ],
     "why": "User role là tập luật áp cho client, gán qua RADIUS hoặc luật cục bộ."
    }
   ]
  },
  {
   "id": "wifi-radius",
   "level": 4,
   "port": "RADIUS",
   "title": "Wi-Fi với RADIUS: ISE và ClearPass",
   "summary": "Đăng nhập Wi-Fi bằng 802.1X, gán VLAN theo người dùng, và cách tìm chỗ hỏng.",
   "labs": [
    "radius"
   ],
   "file": "19-wifi-radius.md",
   "lessons": [
    {
     "h": "Ba vai trong 802.1X",
     "html": "<ul>\n<li><strong>Supplicant</strong>: client (laptop, điện thoại).</li>\n<li><strong>Authenticator</strong>: thiết bị cho phép hay chặn cổng. Với Wi-Fi là WLC (hoặc AP/gateway tuỳ mô hình). Nó không tự quyết, chỉ chuyển tiếp.</li>\n<li><strong>Authentication server</strong>: RADIUS server (Cisco ISE, Aruba ClearPass, FreeRADIUS, NPS).</li>\n<li>Client và RADIUS server nói <strong>EAP</strong> với nhau. Authenticator đóng gói EAP vào RADIUS ở phía server (EAP over LAN phía client).</li>\n<li>Tách vai là chìa khoá: lỗi &quot;đậu 802.1X nhưng không ra mạng&quot; nằm ở authenticator (VLAN, role), không phải ở server.</li>\n</ul>\n"
    },
    {
     "h": "Luồng 802.1X",
     "html": "<ol>\n<li>Client association (SSID WPA2/WPA3-Enterprise), cổng bị chặn trừ EAP.</li>\n<li>Authenticator hỏi danh tính (EAP-Request/Identity).</li>\n<li>Authenticator gửi <strong>Access-Request</strong> tới RADIUS server, chứa EAP.</li>\n<li>Server và client trao đổi EAP (tạo TLS tunnel, xác thực).</li>\n<li>Server trả <strong>Access-Accept</strong> (kèm attribute VLAN/role) hoặc <strong>Access-Reject</strong>.</li>\n<li>Hai bên có khoá (PMK), chạy 4-way handshake, client được vào mạng.</li>\n</ol>\n<ul>\n<li>Bước 3 mất trên đường: kiểm tra IP nguồn authenticator, shared secret, firewall.</li>\n<li>Access-Challenge là bình thường, nó mang các vòng EAP.</li>\n</ul>\n<div data-fig=\"radius-8021x\"></div>\n"
    },
    {
     "h": "EAP-TLS và PEAP",
     "html": "<ul>\n<li><strong>EAP-TLS</strong>: xác thực hai chiều bằng chứng chỉ (server và client). Mạnh nhất, không có mật khẩu để lộ. Cần PKI và cấp chứng chỉ cho máy.</li>\n<li><strong>PEAP-MSCHAPv2</strong>: server có chứng chỉ, user nhập tên và mật khẩu bên trong TLS tunnel. Dễ triển khai nhưng yếu hơn.</li>\n<li><strong>Phải bật kiểm chứng chứng chỉ server</strong> trên client (chọn CA tin cậy và tên server). Không kiểm thì client đưa mật khẩu cho <strong>evil twin</strong> (AP giả cùng SSID).</li>\n<li>Chứng chỉ RADIUS server hết hạn hoặc đổi CA: client từ chối, không có lỗi gì ở WLC.</li>\n<li>Microsoft khuyến nghị chuyển từ PEAP-MSCHAPv2 sang EAP-TLS hoặc PEAP-TLS. <strong>Credential Guard</strong> của Windows chặn SSO bằng MS-CHAP/NTLMv1, nên máy bật Credential Guard sẽ phải nhập lại mật khẩu. Sự kiện kiểm tra: Event Viewer, Microsoft, Windows, NTLM, Operational.</li>\n</ul>\n<p>Nguồn: <a href=\"https://learn.microsoft.com/en-us/windows/security/identity-protection/credential-guard/considerations-known-issues\">Microsoft: Credential Guard considerations and known issues</a></p>\n"
    },
    {
     "h": "Port, CoA và attribute",
     "html": "<ul>\n<li><strong>UDP 1812</strong>: authentication. <strong>UDP 1813</strong>: accounting (cổng cũ 1645/1646 vẫn gặp).</li>\n<li><strong>CoA</strong> (Change of Authorization): RADIUS server chủ động gửi lệnh tới authenticator để đổi role, ngắt phiên (Disconnect). Hướng ngược với Access-Request, nên firewall phải mở <strong>chiều từ server về WLC</strong>.</li>\n<li>Port CoA: thiết bị Cisco thường dùng <strong>UDP 1700</strong>, còn port chuẩn theo RFC 5176 là <strong>UDP 3799</strong>. Port khai trên RADIUS server phải khớp với port thiết bị đang nghe, nhất là khi ghép ClearPass với controller Cisco.</li>\n<li>Gán VLAN bằng 3 attribute trong Access-Accept (RFC 3580):<ul>\n<li><strong>Tunnel-Type</strong> = VLAN (13)</li>\n<li><strong>Tunnel-Medium-Type</strong> = IEEE-802 (6)</li>\n<li><strong>Tunnel-Private-Group-ID</strong> = số VLAN hoặc tên VLAN (chuỗi)</li>\n</ul>\n</li>\n<li><strong>Filter-Id</strong>: tên danh sách lọc (ACL) áp cho phiên. Cisco dùng để gọi ACL, Aruba thường dùng role.</li>\n<li><strong>Aruba-User-Role</strong>: attribute riêng của Aruba (VSA) để gán role. Thứ tự ưu tiên khi có nhiều nguồn role:<ul>\n<li><strong>AOS 8</strong>, từ thấp tới cao: initial role (trước khi xác thực), user-derived role, default role của phương thức xác thực, server-derived role, rồi Aruba VSA.</li>\n<li><strong>AOS 10 tunnel/mixed</strong> (gateway quyết định), từ cao xuống thấp: VSA, server derivation rule, user derivation rule, default role.</li>\n<li><strong>AOS 10 bridge</strong> (AP quyết định) thì ngược: role assignment rule thắng VSA.</li>\n<li>Server chỉ trả Access-Accept mà không kèm role: client nhận default role của 802.1X. Client vào mạng được nhưng sai quyền thì xem chỗ này trước.</li>\n</ul>\n</li>\n<li>Hai lỗi VLAN khác nhau trên Catalyst 9800: <strong>không bật override</strong> thì client vào VLAN mặc định của policy profile. Có bật override mà <strong>VLAN server trả về không có trên WLC</strong> thì client bị loại (excluded), không vào được mạng.</li>\n</ul>\n<p>Nguồn: <a href=\"https://www.rfc-editor.org/rfc/rfc2868.html\">RFC 2868</a>, <a href=\"https://documentation.meraki.com/MS/Access_Control/Change_of_Authorization_with_RADIUS_%28CoA%29_on_MS_Switches\">Meraki: CoA với RADIUS</a>, <a href=\"https://www.rfc-editor.org/rfc/rfc3580\">RFC 3580</a>, <a href=\"https://arubanetworking.hpe.com/techdocs/Archived/AOS-8/ArubaOS_8.9.0_Web_Help/Content/arubaos-solutions/roles-policies/assi-user-role.htm\">Aruba: Workflow for Assigning a User Role</a>, <a href=\"https://arubanetworking.hpe.com/techdocs/aos/aos10/design/roles/tunnel-fwd/\">HPE Aruba: role ở AOS 10 tunnel</a>, <a href=\"https://arubanetworking.hpe.com/techdocs/aos/aos10/design/roles/bridge-fwd/\">HPE Aruba: role ở AOS 10 bridge</a></p>\n"
    },
    {
     "h": "Cấu hình tối giản trên Catalyst 9800 (IOS-XE)",
     "html": "<pre><code>aaa new-model\nradius server ISE1\n address ipv4 192.0.2.10 auth-port 1812 acct-port 1813\n key SecretExample\naaa group server radius RAD-GRP\n server name ISE1\naaa authentication dot1x DOT1X-LIST group RAD-GRP\naaa authorization network default group RAD-GRP\naaa server radius dynamic-author\n client 192.0.2.10 server-key SecretExample\n\nwlan CORP 1 CORP\n security dot1x authentication-list DOT1X-LIST\n no shutdown\n\nwireless profile policy POL-CORP\n aaa-override\n vlan 10\n no shutdown\n</code></pre>\n<ul>\n<li><code>aaa-override</code> ở policy profile là chỗ attribute từ RADIUS (VLAN, ACL) được áp. Thiếu <code>aaa authorization network default group ...</code> thì controller không áp thiết lập từ RADIUS.</li>\n<li>Làm guest portal (CWA) thì thêm lệnh <code>nac</code> dưới <code>aaa-override</code>. Thiếu nó, WLC không áp được CoA mà server gửi về sau khi khách đăng nhập.</li>\n<li>Sau đó còn phải ghép WLAN với policy profile trong <strong>policy tag</strong>, rồi gắn tag cho AP. Thiếu bước này thì AP không phát SSID.</li>\n<li>Từ 17.6.1 có <code>aaa-override vlan fallback</code>, dùng khi VLAN mà server trả về không có trên controller: client về VLAN của policy profile thay vì bị loại (<a href=\"https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/26-1/configuration-guide/wl-26-1-cg/configuring-wlan-security/info-vlan-fallback-aaa-overridden-vlan.html\">Cisco: Fallback for AAA-overridden VLAN</a>).</li>\n<li>Cú pháp thay đổi theo bản IOS-XE (17.4 trở lên cần thêm server key cho CoA). Kiểm tra command reference.</li>\n</ul>\n<p>Nguồn: <a href=\"https://www.cisco.com/c/en/us/support/docs/wireless/catalyst-9800-series-wireless-controllers/213920-central-web-authentication-cwa-on-cata.html\">Cisco: CWA trên Catalyst 9800 và ISE</a>, <a href=\"https://www.cisco.com/c/en/us/support/docs/wireless/catalyst-9800-series-wireless-controllers/217931-configure-9800-wlc-and-aruba-clearpass.html\">Cisco: NAC State và CoA trên 9800</a>, <a href=\"https://www.cisco.com/c/en/us/support/docs/wireless/catalyst-9800-series-wireless-controllers/213919-configure-802-1x-authentication-on-catal.html\">Cisco: Configure 802.1X on Catalyst 9800</a>, <a href=\"https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/26-1/configuration-guide/wl-26-1-cg/configuring-wlan-security/aaa-override.html\">Cisco: AAA override</a></p>\n"
    },
    {
     "h": "Cấu hình trên Aruba (AOS 8, khung)",
     "html": "<pre><code>aaa authentication-server radius ISE-or-CPPM\n host 192.0.2.10\n key SecretExample\naaa server-group SG-RADIUS\n auth-server ISE-or-CPPM\naaa profile AAA-CORP\n authentication-dot1x default\n dot1x-default-role authenticated\n dot1x-server-group SG-RADIUS\nwlan ssid-profile SSID-CORP\n essid CORP\n opmode wpa2-aes\nvlan 10\nwlan virtual-ap VAP-CORP\n aaa-profile AAA-CORP\n ssid-profile SSID-CORP\n vlan 10\nap-group APG-CORP\n virtual-ap VAP-CORP\n</code></pre>\n<ul>\n<li>Các lệnh trên khớp với cấu hình chạy trên Mobility Master ảo trong một khoá học ACMA bên ngoài, quay năm 2021. Chưa tự chạy thử trên máy thật. Đối chiếu với CLI reference đúng bản AOS trước khi dùng.</li>\n<li>Thứ tự ghép: server, server group, AAA profile, SSID profile, virtual AP, AP group. Thiếu bước AP group thì AP không phát SSID.</li>\n<li><code>authenticated</code> là role có sẵn và mở rộng quyền. Chạy thật thì thay bằng role riêng.</li>\n<li><code>opmode wpa2-aes</code> là WPA2-Enterprise. Bản dùng PSK là <code>wpa2-psk-aes</code>.</li>\n<li>Role gán bằng attribute <strong>Aruba-User-Role</strong> từ ClearPass, hoặc luật cục bộ (server-derived rule).</li>\n<li>Với AOS 10 (Central), cấu hình bằng giao diện: trong WLAN chọn bảo mật Enterprise, chọn RADIUS server (primary, secondary hoặc server group), rồi ở phần Access chọn Role Based và thêm role assignment rule. Luật khớp đầu tiên được áp. Tên menu đổi theo bản Central.</li>\n<li>Bridge mode: RADIUS thấy IP từng AP. Tunnel/mixed: thấy IP gateway.</li>\n</ul>\n<p>Nguồn: <a href=\"https://arubanetworking.hpe.com/techdocs/ArubaOS/AOS_8x_WebHelp/Content/arubaos-solutions/auth-servers/conf-serv-grps.htm\">Aruba: Configuring Server Groups</a></p>\n"
    },
    {
     "h": "MAB, guest portal và iPSK",
     "html": "<ul>\n<li><strong>MAB</strong> (MAC Authentication Bypass): với máy không có supplicant (máy in, IoT), mặc định dùng MAC làm tên và mật khẩu, kèm MAC trong Calling-Station-Id. Thiết bị Cisco còn đặt Service-Type = Call-Check để server phân biệt MAB với 802.1X (<a href=\"https://www.cisco.com/c/en/us/td/docs/solutions/Enterprise/Security/TrustSec_1-99/MAB/MAB_Dep_Guide.pdf\">Cisco: MAB Deployment Guide</a>). Yếu vì MAC giả được, nên gán quyền hạn chế.</li>\n<li><strong>Guest portal (CWA, Central Web Authentication)</strong>: SSID mở hoặc MAB, RADIUS trả <strong>URL redirect</strong> và ACL cho phép tới portal. Người dùng đăng nhập trên portal, server gửi <strong>CoA</strong> để cấp quyền thật. ISE có sẵn portal. Aruba dùng <strong>ClearPass Guest</strong>.</li>\n<li>Hay hỏng ở CWA: không có CoA (firewall, key khác, policy profile thiếu <code>nac</code>), ACL redirect sai, DNS.</li>\n<li><strong>iPSK/MPSK</strong>: mỗi nhóm (hoặc mỗi thiết bị) một PSK riêng trên cùng SSID. Hợp IoT không hỗ trợ 802.1X. Cisco gọi là iPSK, Aruba gọi là MPSK.<ul>\n<li>Cách chạy với RADIUS: controller/AP gửi MAC của client, server nhận ra thiết bị rồi <strong>trả về PSK</strong> của nó, kèm VLAN hoặc role nếu có. Client phải gõ đúng PSK đó.</li>\n<li>Vì nhận diện bằng MAC nên phải tắt MAC ngẫu nhiên trên thiết bị.</li>\n<li>Cisco 9800 cần: MAC filtering trên WLAN, <code>aaa-override</code> trên policy profile, và server trả <code>cisco-av-pair</code> gồm <code>psk-mode</code> và <code>psk</code>.</li>\n<li>Aruba có thêm <strong>MPSK-Local</strong>: khai PSK và role ngay trên WLAN, tối đa 24 PSK mỗi SSID, không cần ClearPass. MPSK chạy với WPA2-PSK (AES).</li>\n</ul>\n</li>\n</ul>\n<p>Nguồn: <a href=\"https://www.cisco.com/c/en/us/support/docs/wireless/catalyst-9800-series-wireless-controllers/216130-configure-catalyst-9800-wlc-ipsk-with-ci.html\">Cisco: iPSK trên Catalyst 9800 với ISE</a>, <a href=\"https://arubanetworking.hpe.com/techdocs/central/2.5.8/content/aos10x/cfg/aps/wpa2_mpsk.htm\">HPE Aruba: MPSK in WLAN SSID</a>, <a href=\"https://arubanetworking.hpe.com/techdocs/Archived/central/2.5.5/content/aos10x/cfg/conf_mpsk_local.htm\">HPE Aruba: MPSK Local</a></p>\n<div data-fig=\"radius-coa-guest\"></div>\n"
    },
    {
     "h": "Dự phòng khi RADIUS chết",
     "html": "<ul>\n<li>Khai <strong>nhiều RADIUS server</strong> trong group (primary, secondary). Authenticator đánh dấu server chết sau một số lần timeout, rồi chuyển server kế.</li>\n<li><strong>Dead time</strong>: khoảng chờ trước khi thử lại server đã chết. Quá dài thì server đã sống lại mà chưa được dùng, quá ngắn thì cứ thử lại server còn chết.</li>\n<li>Cisco có <strong>automate-tester</strong> (gửi request giả để biết server sống). Nên dùng tên user không có thật trên server: server trả Reject vẫn chứng tỏ nó còn sống.</li>\n<li>Trên 9800, server chỉ bị coi là chết khi thoả <strong>cả hai</strong> điều kiện của <code>dead-criteria</code>: thời gian và số lần thử (<a href=\"https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/17-6/config-guide/b_wl_17_6_cg/m_aaa_dead_server_detection.html\">Cisco: AAA Dead-Server Detection</a>).</li>\n<li><strong>Critical/local</strong>: khi mọi server chết, cho client đã xác thực tiếp tục, hoặc FlexConnect/AP dùng xác thực cục bộ. Catalyst 9800 có <a href=\"https://www.cisco.com/c/en/us/support/docs/wireless/catalyst-9800-series-wireless-controllers/225368-understand-and-configure-aaa-cache-for.html\"><strong>AAA cache</strong></a> từ IOS XE 17.18.1, chỉ giúp client đã xác thực trước đó và còn trong cache. Đây là thiết kế phải làm từ đầu, không vá sau.</li>\n<li>Dự phòng cho từng site: server RADIUS cục bộ ở chi nhánh lớn, hoặc đường WAN kép.</li>\n</ul>\n"
    },
    {
     "h": "Quy trình debug",
     "html": "<ol>\n<li>Client có gặp RADIUS không? Xem log RADIUS server (ISE Live Logs, ClearPass Access Tracker). Không thấy request nghĩa là lỗi đường đi, IP nguồn, shared secret.</li>\n<li>Thấy Reject: đọc lý do (user sai, chứng chỉ, policy không khớp).</li>\n<li>Thấy Accept nhưng client sai VLAN/role: xem attribute trả về và cấu hình override trên authenticator.</li>\n<li>Rớt định kỳ: CoA, timeout phiên, hoặc roaming.</li>\n</ol>\n<pre><code>! Cisco 9800\nshow wireless client mac-address &lt;mac&gt; detail\nshow aaa servers\ntest aaa group RAD-GRP &lt;user&gt; &lt;mật khẩu&gt; new-code\ndebug wireless mac &lt;mac&gt;\n! Aruba AOS 8\nshow aaa authentication-server radius statistics\nshow user-table\n</code></pre>\n<ul>\n<li>Các lệnh trên có trong tài liệu Cisco và HPE Aruba, nhưng chưa chạy thử trên máy thật. Gõ <code>?</code> để xem cú pháp đúng bản của bạn.</li>\n<li>Shared secret sai: server ghi &quot;bad authenticator&quot; hoặc &quot;invalid message authenticator&quot;. Đây là lỗi hay bị bỏ qua.</li>\n</ul>\n"
    }
   ],
   "quiz": [
    {
     "id": "wifi-radius-1fyvj7o",
     "q": "Trong Wi-Fi 802.1X, ai quyết định cho client vào mạng?",
     "a": [
      "RADIUS server, authenticator chỉ thực thi kết quả",
      "AP, dựa trên mật khẩu lưu cục bộ",
      "Client, sau khi kiểm tra SSID",
      "Switch access đang nối với AP"
     ],
     "why": "Authenticator chuyển tiếp EAP và áp Access-Accept hoặc Reject."
    },
    {
     "id": "wifi-radius-17m6iq0",
     "q": "Vì sao client phải kiểm chứng chứng chỉ của RADIUS server trong PEAP?",
     "a": [
      "Để không đưa thông tin đăng nhập cho AP giả (evil twin)",
      "Để giảm số lần roam khi di chuyển",
      "Để WLC nhận ra đúng tên SSID",
      "Để RADIUS server dùng được port 1813"
     ],
     "why": "Không kiểm thì kẻ tấn công dựng AP giả với chứng chỉ bất kỳ và lấy hash mật khẩu."
    },
    {
     "id": "wifi-radius-1frydgn",
     "q": "RADIUS trả Tunnel-Type=13, Tunnel-Medium-Type=6, Tunnel-Private-Group-ID=20. Kết quả mong đợi?",
     "a": [
      "Client được gán VLAN 20, nếu authenticator áp attribute",
      "Client bị chặn vì VLAN 13 không tồn tại",
      "Client được gán role tên &quot;20&quot;",
      "Client chuyển sang SSID khác"
     ],
     "why": "13 là loại VLAN, không phải số VLAN. Số VLAN nằm ở Tunnel-Private-Group-ID."
    },
    {
     "id": "wifi-radius-kbaz60",
     "q": "Đậu 802.1X nhưng trên Catalyst 9800 client nhận VLAN mặc định. Thiếu gì đầu tiên?",
     "a": [
      "aaa-override trên policy profile (cùng aaa authorization network)",
      "Đổi key CoA trên server",
      "Tăng dead time của RADIUS",
      "Mở UDP 5246 trên firewall"
     ],
     "why": "Attribute VLAN chỉ được áp khi policy profile bật AAA override."
    },
    {
     "id": "wifi-radius-1dqdp89",
     "q": "Guest portal CWA: user đã đăng nhập portal nhưng vẫn bị giới hạn. Nghi gì đầu tiên?",
     "a": [
      "CoA từ RADIUS server không tới được WLC",
      "Chứng chỉ máy khách hết hạn",
      "DHCP pool bị đầy",
      "Công suất AP quá cao"
     ],
     "why": "Sau khi đăng nhập portal, server phải gửi CoA để đổi sang quyền thật."
    },
    {
     "id": "wifi-radius-z7io1q",
     "q": "Tại sao nên dùng EAP-TLS thay vì PEAP-MSCHAPv2 khi có PKI?",
     "a": [
      "Không có mật khẩu truyền hay lưu, tránh được các điểm yếu MSCHAPv2",
      "Không cần chứng chỉ trên RADIUS server",
      "Không cần RADIUS server nữa",
      "Chạy được trên cả SSID mở"
     ],
     "why": "EAP-TLS xác thực hai chiều bằng chứng chỉ."
    },
    {
     "id": "wifi-radius-1rpmeem",
     "q": "Máy in không có supplicant. Cách phổ biến để cho vào mạng có kiểm soát?",
     "a": [
      "MAB, gán VLAN/role hạn chế",
      "EAP-TLS với chứng chỉ của user",
      "PEAP với tài khoản domain của quản trị",
      "Tắt xác thực trên SSID"
     ],
     "why": "MAB dùng MAC làm danh tính, nên chỉ cấp quyền tối thiểu."
    },
    {
     "id": "wifi-radius-1msj79",
     "q": "Server RADIUS chính chết nhưng người dùng vẫn vào được nhờ server phụ. Điều gì giải thích đúng?",
     "a": [
      "Authenticator đánh dấu server chính chết sau timeout rồi dùng server kế trong group",
      "Client tự gửi request tới server phụ",
      "AP lưu mật khẩu của mọi user",
      "CoA chuyển phiên sang server phụ"
     ],
     "why": "Group nhiều server và cơ chế dead giúp authenticator chuyển server."
    }
   ]
  },
  {
   "id": "aws",
   "level": 5,
   "port": "VPC",
   "title": "AWS VPC: mạng trong cloud",
   "summary": "VPC, subnet, route table, Internet Gateway và NAT Gateway, nhìn bằng mắt người đã biết routing.",
   "labs": [],
   "file": "20-aws-vpc.md",
   "lessons": [
    {
     "h": "Những thứ đã biết, tên gọi mới",
     "html": "<p>Cloud không đổi cách mạng hoạt động. Bạn vẫn có subnet, route và firewall, chỉ khác là không có dây và không có switch để cấu hình.</p>\n<table>\n<thead>\n<tr>\n<th>Ở on-prem</th>\n<th>Trên AWS</th>\n<th>Khác ở đâu</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>Cả mạng của một site</td>\n<td><strong>VPC</strong></td>\n<td>Một dải IP riêng trong một Region</td>\n</tr>\n<tr>\n<td>VLAN và subnet</td>\n<td><strong>Subnet</strong></td>\n<td>Nằm gọn trong một Availability Zone (AZ), không kéo qua AZ khác</td>\n</tr>\n<tr>\n<td>Router</td>\n<td><strong>Route table</strong></td>\n<td>Không có con router để đăng nhập, chỉ có bảng route gắn vào subnet</td>\n</tr>\n<tr>\n<td>Đường ra Internet</td>\n<td><strong>Internet Gateway</strong></td>\n<td>Gắn vào VPC, AWS tự lo dự phòng</td>\n</tr>\n<tr>\n<td>Firewall trên máy</td>\n<td><strong>Security Group</strong></td>\n<td>Stateful, gắn vào card mạng</td>\n</tr>\n<tr>\n<td>ACL trên interface</td>\n<td><strong>Network ACL</strong></td>\n<td>Stateless, gắn vào subnet</td>\n</tr>\n<tr>\n<td>DHCP, DNS nội bộ</td>\n<td>Có sẵn trong VPC</td>\n<td>Máy tự nhận IP, DNS nằm ở địa chỉ gốc của VPC cộng 2</td>\n</tr>\n</tbody></table>\n<p>Hai điểm người quen mạng truyền thống hay vấp:</p>\n<ul>\n<li><strong>Không có broadcast.</strong> Những thứ dựa vào broadcast hay gratuitous ARP để chuyển IP (như cặp HA tự làm) không chạy nguyên xi trên VPC.</li>\n<li><strong>AZ là đơn vị hỏng.</strong> Dự phòng nghĩa là có mặt ở ít nhất hai AZ, tức là ít nhất hai subnet cho mỗi lớp.</li>\n</ul>\n"
    },
    {
     "h": "Chia IP cho VPC",
     "html": "<ul>\n<li>Dải IPv4 của VPC từ <strong>/16 tới /28</strong>, subnet cũng vậy. Nên dùng dải private RFC 1918.</li>\n<li>Mỗi subnet AWS giữ lại <strong>5 địa chỉ</strong>. Với <code>10.0.1.0/24</code>: <code>.0</code> là network, <code>.1</code> là router của VPC, <code>.2</code> dành cho DNS, <code>.3</code> để dành, <code>.255</code> là broadcast (dù VPC không hỗ trợ broadcast). Còn dùng được 251.</li>\n<li>Subnet /28 vì vậy chỉ còn 11 địa chỉ. Load balancer và một số dịch vụ khác cũng ăn IP trong subnet, nên đừng chia sát quá.</li>\n<li>Dải đã tạo <strong>không nới rộng hay thu hẹp được</strong>. Chỉ có thể gắn thêm dải phụ, và AWS giới hạn dải nào gắn được: VPC dùng 10.x thì không thêm được 172.16.0.0/12 hay 192.168.0.0/16.</li>\n</ul>\n<blockquote>\n<p>Quan trọng nhất với hybrid: dải IP của VPC không được trùng với trụ sở, chi nhánh và các VPC khác. Trùng rồi thì chỉ còn cách NAT hoặc dựng lại. Xin dải từ người quản lý IP của công ty trước khi bấm Create VPC.</p>\n</blockquote>\n<p>Nguồn: <a href=\"https://docs.aws.amazon.com/vpc/latest/userguide/vpc-cidr-blocks.html\">AWS: VPC CIDR blocks</a>, <a href=\"https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html\">AWS: Subnet CIDR blocks</a></p>\n"
    },
    {
     "h": "Public hay private là do route table",
     "html": "<p>Subnet không có công tắc &quot;public&quot;. Nó là public khi route table gắn với nó có dòng <code>0.0.0.0/0</code> trỏ tới Internet Gateway.</p>\n<pre><code>Route table của public subnet          Route table của private subnet\n10.0.0.0/16   local                    10.0.0.0/16   local\n0.0.0.0/0     igw-xxxx                 0.0.0.0/0     nat-xxxx\n</code></pre>\n<ul>\n<li>Dòng <strong>local</strong> luôn có sẵn, cho mọi subnet trong VPC nói chuyện với nhau.</li>\n<li>Mỗi subnet gắn với đúng một route table. Không gắn gì thì nó dùng <strong>main route table</strong>. Đây là chỗ hay nhầm: sửa một route table mà subnet không dùng tới.</li>\n<li>Chọn route theo <strong>longest prefix match</strong>, như router. Cùng prefix thì static thắng route học được (propagated). Một ngoại lệ: route học được dù cụ thể hơn cũng không thắng được route <code>local</code> của VPC.</li>\n</ul>\n<p>Để một EC2 ra Internet bằng IPv4 cần <strong>đủ ba thứ</strong>: Internet Gateway đã gắn vào VPC, route <code>0.0.0.0/0</code> tới nó, và public IP hoặc Elastic IP trên máy. Thiếu một là không ra được.</p>\n<div data-fig=\"aws-vpc\"></div>\n\n<p>Nguồn: <a href=\"https://docs.aws.amazon.com/vpc/latest/userguide/subnet-route-tables.html\">AWS: Subnet route tables</a>, <a href=\"https://docs.aws.amazon.com/vpc/latest/userguide/route-tables-priority.html\">AWS: Route priority</a>, <a href=\"https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Internet_Gateway.html\">AWS: Internet gateways</a></p>\n"
    },
    {
     "h": "NAT Gateway: cho ra, không cho vào",
     "html": "<p>NAT Gateway làm PAT cho private subnet, giống policy có NAT trên FortiGate. Những điều cần nhớ:</p>\n<ul>\n<li>NAT Gateway public loại <strong>zonal</strong> phải nằm ở <strong>public subnet</strong> và có Elastic IP. Đặt nhầm vào private subnet thì chính nó cũng không ra được Internet.</li>\n<li>Loại zonal nằm trong một AZ. AWS khuyên mỗi AZ một cái, private subnet của AZ nào dùng cái của AZ đó.</li>\n<li>AWS có thêm loại <strong>regional</strong>, tự mở rộng theo AZ và không cần public subnet, nhưng không làm private NAT. Dùng loại nào cũng nên biết loại zonal, vì phần lớn hệ thống đang chạy dùng nó.</li>\n<li>Một public IP chịu được tối đa <strong>55.000 kết nối đồng thời tới cùng một đích</strong> (cùng IP, port và giao thức). Nhiều máy cùng gọi một API thì có thể chạm trần này.</li>\n<li>Kết nối im lặng quá <strong>350 giây</strong> bị xoá. Máy gửi tiếp sẽ nhận RST. Ứng dụng giữ kết nối lâu cần bật TCP keepalive dưới 350 giây.</li>\n<li><strong>Không gắn được Security Group</strong> vào NAT Gateway.</li>\n<li>Tính phí theo giờ và theo từng GB xử lý. Xem giá trên trang VPC pricing của AWS, vì giá đổi theo Region.</li>\n</ul>\n<p>Nguồn: <a href=\"https://docs.aws.amazon.com/vpc/latest/userguide/nat-gateway-basics.html\">AWS: NAT gateway basics</a>, <a href=\"https://docs.aws.amazon.com/vpc/latest/userguide/nat-gateways-regional.html\">AWS: Regional NAT gateways</a>, <a href=\"https://docs.aws.amazon.com/vpc/latest/userguide/nat-gateway-troubleshooting.html\">AWS: Troubleshoot NAT gateways</a></p>\n"
    },
    {
     "h": "VPC endpoint: tới dịch vụ AWS không qua Internet",
     "html": "<p>Private subnet đọc file trên S3 mà đi qua NAT Gateway thì trả phí từng GB. Có đường khác:</p>\n<table>\n<thead>\n<tr>\n<th></th>\n<th>Gateway endpoint</th>\n<th>Interface endpoint</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>Dịch vụ</td>\n<td>Chỉ S3 và DynamoDB</td>\n<td>Rất nhiều dịch vụ, gồm cả S3</td>\n</tr>\n<tr>\n<td>Cách hoạt động</td>\n<td>Thêm một route vào route table</td>\n<td>Một card mạng có IP private trong subnet</td>\n</tr>\n<tr>\n<td>Phí thêm</td>\n<td>Không</td>\n<td>Có</td>\n</tr>\n<tr>\n<td>Gọi được từ on-prem</td>\n<td>Không</td>\n<td>Có, qua VPN hoặc Direct Connect</td>\n</tr>\n</tbody></table>\n<p>Việc nên làm sớm: VPC nào có máy ở private subnet đọc ghi S3 nhiều thì thêm <strong>S3 gateway endpoint</strong>. Nó không tốn thêm phí mà bớt được phí NAT.</p>\n<p>Nguồn: <a href=\"https://docs.aws.amazon.com/vpc/latest/privatelink/gateway-endpoints.html\">AWS: Gateway endpoints</a>, <a href=\"https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-s3.html\">AWS: Endpoints cho S3</a></p>\n"
    }
   ],
   "quiz": [
    {
     "id": "aws-1rh4v2o",
     "q": "Điều gì làm một subnet trên AWS trở thành public subnet?",
     "a": [
      "Route table của nó có 0.0.0.0/0 trỏ tới Internet Gateway",
      "Tên subnet có chữ public",
      "Security Group cho phép 0.0.0.0/0",
      "Nó nằm trong AZ đầu tiên của Region"
     ],
     "why": "Public hay private chỉ do route table quyết định. Security Group là chuyện lọc gói, không phải chuyện đường đi."
    },
    {
     "id": "aws-1742ebo",
     "q": "EC2 ở public subnet, route tới Internet Gateway đúng, Security Group mở hết chiều ra, nhưng không có public IP. Kết quả?",
     "a": [
      "Không ra được Internet, vì Internet Gateway không có public IP để đổi sang",
      "Ra được, vì Internet Gateway tự cấp public IP dùng chung",
      "Ra được, nhưng chậm hơn",
      "Ra được nếu NACL cho phép"
     ],
     "why": "Internet Gateway chỉ đổi một-một giữa IP private và public IP đã gắn cho máy. Nó không làm PAT như NAT Gateway."
    },
    {
     "id": "aws-163esf4",
     "q": "NAT Gateway public loại zonal, dùng cho private subnet ra Internet, phải đặt ở đâu?",
     "a": [
      "Ở public subnet",
      "Ở chính private subnet đó",
      "Ngoài VPC",
      "Ở subnet nào cũng được"
     ],
     "why": "Nó cần route tới Internet Gateway để tự ra được Internet."
    },
    {
     "id": "aws-1h924v3",
     "q": "Subnet /28 trên AWS còn bao nhiêu địa chỉ gán được cho máy?",
     "a": [
      "11",
      "14",
      "16",
      "13"
     ],
     "why": "/28 có 16 địa chỉ, AWS giữ 5. Ở on-prem bạn chỉ trừ 2 nên dễ tính nhầm ra 14."
    },
    {
     "id": "aws-12xz1ls",
     "q": "Ứng dụng ở private subnet giữ kết nối tới API bên ngoài, cứ để yên khoảng 6 phút rồi gửi tiếp thì bị RST. Nguyên nhân hợp lý nhất?",
     "a": [
      "NAT Gateway xoá kết nối im lặng quá 350 giây",
      "Security Group hết hạn rule",
      "Internet Gateway giới hạn 5 phút mỗi kết nối",
      "NACL chặn vì gói quá cũ"
     ],
     "why": "6 phút là 360 giây, vượt ngưỡng 350. Bật TCP keepalive ngắn hơn ngưỡng này."
    },
    {
     "id": "aws-1dfzoz9",
     "q": "Máy ở private subnet đọc ghi S3 rất nhiều và tiền NAT Gateway tăng cao. Nên làm gì trước?",
     "a": [
      "Thêm S3 gateway endpoint",
      "Chuyển các máy sang public subnet",
      "Thêm NAT Gateway thứ hai cùng AZ",
      "Mở rộng CIDR của VPC"
     ],
     "why": "Gateway endpoint không tính phí thêm, và traffic S3 không còn đi qua NAT Gateway."
    },
    {
     "id": "aws-6ycluh",
     "q": "Tạo VPC 10.0.0.0/24 rồi mới thấy thiếu IP. Làm được gì?",
     "a": [
      "Gắn thêm một dải IPv4 phụ vào VPC",
      "Sửa dải hiện có từ /24 thành /16",
      "Đổi subnet mask trong hệ điều hành của EC2",
      "Bật DHCP relay"
     ],
     "why": "Dải đã tạo không đổi kích thước được, chỉ thêm dải mới được."
    }
   ]
  },
  {
   "id": "aws-sec",
   "level": 5,
   "port": "SG, NACL",
   "title": "AWS: Security Group, NACL và cách soi lỗi",
   "summary": "Hai lớp lọc gói của VPC, một cái nhớ kết nối và một cái không, cùng cách đọc Flow Logs để tìm chỗ chặn.",
   "labs": [
    "vpc"
   ],
   "file": "21-aws-security.md",
   "lessons": [
    {
     "h": "Security Group và NACL",
     "html": "<p>Nếu đã học bài ACL, bạn biết sẵn phần khó nhất: NACL giống ACL của Cisco (stateless), Security Group giống firewall (stateful).</p>\n<table>\n<thead>\n<tr>\n<th></th>\n<th>Security Group</th>\n<th>Network ACL</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>Gắn vào</td>\n<td>Card mạng của máy</td>\n<td>Subnet</td>\n</tr>\n<tr>\n<td>Nhớ kết nối</td>\n<td>Có, chiều về tự qua</td>\n<td>Không, phải mở cả chiều về</td>\n</tr>\n<tr>\n<td>Loại rule</td>\n<td>Chỉ có allow</td>\n<td>Cả allow và deny</td>\n</tr>\n<tr>\n<td>Cách xét</td>\n<td>Gộp mọi rule lại, có một rule cho là qua</td>\n<td>Theo số thứ tự từ nhỏ tới lớn, dừng ở dòng đầu khớp</td>\n</tr>\n<tr>\n<td>Mặc định khi tạo mới</td>\n<td>Chặn hết vào, cho hết ra</td>\n<td>Chặn hết cả hai chiều (dòng <code>*</code> ở cuối)</td>\n</tr>\n</tbody></table>\n<p>Hai mặc định dễ nhầm:</p>\n<ul>\n<li><strong>NACL mặc định</strong> của VPC cho qua hết. <strong>NACL bạn tự tạo</strong> thì chặn hết cho tới khi thêm rule. Vì vậy thay NACL mặc định bằng NACL riêng là lúc hay gây sự cố.</li>\n<li><strong>Security Group mặc định</strong> cho các máy cùng nhóm nói chuyện với nhau, còn lại chặn chiều vào.</li>\n</ul>\n<p>Nguồn: <a href=\"https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html\">AWS: Security groups</a>, <a href=\"https://docs.aws.amazon.com/vpc/latest/userguide/nacl-basics.html\">AWS: Network ACL basics</a>, <a href=\"https://docs.aws.amazon.com/vpc/latest/userguide/default-network-acl.html\">AWS: Default network ACL</a></p>\n"
    },
    {
     "h": "Chiều về và ephemeral port",
     "html": "<p>Khách mở web từ port ngẫu nhiên, ví dụ 51000, tới port 443. Gói trả lời đi từ 443 về <strong>51000</strong>. NACL không nhớ nên phải có rule cho dải port đó.</p>\n<div data-fig=\"aws-sg-nacl\"></div>\n\n<p>Dải port tuỳ bên mở kết nối:</p>\n<table>\n<thead>\n<tr>\n<th>Bên mở kết nối</th>\n<th>Dải port nguồn</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>Linux (gồm Amazon Linux)</td>\n<td>32768-61000</td>\n</tr>\n<tr>\n<td>Windows Server 2008 trở lên</td>\n<td>49152-65535</td>\n</tr>\n<tr>\n<td>NAT Gateway, Elastic Load Balancing, Lambda</td>\n<td>1024-65535</td>\n</tr>\n</tbody></table>\n<p>Không biết khách dùng gì thì mở <strong>1024-65535</strong> cho chiều trả lời.</p>\n<p>Nguồn: <a href=\"https://docs.aws.amazon.com/vpc/latest/userguide/custom-network-acl.html\">AWS: Custom network ACLs</a></p>\n"
    },
    {
     "h": "Dùng cái nào cho việc gì",
     "html": "<ul>\n<li>Lọc chính bằng <strong>Security Group</strong>. Để NACL mặc định cho tới khi có lý do rõ ràng.</li>\n<li>Dùng <strong>NACL</strong> khi cần deny: chặn một dải IP phá hoại, hoặc chặn cứng giữa hai subnet dù ai đó lỡ mở Security Group.</li>\n<li>Trong rule, lấy <strong>Security Group khác làm nguồn</strong> thay vì gõ IP. Ví dụ database cho port 3306 từ nhóm <code>sg-web</code>. Thêm máy web mới thì không phải sửa rule.</li>\n</ul>\n<pre><code>sg-alb   inbound  443   từ 0.0.0.0/0\nsg-web   inbound  8080  từ sg-alb\nsg-db    inbound  3306  từ sg-web\n</code></pre>\n<p>Mỗi lớp chỉ nhận từ lớp ngay trước nó. Đây là cách làm segmentation trên AWS mà không cần chia thật nhiều subnet.</p>\n<blockquote>\n<p>Đừng mở SSH (22) hay RDP (3389) cho 0.0.0.0/0. Quản trị qua VPN, qua bastion, hoặc AWS Systems Manager Session Manager.</p>\n</blockquote>\n"
    },
    {
     "h": "Đọc VPC Flow Logs",
     "html": "<p>Flow Logs ghi lại từng luồng ở card mạng. Nó <strong>không có nội dung gói</strong>, chỉ có ai nói với ai, port nào, được hay không. Một dòng theo định dạng mặc định:</p>\n<pre><code>2 123456789012 eni-0a1b 203.0.113.50 10.0.1.10 51000 443 6 3 180 1700000000 1700000060 ACCEPT OK\n</code></pre>\n<p>Thứ tự trường: version, account, card mạng, <strong>IP nguồn, IP đích, port nguồn, port đích</strong>, protocol (6 là TCP, 17 là UDP, 1 là ICMP), số gói, số byte, giờ bắt đầu, giờ kết thúc, <strong>ACCEPT hoặc REJECT</strong>, trạng thái log.</p>\n<p>Cách suy ra chỗ hỏng:</p>\n<table>\n<thead>\n<tr>\n<th>Thấy trong log</th>\n<th>Nghĩ tới</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>Chiều vào REJECT</td>\n<td>Security Group hoặc NACL chặn chiều vào</td>\n</tr>\n<tr>\n<td>Chiều vào ACCEPT, chiều ra REJECT</td>\n<td><strong>NACL</strong> chặn gói trả lời. Security Group không chặn gói trả lời</td>\n</tr>\n<tr>\n<td>Chiều vào ACCEPT, không có chiều ra</td>\n<td>Máy không trả lời: dịch vụ chưa chạy, hoặc firewall trong hệ điều hành</td>\n</tr>\n<tr>\n<td>Không có dòng nào</td>\n<td>Gói chưa tới được card mạng: sai route, sai IP, sai DNS</td>\n</tr>\n</tbody></table>\n<p>Lưu ý: log không tức thì (mặc định gom tối đa 10 phút, chọn được 1 phút, máy Nitro luôn từ 1 phút trở xuống, rồi thêm vài phút để giao log). Log không ghi DNS tới server DNS của Amazon, DHCP, ARP, metadata <code>169.254.169.254</code> và Time Sync <code>169.254.169.123</code>.</p>\n<p>Nguồn: <a href=\"https://docs.aws.amazon.com/vpc/latest/userguide/flow-log-records.html\">AWS: Flow log records</a>, <a href=\"https://docs.aws.amazon.com/vpc/latest/userguide/flow-logs-records-examples.html\">AWS: Ví dụ flow log</a>, <a href=\"https://docs.aws.amazon.com/vpc/latest/userguide/flow-logs-limitations.html\">AWS: Giới hạn của flow log</a></p>\n"
    },
    {
     "h": "Thứ tự kiểm tra khi EC2 không kết nối được",
     "html": "<ol>\n<li>Máy có <strong>public IP</strong> không, hay đang đi qua NAT Gateway?</li>\n<li>Subnet đang dùng <strong>route table nào</strong>? Bảng đó có <code>0.0.0.0/0</code> không, trỏ đi đâu?</li>\n<li><strong>Security Group</strong>: đúng chiều, đúng port, đúng nguồn chưa?</li>\n<li><strong>NACL</strong>: còn là mặc định không? Nếu không, xem cả chiều về.</li>\n<li>Trong <strong>hệ điều hành</strong>: dịch vụ có nghe port đó không, firewall của máy có chặn không?</li>\n</ol>\n<p>Công cụ giúp bỏ qua việc dò tay: <strong>Reachability Analyzer</strong>. Bạn chọn nguồn và đích, nó phân tích cấu hình rồi chỉ ra thứ đang chặn. Nó đọc cấu hình chứ không biết dịch vụ bên trong máy có chạy hay không. Mỗi lần chạy có tính phí.</p>\n<p>Nguồn: <a href=\"https://docs.aws.amazon.com/vpc/latest/reachability/what-is-reachability-analyzer.html\">AWS: Reachability Analyzer</a></p>\n"
    }
   ],
   "quiz": [
    {
     "id": "aws-sec-1t6wx9a",
     "q": "Security Group cho inbound 443. Có cần thêm rule outbound để gói trả lời của web đi ra không?",
     "a": [
      "Không, Security Group nhớ kết nối",
      "Có, outbound 443",
      "Có, outbound 1024-65535",
      "Có, outbound cho đúng IP khách"
     ],
     "why": "Security Group là stateful. Chỉ NACL mới cần rule cho gói trả lời."
    },
    {
     "id": "aws-sec-meneuk",
     "q": "Flow log của web server: chiều vào port 443 ACCEPT, chiều ra từ port 443 REJECT. Chỗ nào sai?",
     "a": [
      "NACL thiếu rule outbound cho ephemeral port",
      "Security Group thiếu inbound 443",
      "Dịch vụ web chưa chạy",
      "Thiếu Internet Gateway"
     ],
     "why": "Gói trả lời bị chặn thì chỉ có thể là NACL, vì Security Group đã nhớ kết nối. Dịch vụ chưa chạy thì sẽ không có chiều ra kiểu này."
    },
    {
     "id": "aws-sec-rp2mz8",
     "q": "Cần chặn riêng IP 203.0.113.50 trong khi web vẫn mở cho mọi người. Dùng gì?",
     "a": [
      "Rule deny trong NACL, số thứ tự nhỏ hơn rule allow",
      "Rule deny trong Security Group",
      "Xoá route tới IP đó trong route table",
      "Rule deny trong NACL, đặt sau rule allow"
     ],
     "why": "Security Group không có deny. NACL dừng ở dòng đầu khớp nên deny phải đứng trước."
    },
    {
     "id": "aws-sec-1t1880t",
     "q": "Vừa tạo NACL mới và gắn vào subnet, chưa thêm rule nào. Chuyện gì xảy ra?",
     "a": [
      "Mọi traffic vào ra subnet bị chặn",
      "Không đổi gì, vì NACL mới mặc định cho qua hết",
      "Chỉ chiều vào bị chặn",
      "Security Group được dùng thay thế"
     ],
     "why": "NACL tự tạo chỉ có dòng * là deny. Chỉ NACL mặc định của VPC mới cho qua hết."
    },
    {
     "id": "aws-sec-1m6r05e",
     "q": "Cách viết rule nào tốt nhất cho database chỉ nhận từ các máy web, số lượng máy web thay đổi liên tục?",
     "a": [
      "Nguồn là Security Group của máy web",
      "Nguồn là IP của từng máy web",
      "Nguồn là 0.0.0.0/0 và dựa vào mật khẩu database",
      "Nguồn là dải IP của cả VPC"
     ],
     "why": "Máy web mới gắn cùng Security Group thì tự được phép, không phải sửa rule."
    },
    {
     "id": "aws-sec-sr9ujv",
     "q": "Khách không vào được web. Flow log của card mạng không có dòng nào về IP của khách. Nên kiểm tra gì trước?",
     "a": [
      "DNS, public IP và route, vì gói chưa tới card mạng",
      "Rule outbound của Security Group",
      "Cấu hình của dịch vụ web",
      "Ephemeral port trong NACL"
     ],
     "why": "Bị chặn thì vẫn có dòng REJECT. Không có dòng nào nghĩa là gói chưa tới. Nhớ chờ đủ thời gian gom log trước khi kết luận."
    }
   ]
  },
  {
   "id": "aws-hybrid",
   "level": 5,
   "port": "Hybrid",
   "title": "AWS hybrid: nối trụ sở với cloud",
   "summary": "Site-to-Site VPN, Direct Connect, Transit Gateway, và những chỗ hay hỏng khi ghép on-prem với VPC.",
   "labs": [],
   "file": "22-aws-hybrid.md",
   "lessons": [
    {
     "h": "Chọn đường nối",
     "html": "<table>\n<thead>\n<tr>\n<th></th>\n<th>Site-to-Site VPN</th>\n<th>Direct Connect</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>Đi qua</td>\n<td>Internet</td>\n<td>Đường riêng tới điểm kết nối của AWS</td>\n</tr>\n<tr>\n<td>Có ngay không</td>\n<td>Có, dựng trong ngày</td>\n<td>Không, phải chờ kéo đường</td>\n</tr>\n<tr>\n<td>Băng thông</td>\n<td>Tới 1,25 Gbps mỗi tunnel. Loại large bandwidth tới 5 Gbps, chỉ dùng với Transit Gateway hoặc Cloud WAN</td>\n<td>1, 10, 100, 400 Gbps. Mua qua đối tác (hosted) thì có các mức từ 50 Mbps tới 25 Gbps</td>\n</tr>\n<tr>\n<td>Độ trễ</td>\n<td>Lên xuống theo Internet</td>\n<td>Ổn định hơn</td>\n</tr>\n<tr>\n<td>Mã hoá</td>\n<td>Có, IPsec</td>\n<td><strong>Mặc định không</strong>. Cần mã hoá tới tận AWS thì chạy IPsec bên trong. MACsec chỉ mã hoá chặng tới điểm Direct Connect, và chỉ có trên dedicated connection 10, 100, 400 Gbps</td>\n</tr>\n</tbody></table>\n<p>Cách đi phổ biến: bắt đầu bằng VPN, khi traffic lớn hoặc cần ổn định thì thêm Direct Connect và giữ VPN làm dự phòng.</p>\n<p><strong>Dự phòng Direct Connect</strong> cần nhiều hơn một đường. AWS chia ba mức:</p>\n<ul>\n<li><strong>Development and test</strong>: nhiều kết nối trên các thiết bị khác nhau, nhưng cùng một địa điểm. Hỏng cả địa điểm là mất.</li>\n<li><strong>High resiliency</strong>: hai kết nối ở hai địa điểm. SLA 99,9%.</li>\n<li><strong>Maximum resiliency</strong>: kết nối riêng trên các thiết bị riêng, ở nhiều địa điểm. SLA 99,99%.</li>\n</ul>\n<p>Nguồn: <a href=\"https://docs.aws.amazon.com/vpn/latest/s2svpn/vpn-limits.html\">AWS: Site-to-Site VPN quotas</a>, <a href=\"https://docs.aws.amazon.com/directconnect/latest/UserGuide/Welcome.html\">AWS: Direct Connect</a>, <a href=\"https://docs.aws.amazon.com/directconnect/latest/UserGuide/encryption-in-transit.html\">AWS: Mã hoá trên Direct Connect</a>, <a href=\"https://docs.aws.amazon.com/directconnect/latest/UserGuide/resiliency_toolkit.html\">AWS: Resiliency Toolkit</a></p>\n"
    },
    {
     "h": "Site-to-Site VPN: luôn có hai tunnel",
     "html": "<p>Tên gọi của AWS:</p>\n<ul>\n<li><strong>Customer gateway device</strong>: thiết bị thật của bạn, ví dụ FortiGate. <strong>Customer gateway</strong> chỉ là bản khai báo IP và AS của nó trên AWS.</li>\n<li><strong>Virtual private gateway (VGW)</strong>: đầu VPN phía AWS, gắn vào <strong>một</strong> VPC.</li>\n<li><strong>Transit gateway (TGW)</strong>: đầu VPN dùng chung cho nhiều VPC.</li>\n</ul>\n<p>Mỗi kết nối VPN có <strong>hai tunnel</strong>, tới hai đầu khác nhau của AWS. AWS thỉnh thoảng hạ một tunnel để bảo trì, nên phải dựng cả hai.</p>\n<div data-fig=\"aws-hybrid-vpn\"></div>\n\n<ul>\n<li><strong>Định tuyến</strong>: nên dùng BGP để tự chuyển khi một tunnel chết. Static cũng chạy, nhưng đừng trộn: đã dùng BGP thì không khai static được trên cùng kết nối.</li>\n<li><strong>Chiều về</strong>: AWS tự chọn một tunnel để gửi về phía bạn. Gói đi tunnel 1 mà trả lời về tunnel 2 thì FortiGate có thể bỏ vì asymmetric routing. Fortinet hướng dẫn chọn hẳn một tunnel chính bằng BGP: quảng bá route qua tunnel phụ với AS path dài hơn hoặc MED cao hơn, và ưu tiên cùng tunnel đó ở chiều đi. AWS thì khuyên để thiết bị <strong>chấp nhận asymmetric routing</strong> và không prepend. Chỉ ép tunnel chính khi thiết bị không chịu được asymmetric.</li>\n<li><strong>Chọn tunnel ưu tiên</strong>: AWS xét <strong>tunnel còn sống</strong> trước mọi thứ khác. Sau đó route cụ thể hơn thắng. Cùng prefix trên VGW thì Direct Connect (BGP) hơn VPN static, VPN static hơn VPN BGP. Giữa các VPN BGP thì so AS path, rồi MED.</li>\n<li><strong>Chạy song song để cộng băng thông (ECMP)</strong>: chỉ có với <strong>transit gateway và BGP</strong>. VGW không hỗ trợ.</li>\n<li><strong>Ai bắt đầu</strong>: mặc định phía bạn phải khởi tạo IKE. Tunnel không có traffic mà cũng không ai khởi tạo thì sẽ down, và đó không phải lỗi cấu hình.</li>\n</ul>\n<p>Nguồn: <a href=\"https://docs.aws.amazon.com/vpn/latest/s2svpn/how_it_works.html\">AWS: Site-to-Site VPN hoạt động thế nào</a>, <a href=\"https://docs.aws.amazon.com/vpn/latest/s2svpn/vpn-route-priority.html\">AWS: Route priority của VPN</a>, <a href=\"https://docs.aws.amazon.com/vpn/latest/s2svpn/your-cgw.html\">AWS: Customer gateway device</a>, <a href=\"https://docs.aws.amazon.com/vpn/latest/s2svpn/initiate-vpn-tunnels.html\">AWS: Khởi tạo tunnel</a>, <a href=\"https://community.fortinet.com/fortigate-3/technical-tip-how-to-fix-the-random-load-balancing-traffic-issue-on-redundant-active-ipsec-tunnels-between-fortigate-and-aws-vpg-136945\">Fortinet: Hai tunnel tới AWS</a></p>\n"
    },
    {
     "h": "MTU qua VPN",
     "html": "<p>VPN của AWS có MTU <strong>tối đa 1446</strong> và MSS <strong>tối đa 1406</strong>. Con số thật tuỳ thuật toán mã hoá và NAT-T:</p>\n<table>\n<thead>\n<tr>\n<th>Mã hoá</th>\n<th>NAT-T</th>\n<th>MTU</th>\n<th>MSS (IPv4)</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>AES-GCM-16</td>\n<td>tắt</td>\n<td>1446</td>\n<td>1406</td>\n</tr>\n<tr>\n<td>AES-GCM-16</td>\n<td>bật</td>\n<td>1438</td>\n<td>1398</td>\n</tr>\n<tr>\n<td>AES-CBC, SHA1 hoặc SHA2-256</td>\n<td>tắt</td>\n<td>1438</td>\n<td>1398</td>\n</tr>\n<tr>\n<td>AES-CBC, SHA1 hoặc SHA2-256</td>\n<td>bật</td>\n<td>1422</td>\n<td>1382</td>\n</tr>\n<tr>\n<td>AES-CBC, SHA2-384</td>\n<td>tắt hoặc bật</td>\n<td>1422</td>\n<td>1382</td>\n</tr>\n<tr>\n<td>AES-CBC, SHA2-512</td>\n<td>tắt</td>\n<td>1422</td>\n<td>1382</td>\n</tr>\n<tr>\n<td>AES-CBC, SHA2-512</td>\n<td>bật</td>\n<td>1406</td>\n<td>1366</td>\n</tr>\n</tbody></table>\n<p>Nó <strong>không hỗ trợ Path MTU Discovery</strong>, nên đừng trông vào việc hai đầu tự dò ra.</p>\n<p>Vì vậy đặt MSS ngay trên thiết bị của bạn. Ví dụ dưới dùng AES-GCM, không NAT-T. Trường hợp khác thì thay số theo bảng:</p>\n<pre><code>! Cisco IOS, trên interface tunnel\ninterface Tunnel1\n ip mtu 1446\n ip tcp adjust-mss 1406\n\n# FortiGate, trên policy đi vào tunnel\nconfig firewall policy\n    edit &lt;id&gt;\n        set tcp-mss-sender 1406\n        set tcp-mss-receiver 1406\n    next\nend\n</code></pre>\n<p>Quên bước này thì gặp đúng lỗi &quot;ping được, web treo&quot;. FortiOS từ 7.6.0 trở xuống tự hạ MSS cho traffic vào IPsec, từ 7.6.1 thì không, nên nâng cấp xong lỗi này có thể mới lộ ra. Cách chẩn đoán có ở bài Troubleshooting, kèm lab.</p>\n<p>Nguồn: <a href=\"https://docs.aws.amazon.com/vpn/latest/s2svpn/vpn-limits.html\">AWS: Site-to-Site VPN quotas</a>, <a href=\"https://docs.aws.amazon.com/vpn/latest/s2svpn/cgw-best-practice.html\">AWS: Best practices cho customer gateway</a>, <a href=\"https://community.fortinet.com/fortigate-3/technical-tip-setting-tcp-mss-value-96548\">Fortinet: Đặt TCP MSS</a></p>\n"
    },
    {
     "h": "Nhiều VPC: peering hay Transit Gateway",
     "html": "<ul>\n<li><strong>VPC peering</strong> nối từng cặp. Không <strong>bắc cầu</strong> được: A nối B, B nối C thì A vẫn không tới C. Cũng không mượn được VPN, Internet Gateway hay NAT Gateway của VPC bên kia. Hai VPC trùng IP thì không peering được.</li>\n<li><strong>Transit Gateway</strong> là router trung tâm. Mỗi VPC, mỗi VPN là một <strong>attachment</strong>.</li>\n</ul>\n<p>Vài VPC, ít thay đổi thì peering là đủ. Nhiều VPC hoặc có nối về on-prem thì dùng Transit Gateway.</p>\n<p>Transit Gateway có hai khái niệm phải phân biệt:</p>\n<ul>\n<li><strong>Association</strong>: attachment này dùng route table nào để <strong>tra đường đi</strong>. Mỗi attachment chỉ gắn với một bảng.</li>\n<li><strong>Propagation</strong>: attachment này <strong>quảng bá dải IP của nó</strong> vào những bảng nào.</li>\n</ul>\n<p>Tách prod và dev mà vẫn cho cả hai dùng chung hạ tầng thì làm bằng hai route table, chứ không cần firewall.</p>\n<blockquote>\n<p>Chỗ quên nhiều nhất: Transit Gateway biết đường rồi, nhưng <strong>route table của subnet trong VPC</strong> vẫn phải thêm dòng trỏ về Transit Gateway. Thiếu dòng đó thì gói tới được EC2 mà không về được.</p>\n</blockquote>\n<p>Nguồn: <a href=\"https://docs.aws.amazon.com/vpc/latest/peering/vpc-peering-basics.html\">AWS: VPC peering basics</a>, <a href=\"https://docs.aws.amazon.com/vpc/latest/tgw/how-transit-gateways-work.html\">AWS: Transit gateway hoạt động thế nào</a></p>\n"
    },
    {
     "h": "Đặt FortiGate trong AWS",
     "html": "<p>Lý do hay gặp: muốn IPS, lọc ứng dụng, hoặc quản lý chung một bộ policy với on-prem. Mô hình phổ biến là một <strong>VPC firewall</strong> riêng, Transit Gateway đẩy traffic giữa các VPC qua đó.</p>\n<div data-fig=\"aws-inspection\"></div>\n\n<p>Hai thứ bắt buộc, thiếu là hỏng:</p>\n<ol>\n<li>Tắt <strong>source/destination check</strong> trên card mạng của firewall. Mặc định EC2 bỏ mọi gói không gửi từ nó hoặc tới nó, mà firewall thì sống bằng gói của người khác.</li>\n<li>Bật <strong>appliance mode</strong> trên attachment của VPC firewall khi có firewall ở nhiều AZ. Không bật thì chiều đi và chiều về có thể vào hai firewall khác nhau.</li>\n</ol>\n<p>HA cũng khác on-prem. VPC không có broadcast nên không chuyển IP bằng gratuitous ARP được. Failover phải dựa vào gọi API để đổi route hoặc chuyển IP, hoặc đặt load balancer phía trước. Đọc đúng tài liệu của hãng cho mô hình bạn chọn.</p>\n<p>Nguồn: <a href=\"https://docs.aws.amazon.com/vpc/latest/tgw/transit-gateway-appliance-scenario.html\">AWS: Appliance trong shared services VPC</a>, <a href=\"https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-eni.html\">AWS: Network interface</a></p>\n"
    },
    {
     "h": "DNS giữa hai bên",
     "html": "<p>Mạng thông mà tên không ra IP thì người dùng vẫn thấy &quot;không vào được&quot;. Route 53 Resolver có hai loại endpoint, đặt tên theo hướng nhìn từ VPC:</p>\n<ul>\n<li><strong>Inbound endpoint</strong>: on-prem hỏi tên trong AWS. DNS của công ty forward zone nội bộ của AWS vào đây.</li>\n<li><strong>Outbound endpoint</strong>: máy trong VPC hỏi tên on-prem, ví dụ <code>corp.example</code>. Cần thêm rule forward về DNS của công ty.</li>\n</ul>\n<p>Firewall phải mở port 53 cả UDP và TCP giữa hai bên.</p>\n<p>Nguồn: <a href=\"https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/resolver-overview-DSN-queries-to-vpc.html\">AWS: Route 53 Resolver endpoints</a></p>\n"
    },
    {
     "h": "Danh sách kiểm trước khi bàn giao",
     "html": "<ol>\n<li>Dải IP không trùng nhau giữa on-prem và mọi VPC.</li>\n<li>Cả hai tunnel up, đã thử tắt từng tunnel.</li>\n<li>Route đủ <strong>bốn chỗ</strong>: thiết bị on-prem, Transit Gateway hoặc VGW, route table của subnet, và route về trong LAN on-prem.</li>\n<li>Security Group và NACL cho dải IP on-prem.</li>\n<li>MSS đã chỉnh, đã thử tải một file lớn chứ không chỉ ping.</li>\n<li>DNS hai chiều.</li>\n<li>Có cảnh báo khi một tunnel xuống. Mất một tunnel thì người dùng không biết, tới lúc mất cái thứ hai mới sập.</li>\n</ol>\n"
    }
   ],
   "quiz": [
    {
     "id": "aws-hybrid-10yshy9",
     "q": "Kết nối Site-to-Site VPN của AWS có bao nhiêu tunnel, và nên làm gì với chúng?",
     "a": [
      "Hai tunnel, dựng cả hai",
      "Một tunnel, AWS tự dự phòng phía sau",
      "Hai tunnel, chỉ dựng cái đầu cho đơn giản",
      "Bốn tunnel, mỗi AZ một cái"
     ],
     "why": "AWS có thể hạ một tunnel để bảo trì. Chỉ dựng một tunnel nghĩa là thỉnh thoảng sẽ mất kết nối."
    },
    {
     "id": "aws-hybrid-1dyin2e",
     "q": "VPN về Transit Gateway đã up, BGP đã up, gói tới được EC2 nhưng không có trả lời. Nghi chỗ nào trước?",
     "a": [
      "Route table của subnet chưa có dải on-prem trỏ về Transit Gateway",
      "Pre-shared key sai",
      "Transit Gateway chưa học được dải của VPC",
      "Thiếu NAT Gateway"
     ],
     "why": "Gói đã tới EC2 nên VPN và chiều đi đều ổn. BGP không tự điền route vào route table của VPC khi dùng Transit Gateway."
    },
    {
     "id": "aws-hybrid-g75tzz",
     "q": "Cần cộng băng thông của nhiều tunnel VPN vào AWS. Điều kiện là gì?",
     "a": [
      "Transit Gateway và BGP",
      "Virtual private gateway và static route",
      "Virtual private gateway và BGP",
      "Direct Connect gateway và static route"
     ],
     "why": "ECMP chỉ có trên kết nối VPN của Transit Gateway dùng định tuyến động."
    },
    {
     "id": "aws-hybrid-15ueet",
     "q": "VPC A peering với B, B peering với C. Máy ở A gọi máy ở C thì sao?",
     "a": [
      "Không được, peering không bắc cầu",
      "Được nếu Security Group cho phép",
      "Được nếu thêm route ở B",
      "Được vì cùng một Region"
     ],
     "why": "Phải peering trực tiếp A với C, hoặc chuyển sang Transit Gateway."
    },
    {
     "id": "aws-hybrid-xvtg86",
     "q": "Công ty yêu cầu mọi dữ liệu lên AWS phải mã hoá và vừa mua Direct Connect. Nói gì với họ?",
     "a": [
      "Direct Connect mặc định không mã hoá, cần thêm IPsec hoặc MACsec",
      "Đường riêng nên coi như đã mã hoá",
      "Direct Connect dùng sẵn IPsec",
      "Chỉ cần bật BGP MD5"
     ],
     "why": "Đường riêng không có nghĩa là mã hoá. BGP MD5 chỉ xác thực phiên BGP, không mã hoá dữ liệu."
    },
    {
     "id": "aws-hybrid-1jcnybp",
     "q": "Firewall chạy trên EC2 nhận được gói nhưng không chuyển tiếp được gói nào. Policy đã cho phép. Kiểm tra gì?",
     "a": [
      "Source/destination check trên card mạng còn bật",
      "Elastic IP của firewall",
      "Số lượng NAT Gateway",
      "Phiên bản IKE"
     ],
     "why": "EC2 mặc định bỏ gói không phải của nó. Làm router, NAT hay firewall thì phải tắt kiểm tra này."
    },
    {
     "id": "aws-hybrid-q23mlh",
     "q": "Hai firewall ở hai AZ sau Transit Gateway. Kết nối giữa hai VPC lúc được lúc không, tuỳ máy. Cách sửa?",
     "a": [
      "Bật appliance mode trên attachment của VPC firewall",
      "Bật appliance mode trên attachment của VPC ứng dụng",
      "Đổi BGP sang static",
      "Giảm MSS xuống 1300"
     ],
     "why": "Appliance mode giữ hai chiều của một flow vào cùng một firewall. Không có nó, gói về có thể rơi vào firewall chưa có session."
    }
   ]
  },
  {
   "id": "troubleshooting",
   "level": 2,
   "port": "Gỡ lỗi",
   "title": "Troubleshooting: tìm lỗi có phương pháp",
   "summary": "Khoanh vùng sự cố bằng vài phép thử, đọc gói TCP, và trả lời câu \"mạng chậm\" bằng số liệu.",
   "labs": [
    "mtu"
   ],
   "file": "23-troubleshooting.md",
   "lessons": [
    {
     "h": "Hỏi trước, gõ lệnh sau",
     "html": "<p>Một phút hỏi đúng thường đỡ được một giờ dò. Năm câu nên hỏi:</p>\n<ol>\n<li><strong>Cái gì</strong> không được? Một web, hay mọi thứ? Thông báo lỗi nguyên văn là gì?</li>\n<li><strong>Ai</strong> bị? Một người, một phòng, một chi nhánh, hay tất cả?</li>\n<li><strong>Từ lúc nào?</strong> Trước đó có chạy không?</li>\n<li><strong>Có gì vừa thay đổi?</strong> Đổi cấu hình, cập nhật, chuyển chỗ ngồi, thay thiết bị.</li>\n<li><strong>Có lặp lại được không</strong>, hay lúc được lúc không?</li>\n</ol>\n<p>Câu trả lời đã khoanh được vùng:</p>\n<table>\n<thead>\n<tr>\n<th>Câu trả lời</th>\n<th>Nghĩ tới</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>Một người bị</td>\n<td>Máy, dây, port, tài khoản của người đó</td>\n</tr>\n<tr>\n<td>Cả một VLAN bị</td>\n<td>Gateway, DHCP, trunk, policy của VLAN</td>\n</tr>\n<tr>\n<td>Mọi người bị, một dịch vụ</td>\n<td>Server, DNS của dịch vụ, policy tới nó</td>\n</tr>\n<tr>\n<td>Mọi người bị, mọi thứ</td>\n<td>Core, firewall, ISP</td>\n</tr>\n<tr>\n<td>Lúc được lúc không</td>\n<td>Hai đường đi khác nhau: ECMP, HA, asymmetric routing, trùng IP</td>\n</tr>\n</tbody></table>\n"
    },
    {
     "h": "Khoanh vùng: mỗi phép thử loại một nửa",
     "html": "<p>Đừng thử lần lượt mọi khả năng. Chọn phép thử mà kết quả nào cũng loại được nhiều thứ.</p>\n<div data-fig=\"ts-khoanh-vung\"></div>\n\n<p>Hai kết quả khác nhau hẳn khi mở một port:</p>\n<ul>\n<li><strong>Timeout</strong> (chờ lâu rồi lỗi, đo trên Windows 11 là khoảng 21 giây): gói bị bỏ im lặng. Nghĩ tới firewall, route, chiều về.</li>\n<li><strong>Connection refused</strong> (lỗi sớm hơn hẳn): có ai đó trả RST. Thường là server sống nhưng dịch vụ không nghe port đó. Đo trên Windows 11 thì mất khoảng 2 giây mới báo, nên hãy đọc <strong>nội dung lỗi</strong>, đừng chỉ đếm giây.</li>\n</ul>\n<p>Hai số trên đo trên một máy bằng Python, chương trình khác có thể tự đặt thời gian chờ ngắn hơn. Nguồn: <a href=\"https://www.rfc-editor.org/rfc/rfc9293.html\">RFC 9293: TCP, mục 3.5.2 về RST</a></p>\n<table>\n<thead>\n<tr>\n<th>Muốn biết</th>\n<th>Windows</th>\n<th>Linux</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>IP, gateway, DNS của máy</td>\n<td><code>ipconfig /all</code></td>\n<td><code>ip addr</code>, <code>ip route</code></td>\n</tr>\n<tr>\n<td>Tới được IP không</td>\n<td><code>ping 10.0.20.7</code></td>\n<td><code>ping 10.0.20.7</code></td>\n</tr>\n<tr>\n<td>Port có mở không</td>\n<td><code>Test-NetConnection 10.0.20.7 -Port 443</code></td>\n<td><code>nc -vz 10.0.20.7 443</code></td>\n</tr>\n<tr>\n<td>Tên ra IP nào</td>\n<td><code>nslookup web.example</code></td>\n<td><code>dig web.example</code></td>\n</tr>\n<tr>\n<td>Đi qua những chặng nào</td>\n<td><code>tracert -d 10.0.20.7</code></td>\n<td><code>traceroute -n 10.0.20.7</code></td>\n</tr>\n</tbody></table>\n<p>Trên thiết bị:</p>\n<pre><code>! Cisco\nshow ip route 10.0.20.7\nshow mac address-table address &lt;mac&gt;\nshow interfaces &lt;port&gt;            (xem CRC, output drops, duplex)\n\n# FortiGate\nget router info routing-table details 10.0.20.7\ndiagnose sniffer packet any &#39;host 10.0.20.7 and port 443&#39; 4\ndiagnose debug flow               (xem bài FortiGate)\n</code></pre>\n<blockquote>\n<p><code>traceroute</code> có dấu <code>*</code> chưa chắc là hỏng. Nhiều router được đặt để không trả lời. Chỉ đáng lo khi <strong>từ một chặng trở đi</strong> tất cả đều là <code>*</code> và đích cũng không tới (<a href=\"https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/tracert\">Microsoft: tracert</a>).</p>\n</blockquote>\n"
    },
    {
     "h": "Đọc một kết nối TCP",
     "html": "<p>Bắt gói rồi nhìn theo thứ tự này, phần lớn sự cố lộ ra ngay ở vài gói đầu:</p>\n<table>\n<thead>\n<tr>\n<th>Thấy trong capture</th>\n<th>Ý nghĩa</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>SYN gửi đi nhiều lần, không có trả lời</td>\n<td>Gói bị bỏ giữa đường, hoặc mất chiều về</td>\n</tr>\n<tr>\n<td>SYN rồi nhận RST ngay</td>\n<td>Port đóng, hoặc firewall từ chối</td>\n</tr>\n<tr>\n<td>Bắt tay xong, gói nhỏ qua, gói lớn gửi lại mãi</td>\n<td>Lỗi MTU</td>\n</tr>\n<tr>\n<td>Nhiều <strong>retransmission</strong> rải rác</td>\n<td>Mất gói: link lỗi, nghẽn, duplex lệch, Wi-Fi yếu</td>\n</tr>\n<tr>\n<td><strong>Zero window</strong> từ một bên</td>\n<td>Ứng dụng bên đó đọc không kịp. Không phải lỗi mạng</td>\n</tr>\n<tr>\n<td>Bắt tay nhanh, gửi request rồi chờ lâu mới có dữ liệu</td>\n<td>Server xử lý chậm. Không phải lỗi mạng</td>\n</tr>\n</tbody></table>\n<p>Nguồn: <a href=\"https://www.rfc-editor.org/rfc/rfc9293.html\">RFC 9293: RST và zero window</a>, <a href=\"https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html\">Cisco: lỗi port, duplex lệch</a></p>\n<p>Bộ lọc Wireshark hay dùng (<a href=\"https://www.wireshark.org/docs/dfref/t/tcp.html\">bảng field TCP</a>):</p>\n<pre><code>ip.addr == 10.0.20.7 &amp;&amp; tcp.port == 443\ntcp.flags.syn == 1\ntcp.flags.reset == 1\ntcp.analysis.retransmission\ntcp.analysis.zero_window\n</code></pre>\n<p>Hai lưu ý khi bắt gói:</p>\n<ul>\n<li>Bắt ở <strong>hai đầu cùng lúc</strong> nếu được. Một đầu chỉ cho biết gói đã gửi, hai đầu mới cho biết gói mất ở đâu.</li>\n<li>File capture có thể chứa mật khẩu, cookie và dữ liệu khách hàng. Lọc trước khi bắt, đừng gửi file lên nơi công cộng.</li>\n</ul>\n"
    },
    {
     "h": "\"Mạng chậm\": tách thời gian ra từng phần",
     "html": "<p>Đừng trả lời &quot;ping vẫn tốt&quot;. Đo xem chậm ở đoạn nào. <code>curl</code> có sẵn từ Windows 10 bản 1803 (trong PowerShell gõ <code>curl.exe</code>):</p>\n<pre><code>curl.exe -s -o NUL -w &quot;dns %{time_namelookup}  tcp %{time_connect}  tls %{time_appconnect}  first %{time_starttransfer}  total %{time_total}\\n&quot; https://web.example/\n</code></pre>\n<p>Các số <strong>cộng dồn từ lúc bắt đầu</strong> (<a href=\"https://curl.se/docs/manpage.html#-w\">curl: --write-out</a>), nên phải lấy hiệu. Trên Linux đổi <code>NUL</code> thành <code>/dev/null</code>.</p>\n<table>\n<thead>\n<tr>\n<th>Đoạn</th>\n<th>Cách tính</th>\n<th>Dài nghĩa là</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>Hỏi DNS</td>\n<td>dns</td>\n<td>DNS chậm hoặc server DNS đầu tiên đã chết</td>\n</tr>\n<tr>\n<td>Đường mạng</td>\n<td>tcp trừ dns</td>\n<td>Độ trễ mạng, khoảng một vòng đi về</td>\n</tr>\n<tr>\n<td>Server nghĩ</td>\n<td>first trừ tls</td>\n<td>Ứng dụng hoặc database chậm</td>\n</tr>\n<tr>\n<td>Tải dữ liệu</td>\n<td>total trừ first</td>\n<td>Băng thông, mất gói, hoặc file quá lớn</td>\n</tr>\n</tbody></table>\n<p>Ví dụ <code>dns 0.004  tcp 0.016  tls 0.045  first 3.210  total 3.260</code>: mạng mất 12 ms, còn server mất hơn 3 giây. Đưa dòng này cho đội ứng dụng thì hết tranh cãi.</p>\n<p>Nếu đúng là do mạng, xem tiếp: băng thông link có chạm trần giờ cao điểm không, port có lỗi CRC hay output drops không, đường đi có vừa đổi sang tuyến dài hơn không.</p>\n"
    },
    {
     "h": "Lỗi MTU: ping được, web treo",
     "html": "<p>Dấu hiệu đặc trưng: kết nối mở được, đăng nhập SSH được, nhưng tải trang, gửi file hay gõ <code>ls</code> ở thư mục nhiều file thì đứng. Hay gặp ngay sau khi thêm VPN, PPPoE hoặc VXLAN, vì chúng ăn bớt chỗ trong gói.</p>\n<div data-fig=\"ts-mtu\"></div>\n\n<p>Cách đo MTU thật, gửi gói có DF (không cho cắt nhỏ) rồi giảm dần:</p>\n<pre><code>Windows:  ping -f -l 1418 10.20.1.10\nLinux:    ping -M do -s 1418 10.20.1.10\n\nMTU = số lớn nhất còn qua + 28   (IP 20 + ICMP 8)\nMSS = MTU - 40                   (IPv4 20 + TCP 20, IPv6 thì trừ 60)\n</code></pre>\n<p>Sửa theo thứ tự ưu tiên: cho <strong>ICMP type 3 code 4</strong> đi qua, rồi mới tới <strong>MSS clamping</strong> trên thiết bị VPN. Đừng xoá cờ DF nếu còn cách khác.</p>\n<p>Nguồn: <a href=\"https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ping\">Microsoft: ping</a>, <a href=\"https://www.rfc-editor.org/rfc/rfc1191.html\">RFC 1191: Path MTU Discovery</a>, <a href=\"https://www.cisco.com/c/en/us/support/docs/ip/generic-routing-encapsulation-gre/25885-pmtud-ipfrag.html\">Cisco: MTU, MSS và PMTUD với GRE và IPsec</a></p>\n"
    },
    {
     "h": "Sửa và đóng sự cố",
     "html": "<ol>\n<li><strong>Đổi một thứ một lần.</strong> Đổi ba thứ cùng lúc mà chạy lại thì không biết cái nào có tác dụng.</li>\n<li><strong>Ghi trạng thái trước khi đổi</strong> và biết chắc cách quay lại. Trên Cisco có thể đặt <code>reload in 10</code> trước khi sửa từ xa.</li>\n<li><strong>Ưu tiên khôi phục dịch vụ.</strong> Chuyển sang đường dự phòng trước, tìm nguyên nhân sau, nhưng nhớ lưu log và capture trước khi khởi động lại thiết bị.</li>\n<li><strong>Thử lại bằng đúng việc người dùng làm</strong>, không chỉ ping.</li>\n<li><strong>Ghi lại</strong>: dấu hiệu, nguyên nhân, cách sửa, cách phát hiện sớm hơn lần sau.</li>\n</ol>\n<blockquote>\n<p>Khi phỏng vấn gặp câu &quot;user báo mạng chậm, bạn làm gì?&quot;, hãy trả lời theo đúng khung này: hỏi phạm vi, đo từng đoạn, khoanh vùng, đưa bằng chứng. Người hỏi muốn thấy cách nghĩ, không phải danh sách lệnh.</p>\n</blockquote>\n"
    }
   ],
   "quiz": [
    {
     "id": "troubleshooting-646mso",
     "q": "Mở port 443 tới server thì báo connection refused ngay lập tức. Kết luận hợp lý nhất?",
     "a": [
      "Đường đi thông hai chiều, dịch vụ không nghe port đó hoặc có thiết bị chủ động từ chối",
      "Firewall đang bỏ gói im lặng",
      "Sai default gateway trên máy người dùng",
      "DNS trả sai IP nên không có ai trả lời"
     ],
     "why": "&quot;Refused&quot; nghĩa là có RST trả về. Bị bỏ im lặng thì phải là timeout."
    },
    {
     "id": "troubleshooting-1tp2feo",
     "q": "Kết quả curl: dns 0.003, tcp 0.015, tls 0.040, first 4.100, total 4.150. Chậm ở đâu?",
     "a": [
      "Server xử lý request",
      "DNS",
      "Độ trễ đường mạng",
      "Băng thông tải về"
     ],
     "why": "Các số cộng dồn. Từ tls tới first mất hơn 4 giây, trong khi mạng chỉ mất 12 ms."
    },
    {
     "id": "troubleshooting-z1q6n7",
     "q": "Chỉ người dùng ở một VLAN mất mạng, VLAN khác trên cùng switch vẫn chạy. Nên nhìn đâu trước?",
     "a": [
      "Gateway, DHCP, trunk và policy của VLAN đó",
      "Đường ISP",
      "Nguồn điện của switch",
      "DNS công cộng"
     ],
     "why": "Phạm vi sự cố loại luôn những thứ dùng chung như ISP và nguồn điện."
    },
    {
     "id": "troubleshooting-14g36v6",
     "q": "SSH vào server qua VPN được, nhưng gõ lệnh in ra nhiều chữ là treo. Nghi gì?",
     "a": [
      "MTU nhỏ hơn trên đường VPN và ICMP bị chặn",
      "Sai mật khẩu SSH",
      "Server hết RAM",
      "Thiếu default route"
     ],
     "why": "Gói nhỏ qua, gói lớn không qua là dấu hiệu của lỗi MTU."
    },
    {
     "id": "troubleshooting-g5xq5k",
     "q": "Ping có DF với 1372 byte data thì qua, 1373 thì không. MTU của đường đi là bao nhiêu?",
     "a": [
      "1400",
      "1372",
      "1412",
      "1344"
     ],
     "why": "Cộng 28 byte header: IP 20 và ICMP 8."
    },
    {
     "id": "troubleshooting-fczujt",
     "q": "Capture có nhiều gói zero window từ phía server. Nói gì với đội server?",
     "a": [
      "Ứng dụng trên server đọc dữ liệu không kịp",
      "Đường mạng đang mất gói",
      "Firewall chặn port",
      "MTU sai"
     ],
     "why": "Zero window là bên nhận báo &quot;bộ đệm đầy, đừng gửi nữa&quot;. Mạng chỉ chuyển lời."
    },
    {
     "id": "troubleshooting-6er4zh",
     "q": "Traceroute có chặng thứ 3 là dấu *, các chặng sau và đích vẫn trả lời. Nên làm gì?",
     "a": [
      "Bỏ qua, router đó chỉ không trả lời traceroute",
      "Báo ISP là chặng 3 đang hỏng",
      "Đổi default gateway",
      "Khởi động lại router ở chặng 3"
     ],
     "why": "Gói vẫn đi qua chặng đó tới đích. Nhiều router hạn chế hoặc tắt việc trả lời ICMP."
    },
    {
     "id": "troubleshooting-15l60wi",
     "q": "Đã biết cách sửa nhưng phải làm từ xa trên router duy nhất của chi nhánh. Việc nào nên làm trước?",
     "a": [
      "Chuẩn bị đường lui, ví dụ đặt reload in 10 trước khi đổi",
      "Lưu cấu hình mới vào startup-config ngay khi gõ xong",
      "Đổi hết các chỗ nghi ngờ một lượt cho nhanh",
      "Xoá log cũ cho dễ đọc"
     ],
     "why": "Nếu lệnh mới làm mất kết nối, router tự khởi động lại với cấu hình cũ. Lưu ngay thì mất luôn đường lui. Sửa xong và đã thử thì nhớ reload cancel."
    }
   ]
  }
 ],
 "tickets": [
  {
   "id": "ticket-vlan-moi",
   "title": "VLAN mới không ra Internet",
   "story": "<p>Phòng Marketing vừa có VLAN 30 (10.0.30.0/24). Máy ping được gateway nhưng không ra Internet. Các phòng khác bình thường.</p>\n",
   "clues": [
    {
     "h": "Debug flow tới 8.8.8.8",
     "text": "received a packet(proto=1, 10.0.30.15:1->8.8.8.8:2048) from vlan30. type=8\nfind a route: gw-203.0.113.1 via wan1\nDenied by forward policy check (policy 0)"
    },
    {
     "h": "Bảng route",
     "text": "S*  0.0.0.0/0 [10/0] via 203.0.113.1, wan1\nC   10.0.1.0/24 is directly connected, lan\nC   10.0.30.0/24 is directly connected, vlan30"
    },
    {
     "h": "Danh sách policy",
     "text": "ID 1  lan -> wan1   src LAN-NET  dst all  ACCEPT  NAT on\n      (implicit deny)"
    }
   ],
   "a": [
    "Tạo policy vlan30 → wan1 có NAT",
    "Thêm default route cho VLAN 30",
    "Đổi DNS của VLAN 30",
    "Tăng distance của wan1"
   ],
   "why": "Route đã tìm thấy nên routing ổn. Policy 1 chỉ áp cho interface lan, VLAN 30 rơi vào implicit deny."
  },
  {
   "id": "ticket-wan2-rpf",
   "title": "Không truy cập được qua WAN2",
   "story": "<p>Công ty vừa lắp đường Internet thứ hai. User vẫn ra mạng qua wan1 bình thường. Nhưng server giám sát từ Internet không ping được IP của wan2, dù wan2 đã cho phép ping.</p>\n",
   "clues": [
    {
     "h": "Debug flow từ server giám sát",
     "text": "received a packet(proto=1, 192.0.2.50:9->198.51.100.2:2048) from wan2. type=8\nreverse path check fail, drop"
    },
    {
     "h": "Bảng route",
     "text": "S*  0.0.0.0/0 [10/0] via 203.0.113.1, wan1\nC   198.51.100.0/30 is directly connected, wan2"
    },
    {
     "h": "Cấu hình static route",
     "text": "edit 1: dst 0.0.0.0/0  device wan1  distance 10  priority 1\nedit 2: dst 0.0.0.0/0  device wan2  distance 20  priority 1"
    }
   ],
   "a": [
    "Đặt distance wan2 = 10 và số priority lớn hơn wan1",
    "Tạo policy wan2 → wan1",
    "Bật NAT trên wan2",
    "Bật strict-src-check"
   ],
   "why": "Distance 20 khiến route wan2 không active, nên không có đường về nguồn qua wan2. Cùng distance thì cả hai active, còn priority giữ wan1 làm đường chính."
  },
  {
   "id": "ticket-vip-policy",
   "title": "Web server public không vào được",
   "story": "<p>Đã tạo VIP 203.0.113.2:443 → 172.16.1.10:443 và policy wan1 → dmz. Khách bên ngoài vẫn không vào được web.</p>\n",
   "clues": [
    {
     "h": "Debug flow từ ngoài",
     "text": "received a packet(proto=6, 192.0.2.80:50112->203.0.113.2:443) from wan1. flag [S]\niprope_in_check() check failed on policy 0, drop"
    },
    {
     "h": "Policy wan1 → dmz",
     "text": "edit 12\n  set srcintf \"wan1\"\n  set dstintf \"dmz\"\n  set srcaddr \"all\"\n  set dstaddr \"all\"\n  set service \"HTTPS\"\n  set action accept"
    },
    {
     "h": "Cấu hình VIP",
     "text": "edit \"web-srv\"\n  set extip 203.0.113.2\n  set extintf \"wan1\"\n  set portforward enable\n  set extport 443\n  set mappedip \"172.16.1.10\"\n  set mappedport 443"
    }
   ],
   "a": [
    "Đổi destination của policy 12 thành VIP &quot;web-srv&quot;",
    "Đổi mappedport thành 8443",
    "Thêm static route tới 203.0.113.2",
    "Tắt NAT trên policy lan → wan1"
   ],
   "why": "Không có dòng DNAT trong debug. VIP chưa được policy nào dùng nên gói bị coi là gửi cho chính FortiGate."
  },
  {
   "id": "ticket-acl-dhcp",
   "title": "Gắn ACL xong máy mất IP",
   "story": "<p>Sáng nay gắn ACL chiều in trên Vlan10 để chặn user sang VLAN server. Máy đang chạy vẫn ổn, nhưng máy bật lên sau đó không nhận được IP.</p>\n",
   "clues": [
    {
     "h": "show access-lists",
     "text": "Extended IP access list USERS-IN\n  10 deny ip 10.0.10.0 0.0.0.255 10.0.20.0 0.0.0.255 (41 matches)\n  20 permit ip 10.0.10.0 0.0.0.255 any (90412 matches)"
    },
    {
     "h": "ipconfig trên máy lỗi",
     "text": "Autoconfiguration IPv4 Address : 169.254.77.12\nSubnet Mask                    : 255.255.0.0"
    },
    {
     "h": "show run interface Vlan10",
     "text": "interface Vlan10\n ip address 10.0.10.1 255.255.255.0\n ip helper-address 10.0.99.10\n ip access-group USERS-IN in"
    }
   ],
   "a": [
    "Thêm permit udp any any eq 67 lên đầu ACL",
    "Đổi ACL sang chiều out",
    "Tăng DHCP lease time",
    "Bỏ ip helper-address"
   ],
   "why": "DHCP Discover có source 0.0.0.0, không khớp 10.0.10.0/24 nên dính implicit deny. Máy cũ vẫn chạy vì còn lease."
  },
  {
   "id": "ticket-ospf-mtu",
   "title": "OSPF kẹt EXSTART",
   "story": "<p>Thay router chi nhánh xong, OSPF thấy neighbor nhưng mãi không lên Full. Chi nhánh không học được route nào.</p>\n",
   "clues": [
    {
     "h": "show ip ospf neighbor",
     "text": "Neighbor ID   Pri  State         Dead Time  Address\n10.255.0.1    1    EXSTART/DR    00:00:33   10.10.0.1"
    },
    {
     "h": "Interface đầu HQ",
     "text": "MTU 1500 bytes\nArea 0, hello 10, dead 40, no authentication"
    },
    {
     "h": "Interface đầu chi nhánh",
     "text": "MTU 1400 bytes\nArea 0, hello 10, dead 40, no authentication"
    }
   ],
   "a": [
    "Đặt MTU hai đầu giống nhau",
    "Đổi hello timer",
    "Đổi area chi nhánh sang 1",
    "Đặt trùng router ID"
   ],
   "why": "Timer và area đã khớp nên hello qua được. MTU lệch làm việc trao đổi DBD thất bại."
  },
  {
   "id": "ticket-pbr-noi-bo",
   "title": "Bật PBR xong mất file server",
   "story": "<p>Vừa cấu hình policy route cho phòng Kế toán (10.0.1.0/24) đi ISP2. Internet chạy đúng wan2, nhưng không ai vào được file server 172.16.1.20 ở DMZ.</p>\n",
   "clues": [
    {
     "h": "Debug flow tới file server",
     "text": "received a packet(proto=6, 10.0.1.20:50233->172.16.1.20:445) from lan. flag [S]\nMatch policy routing id=1: to 172.16.1.20 via ifindex-6\nDenied by forward policy check (policy 0)"
    },
    {
     "h": "Policy route",
     "text": "edit 1\n  set input-device \"lan\"\n  set src \"10.0.1.0/255.255.255.0\"\n  set dst \"0.0.0.0/0.0.0.0\"\n  set gateway 198.51.100.1\n  set output-device \"wan2\"      # ifindex 6"
    },
    {
     "h": "Bảng route",
     "text": "S*  0.0.0.0/0 [10/0] via 203.0.113.1, wan1\nC   172.16.1.0/24 is directly connected, dmz"
    }
   ],
   "a": [
    "Thêm policy route &quot;Stop policy routing&quot; cho đích nội bộ, đặt trên dòng 1",
    "Thêm static route tới 172.16.1.0/24",
    "Tạo policy lan → wan2 cho port 445",
    "Tăng distance của wan1"
   ],
   "why": "Policy route xét trước bảng route, kể cả route connected. Phải loại đích nội bộ ra trước. Mở policy lan → wan2 chỉ khiến traffic nội bộ bay ra Internet."
  },
  {
   "id": "ticket-vpn-route",
   "title": "VPN up nhưng không có traffic",
   "story": "<p>Tunnel tới chi nhánh (10.0.2.0/24) báo UP cả hai phase. Máy ở HQ (10.0.1.0/24) không ping được máy nào bên chi nhánh.</p>\n",
   "clues": [
    {
     "h": "Sniffer ở HQ",
     "text": "lan in 10.0.1.20 -> 10.0.2.15: icmp: echo request\nto-branch out 10.0.1.20 -> 10.0.2.15: icmp: echo request\n(không thấy gói trả lời)"
    },
    {
     "h": "Bảng route HQ",
     "text": "S*  0.0.0.0/0 [10/0] via 203.0.113.1, wan1\nS   10.0.2.0/24 [10/0] is directly connected, to-branch"
    },
    {
     "h": "Sniffer ở chi nhánh",
     "text": "to-hq in 10.0.1.20 -> 10.0.2.15: icmp: echo request\nreverse path check fail, drop     (lấy từ debug flow)"
    }
   ],
   "a": [
    "Thêm static route 10.0.1.0/24 qua to-hq ở chi nhánh",
    "Đổi pre-shared key",
    "Thêm policy lan → to-branch ở HQ",
    "Đổi Phase 2 proposal"
   ],
   "why": "Gói đã qua tunnel nên VPN ổn. Chi nhánh không có route về 10.0.1.0/24 qua to-hq, nên vừa không có đường trả lời vừa trượt RPF check."
  },
  {
   "id": "ticket-fmg-local-policy",
   "title": "Install sắp xoá một policy không ai nhớ đã tạo",
   "story": "<p>Công ty có 40 chi nhánh quản lý bằng FortiManager. Tuần trước, khi xử lý sự cố, một kỹ sư đăng nhập thẳng vào firewall chi nhánh BR-HCM-01 và thêm một policy cho nhà cung cấp. Hôm nay bạn sửa một rule khác trong policy package <code>Branch-Std</code> và chuẩn bị install. Install preview báo một thay đổi bạn không hề làm. Auto-update vẫn bật như mặc định.</p>\n",
   "clues": [
    {
     "h": "Install preview cho BR-HCM-01",
     "text": "config firewall policy\n    delete 20\nend"
    },
    {
     "h": "diagnose dvm device list",
     "text": "--- There are currently 1 devices/vdoms managed ---\nTYPE    OID   SN                HA  IP              NAME        ADOM    FIRMWARE\nfmg/faz 214   FGT60FTK00000001  -   198.51.100.31   BR-HCM-01   Branch  7.2\n   |- STATUS: db: not modified; conf: in sync; cond: OK; conn: up\n   |- vdom:[3]root flags:0 adom:Branch pkg:[out-of-sync]Branch-Std"
    },
    {
     "h": "Revision history của BR-HCM-01",
     "text": "ID   Installation   Created by       Comments\n42   Auto Update    admin (local)    auto update; policy 20 \"VENDOR-TEMP\" added\n41   Installed      noc01\n40   Installed      noc01"
    }
   ],
   "a": [
    "Chạy Import Policy cho thiết bị để đưa policy 20 vào package, rồi install",
    "Chạy Retrieve Config để FMG lấy policy 20 về",
    "Revert về revision 41 trong revision history rồi install",
    "Tắt auto-update trên BR-HCM-01 rồi install lại"
   ],
   "why": "Revision 42 do auto-update tạo cho thấy FMG đã lấy cấu hình về, và <code>conf: in sync</code> xác nhận không còn gì để retrieve. Cái đang lệch là policy package (<code>out-of-sync</code>): policy 20 không có trong <code>Branch-Std</code>, nên install làm firewall khớp package và xoá nó. Revert chỉ đưa cấu hình cấp thiết bị về bản cũ, không đụng package. Tắt auto-update không kéo policy 20 vào package, và thay đổi đã được lấy rồi."
  },
  {
   "id": "ticket-fmg-sdwan-order",
   "title": "Policy ra SD-WAN bị từ chối khi install",
   "story": "<p>Thiết kế yêu cầu traffic Internet của chi nhánh BR-DN-02 đi qua SD-WAN. Bạn thêm policy <code>Branch-to-Internet</code> trỏ tới interface SD-WAN vào package <code>Branch-Std</code>, rồi install. Wizard báo install có lỗi, policy không xuất hiện trên firewall. Các thay đổi nhỏ khác trong cùng lần install thì vào được.</p>\n",
   "clues": [
    {
     "h": "Phiên bản",
     "text": "ADOM Branch          version 7.2\nBR-DN-02             FortiOS v7.2.4\nFortiManager         7.2"
    },
    {
     "h": "Install log",
     "text": "BR-DN-02 $ config firewall policy\nBR-DN-02 (policy) $ edit 0\nnew entry '0' added\nBR-DN-02 (0) $ set name \"Branch-to-Internet\"\nBR-DN-02 (0) $ set dstintf \"virtual-wan-link\"\nentry not found in datasource\nvalue parse error before 'virtual-wan-link'\nCommand fail. Return code -3\nBR-DN-02 (0) $ next"
    },
    {
     "h": "Cấu hình SD-WAN của BR-DN-02 (device database)",
     "text": "config system sdwan\n    set status disable\nend\n\nProvisioning templates assigned:\n    system  = default\n    sdwan   = (none)"
    }
   ],
   "a": [
    "Gán SD-WAN template và install device settings cho thiết bị trước, rồi install lại package",
    "Nâng ADOM Branch lên phiên bản cao hơn rồi install lại",
    "Chạy Re-install Policy vài lần cho tới khi policy vào được",
    "Đổi interface đích của policy thành wan1 để install thành công"
   ],
   "why": "ADOM và firewall cùng 7.2 nên không có lỗi lệch phiên bản. Lỗi <code>entry not found</code> cho thấy firewall chưa có interface SD-WAN, vì SD-WAN đang <code>disable</code> trong device database và chưa có template. Install lại chỉ gửi đúng lệnh đó và nhận đúng lỗi đó. Đổi sang wan1 làm cài được nhưng phá thiết kế SD-WAN. Cách đúng là làm theo thứ tự: bật SD-WAN và install phần thiết bị trước, rồi mới install policy dùng nó."
  },
  {
   "id": "ticket-fmg-script-db",
   "title": "Script chạy xong, 25 chi nhánh vẫn đồng hồ cũ",
   "story": "<p>NOC chạy một script đổi NTP server cho nhóm 25 chi nhánh. Script history báo thành công cho cả 25 thiết bị, không có lỗi. Nhưng firewall chi nhánh vẫn dùng NTP server cũ, log vẫn lệch giờ.</p>\n",
   "clues": [
    {
     "h": "Script history của BR-HCM-01",
     "text": "Name          Target             Time              Status\nset-ntp-203   Device Database    2026-12-14 09:12  Done"
    },
    {
     "h": "diagnose dvm device list",
     "text": "--- There are currently 1 devices/vdoms managed ---\nTYPE    OID   SN                HA  IP              NAME        ADOM    FIRMWARE\nfmg/faz 214   FGT60FTK00000001  -   198.51.100.31   BR-HCM-01   Branch  7.2\n   |- STATUS: db: modified; conf: in sync; cond: pending; conn: up\n   |- vdom:[3]root flags:0 adom:Branch pkg:[installed]Branch-Std"
    },
    {
     "h": "Install preview cho BR-HCM-01",
     "text": "config system ntp\n    set ntpsync enable\n    set type custom\n    config ntpserver\n        edit 1\n            set server \"203.0.113.123\"\n        next\n    end\nend"
    }
   ],
   "a": [
    "Chạy Install Wizard, chọn Install Device Settings (only) cho 25 thiết bị",
    "Chạy Retrieve Config cho 25 thiết bị",
    "Bấm Refresh Device để FMG kết nối lại",
    "Bấm Run Again trong script history"
   ],
   "why": "Script chạy với đích Device Database nên chỉ đổi database trong FMG. <code>db: modified</code> và <code>cond: pending</code> nghĩa là thay đổi đang chờ, còn install preview đã hiện đúng lệnh NTP sẽ gửi. Retrieve chỉ kéo cấu hình từ thiết bị về, không đẩy gì xuống. Refresh Device chỉ thiết lập lại kết nối và lấy thông tin cơ bản. Run Again chạy lại script lên chính database đó với cùng kết quả. Install device settings là bước đưa thay đổi xuống firewall."
  },
  {
   "id": "ticket-sdwan-rule-bo-qua",
   "title": "Rule SD-WAN cho voice không ăn",
   "story": "<p>Chi nhánh có wan1 và wan2 trong zone underlay. Admin tạo rule &quot;Voice&quot; đẩy traffic SIP tới 192.0.2.0/24 ra wan2, wan1 làm dự phòng. Cả hai link đều alive. Nhưng sniffer cho thấy gói SIP đi ra port3, là cổng cắm router LTE dự phòng, không phải member SD-WAN.</p>\n",
   "clues": [
    {
     "h": "Trạng thái rule",
     "text": "Service(1): Voice\n  Members(2):\n    1: Seq_num(2 wan2 underlay), alive, selected\n    2: Seq_num(1 wan1 underlay), alive\n  Dst address(1): 192.0.2.0-192.0.2.255"
    },
    {
     "h": "Debug flow từ máy tính SIP",
     "text": "received a packet(proto=17, 10.0.1.25:16384->192.0.2.40:5060) from lan.\nfind a route: gw-203.0.113.129 via port3"
    },
    {
     "h": "Bảng route",
     "text": "S   192.0.2.0/24 [5/0] via 203.0.113.129, port3\nS*  0.0.0.0/0 [1/0] via 198.51.100.1, wan1\n              [1/0] via 203.0.113.1, wan2"
    }
   ],
   "a": [
    "Xoá hoặc đổi route 192.0.2.0/24 qua port3 để route tốt nhất của đích đi qua member SD-WAN",
    "Đổi chiến lược của rule Voice sang Best quality",
    "Tạo thêm firewall policy lan → underlay cho SIP",
    "Giảm interval của health check trên wan2"
   ],
   "why": "Debug flow không có dòng &quot;Match policy routing&quot;, nghĩa là rule không được dùng. Rule và health check đều bình thường, và gói không bị chặn vì đã ra được port3. Nguyên nhân là route /24 qua port3 cụ thể hơn default route, và port3 không phải member, nên rule bị bỏ qua. Cách khác là bật <code>default</code> trong rule để bỏ kiểm tra route tốt nhất, miễn là wan1 và wan2 có route tới đích (ở đây có default route)."
  },
  {
   "id": "ticket-sdwan-khong-fail-back",
   "title": "Link chính sống lại nhưng session cũ không quay về",
   "story": "<p>Spoke có hai overlay T_INET (ưu tiên) và T_MPLS. T_INET đứt 10 phút rồi hồi phục. Session mới đã đi lại T_INET, nhưng các phiên RDP mở trong lúc T_INET đứt vẫn nằm trên T_MPLS cả giờ sau, dù health check báo T_INET ổn.</p>\n",
   "clues": [
    {
     "h": "Trạng thái rule Corp",
     "text": "Service(1): Corp\n  Members(2):\n    1: Seq_num(1 T_INET overlay), alive, selected\n    2: Seq_num(2 T_MPLS overlay), alive"
    },
    {
     "h": "Một phiên RDP đang chạy",
     "text": "session info: proto=6 proto_state=01 duration=3820 expire=3590 timeout=3600\nstate=log may_dirty route_preserve\norgin->sink: org pre->post, reply pre->post dev=5->8/8->5 gwy=10.202.1.254/10.0.1.25\nhook=pre dir=org act=noop 10.0.1.25:50122->10.1.0.7:3389(0.0.0.0:0)\npolicy_id=3 sdwan_mbr_seq=2 sdwan_service_id=1"
    },
    {
     "h": "Firewall policy 3",
     "text": "edit 3\n  set name \"LAN-to-overlay\"\n  set srcintf \"lan\"\n  set dstintf \"overlay\"\n  set action accept\n  set nat disable"
    }
   ],
   "a": [
    "Tắt preserve-session-route trên T_MPLS",
    "Bật snat-route-change",
    "Giảm số probe thành công cần để T_INET alive lại",
    "Tăng hold-down-time của rule Corp"
   ],
   "why": "Session có cờ <code>route_preserve</code>, nên nó bám member cũ miễn là route còn trong FIB. Rule đã đưa T_INET lên đầu và T_INET đã alive, nên restore link và hold-down không còn là vấn đề. Policy 3 tắt NAT nên <code>snat-route-change</code> không liên quan."
  },
  {
   "id": "ticket-sdwan-passive-chet",
   "title": "ISP chết mà SD-WAN vẫn đẩy traffic vào",
   "story": "<p>Sáng nay ISP của wan1 gặp sự cố phía sau modem, đèn cổng wan1 vẫn sáng. Người dùng ra Internet bị treo, nhưng GUI vẫn báo wan1 alive và traffic vẫn đi wan1, trong khi wan2 hoàn toàn bình thường. Rule dùng Manual với wan1 đứng đầu.</p>\n",
   "clues": [
    {
     "h": "Sniffer",
     "text": "lan  in  10.0.1.31 -> 198.51.100.77: tcp syn\nwan1 out 203.0.113.2 -> 198.51.100.77: tcp syn\nwan1 out 203.0.113.2 -> 198.51.100.77: tcp syn (retransmit)\n(không thấy SYN-ACK nào về)"
    },
    {
     "h": "Trạng thái health check",
     "text": "Health Check(ISP_HC):\nSeq(1 wan1): state(alive), packet-loss(0.000%) latency(0.000), jitter(0.000) sla_map=0x0\nSeq(2 wan2): state(alive), packet-loss(0.000%) latency(14.210), jitter(1.350) sla_map=0x0"
    },
    {
     "h": "Cấu hình liên quan",
     "text": "config health-check\n  edit \"ISP_HC\"\n    set detect-mode passive\n    set members 1 2\n    set update-static-route enable\n  next\nend\nconfig firewall policy\n  edit 5\n    set passive-wan-health-measurement enable"
    }
   ],
   "a": [
    "Đổi health check sang active kèm server để probe",
    "Giảm interval xuống 100 ms",
    "Bật passive-wan-health-measurement trên policy 5",
    "Đổi chiến lược rule sang Best quality"
   ],
   "why": "Health check đặt passive, và passive không bao giờ đánh dấu member là dead. Vì vậy wan1 vẫn alive, số đo bằng 0 vì không có TCP nào hoàn tất, và Manual vẫn chọn wan1. Interval chỉ có ý nghĩa với probe active. Policy 5 đã bật passive-wan-health-measurement rồi. Best quality không giúp gì vì member vẫn alive."
  },
  {
   "id": "ticket-wifi-sai-vlan",
   "title": "Đậu 802.1X nhưng vào sai VLAN",
   "story": "<p>SSID CORP dùng 802.1X. Nhân viên phòng Kế toán đăng nhập thành công nhưng nhận IP 10.0.50.x (VLAN 50, guest) thay vì VLAN 20. Chứng chỉ và mật khẩu đều đúng.</p>\n",
   "clues": [
    {
     "h": "Log RADIUS server (Access-Accept)",
     "text": "User: ketoan01  Policy: Corp-Accounting  Result: Access-Accept\nTunnel-Type = VLAN (13)\nTunnel-Medium-Type = 802\nTunnel-Private-Group-ID = 20"
    },
    {
     "h": "Policy profile trên WLC",
     "text": "wireless profile policy POL-CORP\n vlan 50\n no shutdown"
    },
    {
     "h": "Client trên WLC",
     "text": "Client MAC: 0011.2233.4455  Auth: 802.1X  State: Run\nVLAN: 50   AAA Override: not applied"
    }
   ],
   "a": [
    "Bật aaa-override trong policy profile",
    "Thay chứng chỉ trên RADIUS server",
    "Mở UDP 1813 từ WLC tới server",
    "Đổi Tunnel-Private-Group-ID sang 50"
   ],
   "why": "Server đã trả Accept với đủ ba attribute đúng, nên policy RADIUS và chứng chỉ không sai. Policy profile không có <code>aaa-override</code>, nên WLC bỏ qua VLAN 20 và dùng VLAN 50."
  },
  {
   "id": "ticket-wifi-doi-ca",
   "title": "Cả toà nhà không nối được Wi-Fi công ty",
   "story": "<p>Sáng thứ Hai, mọi laptop báo &quot;Không thể kết nối&quot; vào SSID CORP. SSID guest vẫn tốt. Không đổi gì ở WLC. IT chỉ vừa thay chứng chỉ trên RADIUS server cuối tuần.</p>\n",
   "clues": [
    {
     "h": "Log RADIUS server",
     "text": "2026-12-14 07:58  Access-Request from 198.51.100.20 (WLC) received\nEAP: TLS handshake started with client 0011.2233.4455\nEAP: TLS alert received from client: unknown_ca"
    },
    {
     "h": "Sự kiện trên Windows client",
     "text": "Wireless 802.1X authentication failed.\nReason: The certificate chain was issued by an authority that is not trusted.\nServer certificate: CN=radius.corp.example  Issuer: CN=Corp-CA-2026\nTrusted root in profile: Corp-CA-2020"
    },
    {
     "h": "Trạng thái WLC",
     "text": "RADIUS server 192.0.2.10   state: ALIVE\nCAPWAP APs joined: 24/24"
    }
   ],
   "a": [
    "Phát hành lại chứng chỉ từ CA cũ, hoặc đẩy root CA mới vào profile Wi-Fi của máy",
    "Mở UDP 5246 giữa AP và WLC",
    "Đổi shared secret ở cả hai đầu",
    "Giảm dead time của RADIUS group"
   ],
   "why": "WLC thấy server ALIVE, AP đủ 24/24 nên CAPWAP và đường đi ổn. Client tự cắt TLS bằng <code>unknown_ca</code> vì profile chỉ tin Corp-CA-2020 còn chứng chỉ server do Corp-CA-2026 ký. Lỗi nằm ở chuỗi tin cậy."
  },
  {
   "id": "ticket-wifi-doi-ip-wlc",
   "title": "WLC mới thay IP nên không ai xác thực được",
   "story": "<p>Cuối tuần, WLC được thay bằng thiết bị mới, IP quản lý mới 198.51.100.30 (cũ 198.51.100.20). Từ đó mọi user đều bị timeout khi đăng nhập 802.1X. AP vẫn join, SSID vẫn phát.</p>\n",
   "clues": [
    {
     "h": "Trên WLC",
     "text": "show aaa servers\nRADIUS: id 1  192.0.2.10:1812,1813  State: DEAD\n        Request: 42  Timeouts: 42  Accepts: 0  Rejects: 0"
    },
    {
     "h": "Log RADIUS server",
     "text": "Dropping packet: request from 198.51.100.30 not from a configured network device\nNetwork devices: WLC-OLD 198.51.100.20 (secret ok)"
    },
    {
     "h": "Cấu hình WLC",
     "text": "radius server ISE1\n address ipv4 192.0.2.10 auth-port 1812 acct-port 1813\n key SecretExample"
    }
   ],
   "a": [
    "Thêm 198.51.100.30 làm network device (cùng shared secret) trên RADIUS server",
    "Đổi port auth trên WLC từ 1812 sang 1645",
    "Bật aaa-override trên policy profile",
    "Tăng thời gian timeout EAP của client"
   ],
   "why": "Rejects bằng 0 và Timeouts bằng số request cho thấy server không trả lời, không phải từ chối. Log server nói rõ IP nguồn 198.51.100.30 không có trong danh sách network device nên gói bị bỏ. Port, aaa-override và EAP timeout không giải thích được việc server im lặng."
  },
  {
   "id": "ticket-aws-nacl",
   "title": "Siết NACL xong web trên AWS chết",
   "story": "<p>Đội bảo mật vừa thay NACL mặc định của public subnet bằng NACL riêng. Từ đó khách ngoài mở web đều timeout. Security Group không đổi.</p>\n",
   "clues": [
    {
     "h": "VPC Flow Logs trên card mạng của web",
     "text": "srcaddr        dstaddr        srcport  dstport  protocol  action\n203.0.113.50   10.0.1.10      51000    443      6         ACCEPT\n10.0.1.10      203.0.113.50   443      51000    6         REJECT"
    },
    {
     "h": "Network ACL của subnet",
     "text": "Inbound                                Outbound\n100  TCP 443  0.0.0.0/0  ALLOW         100  TCP 443  0.0.0.0/0  ALLOW\n*    ALL      0.0.0.0/0  DENY          *    ALL      0.0.0.0/0  DENY"
    },
    {
     "h": "Security Group của web",
     "text": "Inbound   TCP 443  0.0.0.0/0\nOutbound  ALL      0.0.0.0/0"
    }
   ],
   "a": [
    "Thêm rule outbound TCP 1024-65535 vào NACL",
    "Thêm rule outbound TCP 1024-65535 vào Security Group",
    "Gắn Elastic IP mới cho web",
    "Thêm rule inbound TCP 1024-65535 vào Security Group"
   ],
   "why": "Chiều vào ACCEPT, chiều trả lời REJECT. Security Group nhớ kết nối nên không chặn gói trả lời, chỉ còn NACL. Gói trả lời có port đích 51000, không khớp rule outbound 443."
  },
  {
   "id": "ticket-aws-tgw-route-ve",
   "title": "VPN lên AWS up nhưng không ping được EC2",
   "story": "<p>Trụ sở (10.0.0.0/16) vừa nối VPN tới Transit Gateway. Hai tunnel và BGP đều up. Ping EC2 10.20.1.10 không có trả lời.</p>\n",
   "clues": [
    {
     "h": "Route trên FortiGate",
     "text": "B   10.20.0.0/16 [20/0] via 169.254.10.1, aws-t1\n                        via 169.254.11.1, aws-t2"
    },
    {
     "h": "Bắt gói trên EC2",
     "text": "10.0.1.20 > 10.20.1.10: ICMP echo request\n10.20.1.10 > 10.0.1.20: ICMP echo reply\n10.0.1.20 > 10.20.1.10: ICMP echo request\n10.20.1.10 > 10.0.1.20: ICMP echo reply"
    },
    {
     "h": "Route table của Transit Gateway",
     "text": "10.0.0.0/16    vpn-attachment    propagated\n10.20.0.0/16   vpc-attachment    propagated"
    },
    {
     "h": "Route table của subnet chứa EC2",
     "text": "10.20.0.0/16   local\n0.0.0.0/0      nat-0abc"
    }
   ],
   "a": [
    "Thêm route 10.0.0.0/16 trỏ tới Transit Gateway vào route table của subnet",
    "Mở ICMP inbound trong Security Group của EC2",
    "Thêm static route 10.20.0.0/16 trên FortiGate",
    "Tắt một trong hai tunnel để tránh asymmetric routing"
   ],
   "why": "EC2 đã nhận request và đã trả lời, nên VPN, Security Group và chiều đi đều ổn. Nhưng subnet không có route riêng cho 10.0.0.0/16, gói trả lời theo 0.0.0.0/0 sang NAT Gateway. BGP chỉ đưa route tới Transit Gateway, không tự điền vào route table của VPC."
  },
  {
   "id": "ticket-aws-vpn-mtu",
   "title": "Ping được, web qua VPN cứ quay mãi",
   "story": "<p>Ứng dụng nội bộ vừa chuyển lên AWS. Từ trụ sở ping được server, mở port 443 được, nhưng trang chỉ hiện trắng rồi quay mãi.</p>\n",
   "clues": [
    {
     "h": "Thử từ máy người dùng",
     "text": "ping 10.20.1.10                 Reply: time=34ms\nping -f -l 1418 10.20.1.10      Reply: time=35ms\nping -f -l 1419 10.20.1.10      Request timed out."
    },
    {
     "h": "Bắt gói trên server",
     "text": "10.0.1.20:51514 > 10.20.1.10:443  SYN      mss 1460\n10.20.1.10:443 > 10.0.1.20:51514  SYN-ACK  mss 1460\n10.0.1.20:51514 > 10.20.1.10:443  ACK\n10.20.1.10:443 > 10.0.1.20:51514  len 1460\n10.20.1.10:443 > 10.0.1.20:51514  len 1460  retransmission\n10.20.1.10:443 > 10.0.1.20:51514  len 1460  retransmission"
    },
    {
     "h": "Trạng thái VPN",
     "text": "aws-t1  up   BGP Established\naws-t2  up   BGP Established"
    }
   ],
   "a": [
    "Đặt MSS clamping 1406 trên thiết bị VPN ở trụ sở",
    "Tăng MTU của máy người dùng lên 9000",
    "Mở thêm port 80 trong Security Group",
    "Nâng băng thông Internet của trụ sở"
   ],
   "why": "Gói lớn nhất qua được là 1418 + 28 = 1446 byte, nhưng server gửi 1460 byte data, tức gói 1500 byte, rồi phải gửi lại mãi. VPN của AWS không hỗ trợ Path MTU Discovery. Đặt MSS 1406 (1446 trừ 40) thì mọi gói TCP đều vừa."
  },
  {
   "id": "ticket-cham-do-server",
   "title": "\"Mạng chậm\" mỗi sáng thứ Hai",
   "story": "<p>Phòng kinh doanh báo phần mềm bán hàng chậm vào sáng thứ Hai. Họ đề nghị mua thêm băng thông.</p>\n",
   "clues": [
    {
     "h": "Đo bằng curl từ máy người dùng",
     "text": "dns 0.004  tcp 0.011  tls 0.032  first 6.870  total 6.910"
    },
    {
     "h": "Băng thông cổng uplink lúc đó",
     "text": "in  180 Mbps / 1 Gbps     out  95 Mbps / 1 Gbps\nCRC 0   output drops 0"
    },
    {
     "h": "Capture tới server bán hàng",
     "text": "SYN -> SYN-ACK              7 ms\ngửi request -> byte đầu     6838 ms\nretransmission              0"
    }
   ],
   "a": [
    "Chuyển số đo cho đội ứng dụng để xem server và database",
    "Nâng uplink lên 10 Gbps",
    "Bật QoS ưu tiên phần mềm bán hàng",
    "Đổi DNS của phòng kinh doanh"
   ],
   "why": "Mạng chỉ mất 7 ms cho một vòng, không mất gói, uplink dùng chưa tới 20%. Từ lúc gửi request tới byte đầu tiên mất gần 7 giây, đó là thời gian server xử lý. Mua thêm băng thông không giúp gì."
  }
 ],
 "interview": [
  {
   "id": "iv-chi-nhanh",
   "title": "Văn phòng 30 người",
   "story": "<p>Công ty mở văn phòng 30 người, dùng email và ứng dụng trên cloud, có máy in, camera và khách ghé qua. Ngân sách thấp. Bạn thiết kế thế nào?</p>\n",
   "parts": [
    {
     "h": "Nên hỏi lại",
     "html": "<ul>\n<li>Mất Internet bao lâu thì ảnh hưởng doanh thu?</li>\n<li>Có cần kết nối về trụ sở không? Ai hỗ trợ tại chỗ?</li>\n</ul>\n"
    },
    {
     "h": "Phương án mẫu",
     "html": "<pre><code>ISP cáp quang ---+\n                 FW (Wi-Fi/PoE switch quản lý từ FW)\n4G/5G dự phòng --+     |\n                    SW 48 port PoE --- AP x2-3, camera, máy in\n</code></pre>\n<ul>\n<li>VLAN: nhân viên, khách, camera/IoT, quản trị. Gateway đặt hết trên firewall.</li>\n<li>Khách chỉ ra Internet, bật client isolation.</li>\n<li>4G/5G làm dự phòng vì ứng dụng nằm trên cloud: mất Internet là ngừng việc.</li>\n</ul>\n"
    },
    {
     "h": "Đánh đổi cần nói ra",
     "html": "<ul>\n<li>Một firewall và một switch là điểm hỏng đơn. Chấp nhận được nếu có thiết bị thay thế trong ngày, đổi lại tiết kiệm gần một nửa tiền thiết bị.</li>\n</ul>\n"
    },
    {
     "h": "Câu hỏi xoáy",
     "html": "<ul>\n<li><strong>Vì sao không mua hai firewall?</strong> Với 30 người, đường Internet hỏng nhiều khả năng xảy ra hơn firewall hỏng, nên tiền dự phòng dành cho đường truyền trước.</li>\n</ul>\n"
    }
   ]
  },
  {
   "id": "iv-tru-so",
   "title": "Trụ sở 300 người, 4 tầng",
   "story": "<p>Trụ sở 300 người trong một toà nhà 4 tầng, có phòng server, 60 điện thoại IP, 30 AP, 40 camera. Yêu cầu không ngừng quá 15 phút.</p>\n",
   "parts": [
    {
     "h": "Nên hỏi lại",
     "html": "<ul>\n<li>15 phút áp cho mọi dịch vụ hay chỉ một số? Tính cả bảo trì có kế hoạch không?</li>\n<li>Có hai lối cáp vào toà nhà không? Mỗi tầng có tủ mạng và UPS không?</li>\n</ul>\n"
    },
    {
     "h": "Phương án mẫu",
     "html": "<pre><code>   ISP1 - WAN-SW1        WAN-SW2 - ISP2\n               \\  \\    /  /\n              FW1 ==HA== FW2\n                |  \\  /  |\n             CORE1 ===== CORE2 ---- server (2 NIC)\n              /  |  \\  /  |  \\\n           T1    T2     T3    T4     (mỗi tầng 2 uplink 10G LACP)\n</code></pre>\n<ul>\n<li>Collapsed core, hai core chạy stack hoặc MLAG. Firewall HA active-passive, bật session-pickup.</li>\n<li>VLAN khách, camera và server đưa gateway lên firewall. VLAN user và voice để ở core.</li>\n<li>Port: 300 máy + 30 AP + 40 camera = 370, thêm 20% là 444. Điện thoại dùng chung port với máy tính. Cần khoảng 10 switch 48 port, chia theo tầng.</li>\n<li>Voice VLAN riêng, đánh dấu DSCP EF và ưu tiên hàng đợi.</li>\n</ul>\n"
    },
    {
     "h": "Đánh đổi cần nói ra",
     "html": "<ul>\n<li>Switch access vẫn là điểm hỏng đơn cho một phần tầng. Giảm rủi ro bằng cách chia AP và máy xen kẽ giữa các switch, và giữ một switch dự phòng.</li>\n</ul>\n"
    },
    {
     "h": "Câu hỏi xoáy",
     "html": "<ul>\n<li><strong>Nâng cấp firmware firewall thế nào để không ngừng?</strong> Nâng từng máy trong cluster, theo đúng upgrade path, làm ngoài giờ và kiểm tra failover trước.</li>\n<li><strong>Cúp điện thì sao?</strong> Cần biết UPS chịu bao lâu và có máy phát không. Switch access mất điện thì điện thoại PoE cũng tắt.</li>\n</ul>\n"
    }
   ]
  },
  {
   "id": "iv-web-public",
   "title": "Ứng dụng web public 3 lớp",
   "story": "<p>Công ty tự đặt website bán hàng tại phòng server, gồm web, app và database. Thiết kế vùng mạng và policy.</p>\n",
   "parts": [
    {
     "h": "Nên hỏi lại",
     "html": "<ul>\n<li>Lượng truy cập cao điểm? Có lưu dữ liệu thẻ không? Ai cập nhật nội dung, từ đâu?</li>\n</ul>\n"
    },
    {
     "h": "Phương án mẫu",
     "html": "<pre><code>Internet -&gt; FW -&gt; [DMZ: WAF/LB -&gt; web]\n                        | chỉ port app\n                     FW -&gt; [APP]\n                        | chỉ port database\n                     FW -&gt; [DB]\nQuản trị: VPN + MFA -&gt; jump host -&gt; các vùng\n</code></pre>\n<ul>\n<li>Mỗi lớp một VLAN, đi qua firewall. Policy chỉ mở đúng nguồn, đích, port giữa hai lớp kề nhau.</li>\n<li>VIP cho 443, bật IPS và giải mã SSL chiều vào bằng chứng chỉ của server.</li>\n<li>Server chỉ được ra Internet tới các địa chỉ cập nhật cần thiết, không mở <code>all</code>.</li>\n</ul>\n"
    },
    {
     "h": "Đánh đổi cần nói ra",
     "html": "<ul>\n<li>Firewall giữa các lớp thêm độ trễ và thành điểm nghẽn. Đổi lại, web bị chiếm thì database chưa mất ngay.</li>\n</ul>\n"
    },
    {
     "h": "Câu hỏi xoáy",
     "html": "<ul>\n<li><strong>Bị DDoS thì firewall chặn được không?</strong> Không, nếu đường truyền đã đầy. Phải chặn ở ISP, CDN hoặc dịch vụ chống DDoS.</li>\n<li><strong>Vì sao chặn chiều server ra Internet?</strong> Mã độc thường cần gọi ra ngoài để tải thêm công cụ và gửi dữ liệu đi.</li>\n</ul>\n"
    }
   ]
  },
  {
   "id": "iv-40-chi-nhanh",
   "title": "Nối 40 chi nhánh",
   "story": "<p>Chuỗi bán lẻ có 40 cửa hàng, cần truy cập hệ thống bán hàng tại trụ sở và vài ứng dụng cloud. Hiện mỗi nơi dùng MPLS, chi phí cao.</p>\n",
   "parts": [
    {
     "h": "Nên hỏi lại",
     "html": "<ul>\n<li>Cửa hàng có cần bán hàng khi mất kết nối không? Cửa hàng có gọi thoại với nhau không?</li>\n<li>Hợp đồng MPLS còn bao lâu?</li>\n</ul>\n"
    },
    {
     "h": "Phương án mẫu",
     "html": "<pre><code>   Cửa hàng 1..40: FW nhỏ, Internet + 4G\n          \\\\   ||   //      IPsec tới cả hai hub\n        HUB chính   HUB dự phòng (DR)\n</code></pre>\n<ul>\n<li>SD-WAN trên nền IPsec, hai hub. Chạy BGP trên overlay để tự đổi đường.</li>\n<li>Ứng dụng cloud đi thẳng ra Internet tại cửa hàng, không vòng về trụ sở. Bật lọc bảo mật ngay tại chỗ.</li>\n<li>Cấu hình bằng template và zero-touch provisioning. Mỗi cửa hàng một dải IP theo công thức, ví dụ <code>10.100.&lt;số cửa hàng&gt;.0/24</code>.</li>\n<li>Giữ MPLS chạy song song ở vài cửa hàng thí điểm, đo đạt rồi mới cắt.</li>\n</ul>\n"
    },
    {
     "h": "Đánh đổi cần nói ra",
     "html": "<ul>\n<li>Internet không có cam kết chất lượng như MPLS. Bù lại bằng hai đường khác nhà mạng và SLA đo liên tục.</li>\n</ul>\n"
    },
    {
     "h": "Câu hỏi xoáy",
     "html": "<ul>\n<li><strong>Chi nhánh cần nói chuyện trực tiếp thì sao?</strong> Bật ADVPN để tự mở tunnel trực tiếp khi có traffic.</li>\n<li><strong>Hub hỏng thì sao?</strong> Cửa hàng có sẵn tunnel tới hub thứ hai, BGP rút route và chuyển sang.</li>\n</ul>\n"
    }
   ]
  },
  {
   "id": "iv-data-center",
   "title": "Data center 20 rack",
   "story": "<p>Thiết kế mạng cho data center mới 20 rack, chủ yếu ảo hoá. Máy ảo cần di chuyển giữa các rack mà giữ IP.</p>\n",
   "parts": [
    {
     "h": "Nên hỏi lại",
     "html": "<ul>\n<li>Traffic chủ yếu ra vào hay giữa các server? Tốc độ NIC? Storage chạy chung mạng không?</li>\n<li>Đội vận hành đã quen BGP/EVPN chưa?</li>\n</ul>\n"
    },
    {
     "h": "Phương án mẫu",
     "html": "<pre><code>      SPINE1      SPINE2            (mở rộng thành 4 được)\n      / | \\ \\    / / | \\\n  LEAF1-2   LEAF3-4  ...  BORDER-LEAF1-2 -- FW HA -- WAN\n  rack 1     rack 2\n</code></pre>\n<ul>\n<li>Mỗi rack hai leaf, server nối cả hai bằng LACP (MLAG/vPC).</li>\n<li>Underlay Layer 3 chạy OSPF hoặc eBGP, MTU 9216. Overlay VXLAN với BGP EVPN, anycast gateway trên mọi leaf.</li>\n<li>Firewall nối vào border leaf. Tách khách hàng hoặc môi trường bằng VRF, đi giữa các VRF phải qua firewall.</li>\n<li>Mạng quản trị out-of-band riêng.</li>\n</ul>\n"
    },
    {
     "h": "Đánh đổi cần nói ra",
     "html": "<ul>\n<li>EVPN phức tạp. Nếu chỉ có 3–4 rack và đội ít người, hai switch core chạy MLAG dễ vận hành hơn nhiều.</li>\n</ul>\n"
    },
    {
     "h": "Câu hỏi xoáy",
     "html": "<ul>\n<li><strong>Vì sao không dùng ba lớp truyền thống?</strong> Traffic giữa các server phải đi lên core rồi xuống, và STP chặn bớt link nếu chạy Layer 2.</li>\n<li><strong>Mất một spine thì sao?</strong> Còn 50% băng thông nếu có 2 spine, 75% nếu có 4. Vì vậy phải tính dung lượng ở trạng thái đã hỏng một máy.</li>\n</ul>\n"
    }
   ]
  },
  {
   "id": "iv-sap-nhap",
   "title": "Sáp nhập, hai bên trùng IP",
   "story": "<p>Công ty bạn mua lại một công ty khác. Cả hai đều dùng 192.168.0.0/16. Tuần sau kế toán hai bên phải dùng chung phần mềm.</p>\n",
   "parts": [
    {
     "h": "Nên hỏi lại",
     "html": "<ul>\n<li>Chỉ một ứng dụng hay toàn mạng? Ứng dụng dùng tên miền hay IP cứng?</li>\n<li>Bên kia đã được rà soát bảo mật chưa?</li>\n</ul>\n"
    },
    {
     "h": "Phương án mẫu",
     "html": "<ul>\n<li>Tuần này: VPN giữa hai firewall, NAT <strong>cả hai chiều</strong>: đổi đích (VIP) để gọi server qua IP ảo, và đổi nguồn (IP Pool) sang một dải ảo. Chỉ đổi đích thì server thấy người gọi nằm ngay trong LAN của nó nên không trả lời về firewall. Policy chỉ mở port của ứng dụng đó.</li>\n<li>Ba tháng: DNS chung, quy hoạch lại IP, chọn bên dễ đổi hơn.</li>\n<li>Sau đó: đổi IP theo từng VLAN, gỡ NAT dần.</li>\n</ul>\n"
    },
    {
     "h": "Đánh đổi cần nói ra",
     "html": "<ul>\n<li>NAT làm log và xử lý sự cố khó hơn, một số giao thức nhúng IP bên trong sẽ hỏng. Cần bảng đối chiếu IP thật và IP ảo.</li>\n</ul>\n"
    },
    {
     "h": "Câu hỏi xoáy",
     "html": "<ul>\n<li><strong>Sao không nối thông hai mạng luôn cho nhanh?</strong> Nếu bên kia đang có mã độc, nó sẽ lan sang. Coi mạng mới mua là không tin cậy cho tới khi kiểm tra xong.</li>\n</ul>\n"
    }
   ]
  },
  {
   "id": "iv-nha-may",
   "title": "Nhà máy có dây chuyền tự động",
   "story": "<p>Nhà máy có PLC, máy SCADA chạy Windows cũ, và văn phòng 100 người đang chung một mạng phẳng. Ban giám đốc sợ ransomware.</p>\n",
   "parts": [
    {
     "h": "Nên hỏi lại",
     "html": "<ul>\n<li>Dây chuyền được dừng khi nào, bao lâu? Nhà cung cấp nào đang truy cập từ xa?</li>\n<li>Hệ thống văn phòng cần dữ liệu gì từ sản xuất?</li>\n</ul>\n"
    },
    {
     "h": "Phương án mẫu",
     "html": "<pre><code>Văn phòng (IT) -- FW -- [Industrial DMZ: bản sao dữ liệu, jump host, máy cập nhật] -- FW -- OT: SCADA -- PLC\n</code></pre>\n<ul>\n<li>Bước 1: nghe lén traffic qua SPAN để biết máy nào nói chuyện với máy nào. Chưa chặn gì.</li>\n<li>Bước 2: tách IT và OT, dữ liệu sản xuất đẩy sang bản sao trong DMZ cho văn phòng đọc.</li>\n<li>Bước 3: chia OT theo từng dây chuyền, mở đúng giao thức cần dùng.</li>\n<li>Máy Windows cũ không vá được: cô lập, chặn Internet, dùng danh sách ứng dụng cho phép.</li>\n</ul>\n"
    },
    {
     "h": "Đánh đổi cần nói ra",
     "html": "<ul>\n<li>Chặn nhầm làm dừng sản xuất. Vì vậy theo dõi trước, chặn sau, và thay đổi đúng kỳ bảo trì.</li>\n</ul>\n"
    },
    {
     "h": "Câu hỏi xoáy",
     "html": "<ul>\n<li><strong>Dùng một firewall cho cả hai phía DMZ được không?</strong> Được nếu ngân sách hạn chế, nhưng một lỗi cấu hình sẽ ảnh hưởng cả hai ranh giới.</li>\n</ul>\n"
    }
   ]
  },
  {
   "id": "iv-dr-site",
   "title": "Xây DR site",
   "story": "<p>Công ty yêu cầu RTO 4 giờ, RPO 15 phút cho hệ thống ERP. Hai site cách nhau 1.000 km.</p>\n",
   "parts": [
    {
     "h": "Nên hỏi lại",
     "html": "<ul>\n<li>Con số này do ai đưa ra, có tính chi phí chưa? Ngoài ERP, còn gì phải chạy cùng (AD, DNS)?</li>\n</ul>\n"
    },
    {
     "h": "Phương án mẫu",
     "html": "<ul>\n<li>DR site có máy chủ, phần mềm và dữ liệu sẵn sàng, sao chép <strong>bất đồng bộ</strong>, trễ dưới 15 phút. NIST gọi kiểu này là hot site, nhiều hãng gọi là warm standby.</li>\n<li>Dùng dải IP khác ở DR, chuyển người dùng bằng DNS có TTL ngắn. Không kéo Layer 2.</li>\n<li>VPN chi nhánh có sẵn tunnel tới cả hai site.</li>\n<li>AD và DNS chạy sẵn ở DR. Có thêm bản backup không sửa được.</li>\n<li>Diễn tập ít nhất một lần mỗi năm, đo RTO thật.</li>\n</ul>\n"
    },
    {
     "h": "Đánh đổi cần nói ra",
     "html": "<ul>\n<li>Bất đồng bộ nghĩa là có thể mất tới vài phút dữ liệu. Với 1.000 km, riêng ánh sáng trong cáp đã mất khoảng 10 ms khứ hồi, nên đồng bộ sẽ làm chậm mỗi lần ghi.</li>\n</ul>\n"
    },
    {
     "h": "Câu hỏi xoáy",
     "html": "<ul>\n<li><strong>Ai quyết định chuyển sang DR?</strong> Phải ghi rõ người quyết định và tiêu chí. Tự động chuyển dễ gây split-brain khi chỉ đứt đường truyền giữa hai site.</li>\n</ul>\n"
    }
   ]
  },
  {
   "id": "iv-bgp-hai-isp",
   "title": "Hai ISP với IP riêng",
   "story": "<p>Công ty có ASN và một dải /23, muốn chạy hai ISP. ISP1 nhanh, ISP2 rẻ và chậm hơn.</p>\n",
   "parts": [
    {
     "h": "Nên hỏi lại",
     "html": "<ul>\n<li>Cần nhận full route hay chỉ default? Router có đủ bộ nhớ không?</li>\n</ul>\n"
    },
    {
     "h": "Phương án mẫu",
     "html": "<ul>\n<li>Quảng bá /23 qua cả hai ISP. Prepend AS path phía ISP2 để traffic vào ưu tiên ISP1.</li>\n<li>Chiều ra: local preference cao cho ISP1.</li>\n<li>Nhận default route cùng route nội bộ của từng ISP là đủ cho đa số công ty.</li>\n<li>Lọc chiều ra: chỉ dải của mình. Lọc chiều vào: bỏ dải private, bỏ chính dải của mình. Đặt maximum-prefix. Tạo ROA cho RPKI, đúng với những prefix thật sự quảng bá (<a href=\"https://www.rfc-editor.org/rfc/rfc7454.html\">RFC 7454: bảo mật BGP</a>, <a href=\"https://www.rfc-editor.org/rfc/rfc9319.html\">RFC 9319: ROA tối thiểu</a>).</li>\n</ul>\n"
    },
    {
     "h": "Đánh đổi cần nói ra",
     "html": "<ul>\n<li>Prepend chỉ là gợi ý. Khách hàng của chính ISP2 vẫn có thể đi vào bằng đường ISP2, vì local preference của họ được xét trước AS path.</li>\n</ul>\n"
    },
    {
     "h": "Câu hỏi xoáy",
     "html": "<ul>\n<li><strong>Muốn chắc chắn hơn prepend thì làm gì?</strong> Quảng bá hai /24 qua ISP1 và /23 qua cả hai. Longest match kéo traffic về ISP1, ISP1 hỏng thì còn /23. Nhớ tạo ROA cho cả hai /24: chỉ có ROA cho /23 thì /24 bị coi là invalid (<a href=\"https://www.rfc-editor.org/rfc/rfc6811.html\">RFC 6811</a>), nhà mạng nào lọc theo RPKI sẽ bỏ.</li>\n</ul>\n"
    }
   ]
  },
  {
   "id": "iv-doi-firewall",
   "title": "Thay firewall đang chạy",
   "story": "<p>Thay cặp firewall cũ của hãng khác bằng FortiGate, 600 policy, 25 VPN. Chỉ được ngừng 30 phút tối thứ Bảy.</p>\n",
   "parts": [
    {
     "h": "Nên hỏi lại",
     "html": "<ul>\n<li>Policy nào còn được dùng? Đầu kia của 25 VPN do ai quản lý, có người trực đêm đó không?</li>\n</ul>\n"
    },
    {
     "h": "Phương án mẫu",
     "html": "<ol>\n<li>Lấy hit count ít nhất 30 ngày, bỏ policy chết và trùng. Đừng bê nguyên 600 dòng sang.</li>\n<li>Chuyển cấu hình bằng công cụ rồi <strong>rà tay</strong> phần NAT và thứ tự policy, vì hai hãng xử lý khác nhau.</li>\n<li>Dựng FortiGate song song, thử trước với VLAN của phòng IT.</li>\n<li>Đêm chuyển: chuyển dây, xoá ARP ở ISP và core, chạy danh sách kiểm tra theo từng ứng dụng.</li>\n<li>Sau 20 phút chưa đạt thì quay lui. Firewall cũ giữ nguyên, còn bật nguồn.</li>\n</ol>\n"
    },
    {
     "h": "Đánh đổi cần nói ra",
     "html": "<ul>\n<li>25 VPN chuyển cùng lúc rủi ro cao. Nếu có IP public dư, chuyển dần từng VPN sang IP mới trước đêm chính.</li>\n</ul>\n"
    },
    {
     "h": "Câu hỏi xoáy",
     "html": "<ul>\n<li><strong>Vì sao phải xoá ARP ở ISP?</strong> Router ISP còn nhớ MAC của firewall cũ nên gửi nhầm chỗ. Gratuitous ARP thường xử lý được, nhưng nên có số điện thoại ISP sẵn.</li>\n</ul>\n"
    }
   ]
  },
  {
   "id": "iv-hybrid-cloud",
   "title": "Nối on-prem với cloud",
   "story": "<p>Công ty chuyển dần hệ thống lên cloud trong 2 năm, database vẫn ở trụ sở giai đoạn đầu.</p>\n",
   "parts": [
    {
     "h": "Nên hỏi lại",
     "html": "<ul>\n<li>Ứng dụng gọi database bao nhiêu lần mỗi thao tác? Băng thông và độ trễ chấp nhận được?</li>\n</ul>\n"
    },
    {
     "h": "Phương án mẫu",
     "html": "<ul>\n<li>Giai đoạn đầu: hai tunnel IPsec chạy BGP tới cloud gateway. Khi lưu lượng ổn định và lớn thì thêm đường riêng, giữ VPN làm dự phòng.</li>\n<li>Quy hoạch dải IP cloud <strong>không trùng</strong> on-prem ngay từ ngày đầu.</li>\n<li>Mô hình hub-spoke trên cloud: VPC/VNet trung tâm chứa kết nối và firewall, mỗi ứng dụng một spoke.</li>\n<li>DNS phân giải được hai chiều.</li>\n</ul>\n"
    },
    {
     "h": "Đánh đổi cần nói ra",
     "html": "<ul>\n<li>Tách app và database ở hai nơi làm mỗi truy vấn gánh thêm độ trễ. Ứng dụng gọi 200 truy vấn tuần tự, mỗi lần 10 ms là thêm 2 giây. Nên chuyển cả cụm cùng lúc.</li>\n</ul>\n"
    },
    {
     "h": "Câu hỏi xoáy",
     "html": "<ul>\n<li><strong>Chi phí nào hay bị quên?</strong> Phí dữ liệu đi ra khỏi cloud, và phí xử lý của gateway.</li>\n</ul>\n"
    }
   ]
  },
  {
   "id": "iv-mang-cham",
   "title": "\"Mạng chậm\" và yêu cầu nâng cấp",
   "story": "<p>Sếp nói mạng chậm, muốn mua core switch mới 500 triệu. Bạn làm gì?</p>\n",
   "parts": [
    {
     "h": "Nên hỏi lại",
     "html": "<ul>\n<li>Chậm với ai, ứng dụng nào, giờ nào, từ khi nào? Wi-Fi hay dây?</li>\n</ul>\n"
    },
    {
     "h": "Phương án mẫu",
     "html": "<ol>\n<li>Đo trước: băng thông uplink, lỗi CRC và drop trên port, CPU firewall, độ trễ từng chặng.</li>\n<li>Tách lớp: dây với Wi-Fi, trong LAN với Internet, mạng với ứng dụng.</li>\n<li>Trình bày số đo kèm 2–3 phương án và giá. Sửa rẻ trước: uplink 1G lên 10G, kênh Wi-Fi, chia lại VLAN.</li>\n</ol>\n"
    },
    {
     "h": "Đánh đổi cần nói ra",
     "html": "<ul>\n<li>Nếu số đo cho thấy core chỉ dùng 10%, mua core mới không giải quyết được gì. Nói thẳng điều đó bằng biểu đồ.</li>\n</ul>\n"
    },
    {
     "h": "Câu hỏi xoáy",
     "html": "<ul>\n<li><strong>Nếu mạng không có lỗi thì sao?</strong> So thời gian bắt tay TCP với thời gian server trả lời trong bản bắt gói. Bắt tay nhanh mà trả lời chậm thì vấn đề ở server hoặc ứng dụng.</li>\n</ul>\n"
    }
   ]
  }
 ]
};
if (typeof module !== 'undefined') module.exports = CONTENT;
