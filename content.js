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
     "html": "<p>Địa chỉ IPv4 có 32 bit. Prefix <strong>/n</strong> nghĩa là n bit đầu là phần <strong>network</strong>, còn lại là phần <strong>host</strong>.</p>\n<ul>\n<li>Số địa chỉ trong subnet: 2 mũ (32 − n). Số host dùng được: trừ 2 (network và broadcast).</li>\n<li>/31 dùng cho link point-to-point: cả 2 địa chỉ đều dùng được (RFC 3021).</li>\n<li>/32 là đúng một host, hay gặp ở loopback và host route.</li>\n</ul>\n"
    },
    {
     "h": "Tính nhanh bằng block size",
     "html": "<p>Lấy octet mà mask bị cắt giữa chừng: <strong>block = 256 − giá trị mask</strong>. Network luôn là bội số của block.</p>\n<p>Ví dụ <code>192.168.1.77/27</code>: mask .224, block = 32. Bội số 32 gần nhất không vượt quá 77 là 64. Vậy network .64, broadcast .95, host .65 đến .94.</p>\n"
    },
    {
     "h": "Wildcard mask",
     "html": "<p>Wildcard là mask đảo ngược: bit <strong>0 = phải khớp</strong>, bit <strong>1 = bỏ qua</strong>. /24 có wildcard <code>0.0.0.255</code>, /27 có <code>0.0.0.31</code>.</p>\n<p>ACL và lệnh <code>network</code> của OSPF trên Cisco IOS dùng wildcard. FortiGate dùng mask thường hoặc prefix.</p>\n"
    },
    {
     "h": "Địa chỉ private",
     "html": "<ul>\n<li><code>10.0.0.0/8</code></li>\n<li><code>172.16.0.0/12</code> (đến hết 172.31.255.255)</li>\n<li><code>192.168.0.0/16</code></li>\n</ul>\n<p>Thêm hai dải hay gặp khi xử lý sự cố: <code>169.254.0.0/16</code> (máy không xin được DHCP) và <code>100.64.0.0/10</code> (CGNAT của nhà mạng).</p>\n"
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
     "html": "<p>Trước khi gửi, máy so IP đích với mask của chính nó.</p>\n<ul>\n<li><strong>Cùng subnet</strong>: ARP hỏi MAC của máy đích, gửi thẳng.</li>\n<li><strong>Khác subnet</strong>: ARP hỏi MAC của <strong>default gateway</strong>, gửi cho gateway.</li>\n</ul>\n<p>Qua mỗi router, MAC nguồn và đích được ghi lại, còn IP giữ nguyên (trừ khi có NAT).</p>\n"
    },
    {
     "h": "VLAN là một broadcast domain",
     "html": "<p>ARP là broadcast nên không ra khỏi VLAN. Muốn đi từ VLAN này sang VLAN khác phải có thiết bị Layer 3: router-on-a-stick, SVI trên switch L3, hoặc subinterface trên FortiGate.</p>\n"
    },
    {
     "h": "Access và trunk",
     "html": "<ul>\n<li><strong>Access port</strong>: thuộc một VLAN, frame không có tag.</li>\n<li><strong>Trunk</strong>: chở nhiều VLAN, gắn tag 802.1Q (4 byte).</li>\n<li><strong>Native VLAN</strong>: VLAN đi trên trunk không tag. Lệch native giữa hai đầu thì traffic rò sang VLAN khác.</li>\n<li><strong>Allowed list</strong>: VLAN không có trong danh sách thì không qua được trunk.</li>\n</ul>\n<pre><code>interface Gi0/1\n switchport mode trunk\n switchport trunk allowed vlan 10,20\n! thêm VLAN vào danh sách: phải có chữ add\n switchport trunk allowed vlan add 30\n</code></pre>\n<p>Quên chữ <code>add</code> là ghi đè cả danh sách, rớt toàn bộ VLAN cũ. Đây là lỗi kinh điển.</p>\n"
    },
    {
     "h": "STP chặn loop",
     "html": "<p>Hai switch nối bằng hai dây sẽ tạo loop, broadcast nhân lên vô hạn. STP bầu root bridge (bridge ID thấp nhất) rồi chặn bớt port. Nên chủ động đặt priority cho switch core để nó làm root, và bật BPDU Guard ở port nối máy người dùng.</p>\n<pre><code>show vlan brief\nshow interfaces trunk\nshow mac address-table\nshow spanning-tree vlan 10\n</code></pre>\n"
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
     "html": "<p><strong>Pha 1, dựng bảng route.</strong> Nhiều nguồn cùng biết <em>một prefix giống hệt nhau</em> thì so <strong>administrative distance</strong> (AD), thấp hơn thắng. Cùng nguồn thì so <strong>metric</strong>. Chỉ route thắng mới vào bảng.</p>\n<p><strong>Pha 2, chuyển gói.</strong> Tra IP đích trong bảng, chọn prefix <strong>dài nhất</strong> còn khớp. Lúc này AD không còn vai trò gì.</p>\n<p>Hệ quả: route OSPF <code>/24</code> thắng static <code>/16</code>, dù static có AD thấp hơn. Hai prefix khác nhau thì không bao giờ so AD với nhau.</p>\n"
    },
    {
     "h": "AD mặc định: Cisco và FortiGate",
     "html": "<table>\n<thead>\n<tr>\n<th>Nguồn route</th>\n<th>Cisco IOS</th>\n<th>FortiOS</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>Connected</td>\n<td>0</td>\n<td>0</td>\n</tr>\n<tr>\n<td>Static</td>\n<td>1</td>\n<td><strong>10</strong></td>\n</tr>\n<tr>\n<td>DHCP gateway</td>\n<td>254</td>\n<td><strong>5</strong></td>\n</tr>\n<tr>\n<td>eBGP</td>\n<td>20</td>\n<td>20</td>\n</tr>\n<tr>\n<td>EIGRP nội bộ</td>\n<td>90</td>\n<td>không có</td>\n</tr>\n<tr>\n<td>OSPF</td>\n<td>110</td>\n<td>110</td>\n</tr>\n<tr>\n<td>RIP</td>\n<td>120</td>\n<td>120</td>\n</tr>\n<tr>\n<td>iBGP</td>\n<td>200</td>\n<td>200</td>\n</tr>\n</tbody></table>\n"
    },
    {
     "h": "Floating static: đường dự phòng",
     "html": "<p>Đặt AD của route dự phòng cao hơn route chính. Bình thường nó nằm ngoài bảng, route chính mất thì nó mới vào.</p>\n<pre><code>! Cisco: ISP2 dự phòng\nip route 0.0.0.0 0.0.0.0 203.0.113.1\nip route 0.0.0.0 0.0.0.0 198.51.100.1 250\n</code></pre>\n<p>Bẫy: next-hop chết nhưng interface vẫn up thì route không bị gỡ. Cần IP SLA với track (Cisco) hoặc <code>config system link-monitor</code> (FortiGate).</p>\n"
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
     "html": "<p>Router trong cùng area trao đổi LSA để có chung LSDB, rồi mỗi con tự chạy SPF (Dijkstra) tính đường có tổng cost thấp nhất. <strong>Cost = reference bandwidth ÷ bandwidth</strong>.</p>\n<p>Reference mặc định 100 Mbps trên Cisco IOS nên link 100M, 1G, 10G đều ra cost 1. Cần chỉnh <code>auto-cost reference-bandwidth</code> giống nhau trên mọi router.</p>\n"
    },
    {
     "h": "Neighbor không lên Full: dò theo danh sách",
     "html": "<p>Bắt buộc khớp: <strong>area, hello/dead timer, subnet và mask, authentication, cờ stub</strong>. Router ID phải <strong>khác</strong> nhau.</p>\n<ul>\n<li>Không thấy neighbor: multicast 224.0.0.5 hoặc IP protocol 89 bị chặn, passive-interface, lệch timer hoặc area.</li>\n<li>Kẹt <strong>INIT</strong>: hello chỉ đi được một chiều.</li>\n<li>Kẹt <strong>EXSTART/EXCHANGE</strong>: thường do lệch MTU.</li>\n<li><strong>2-WAY</strong> giữa hai DROTHER: bình thường, không phải lỗi.</li>\n</ul>\n<p>Mạng broadcast mặc định hello 10 giây, dead 40 giây. DR bầu theo priority cao nhất rồi router ID cao nhất, và không bị chiếm lại khi có router mạnh hơn vào sau.</p>\n"
    },
    {
     "h": "Area và loại LSA",
     "html": "<p>Mọi area phải nối về area 0. ABR nằm giữa hai area, ASBR đưa route từ ngoài vào.</p>\n<ul>\n<li>Type 1 (router) và Type 2 (network, do DR tạo): chỉ chạy trong area.</li>\n<li>Type 3: route giữa các area, do ABR tạo.</li>\n<li>Type 5: route external, do ASBR tạo. Stub area chặn loại này, NSSA dùng Type 7 thay thế.</li>\n</ul>\n<p>Thứ tự ưu tiên: intra-area, inter-area, E1, E2. Thứ tự này xét <strong>trước</strong> cost.</p>\n"
    },
    {
     "h": "BGP: chính sách trước, tốc độ sau",
     "html": "<p>BGP chạy TCP 179. eBGP giữa hai AS khác nhau, iBGP trong cùng AS. Best path trên Cisco xét lần lượt, dừng ở tiêu chí đầu tiên phân thắng bại:</p>\n<ol>\n<li>Weight cao nhất</li>\n<li>Local preference cao nhất</li>\n<li>Route do chính router sinh ra</li>\n<li>AS path ngắn nhất</li>\n<li>Origin thấp nhất</li>\n<li>MED thấp nhất</li>\n<li>eBGP hơn iBGP</li>\n<li>IGP metric tới next-hop thấp nhất</li>\n<li>Các tie-break cuối, trong đó có router ID thấp nhất</li>\n</ol>\n<p>Cách dùng:</p>\n<ul>\n<li>Muốn lái traffic <strong>đi ra</strong>: chỉnh local preference.</li>\n<li>Muốn lái traffic <strong>đi vào</strong>: AS path prepend, MED hoặc community, nhưng bên kia vẫn có quyền quyết định.</li>\n<li>iBGP không quảng bá lại route học từ iBGP, nên cần full mesh hoặc route reflector.</li>\n<li>Kẹt <strong>Active</strong>: không dựng được TCP. Kiểm tra route tới peer, port 179, đúng neighbor IP và AS.</li>\n</ul>\n<pre><code>! Cisco\nshow ip ospf neighbor\nshow ip bgp summary\nshow ip bgp 10.1.0.0/16\n\n# FortiGate\nget router info ospf neighbor\nget router info bgp summary\nget router info bgp network 10.1.0.0/16\n</code></pre>\n"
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
     "html": "<ol>\n<li>Xét <strong>từ trên xuống</strong>, khớp dòng đầu tiên thì dừng.</li>\n<li>Cuối mọi ACL có <strong>implicit deny</strong> không hiện ra.</li>\n<li>Mỗi interface, mỗi chiều, mỗi giao thức (IPv4/IPv6) thường chỉ gắn được <strong>một</strong> ACL.</li>\n</ol>\n<p>Vì vậy: dòng cụ thể đặt trên, dòng tổng quát đặt dưới.</p>\n"
    },
    {
     "h": "Standard và extended",
     "html": "<table>\n<thead>\n<tr>\n<th>Loại</th>\n<th>Số</th>\n<th>Lọc theo</th>\n<th>Đặt ở</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>Standard</td>\n<td>1–99, 1300–1999</td>\n<td>Source IP</td>\n<td>Gần đích</td>\n</tr>\n<tr>\n<td>Extended</td>\n<td>100–199, 2000–2699</td>\n<td>Source, đích, protocol, port</td>\n<td>Gần nguồn</td>\n</tr>\n</tbody></table>\n<p>Standard đặt gần nguồn sẽ chặn luôn mọi đích khác, vì nó không nhìn destination.</p>\n"
    },
    {
     "h": "Viết và gắn",
     "html": "<pre><code>ip access-list extended USERS-IN\n 10 permit udp any any eq 67\n 20 permit udp 10.0.10.0 0.0.0.255 host 10.0.99.53 eq 53\n 30 deny   ip 10.0.10.0 0.0.0.255 10.0.20.0 0.0.0.255\n 40 permit ip 10.0.10.0 0.0.0.255 any\n!\ninterface Vlan10\n ip access-group USERS-IN in\n\nshow access-lists USERS-IN     ! xem số lần khớp từng dòng\n</code></pre>\n<p><strong>in</strong> là gói đi <em>vào</em> interface, nhìn từ phía router. Traffic từ user VLAN 10 đi lên là <strong>in</strong> trên Vlan10.</p>\n"
    },
    {
     "h": "Stateless: nhớ chiều về",
     "html": "<p>ACL thường không nhớ session. Chặn chiều vào từ Internet thì phải mở cho gói trả lời, ví dụ <code>permit tcp any any established</code> (khớp cờ ACK hoặc RST).</p>\n<p>FortiGate là <strong>stateful</strong>: chỉ cần policy cho chiều khởi tạo, chiều về đi theo session.</p>\n<p>ACL còn dùng để <strong>chọn</strong> traffic cho NAT, PBR, VPN, route-map. Khi đó &quot;deny&quot; nghĩa là &quot;không chọn&quot;, không phải &quot;chặn gói&quot;.</p>\n"
    },
    {
     "h": "Sửa ACL trên máy đang chạy thật",
     "html": "<ul>\n<li>Cho phép IP quản trị của mình trước tiên.</li>\n<li>Trên IOS, gõ <code>reload in 10</code> trước khi gắn, ổn thì <code>reload cancel</code>. Đừng lưu cấu hình trước khi chắc chắn.</li>\n<li>Dùng named ACL có sequence number để chèn dòng, không phải xoá làm lại.</li>\n</ul>\n"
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
     "html": "<ul>\n<li><strong>Static NAT</strong>: 1 private ↔ 1 public, hai chiều.</li>\n<li><strong>Dynamic NAT</strong>: lấy IP từ pool, hết pool thì máy sau không ra được.</li>\n<li><strong>PAT / overload</strong>: nhiều máy chung 1 IP public, phân biệt bằng source port.</li>\n</ul>\n<p><strong>SNAT</strong> đổi nguồn (user ra Internet). <strong>DNAT</strong> đổi đích (Internet vào server).</p>\n"
    },
    {
     "h": "Cisco: bốn tên gọi",
     "html": "<ul>\n<li><strong>Inside local</strong>: IP thật của máy trong (10.0.1.20).</li>\n<li><strong>Inside global</strong>: IP của máy đó khi nhìn từ Internet (203.0.113.2).</li>\n<li><strong>Outside global</strong>: IP thật của máy ngoài.</li>\n<li><strong>Outside local</strong>: IP máy ngoài khi nhìn từ trong, thường trùng outside global.</li>\n</ul>\n<pre><code>interface Gi0/0\n ip nat inside\ninterface Gi0/1\n ip nat outside\naccess-list 1 permit 10.0.1.0 0.0.0.255\nip nat inside source list 1 interface Gi0/1 overload\nshow ip nat translations\n</code></pre>\n"
    },
    {
     "h": "FortiGate: hai chỗ khác nhau",
     "html": "<ul>\n<li><strong>SNAT</strong> bật ngay trong firewall policy (<code>set nat enable</code>), dùng IP của interface ra hoặc IP Pool.</li>\n<li><strong>DNAT</strong> dùng object <strong>Virtual IP</strong>, rồi đặt VIP đó làm <strong>destination</strong> của policy wan → dmz.</li>\n</ul>\n<pre><code>config firewall vip\n  edit &quot;web-srv&quot;\n    set extip 203.0.113.2\n    set extintf &quot;wan1&quot;\n    set portforward enable\n    set extport 8443\n    set mappedip &quot;172.16.1.10&quot;\n    set mappedport 443\n  next\nend\n</code></pre>\n<p>Service trong policy phải là port <strong>sau</strong> khi đổi (443), vì DNAT chạy trước khi xét policy. Đây là cách làm mặc định, chưa bật Central NAT.</p>\n"
    },
    {
     "h": "Hairpin NAT",
     "html": "<p>User trong LAN truy cập server nội bộ bằng IP public. Nếu client và server cùng subnet mà chỉ DNAT, server trả lời thẳng cho client bằng IP private, client không nhận ra và bỏ gói. Cần SNAT thêm, hoặc dùng split DNS cho gọn.</p>\n"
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
     "html": "<p>Thuộc thứ tự này là dò được phần lớn sự cố:</p>\n<ol>\n<li>Vào interface</li>\n<li>DNAT (VIP)</li>\n<li>RPF check và routing</li>\n<li>Firewall policy</li>\n<li>Security profile</li>\n<li>SNAT</li>\n<li>Ra interface</li>\n</ol>\n<p>Gói đầu tạo <strong>session</strong>. Các gói sau khớp session thì đi theo session đó. Vì vậy sửa policy xong mà thấy &quot;chưa ăn&quot; thì kiểm tra session cũ.</p>\n<p>Thứ tự trên là bản rút gọn. Bản đầy đủ của Fortinet còn DoS policy, IPsec, NP offload...</p>\n"
    },
    {
     "h": "Firewall policy",
     "html": "<ul>\n<li>Khớp theo: interface vào, interface ra, source (kèm user), destination, service, schedule.</li>\n<li>Xét từ trên xuống, dừng ở dòng đầu khớp. Không khớp gì thì rơi vào <strong>implicit deny, policy 0</strong>.</li>\n<li><strong>Policy ID không phải thứ tự.</strong> Thứ tự là vị trí trong danh sách.</li>\n<li>Traffic tới <strong>chính FortiGate</strong> (GUI, SSH, ping, VPN) không đi qua firewall policy mà qua <strong>local-in policy</strong>, <code>allowaccess</code> và trusted host.</li>\n</ul>\n<pre><code>config firewall policy\n  edit 0\n    set name &quot;LAN-Internet&quot;\n    set srcintf &quot;lan&quot;\n    set dstintf &quot;wan1&quot;\n    set srcaddr &quot;LAN-NET&quot;\n    set dstaddr &quot;all&quot;\n    set action accept\n    set schedule &quot;always&quot;\n    set service &quot;HTTP&quot; &quot;HTTPS&quot; &quot;DNS&quot;\n    set nat enable\n    set logtraffic all\n  next\nend\n</code></pre>\n<p><code>edit 0</code> nghĩa là tạo mới với ID trống kế tiếp.</p>\n"
    },
    {
     "h": "RPF check (chống giả mạo nguồn)",
     "html": "<p>FortiGate kiểm tra có đường về source qua đúng interface gói đi vào hay không.</p>\n<ul>\n<li><strong>Feasible</strong> (mặc định): chỉ cần <strong>có một route active</strong> về source qua interface đó.</li>\n<li><strong>Strict</strong>: phải là đường về <strong>tốt nhất</strong>.</li>\n</ul>\n<p>Case hay gặp: hai đường WAN, wan2 đặt <strong>distance</strong> cao hơn nên route không active, mọi gói từ Internet vào wan2 bị drop. Cách sửa: cùng distance, khác <strong>priority</strong>.</p>\n"
    },
    {
     "h": "Deny policy và VIP",
     "html": "<p>Policy deny với destination <code>all</code> có thể <strong>không chặn</strong> được traffic vào VIP, vì VIP được xử lý riêng. Bật <code>set match-vip enable</code> trong policy deny đó. Từ FortiOS 7.2.4, tuỳ chọn này bật sẵn cho policy deny <strong>tạo mới</strong>.</p>\n"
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
     "html": "<ul>\n<li><code>set ip next-hop</code>: PBR thắng, bỏ qua bảng route.</li>\n<li><code>set ip default next-hop</code>: có route cụ thể thì theo bảng route. Không có route cụ thể (chỉ còn default route) thì mới dùng PBR.</li>\n</ul>\n<p>Hỗ trợ tuỳ dòng máy. Tài liệu Catalyst 9000 ghi không hỗ trợ <code>set default next-hop</code>, và tài liệu Catalyst 2960-X ghi không hỗ trợ dòng <code>deny</code> trong PBR. Tra tài liệu đúng model trước khi làm.</p>\n<p>Next-hop chết mà router vẫn đẩy gói vào: dùng <code>set ip next-hop verify-availability</code> kèm track.</p>\n"
    },
    {
     "h": "FortiGate: thứ tự tra đường",
     "html": "<ol>\n<li>Policy route</li>\n<li>ISDB route</li>\n<li>SD-WAN rule</li>\n<li>Routing table (FIB)</li>\n</ol>\n<p>Ba loại đầu đều hiện trong <code>diagnose firewall proute list</code>. Khớp loại đứng trước thì không xét loại sau.</p>\n<pre><code>config router policy\n  edit 1\n    set input-device &quot;lan&quot;\n    set src &quot;10.0.1.0/255.255.255.0&quot;\n    set dst &quot;10.0.0.0/255.0.0.0&quot;\n    set action deny            # GUI: Stop policy routing\n  next\n  edit 2\n    set input-device &quot;lan&quot;\n    set src &quot;10.0.1.0/255.255.255.0&quot;\n    set gateway 198.51.100.1\n    set output-device &quot;wan2&quot;\n  next\nend\n</code></pre>\n<ul>\n<li><strong>Stop policy routing</strong> (<code>deny</code> trong CLI) không chặn gói, chỉ trả gói về routing table.</li>\n<li>Bỏ trống gateway hoặc interface ra thì FortiGate phải tìm route phù hợp trong bảng. Không có thì policy route coi như không khớp.</li>\n</ul>\n"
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
     "html": "<ul>\n<li><strong>Phase 1 (IKE SA)</strong>: hai gateway xác thực nhau và dựng kênh điều khiển an toàn. Cần khớp: IKE version, encryption, hash, DH group, PSK hoặc certificate.</li>\n<li><strong>Phase 2 (IPsec SA)</strong>: kênh chở dữ liệu. Cần khớp: proposal, PFS, và <strong>selector đối xứng</strong>.</li>\n</ul>\n<p>Lifetime lệch thường không làm tunnel chết ngay, nhưng nên đặt giống nhau.</p>\n"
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
     "why": "Phase 1 đã xong nghĩa là PSK, IKE version và peer đều đúng."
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
   "port": "SD-WAN HA",
   "title": "SD-WAN và HA",
   "summary": "Chọn link theo chất lượng thật, và firewall nào làm chủ khi có sự cố.",
   "labs": [
    "sdwan",
    "ha"
   ],
   "file": "10-sdwan-ha.md",
   "lessons": [
    {
     "h": "SD-WAN trên FortiGate có 4 mảnh",
     "html": "<ol>\n<li><strong>Member</strong>: các interface WAN hoặc VPN.</li>\n<li><strong>Zone</strong>: nhóm member, dùng trong firewall policy.</li>\n<li><strong>Performance SLA</strong>: đo latency, jitter, packet loss liên tục.</li>\n<li><strong>Rule</strong>: traffic nào dùng chiến lược chọn link nào.</li>\n</ol>\n<p>Vẫn cần default route trỏ vào SD-WAN zone.</p>\n"
    },
    {
     "h": "Chiến lược chọn link",
     "html": "<ul>\n<li><strong>Manual</strong>: theo thứ tự khai báo.</li>\n<li><strong>Best quality</strong>: link có chỉ số tốt nhất.</li>\n<li><strong>Lowest cost (SLA)</strong>: trong các link đạt SLA, chọn link rẻ nhất.</li>\n</ul>\n<p>Không rule nào khớp thì dùng <strong>implicit rule</strong>: chia tải theo thuật toán mặc định là source IP.</p>\n<pre><code>diagnose sys sdwan health-check\ndiagnose sys sdwan service\ndiagnose firewall proute list\n</code></pre>\n<p>Tên lệnh có thể khác theo phiên bản, ví dụ <code>service4</code> ở các bản mới. Gõ <code>?</code> để xem.</p>\n"
    },
    {
     "h": "HA: bầu primary",
     "html": "<p>FGCP so lần lượt, dừng ở tiêu chí đầu tiên phân thắng bại:</p>\n<ul>\n<li><strong>Override tắt (mặc định)</strong>: monitored port → HA uptime → priority → serial.</li>\n<li><strong>Override bật</strong>: monitored port → priority → HA uptime → serial.</li>\n</ul>\n<p>Uptime chênh không quá <strong>5 phút</strong> thì coi như bằng nhau. Đây là lý do đặt priority cao mà máy đó vẫn không làm primary.</p>\n"
    },
    {
     "h": "HA: điều cần nhớ khi vận hành",
     "html": "<ul>\n<li><strong>Active-passive</strong>: một máy chạy. <strong>Active-active</strong>: chủ yếu chia tải phần quét security profile, không nhân đôi mọi thứ.</li>\n<li>Muốn giữ session TCP khi failover phải bật <code>session-pickup</code>.</li>\n<li>Hai máy phải cùng model và cùng firmware.</li>\n<li>Override và priority <strong>không đồng bộ</strong>, phải đặt riêng trên từng máy.</li>\n<li>Nên có ít nhất 2 heartbeat link. Mất hết heartbeat gây <strong>split-brain</strong>: cả hai cùng làm primary.</li>\n</ul>\n<pre><code>get system ha status\ndiagnose sys ha checksum cluster   # kiểm tra đồng bộ cấu hình\n</code></pre>\n"
    }
   ],
   "quiz": [
    {
     "id": "sdwan-qj0666",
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
     "id": "sdwan-1aq7ayj",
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
     "id": "sdwan-18mpcmq",
     "q": "Chiến lược Lowest cost (SLA) chọn link nào?",
     "a": [
      "Link rẻ nhất trong số đạt SLA",
      "Link rẻ nhất bất kể chất lượng",
      "Link có latency thấp nhất",
      "Link băng thông lớn nhất"
     ],
     "why": "SLA lọc trước, cost quyết định sau."
    },
    {
     "id": "sdwan-1h29ijv",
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
     "id": "sdwan-12ylhbt",
     "q": "Policy route và SD-WAN rule cùng khớp một traffic. Cái nào thắng?",
     "a": [
      "Policy route",
      "SD-WAN rule",
      "Chia tải",
      "Cái tạo trước"
     ],
     "why": "Policy route được tra trước SD-WAN rule."
    },
    {
     "id": "sdwan-tcmdw8",
     "q": "Lệnh nào cho biết từng link SD-WAN có đạt SLA không?",
     "a": [
      "diagnose sys sdwan health-check",
      "get system ha status",
      "diagnose vpn tunnel list",
      "show vlan brief"
     ],
     "why": "Lệnh này in latency, jitter, loss và trạng thái từng member."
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
   "file": "11-design.md",
   "lessons": [
    {
     "h": "Hỏi trước, vẽ sau",
     "html": "<p>Người phỏng vấn thường cố ý ra đề thiếu thông tin. Hỏi lại đúng chỗ ghi điểm hơn vẽ nhanh.</p>\n<ul>\n<li><strong>Quy mô</strong>: bao nhiêu người, bao nhiêu tầng, bao nhiêu site, 3 năm nữa tăng thế nào?</li>\n<li><strong>Ứng dụng</strong>: cái gì sống còn, đặt ở đâu (on-prem, cloud), có voice hay video không?</li>\n<li><strong>Mức chịu gián đoạn</strong>: ngừng 1 giờ thiệt hại bao nhiêu? Đây là căn cứ để chi tiền cho dự phòng.</li>\n<li><strong>Bảo mật</strong>: có khách, camera, máy sản xuất, dữ liệu thẻ, quy định phải tuân thủ không?</li>\n<li><strong>Vận hành</strong>: ai trực, trình độ tới đâu, ngân sách mua và ngân sách duy trì?</li>\n</ul>\n<p><strong>RTO</strong> là thời gian tối đa được phép ngừng. <strong>RPO</strong> là lượng dữ liệu tối đa được phép mất, tính bằng thời gian.</p>\n"
    },
    {
     "h": "Năm sơ đồ phải vẽ được",
     "html": "<table>\n<thead>\n<tr>\n<th>Sơ đồ</th>\n<th>Hợp với</th>\n<th>Điểm yếu</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>Một firewall, một switch</td>\n<td>Chi nhánh dưới vài chục người</td>\n<td>Hỏng một thiết bị là ngừng</td>\n</tr>\n<tr>\n<td>Collapsed core</td>\n<td>Một toà nhà, một hoặc hai cụm phân phối</td>\n<td>Core gánh cả vai trò distribution</td>\n</tr>\n<tr>\n<td>Ba lớp</td>\n<td>Nhiều toà nhà, từ ba cụm phân phối</td>\n<td>Nhiều thiết bị, nhiều tiền</td>\n</tr>\n<tr>\n<td>Spine-leaf</td>\n<td>Data center, traffic giữa các server</td>\n<td>Cần tự động hoá, đội vận hành hiểu BGP/EVPN</td>\n</tr>\n<tr>\n<td>Hub-spoke / SD-WAN</td>\n<td>Nhiều chi nhánh</td>\n<td>Hub thành điểm nghẽn nếu không có shortcut</td>\n</tr>\n</tbody></table>\n<p>Cisco gợi ý cân nhắc tách riêng lớp core khi có từ ba cụm distribution trở lên.</p>\n"
    },
    {
     "h": "Campus: collapsed core",
     "html": "<pre><code>        ISP1            ISP2\n          |               |\n       WAN-SW1         WAN-SW2\n          |  \\         /  |\n         FW1 ===HA=== FW2\n          |  \\       /   |\n        CORE1 ====== CORE2      (stack, VSS hoặc MLAG)\n          |   \\     /   |\n        ACC-T1        ACC-T2    (mỗi access 2 uplink, LACP)\n</code></pre>\n<ul>\n<li><strong>WAN switch</strong> là thứ hay bị quên: ISP thường chỉ giao một dây, trong khi cả hai firewall HA đều cần nối vào. Mỗi ISP nên có WAN switch riêng.</li>\n<li>Hai core chạy như một (stack hoặc MLAG) thì access gộp hai uplink bằng LACP, không bị STP chặn bớt một đường.</li>\n<li>Không gộp được thì dùng VRRP/HSRP. Nhớ đặt <strong>STP root trùng với VRRP active</strong> cho từng VLAN, nếu không traffic đi vòng qua link giữa hai core.</li>\n</ul>\n"
    },
    {
     "h": "Gateway đặt ở core hay firewall?",
     "html": "<table>\n<thead>\n<tr>\n<th></th>\n<th>Gateway trên core</th>\n<th>Gateway trên firewall</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>Tốc độ giữa các VLAN</td>\n<td>Cao, chạy bằng phần cứng switch</td>\n<td>Bị giới hạn bởi firewall</td>\n</tr>\n<tr>\n<td>Kiểm soát giữa các VLAN</td>\n<td>Chỉ có ACL stateless</td>\n<td>Policy, IPS, log đầy đủ</td>\n</tr>\n<tr>\n<td>Hợp với</td>\n<td>VLAN cần băng thông lớn</td>\n<td>VLAN khách, camera, server, OT</td>\n</tr>\n</tbody></table>\n<p>Cách hay dùng là <strong>lai</strong>: VLAN người dùng tin cậy để ở core, VLAN nhạy cảm đưa thẳng lên firewall.</p>\n"
    },
    {
     "h": "Phân vùng và DMZ",
     "html": "<ul>\n<li>Tách tối thiểu: user, server, quản trị, khách, voice, camera/IoT, DMZ.</li>\n<li>Server mở ra Internet nằm trong <strong>DMZ</strong>. Internet vào được DMZ, DMZ <strong>không</strong> được tự ý vào LAN.</li>\n<li>Ứng dụng 3 lớp: web ở DMZ, app và database ở vùng trong. Chỉ mở đúng port giữa hai lớp kề nhau.</li>\n<li>Mạng quản trị thiết bị tách riêng, truy cập qua VPN hoặc jump host, có MFA.</li>\n</ul>\n"
    },
    {
     "h": "Quy hoạch IP để sau này không khóc",
     "html": "<ul>\n<li>Mỗi site một khối liền nhau, ví dụ site 1 là <code>10.1.0.0/16</code>, site 2 là <code>10.2.0.0/16</code>. Nhờ đó mỗi site chỉ cần quảng bá một route.</li>\n<li>Đánh số VLAN theo cùng một quy luật ở mọi site, ví dụ octet thứ ba là VLAN ID.</li>\n<li>Tránh <code>192.168.0.0/24</code> và <code>192.168.1.0/24</code>: trùng router gia đình, người dùng VPN sẽ gặp lỗi.</li>\n<li>Chừa chỗ tăng trưởng, nhưng đừng để một broadcast domain quá lớn. Nhiều nơi dừng ở /23 hoặc /24 cho mỗi VLAN.</li>\n</ul>\n"
    },
    {
     "h": "Dung lượng: có số thì mới thuyết phục",
     "html": "<ul>\n<li><strong>Port</strong> = (máy + AP + camera + điện thoại riêng) × hệ số tăng trưởng.</li>\n<li><strong>Oversubscription</strong> = tổng băng thông port ÷ tổng uplink. Cisco nêu mức kinh nghiệm khoảng <strong>20:1</strong> ở access lên distribution và <strong>4:1</strong> ở distribution lên core. Đây là điểm khởi đầu, không phải luật.</li>\n<li><strong>PoE</strong>: cộng công suất từng thiết bị rồi so với PoE budget của switch, đừng chỉ đếm port. Chuẩn 802.3af cấp 15,4 W mỗi port, 802.3at cấp 30 W.</li>\n<li><strong>Firewall</strong>: chọn theo throughput khi <strong>bật security profile và SSL inspection</strong>, không phải con số firewall throughput to nhất trên datasheet.</li>\n</ul>\n"
    },
    {
     "h": "Data center: spine-leaf",
     "html": "<ul>\n<li>Mỗi leaf nối với mọi spine, các spine không nối với nhau. Hai server khác leaf luôn cách nhau leaf–spine–leaf.</li>\n<li>Toàn bộ link chạy Layer 3 với ECMP, không cần STP chặn link. Thêm băng thông thì thêm spine, thêm port thì thêm leaf.</li>\n<li>Cần kéo VLAN qua nhiều leaf thì phủ <strong>VXLAN</strong>, dùng <strong>BGP EVPN</strong> làm control plane, và <strong>anycast gateway</strong> trên mọi leaf.</li>\n<li>VXLAN thêm 50 byte, nên MTU của underlay phải lớn hơn MTU của host ít nhất 50 byte. Thường đặt jumbo 9216 trên toàn fabric.</li>\n</ul>\n"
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
   "file": "12-design-special.md",
   "lessons": [
    {
     "h": "Dự phòng giả",
     "html": "<p>Trên sơ đồ có hai đường, ngoài đời hỏng cùng lúc:</p>\n<ul>\n<li>Hai ISP nhưng <strong>chung một tuyến cáp</strong> hoặc chung nhà cung cấp hạ tầng. Hỏi rõ lộ trình cáp và điểm vào toà nhà.</li>\n<li>Hai firewall cắm <strong>chung một ổ điện</strong> hoặc chung UPS.</li>\n<li>Hai core nhưng access chỉ có một uplink.</li>\n<li>Đường dự phòng <strong>chưa từng được thử</strong>. Không diễn tập failover thì coi như không có.</li>\n<li>Đường dự phòng có băng thông quá nhỏ, chuyển sang là nghẽn ngay.</li>\n</ul>\n"
    },
    {
     "h": "Hai ISP",
     "html": "<table>\n<thead>\n<tr>\n<th>Cách làm</th>\n<th>Traffic đi ra</th>\n<th>Traffic đi vào server</th>\n<th>Điều kiện</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>Default route + link-monitor</td>\n<td>Dự phòng</td>\n<td>Đổi DNS khi hỏng</td>\n<td>Đơn giản nhất</td>\n</tr>\n<tr>\n<td>SD-WAN</td>\n<td>Chia theo chất lượng</td>\n<td>Vẫn cần DNS hoặc VIP trên cả hai ISP</td>\n<td>Firewall hỗ trợ</td>\n</tr>\n<tr>\n<td>BGP với IP riêng</td>\n<td>Theo chính sách</td>\n<td>Giữ nguyên IP khi một ISP hỏng</td>\n<td>Có ASN và dải IP từ /24</td>\n</tr>\n</tbody></table>\n<ul>\n<li>NAT theo IP của từng ISP nên khi đổi đường, session đang chạy sẽ đứt. Đây là chuyện bình thường, nên nói trước với khách hàng.</li>\n<li>Chạy BGP với hai ISP phải <strong>lọc route quảng bá ra</strong>, chỉ cho dải của mình. Thiếu bộ lọc, công ty bạn có thể thành đường trung chuyển giữa hai ISP.</li>\n</ul>\n"
    },
    {
     "h": "Asymmetric routing",
     "html": "<p>Gói đi qua firewall A, gói về qua firewall B. Firewall B không có session nên bỏ gói.</p>\n<ul>\n<li>Hay gặp khi: hai firewall độc lập ở hai site, hai đường WAN, PBR chỉ làm một chiều.</li>\n<li>Cách xử lý, ưu tiên từ trên xuống: chỉnh routing cho đối xứng, SNAT tại firewall để ép gói về, đồng bộ session giữa hai firewall.</li>\n<li>Tắt kiểm tra trạng thái (<code>asymroute</code> trên FortiGate) làm firewall mất khả năng bảo vệ. Chỉ dùng để chẩn đoán.</li>\n</ul>\n"
    },
    {
     "h": "Trùng dải IP khi sáp nhập",
     "html": "<p>Hai công ty đều dùng <code>192.168.1.0/24</code>, cần nối VPN ngay.</p>\n<pre><code>Công ty A 192.168.1.0/24  -&gt; nhìn từ B là 10.101.1.0/24\nCông ty B 192.168.1.0/24  -&gt; nhìn từ A là 10.102.1.0/24\nA gọi server .50 của B bằng 10.102.1.50\n</code></pre>\n<ul>\n<li>Trên FortiGate: mỗi bên dùng IP Pool để đổi nguồn và VIP để đổi đích, dải ảo cùng kích thước dải thật. Phase 2 selector và route dùng <strong>dải ảo</strong>.</li>\n<li>DNS phải trả về IP ảo cho bên kia. Ứng dụng ghi cứng IP bên trong sẽ hỏng.</li>\n<li>NAT chỉ là giải pháp tạm. Kế hoạch dài hơi là đổi IP một bên, làm theo từng VLAN.</li>\n</ul>\n"
    },
    {
     "h": "Nhiều chi nhánh",
     "html": "<ul>\n<li><strong>Hub-spoke</strong>: dễ quản lý, nhưng chi nhánh nói chuyện với nhau phải vòng qua hub.</li>\n<li><strong>Full mesh</strong>: n chi nhánh cần n × (n − 1) ÷ 2 tunnel. 40 site là 780 tunnel, không quản nổi bằng tay.</li>\n<li><strong>ADVPN / DMVPN</strong>: dựng hub-spoke, khi hai chi nhánh cần nói chuyện thì tự mở tunnel trực tiếp.</li>\n<li>Cấu hình bằng template tập trung (FortiManager, Ansible), không gõ tay từng site.</li>\n</ul>\n"
    },
    {
     "h": "Kéo VLAN giữa hai data center",
     "html": "<p>Thường xuất phát từ yêu cầu di chuyển máy ảo mà giữ nguyên IP.</p>\n<ul>\n<li>Rủi ro: loop hay bão broadcast ở một bên <strong>kéo sập cả hai</strong>. Mất link giữa hai bên thì gặp split-brain.</li>\n<li>Hỏi lại trước: ứng dụng có thật sự cần Layer 2 không? Đổi DNS hoặc load balancer thường là đủ.</li>\n<li>Nếu bắt buộc: dùng VXLAN EVPN thay vì kéo trunk thẳng, giới hạn broadcast, và có site thứ ba làm trọng tài cho cluster.</li>\n</ul>\n"
    },
    {
     "h": "DR site",
     "html": "<table>\n<thead>\n<tr>\n<th>Kiểu</th>\n<th>Thời gian khôi phục</th>\n<th>Chi phí</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>Cold: có chỗ, chưa có hệ thống</td>\n<td>Ngày tới tuần</td>\n<td>Thấp</td>\n</tr>\n<tr>\n<td>Warm: có hệ thống, dữ liệu sao chép định kỳ</td>\n<td>Giờ</td>\n<td>Vừa</td>\n</tr>\n<tr>\n<td>Hot: chạy song song</td>\n<td>Phút hoặc ít hơn</td>\n<td>Cao</td>\n</tr>\n</tbody></table>\n<ul>\n<li>Sao chép đồng bộ cho RPO gần 0 nhưng ứng dụng phải chờ độ trễ của đường truyền, nên hai site không được quá xa nhau.</li>\n<li>Backup phải có bản <strong>offline hoặc không sửa được</strong>. Sao chép sang DR không chống được ransomware, vì dữ liệu bị mã hoá cũng được sao chép theo.</li>\n</ul>\n"
    },
    {
     "h": "Nhà máy và mạng OT",
     "html": "<ul>\n<li>Ưu tiên của OT là <strong>chạy liên tục và an toàn</strong>, trái với IT thường đặt bảo mật dữ liệu lên đầu. Nhiều thiết bị không vá, không khởi động lại được.</li>\n<li>Tách IT và OT bằng <strong>industrial DMZ</strong>. IT không nói chuyện thẳng với PLC, mọi dữ liệu đi qua máy chủ trung gian trong DMZ.</li>\n<li>Nhà cung cấp bảo trì từ xa: qua jump host, có MFA, có giờ giấc và ghi lại phiên.</li>\n<li>Đưa IPS vào chế độ chỉ giám sát trước khi bật chặn.</li>\n</ul>\n"
    },
    {
     "h": "Di dời mà không ngừng dịch vụ",
     "html": "<ol>\n<li>Ghi lại hiện trạng: bảng route, ARP, MAC, session, luồng traffic thật.</li>\n<li>Dựng hệ thống mới <strong>song song</strong>, nối với hệ thống cũ bằng link tạm.</li>\n<li>Giảm TTL của DNS và thời gian lease DHCP trước vài ngày.</li>\n<li>Chuyển từng VLAN, bắt đầu từ VLAN ít rủi ro.</li>\n<li>Mỗi bước có bài kiểm tra đạt/không đạt, <strong>mốc giờ phải quay lui</strong> và cách quay lui đã thử.</li>\n<li>Theo dõi vài ngày rồi mới tháo đồ cũ.</li>\n</ol>\n<p>Bẫy hay gặp: thiết bị mới dùng lại IP gateway cũ nhưng máy trạm còn nhớ MAC cũ trong ARP. Cần gratuitous ARP hoặc xoá cache ARP.</p>\n"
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
     "html": "<ul>\n<li>Tuần này: VPN giữa hai firewall, NAT đúng server cần dùng sang một IP ảo. Policy chỉ mở port của ứng dụng đó.</li>\n<li>Ba tháng: DNS chung, quy hoạch lại IP, chọn bên dễ đổi hơn.</li>\n<li>Sau đó: đổi IP theo từng VLAN, gỡ NAT dần.</li>\n</ul>\n"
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
     "html": "<ul>\n<li>Warm site: máy chủ sẵn sàng, dữ liệu sao chép <strong>bất đồng bộ</strong>, trễ dưới 15 phút.</li>\n<li>Dùng dải IP khác ở DR, chuyển người dùng bằng DNS có TTL ngắn. Không kéo Layer 2.</li>\n<li>VPN chi nhánh có sẵn tunnel tới cả hai site.</li>\n<li>AD và DNS chạy sẵn ở DR. Có thêm bản backup không sửa được.</li>\n<li>Diễn tập ít nhất một lần mỗi năm, đo RTO thật.</li>\n</ul>\n"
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
     "html": "<ul>\n<li>Quảng bá /23 qua cả hai ISP. Prepend AS path phía ISP2 để traffic vào ưu tiên ISP1.</li>\n<li>Chiều ra: local preference cao cho ISP1.</li>\n<li>Nhận default route cùng route nội bộ của từng ISP là đủ cho đa số công ty.</li>\n<li>Lọc chiều ra: chỉ dải của mình. Lọc chiều vào: bỏ dải private, bỏ chính dải của mình. Đặt maximum-prefix. Tạo ROA cho RPKI.</li>\n</ul>\n"
    },
    {
     "h": "Đánh đổi cần nói ra",
     "html": "<ul>\n<li>Prepend chỉ là gợi ý. Khách hàng của chính ISP2 vẫn có thể đi vào bằng đường ISP2, vì local preference của họ được xét trước AS path.</li>\n</ul>\n"
    },
    {
     "h": "Câu hỏi xoáy",
     "html": "<ul>\n<li><strong>Muốn chắc chắn hơn prepend thì làm gì?</strong> Quảng bá hai /24 qua ISP1 và /23 qua cả hai. Longest match kéo traffic về ISP1, ISP1 hỏng thì còn /23.</li>\n</ul>\n"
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
