// Dữ liệu hình minh hoạ. Chèn vào bài bằng một dòng riêng trong file .md:  [[hinh:ten-hinh]]
//
// Topo: { title, h: chiều cao (rộng cố định 440), zones?: [{ x, y, w, h, t }],
//   nodes: { id: { x, y: tâm, t: tên, sub?: dòng phụ, i?: tên icon trong ICONS của fig.js (nút là thiết bị thì phải có), k?: 'fw' (nền đậm) | 'cloud' (bo tròn), w?: rộng (mặc định 112), info?: bấm vào thì hiện } },
//   links: { id: { a, b, t?: nhãn, over?: true nếu là tunnel, bend?: độ cong, dx?, dy?: dời nhãn } },
//   views: [{ t: tên kịch bản, steps: [{ t: lời giải thích,
//     flows?: [{ path: 'pc fw1 ov1:fw2 srv', back?: true, kind?: 'ok' | 'bad' | 'probe', t?: nhãn gói }],
//     off?: [nút hoặc link bị hỏng], hot?: [nút cần chú ý], label?: { link: nhãn }, sub?: { nút: dòng phụ } }] }] }
//
// Màn hình vẽ lại: { title, screen: { app, crumb?, menu?, active?, btns?, fields?: [[tên, giá trị]], cols?, rows?, pre? },
//   views: [{ t, screen?, steps: [{ t, hit?: 'menu.1' | 'btn.0' | 'row.2' | 'cell.0.3' | 'field.1' | 'pre' (hoặc mảng), screen?: phần thay đổi }] }] }
const FIGURES = {

'sdwan-underlay': {
  title: 'Overlay chạy trên underlay', h: 470,
  zones: [{ x: 6, y: 112, w: 428, h: 238, t: 'Underlay: đường ISP thật' }],
  nodes: {
    pc: { x: 110, y: 38, i: 'pc', t: 'PC chi nhánh', sub: '10.0.1.20', info: 'PC chỉ biết gửi gói tới gateway là FortiGate. Nó không biết có mấy đường WAN.' },
    web: { x: 330, y: 38, i: 'web', t: 'Web Internet', sub: '192.0.2.80', k: 'cloud', info: 'Đích trên Internet. Traffic tới đây đi thẳng ra underlay, có NAT.' },
    spoke: { x: 110, y: 172, i: 'fw', t: 'FortiGate spoke', sub: 'wan1 và wan2', k: 'fw', w: 132, info: 'Member underlay là cổng wan1, wan2. Member overlay là hai tunnel IPsec chạy trên hai cổng đó.' },
    isp1: { x: 330, y: 172, i: 'cloud', t: 'ISP 1', sub: 'FTTH', k: 'cloud', info: 'Nhà mạng chỉ thấy gói IPsec đi giữa hai IP public, không thấy IP 10.x bên trong.' },
    isp2: { x: 330, y: 278, i: 'cloud', t: 'ISP 2', sub: 'MPLS', k: 'cloud', info: 'Đường thứ hai, độc lập với ISP 1.' },
    hub: { x: 110, y: 400, i: 'fw', t: 'FortiGate hub', sub: 'trụ sở', k: 'fw', w: 132, info: 'Hub nhận tunnel từ mọi spoke. Thường có thêm một loopback làm đích cho health check.' },
    srv: { x: 330, y: 430, i: 'server', t: 'Server nội bộ', sub: '10.1.0.7', info: 'Server ở trụ sở, chỉ tới được qua overlay.' },
  },
  links: {
    lan: { a: 'pc', b: 'spoke' }, w1: { a: 'spoke', b: 'isp1', t: 'wan1', dy: -14 }, w2: { a: 'spoke', b: 'isp2', t: 'wan2', dy: 12, dx: -8 }, net: { a: 'isp1', b: 'web' },
    h1: { a: 'isp1', b: 'hub' }, h2: { a: 'isp2', b: 'hub' }, dc: { a: 'hub', b: 'srv' },
    t1: { a: 'spoke', b: 'hub', over: true, bend: 36, t: 'Tunnel 1', dx: -8 }, t2: { a: 'spoke', b: 'hub', over: true, bend: -8, t: 'Tunnel 2', dx: 28 },
  },
  views: [
    { t: 'Ra Internet', steps: [
      { t: 'PC mở một trang web. Gói tới FortiGate spoke.', flows: [{ path: 'pc spoke', t: 'HTTPS' }], hot: ['spoke'] },
      { t: 'Rule Internet chọn member <b>underlay</b> wan1. Gói được NAT sang IP của wan1 rồi ra thẳng ISP 1, không qua trụ sở. Cách này gọi là DIA.', flows: [{ path: 'pc spoke w1:isp1 web', t: 'HTTPS', kind: 'ok' }] },
    ] },
    { t: 'Vào server trụ sở', steps: [
      { t: 'Nhìn theo <b>overlay</b>: với PC, trụ sở chỉ cách một chặng. Gói vào Tunnel 1 ở spoke và ra ở hub, giữ nguyên IP 10.x.', flows: [{ path: 'pc spoke t1:hub srv', t: '10.0.1.20 → 10.1.0.7', kind: 'ok' }] },
      { t: 'Nhìn theo <b>underlay</b>: cùng gói đó được mã hoá, bọc thêm IP public, rồi đi qua ISP 1 như mọi gói Internet khác.', flows: [{ path: 'spoke w1:isp1 h1:hub', t: 'gói ESP', kind: 'probe' }] },
      { t: 'ISP 1 đứt. Tunnel 1 nằm trên nó nên chết theo.', off: ['isp1', 't1'], hot: ['spoke'] },
      { t: 'SD-WAN chuyển sang Tunnel 2, đi qua ISP 2. PC không phải đổi gì. Vì vậy mỗi underlay nên có một overlay riêng.', off: ['isp1', 't1'], flows: [{ path: 'pc spoke t2:hub srv', t: 'overlay', kind: 'ok' }, { path: 'spoke w2:isp2 h2:hub', t: 'ESP', kind: 'probe' }] },
    ] },
  ],
},

'sdwan-probe': {
  title: 'Health check: ping đo chất lượng từng member', h: 370,
  nodes: {
    fg: { x: 220, y: 40, i: 'fw', t: 'FortiGate', sub: 'gửi ping mỗi 500 ms', k: 'fw', w: 160, info: 'FortiGate tự tạo probe và gửi qua từng member, kể cả member đang không có traffic người dùng.' },
    a: { x: 90, y: 165, i: 'port', t: 'wan1', sub: 'alive', info: 'Member 1. Trạng thái alive hay dead chỉ dựa vào probe có được trả lời không.' },
    b: { x: 350, y: 165, i: 'port', t: 'wan2', sub: 'alive', info: 'Member 2, được đo riêng, không liên quan tới member 1.' },
    srv: { x: 220, y: 325, i: 'server', t: 'Server đo', sub: '198.51.100.53', k: 'cloud', w: 130, info: 'Nên khai hai server, để lỗi của một server không bị hiểu nhầm là lỗi của link.' },
  },
  links: { a1: { a: 'fg', b: 'a' }, b1: { a: 'fg', b: 'b' }, a2: { a: 'a', b: 'srv', t: '20 ms', dx: -30 }, b2: { a: 'b', b: 'srv', t: '35 ms', dx: 30 } },
  views: [
    { t: 'Đo bình thường', steps: [
      { t: 'FortiGate gửi ping tới <b>cùng một server</b> qua <b>từng</b> member. Mỗi member có bộ số đo riêng.', flows: [{ path: 'fg a srv', t: 'ping', kind: 'probe' }, { path: 'fg b srv', t: 'ping', kind: 'probe' }] },
      { t: 'Server trả lời. Thời gian đi và về là <b>latency</b>, độ dao động là <b>jitter</b>, số gói không về là <b>packet loss</b>.', flows: [{ path: 'fg a srv', back: true, t: 'ping', kind: 'ok' }, { path: 'fg b srv', back: true, t: 'ping', kind: 'ok' }] },
      { t: 'Latency và jitter tính trên 30 probe gần nhất, packet loss tính trên 100 probe gần nhất. Vì vậy một gói mất lẻ tẻ không làm số đo nhảy mạnh.', flows: [{ path: 'fg a srv', back: true, t: 'ping', kind: 'ok' }, { path: 'fg b srv', back: true, t: 'ping', kind: 'ok' }], sub: { a: 'loss 0%', b: 'loss 0%' } },
    ] },
    { t: 'Link chậm dần', steps: [
      { t: 'wan1 nghẽn, latency lên 180 ms nhưng probe vẫn về. Member vẫn <b>alive</b>.', flows: [{ path: 'fg a srv', back: true, t: 'ping', kind: 'bad' }, { path: 'fg b srv', back: true, t: 'ping', kind: 'ok' }], label: { a2: '180 ms' } },
      { t: 'SLA target đòi dưới 100 ms, nên wan1 <b>không đạt SLA</b>. Rule Lowest cost (SLA) xếp nó xuống dưới wan2. Rule Manual thì không quan tâm, vẫn dùng wan1.', label: { a2: '180 ms' }, sub: { a: 'alive, trượt SLA', b: 'alive, đạt SLA' }, hot: ['a'], flows: [{ path: 'fg b srv', t: 'traffic', kind: 'ok' }] },
    ] },
    { t: 'Link chết', steps: [
      { t: 'ISP phía sau wan1 hỏng. Ping đi mà không về.', flows: [{ path: 'fg a', t: 'ping', kind: 'bad' }, { path: 'fg b srv', back: true, t: 'ping', kind: 'ok' }], off: ['a2'], label: { a2: 'đứt' } },
      { t: '5 probe liên tiếp không về, mỗi probe cách nhau 500 ms, tức khoảng 2,5 giây. wan1 bị đánh dấu <b>dead</b>.', off: ['a2', 'a'], sub: { a: 'dead' }, label: { a2: 'đứt' }, hot: ['fg'] },
      { t: 'Nếu bật Update Static Route, route qua wan1 bị gỡ. Traffic sang wan2.', off: ['a2', 'a', 'a1'], sub: { a: 'dead' }, label: { a2: 'đứt' }, flows: [{ path: 'fg b srv', t: 'traffic', kind: 'ok' }] },
      { t: 'Probe vẫn được gửi qua wan1. ISP sống lại, đủ 5 lần trả lời liên tiếp thì wan1 về alive.', flows: [{ path: 'fg a srv', back: true, t: 'ping', kind: 'probe' }, { path: 'fg b srv', t: 'traffic', kind: 'ok' }], sub: { a: 'alive' } },
    ] },
  ],
},

'subnet-cung-khac': {
  title: 'Cùng subnet hay khác subnet: máy hỏi MAC của ai?', h: 390,
  nodes: {
    pca: { x: 60, y: 60, i: 'pc', t: 'PC A', sub: '10.0.10.5/24', info: 'Máy đang muốn gửi gói. Trước khi gửi, nó so IP đích với mask của chính nó để biết đích cùng subnet hay không.' },
    sw: { x: 220, y: 60, i: 'switch', t: 'Switch', info: 'Switch Layer 2, chỉ chuyển frame theo MAC. Mọi máy trong hình này cùng VLAN với gateway.' },
    pcb: { x: 380, y: 60, i: 'pc', t: 'PC B', sub: '10.0.10.9/24', info: 'Máy cùng subnet với PC A. PC A gửi tới được thẳng, không cần gateway.' },
    gw: { x: 220, y: 200, i: 'router', t: 'Gateway', sub: '10.0.10.1', info: 'Default gateway của subnet 10.0.10.0/24. Muốn ra khỏi subnet thì gói phải được gửi cho nó.' },
    srv: { x: 220, y: 330, i: 'server', t: 'Server', sub: '10.0.20.7/24', info: 'Server ở subnet khác, nằm sau gateway. PC A chỉ tới được nó qua gateway.' },
  },
  links: { l1: { a: 'pca', b: 'sw' }, l2: { a: 'sw', b: 'pcb' }, l3: { a: 'sw', b: 'gw' }, l4: { a: 'gw', b: 'srv', t: 'subnet 10.0.20.0/24', dx: 80 } },
  views: [
    { t: 'Cùng subnet', steps: [
      { t: 'PC A gửi tới 10.0.10.9. So với mask /24 của mình, đích <b>cùng subnet</b>. Nên PC A ARP hỏi thẳng MAC của 10.0.10.9, không hỏi gateway.', flows: [{ path: 'pca sw pcb', t: 'ARP .9?', kind: 'probe' }] },
      { t: 'PC B trả lời kèm MAC của nó.', flows: [{ path: 'pcb sw pca', t: 'ARP reply', kind: 'ok' }] },
      { t: 'Frame có MAC đích là PC B, đi qua switch tới thẳng PC B. Gateway không tham gia.', flows: [{ path: 'pca sw pcb', t: 'ping .9', kind: 'ok' }] },
    ] },
    { t: 'Khác subnet', steps: [
      { t: 'PC A gửi tới 10.0.20.7. Đích <b>khác subnet</b>, nên PC A không hỏi MAC của 10.0.20.7 mà ARP hỏi MAC của <b>default gateway</b> 10.0.10.1.', flows: [{ path: 'pca sw gw', t: 'ARP .1?', kind: 'probe' }] },
      { t: 'IP đích vẫn là 10.0.20.7 nhưng MAC đích là của gateway. Gateway nhận, tra route, rồi viết lại MAC cho chặng kế tiếp tới server.', flows: [{ path: 'pca sw gw srv', t: 'ping .20.7', kind: 'ok' }] },
    ] },
    { t: 'Lỗi: sai mask', steps: [
      { t: 'PC A bị đặt nhầm mask /16. 10.0.20.7 nằm trong 10.0.0.0/16 nên PC A tưởng đích <b>cùng subnet</b> và ARP hỏi thẳng 10.0.20.7.', sub: { pca: 'mask /16' }, hot: ['pca'], flows: [{ path: 'pca sw', t: 'ARP .20.7?', kind: 'probe' }] },
      { t: 'ARP là broadcast, server ở subnet khác không nghe thấy. Nếu gateway không trả lời hộ thì ping hỏng. Router Cisco mặc định bật <b>proxy ARP</b> nên có thể đáp thay, lúc đó mạng vẫn chạy và lỗi bị che đi.', sub: { pca: 'mask /16' }, hot: ['gw'], flows: [{ path: 'pca sw gw', t: 'ARP mất', kind: 'bad' }] },
      { t: 'Sửa mask về /24. PC A lại hỏi MAC gateway và đi bình thường. Triệu chứng gợi ý: ping gateway được, ping máy khác subnet hỏng thì kiểm mask trước.', flows: [{ path: 'pca sw gw srv', t: 'ping .20.7', kind: 'ok' }] },
    ] },
  ],
},

'switch-arp-mac': {
  title: 'Switch học MAC và ranh giới VLAN', h: 370,
  nodes: {
    pca: { x: 60, y: 60, i: 'pc', t: 'PC A', sub: 'V10 10.0.10.5', info: 'MAC của PC A tạm gọi là A. Nằm VLAN 10. Máy này đang hỏi ARP.' },
    pcb: { x: 380, y: 60, i: 'pc', t: 'PC B', sub: 'V10 10.0.10.9', info: 'MAC là B, VLAN 10. Là máy mà PC A muốn gặp.' },
    pcc: { x: 60, y: 300, i: 'pc', t: 'PC C', sub: 'V10 10.0.10.8', info: 'MAC là C, VLAN 10. Chỉ là máy đứng cạnh, thấy broadcast nhưng không liên quan.' },
    pcd: { x: 380, y: 300, i: 'pc', t: 'PC D', sub: 'V20 10.0.10.30', info: 'Nằm VLAN 20, nhưng IP lại cùng dải 10.0.10.0/24 với PC A. Đây là chỗ cấu hình nhầm trong kịch bản lỗi.' },
    sw: { x: 220, y: 180, w: 140, i: 'switch', t: 'Switch', sub: 'MAC table: trống', info: 'Switch học MAC nguồn của từng frame vào bảng MAC. Đích chưa biết hoặc là broadcast thì flood ra mọi port cùng VLAN.' },
  },
  links: { a: { a: 'pca', b: 'sw' }, b: { a: 'pcb', b: 'sw' }, c: { a: 'pcc', b: 'sw' }, d: { a: 'pcd', b: 'sw' } },
  views: [
    { t: 'Học MAC', steps: [
      { t: 'PC A muốn biết MAC của 10.0.10.9 nên gửi ARP <b>broadcast</b>. Switch đọc MAC nguồn A và ghi vào bảng: A ở port này.', sub: { sw: 'MAC table: A' }, flows: [{ path: 'pca sw', t: 'ARP?', kind: 'probe' }] },
      { t: 'MAC đích là broadcast, bảng MAC không có gì để chọn, nên switch <b>flood</b> ra mọi port cùng VLAN 10, trừ port vào. PC D ở VLAN 20 không nhận được.', sub: { sw: 'MAC table: A' }, flows: [{ path: 'pca sw pcb', t: 'ARP?', kind: 'probe' }, { path: 'pca sw pcc', kind: 'probe' }] },
      { t: 'Chỉ PC B thấy IP của mình và trả lời <b>unicast</b> cho A. Switch học thêm MAC B và port của B.', sub: { sw: 'MAC table: A, B' }, flows: [{ path: 'pcb sw pca', t: 'reply', kind: 'ok' }] },
      { t: 'Giờ A gửi dữ liệu tới MAC của B. Switch tra bảng, chỉ đẩy ra đúng port của B. PC C không thấy gì.', sub: { sw: 'MAC table: A, B' }, flows: [{ path: 'pca sw pcb', t: 'unicast', kind: 'ok' }] },
    ] },
    { t: 'Lỗi: khác VLAN', steps: [
      { t: 'PC D được đặt IP 10.0.10.30 nhưng cắm vào VLAN 20. PC A ping 10.0.10.30: cùng subnet nên PC A ARP broadcast như bình thường. Switch chỉ flood trong VLAN 10.', hot: ['pcd'], flows: [{ path: 'pca sw pcb', t: 'ARP .30?', kind: 'probe' }, { path: 'pca sw pcc', kind: 'probe' }] },
      { t: 'Broadcast không qua được VLAN 20. PC D không nghe thấy nên không bao giờ trả lời. PC A báo không tới được, dù hai máy cắm chung một switch.', off: ['d'], hot: ['sw'], flows: [{ path: 'pca sw', t: 'ARP .30?', kind: 'bad' }] },
      { t: 'Sửa: đưa PC D vào VLAN 10. Hoặc để PC D ở VLAN 20 với subnet riêng, rồi cho thiết bị Layer 3 định tuyến giữa hai VLAN.', hot: ['pcd'] },
    ] },
  ],
},

'switch-stp': {
  title: 'STP: ba switch nối tam giác', h: 440,
  nodes: {
    swa: { x: 220, y: 55, i: 'switch', t: 'Switch A', sub: 'MAC thấp nhất', info: 'Priority mặc định bằng nhau nên MAC thấp nhất thắng. Switch này sẽ thành root bridge.' },
    swb: { x: 70, y: 230, i: 'switch', t: 'Switch B', sub: 'MAC giữa', info: 'Nối với A, với C và với PC. Có hai đường tới A: trực tiếp và qua C.' },
    swc: { x: 370, y: 230, i: 'switch', t: 'Switch C', sub: 'MAC cao nhất', info: 'Bridge ID cao nhất trong ba cái, nên khi phải chọn bên chặn trên link B-C thì C là bên bị chặn.' },
    pc: { x: 70, y: 370, i: 'pc', t: 'PC', sub: '10.0.10.5', info: 'Máy cắm vào switch B, dùng để phát ra một broadcast.' },
  },
  links: { ab: { a: 'swa', b: 'swb' }, ac: { a: 'swa', b: 'swc' }, bc: { a: 'swb', b: 'swc' }, pb: { a: 'pc', b: 'swb' } },
  views: [
    { t: 'Không có STP: loop', steps: [
      { t: 'PC gửi một broadcast, ví dụ ARP. Switch B flood ra mọi port, gồm cả hai dây tới A và C.', flows: [{ path: 'pc swb ab:swa', t: 'broadcast', kind: 'probe' }, { path: 'pc swb bc:swc', kind: 'probe' }] },
      { t: 'A và C lại flood tiếp ra các port còn lại. Hai bản chạy ngược chiều nhau quanh vòng. Mỗi lần qua một switch, nó lại bị đẩy thêm ra mọi port máy.', flows: [{ path: 'swb ab:swa ac:swc bc:swb', t: 'vòng 1', kind: 'bad' }, { path: 'swb bc:swc ac:swa ab:swb', t: 'vòng 2', kind: 'bad' }] },
      { t: 'Frame Ethernet không có TTL nên không gì dừng được vòng này. Broadcast mới cứ dồn thêm vào. Rất nhanh, link đầy, CPU switch kịch trần, bảng MAC nhảy loạn. Cả VLAN mất mạng.', hot: ['swa', 'swb', 'swc'], flows: [{ path: 'swb ab:swa ac:swc bc:swb', kind: 'bad' }, { path: 'swb bc:swc ac:swa ab:swb', kind: 'bad' }] },
    ] },
    { t: 'Có STP: chặn một port', steps: [
      { t: 'STP bầu <b>root bridge</b>: switch có bridge ID thấp nhất. Priority mặc định bằng nhau nên MAC thấp nhất thắng, ở đây là A. Ngoài đời nên tự đặt priority cho core.', sub: { swa: 'root' }, hot: ['swa'] },
      { t: 'B và C đều đi thẳng lên A. Link B-C là dư nên một đầu bị <b>block</b>. Trên link này B có bridge ID thấp hơn nên giữ port, C là bên bị chặn.', sub: { swa: 'root', swc: 'một port block' }, off: ['bc'], label: { bc: 'block' }, hot: ['swc'] },
      { t: 'Không còn vòng. Broadcast từ PC đi B sang A rồi sang C, mỗi switch nhận đúng một bản.', sub: { swa: 'root', swc: 'một port block' }, off: ['bc'], label: { bc: 'block' }, flows: [{ path: 'pc swb ab:swa ac:swc', t: 'broadcast', kind: 'ok' }] },
    ] },
    { t: 'Link đứt, port mở', steps: [
      { t: 'Dây B-A bị rút, B mất đường lên root. Link B-C vẫn còn, nhưng C đang chặn đầu của nó.', sub: { swc: 'một port block' }, off: ['ab', 'bc'], label: { bc: 'block' }, hot: ['swb'] },
      { t: 'STP tính lại. C thấy mình là đường duy nhất cho B lên root, nên mở port. STP cổ điển mất khoảng 30 đến 50 giây, RSTP cấu hình đúng thì thường dưới 1 giây. Trong lúc đó B mất mạng.', off: ['ab'], label: { bc: 'mở' }, hot: ['swc'] },
      { t: 'Xong: traffic của PC đi B, C rồi A. Dài hơn một chặng nhưng mạng vẫn thông.', off: ['ab'], label: { bc: 'mở' }, flows: [{ path: 'pc swb bc:swc ac:swa', t: 'dữ liệu', kind: 'ok' }] },
    ] },
  ],
},

'route-longest-match': {
  title: 'Route nào thắng: dài nhất, không phải AD thấp nhất', h: 360,
  nodes: {
    pc: { x: 220, y: 40, i: 'pc', t: 'PC', sub: '10.0.0.5', info: 'Máy gửi gói. Chỉ biết gửi cho R1.' },
    r: { x: 220, y: 170, i: 'router', t: 'R1', sub: 'bảng route', info: 'Có ba route: 10.1.1.0/24 học từ OSPF, 10.1.0.0/16 và 0.0.0.0/0 là static. Khi chuyển gói nó chọn prefix dài nhất còn khớp.' },
    r2: { x: 60, y: 310, i: 'router', t: 'R2', sub: 'OSPF AD 110', info: 'Next-hop của route 10.1.1.0/24 học từ OSPF. Mạng 10.1.1.0/24 nằm sau router này.' },
    r3: { x: 220, y: 310, i: 'router', t: 'R3', sub: 'static AD 1', info: 'Next-hop của static 10.1.0.0/16. Nó biết các mạng 10.1.x khác nhưng không biết 10.1.1.0/24.' },
    isp: { x: 380, y: 310, i: 'cloud', t: 'ISP', sub: 'static AD 1', k: 'cloud', info: 'Next-hop của default route 0.0.0.0/0, nhận mọi gói không có route cụ thể hơn.' },
  },
  links: { up: { a: 'pc', b: 'r' }, l2: { a: 'r', b: 'r2', t: '10.1.1.0/24' }, l3: { a: 'r', b: 'r3', t: '10.1.0.0/16' }, l4: { a: 'r', b: 'isp', t: '0.0.0.0/0' } },
  views: [
    { t: 'Đích 10.1.1.9', steps: [
      { t: 'Cả ba route đều khớp 10.1.1.9: /24, /16 và /0. Router chọn dòng có prefix <b>dài nhất</b>, tức /24 qua R2.', hot: ['r'], flows: [{ path: 'pc r', t: 'đến 10.1.1.9', kind: 'probe' }] },
      { t: 'Static /16 có AD thấp hơn (1 so với 110) nhưng AD chỉ so giữa các route cùng prefix. Khác prefix thì dài nhất thắng. Gói đi R2.', flows: [{ path: 'pc r r2', t: 'đến 10.1.1.9', kind: 'ok' }] },
    ] },
    { t: 'Đích khác', steps: [
      { t: '10.1.5.9 không nằm trong 10.1.1.0/24. Còn /16 và /0 khớp. Dài nhất là /16 nên gói đi R3.', flows: [{ path: 'pc r r3', t: 'đến 10.1.5.9', kind: 'ok' }] },
      { t: 'Đích 198.51.100.8 chỉ khớp 0.0.0.0/0. Default route là dòng cuối cùng, chỉ dùng khi không còn route cụ thể nào hơn.', flows: [{ path: 'pc r isp', t: 'đến 198.51.100.8', kind: 'ok' }] },
    ] },
    { t: 'Lỗi: R2 chết', steps: [
      { t: 'R2 chết, adjacency OSPF mất, route 10.1.1.0/24 biến khỏi bảng. Static /16 qua R3 vẫn còn.', off: ['r2'], label: { l2: 'mất' }, hot: ['r'] },
      { t: 'Gói tới 10.1.1.9 giờ chỉ khớp /16 và /0, dài nhất là /16 nên đi R3. Giả sử R3 không có đường tới mạng đó, nó bỏ gói. Route rộng che mất lỗi.', off: ['r2'], label: { l2: 'mất' }, hot: ['r3'], flows: [{ path: 'pc r r3', t: 'đến 10.1.1.9', kind: 'bad' }] },
      { t: 'Cách soi: <b>show ip route 10.1.1.9</b> (FortiGate: get router info routing-table details 10.1.1.9) cho biết route nào đang thắng cho đúng IP đó.', off: ['r2'], label: { l2: 'mất' }, hot: ['r'] },
    ] },
  ],
},

'route-floating': {
  title: 'Floating static: route dự phòng', h: 400,
  nodes: {
    pc: { x: 60, y: 60, i: 'pc', t: 'PC', sub: '10.0.0.5', info: 'Máy trong LAN, đi ra Internet qua router.' },
    r: { x: 220, y: 60, i: 'router', t: 'Router', sub: '2 default route', info: 'Có hai default route: qua ISP1 với AD 1 và qua ISP2 với AD 250. Chỉ route AD thấp hơn nằm trong bảng.' },
    isp1: { x: 70, y: 220, i: 'cloud', t: 'ISP1', sub: '203.0.113.1', k: 'cloud', info: 'Đường chính. Next-hop 203.0.113.1.' },
    isp2: { x: 370, y: 220, i: 'cloud', t: 'ISP2', sub: '198.51.100.1', k: 'cloud', info: 'Đường dự phòng. Next-hop 198.51.100.1.' },
    web: { x: 220, y: 350, i: 'web', t: 'Internet', k: 'cloud', info: 'Đích trên Internet, tới được qua cả hai ISP.' },
  },
  links: { lan: { a: 'pc', b: 'r' }, r1: { a: 'r', b: 'isp1', t: 'chính, AD 1', dy: 14 }, r2: { a: 'r', b: 'isp2', t: 'dự phòng, AD 250', dy: 14 }, i1: { a: 'isp1', b: 'web' }, i2: { a: 'isp2', b: 'web' } },
  views: [
    { t: 'Bình thường', steps: [
      { t: 'Bảng route chỉ có route chính, AD 1. Route AD 250 vẫn trong cấu hình nhưng <b>chưa vào bảng</b>, vì cùng prefix 0.0.0.0/0 mà AD cao hơn.', hot: ['r'], flows: [{ path: 'pc r r1:isp1 i1:web', t: 'ra web', kind: 'ok' }] },
      { t: 'Muốn thấy cả route đang chờ: trên FortiGate dùng <b>get router info routing-table database</b>. Bảng route thường chỉ thấy route thắng.', hot: ['r'] },
    ] },
    { t: 'Đường chính đứt rõ', steps: [
      { t: 'Cáp tới ISP1 bị rút, interface down. Route chính mất vì next-hop không còn đi tới được.', off: ['r1'], hot: ['r'] },
      { t: 'Không còn route AD 1 nên route AD 250 vào bảng và thay thế. Gói đi ISP2.', off: ['r1'], flows: [{ path: 'pc r r2:isp2 i2:web', t: 'ra web', kind: 'ok' }] },
    ] },
    { t: 'Lỗi: hỏng ở phía xa', steps: [
      { t: 'Cáp vẫn cắm, interface vẫn up, nhưng ISP1 hỏng phía sau. Router không biết nên route chính vẫn nằm trong bảng, gói vẫn gửi vào đó.', off: ['isp1'], hot: ['isp1'], flows: [{ path: 'pc r r1:isp1', t: 'gói mất', kind: 'bad' }] },
      { t: 'Floating static không chuyển vì route chính vẫn hợp lệ. User mất Internet mà router vẫn thấy mọi thứ bình thường.', off: ['isp1'], hot: ['r'] },
      { t: 'Thêm <b>IP SLA kèm track</b> (Cisco) hoặc <b>link-monitor</b> (FortiGate): router tự ping qua ISP1 để biết đường còn sống không.', off: ['isp1'], flows: [{ path: 'r r1:isp1', t: 'ping', kind: 'bad' }] },
      { t: 'Ping không về, route chính bị gỡ khỏi bảng, route AD 250 vào thay. Traffic sang ISP2.', off: ['isp1', 'r1'], flows: [{ path: 'pc r r2:isp2 i2:web', t: 'ra web', kind: 'ok' }] },
    ] },
  ],
},

'ospf-area': {
  title: 'OSPF: area 0, area 1 và ABR', h: 410,
  zones: [{ x: 6, y: 10, w: 428, h: 120, t: 'Area 1' }, { x: 6, y: 150, w: 428, h: 250, t: 'Area 0 (backbone)' }],
  nodes: {
    r1: { x: 220, y: 70, i: 'router', t: 'R1', sub: 'LAN 10.1.1.0/24', info: 'Router nội bộ của area 1. Có mạng LAN 10.1.1.0/24, quảng bá bằng LSA Type 1.' },
    abr: { x: 220, y: 215, i: 'router', t: 'ABR', sub: 'area 0 và 1', info: 'Có interface ở cả hai area. Nó biến route của area 1 thành LSA Type 3 để đưa vào area 0.' },
    r3: { x: 70, y: 330, i: 'router', t: 'R3', sub: 'area 0', info: 'Router nội bộ của area 0. Nối với ABR và R4.' },
    r4: { x: 370, y: 330, i: 'router', t: 'R4', sub: 'area 0', info: 'Router nội bộ của area 0. Có hai đường tới ABR: trực tiếp và qua R3.' },
  },
  links: { l1: { a: 'r1', b: 'abr' }, l2: { a: 'abr', b: 'r3' }, l3: { a: 'abr', b: 'r4' }, l4: { a: 'r3', b: 'r4' } },
  views: [
    { t: 'LSA lan đi', steps: [
      { t: 'R1 tạo LSA Type 1 mô tả mạng 10.1.1.0/24 và gửi cho ABR. LSA này chỉ đi trong <b>area 1</b>, không ra khỏi area.', flows: [{ path: 'r1 abr', t: 'LSA 1', kind: 'probe' }] },
      { t: 'ABR không chuyển Type 1 đi tiếp. Nó tạo <b>LSA Type 3</b> báo "10.1.1.0/24 tới được qua tôi" và đưa vào area 0.', flows: [{ path: 'abr r3', t: 'LSA 3', kind: 'probe' }, { path: 'abr r4', kind: 'probe' }] },
      { t: 'R3, R4 chạy SPF và có route 10.1.1.0/24 loại <b>inter-area</b>. Gói từ R4 tới mạng đó đi qua ABR vào area 1.', flows: [{ path: 'r4 abr r1', t: 'dữ liệu', kind: 'ok' }] },
    ] },
    { t: 'Link đứt, tính lại', steps: [
      { t: 'Bình thường R4 tới 10.1.1.0/24 qua ABR rồi R1, đường ngắn nhất.', flows: [{ path: 'r4 abr r1', t: 'dữ liệu', kind: 'ok' }] },
      { t: 'Link ABR-R4 đứt. Hai đầu mất neighbor và flood LSA mới. Mọi router trong area 0 chạy lại SPF. Link chỉ chết lặng thì phải chờ dead timer, thường 40 giây.', off: ['l3'], flows: [{ path: 'r4 r3', t: 'LSA', kind: 'probe' }, { path: 'abr r3', kind: 'probe' }] },
      { t: 'SPF ra đường mới: R4, R3, ABR, R1. Dài hơn, cost cao hơn nhưng vẫn tới được.', off: ['l3'], flows: [{ path: 'r4 r3 abr r1', t: 'dữ liệu', kind: 'ok' }] },
    ] },
    { t: 'Lỗi neighbor: lệch MTU', steps: [
      { t: 'ABR và R3 bị lệch MTU: ABR đặt MTU lớn hơn. Gói hello rất nhỏ nên qua được cả hai chiều, hai bên thấy nhau.', flows: [{ path: 'abr r3', back: true, t: 'hello', kind: 'ok' }] },
      { t: 'Gói DBD có ghi MTU của bên gửi. R3 thấy số đó lớn hơn MTU của mình nên từ chối. Neighbor kẹt ở <b>EXSTART</b>, không lên Full.', sub: { r3: 'EXSTART' }, hot: ['r3'], flows: [{ path: 'abr r3', t: 'DBD', kind: 'bad' }] },
      { t: 'ABR và R3 không đồng bộ LSDB qua link này nên nó không dùng được. R3 vẫn học route qua R4, mạng vẫn chạy nhưng đường dự phòng đã mất. Kiểm tra bằng <b>show ip ospf neighbor</b>.', sub: { r3: 'EXSTART' }, off: ['l2'], flows: [{ path: 'r3 r4 abr r1', t: 'dữ liệu', kind: 'ok' }] },
    ] },
  ],
},

'bgp-as': {
  title: 'BGP: chọn đường ra qua hai ISP', h: 410,
  nodes: {
    edge: { x: 220, y: 70, i: 'router', t: 'Edge router', sub: 'AS 64510', info: 'Router biên của mạng mình, chạy eBGP với cả hai ISP. Tự chọn đường ra theo thuộc tính BGP.' },
    isp1: { x: 70, y: 220, i: 'cloud', t: 'ISP1', sub: 'AS 64496', k: 'cloud', info: 'Nhà mạng thứ nhất. Nối thẳng tới AS 64500.' },
    isp2: { x: 370, y: 220, i: 'cloud', t: 'ISP2', sub: 'AS 64497', k: 'cloud', info: 'Nhà mạng thứ hai. Tới AS 64500 phải đi qua thêm AS 64499.' },
    dst: { x: 220, y: 350, i: 'web', t: 'Dịch vụ Y', sub: 'AS 64500', k: 'cloud', info: 'Đích có prefix 192.0.2.0/24. Là nơi cả hai đường kết thúc.' },
  },
  links: { e1: { a: 'edge', b: 'isp1', t: 'eBGP', dy: 14 }, e2: { a: 'edge', b: 'isp2', t: 'eBGP', dy: 14 }, d1: { a: 'isp1', b: 'dst' }, d2: { a: 'isp2', b: 'dst' } },
  views: [
    { t: 'AS path ngắn thắng', steps: [
      { t: 'Edge nhận hai route tới 192.0.2.0/24. Qua ISP1 có AS path <b>64496 64500</b> (2 AS). Qua ISP2 là <b>64497 64499 64500</b> (3 AS).', label: { d1: 'trực tiếp', d2: 'thêm AS 64499' }, hot: ['edge'] },
      { t: 'Weight và local preference hai bên đều mặc định, nên BGP xét tiếp tới AS path. Ngắn hơn thắng: đi ISP1.', label: { d1: 'trực tiếp', d2: 'thêm AS 64499' }, flows: [{ path: 'edge isp1 dst', t: 'best', kind: 'ok' }] },
    ] },
    { t: 'Local preference thắng', steps: [
      { t: 'Muốn ra Internet qua ISP2 (rẻ hơn). Đặt local preference <b>200</b> cho route nhận từ ISP2, ISP1 giữ mặc định 100.', label: { e1: 'LP 100', e2: 'LP 200' }, hot: ['edge'] },
      { t: 'Local preference được xét <b>trước</b> AS path, nên route qua ISP2 thắng dù AS path dài hơn. Thuộc tính này chia sẻ trong cả AS qua iBGP.', label: { e1: 'LP 100', e2: 'LP 200' }, flows: [{ path: 'edge isp2 dst', t: 'best', kind: 'ok' }] },
      { t: 'Cách này chỉ lái traffic <b>đi ra</b>. Traffic đi vào do bên kia quyết, mình chỉ gợi ý bằng AS path prepend, MED hay community.', hot: ['edge'] },
    ] },
    { t: 'Lỗi: thành transit', steps: [
      { t: 'Edge nối cả hai ISP mà chưa lọc chiều ra. Route học từ ISP1 bị quảng bá tiếp sang ISP2.', hot: ['edge'], flows: [{ path: 'isp1 edge', t: 'route ISP1', kind: 'probe' }, { path: 'edge isp2', t: 'quảng bá', kind: 'probe' }] },
      { t: 'ISP2 giờ thấy một đường tới ISP1 qua mạng mình và đẩy traffic qua. Băng thông của công ty bị người khác dùng, có thể nghẽn, mình không được lợi gì.', hot: ['edge'], flows: [{ path: 'isp2 edge isp1', t: 'traffic của ISP2', kind: 'bad' }] },
      { t: 'Sửa: chỉ quảng bá ra dải của mình bằng prefix-list hoặc route-map chiều out, ví dụ 203.0.113.0/24.', flows: [{ path: 'edge isp1', t: '203.0.113.0/24', kind: 'ok' }, { path: 'edge isp2', t: '203.0.113.0/24', kind: 'ok' }] },
    ] },
  ],
},

'acl-chieu-ve': {
  title: 'ACL stateless: gói đi qua, gói về thì sao?', h: 230,
  nodes: {
    pc: { x: 60, y: 110, i: 'pc', t: 'PC', sub: '10.0.10.20', info: 'Máy trong LAN, mở kết nối TCP ra web.' },
    r: { x: 220, y: 110, i: 'router', t: 'Router', sub: 'ACL cổng ngoài', info: 'Có một ACL gắn chiều in ở cổng nối ra ngoài. ACL này không nhớ session.' },
    web: { x: 380, y: 110, i: 'web', t: 'Web', sub: '198.51.100.10', k: 'cloud', info: 'Server trên Internet. Trả lời mọi kết nối tới nó.' },
  },
  links: { l1: { a: 'pc', b: 'r' }, l2: { a: 'r', b: 'web', t: 'cổng ngoài', dy: -48 } },
  views: [
    { t: 'Gói đi qua', steps: [
      { t: 'PC mở kết nối tới web. Gói SYN đi ra cổng ngoài. ACL gắn chiều <b>in</b> nên không xét gói đi ra.', flows: [{ path: 'pc r web', t: 'SYN', kind: 'ok' }] },
      { t: 'Web trả lời SYN-ACK. Gói này đi <b>vào</b> cổng ngoài nên ACL in sẽ xét nó.', hot: ['r'], flows: [{ path: 'web r', kind: 'probe' }] },
    ] },
    { t: 'Lỗi: chiều về bị chặn', steps: [
      { t: 'ACL in ở cổng ngoài chỉ cho vài thứ, không có dòng nào cho TCP trả về. Gói SYN của PC vẫn đi ra bình thường.', flows: [{ path: 'pc r web', t: 'SYN', kind: 'ok' }] },
      { t: 'SYN-ACK trở về bị coi là gói mới từ ngoài vào, không khớp dòng nào nên rơi vào implicit deny. ACL không nhớ PC vừa gửi SYN. PC chờ rồi báo timeout.', hot: ['r'], flows: [{ path: 'web r', kind: 'bad' }] },
    ] },
    { t: 'Cho chiều về qua', steps: [
      { t: 'Thêm dòng <b>permit tcp any any established</b>. Dòng này khớp gói có cờ ACK hoặc RST, tức mọi gói trả lời của kết nối đã mở. SYN-ACK có cờ ACK nên qua được.', flows: [{ path: 'web r pc', t: 'SYN-ACK', kind: 'ok' }] },
      { t: 'Đây vẫn chưa phải stateful: gói tự đặt cờ ACK từ ngoài cũng lọt. FortiGate theo dõi session, chỉ cần policy chiều đi, chiều về tự đi theo session đó.', hot: ['r'] },
    ] },
  ],
},

'nat-pat': {
  title: 'PAT: nhiều PC chung một IP public', h: 345,
  nodes: {
    pc1: { x: 60, y: 50, i: 'pc', t: 'PC 1', sub: '10.0.1.20', info: 'Máy trong LAN, mở web tới 198.51.100.10.' },
    pc2: { x: 60, y: 165, i: 'pc', t: 'PC 2', sub: '10.0.1.21', info: 'Cũng mở web, tình cờ chọn trùng source port với PC 1.' },
    pc3: { x: 60, y: 280, i: 'pc', t: 'PC 3', sub: '10.0.1.22', info: 'Dùng cho kịch bản bảng PAT hết hạn.' },
    fw: { x: 220, y: 165, i: 'fw', t: 'FortiGate', sub: 'PAT 203.0.113.2', k: 'fw', info: 'Bật NAT trên policy, dùng IP của cổng ra. Mỗi session được gán một source port ở phía public và ghi vào bảng dịch.' },
    web: { x: 380, y: 165, i: 'web', t: 'Web', sub: '198.51.100.10', k: 'cloud', info: 'Server trên Internet. Chỉ thấy IP public 203.0.113.2, không biết có bao nhiêu PC phía sau.' },
  },
  links: { n1: { a: 'pc1', b: 'fw' }, n2: { a: 'pc2', b: 'fw' }, n3: { a: 'pc3', b: 'fw' }, out: { a: 'fw', b: 'web', dy: -48 } },
  views: [
    { t: 'Đi ra và về', steps: [
      { t: 'PC 1 và PC 2 cùng mở web, tình cờ cùng chọn source port 51000. Trong LAN không sao vì IP khác nhau.', flows: [{ path: 'pc1 fw', t: ':51000', kind: 'probe' }, { path: 'pc2 fw', t: ':51000', kind: 'probe' }] },
      { t: 'Firewall đổi nguồn cả hai thành 203.0.113.2. Giữ port 51000 thì hai gói trùng nhau, nên PAT cấp port khác cho mỗi session và ghi bảng: .20 ↔ 40001, .21 ↔ 40002.', label: { out: 'port 40001, 40002' }, flows: [{ path: 'pc1 fw out:web', kind: 'ok' }, { path: 'pc2 fw out:web', kind: 'ok' }] },
      { t: 'Web trả lời tới 203.0.113.2 port 40002. Firewall tra bảng, thấy dòng của PC 2, đổi đích về 10.0.1.21 port 51000 rồi đưa vào LAN.', label: { out: 'về port 40002' }, flows: [{ path: 'web fw pc2', kind: 'ok' }] },
    ] },
    { t: 'Lỗi: dòng bảng hết hạn', steps: [
      { t: 'PC 3 mở kết nối, bảng có dòng .22 ↔ 40003. Rồi kết nối im lặng quá lâu, vượt thời gian chờ, firewall xoá dòng đó.', flows: [{ path: 'pc3 fw out:web', kind: 'ok' }] },
      { t: 'Web mới trả lời, gói tới 203.0.113.2 port 40003 nhưng bảng không còn dòng. Firewall không biết giao cho PC nào nên bỏ gói. Từ ngoài không tự vào LAN được cũng vì lý do này.', sub: { fw: 'bảng: trống' }, label: { out: 'về port 40003' }, hot: ['fw'], flows: [{ path: 'web fw', kind: 'bad' }] },
    ] },
  ],
},

'nat-hairpin': {
  title: 'Hairpin NAT: nội bộ gọi IP public của server nội bộ', h: 270,
  nodes: {
    fw: { x: 220, y: 55, i: 'fw', t: 'FortiGate', sub: 'gw 172.16.1.1', k: 'fw', info: 'Gateway của LAN. Có VIP: 203.0.113.2 được DNAT thành 172.16.1.10.' },
    sw: { x: 220, y: 195, i: 'switch', t: 'Switch', info: 'Nối PC, server và firewall trong cùng subnet 172.16.1.0/24.' },
    pc: { x: 60, y: 195, i: 'pc', t: 'PC', sub: '172.16.1.50', info: 'Client trong LAN. DNS công cộng trả cho nó IP public của web server.' },
    srv: { x: 380, y: 195, i: 'server', t: 'Web server', sub: '172.16.1.10', info: 'Server nội bộ cùng subnet với PC. Trả lời thẳng nếu thấy nguồn cùng subnet.' },
  },
  links: { lp: { a: 'pc', b: 'sw' }, ls: { a: 'sw', b: 'srv' }, lf: { a: 'sw', b: 'fw' } },
  views: [
    { t: 'Lỗi: chỉ có DNAT', steps: [
      { t: 'PC mở web theo tên, DNS trả 203.0.113.2. Đích không cùng subnet nên PC gửi cho gateway, tức FortiGate.', flows: [{ path: 'pc sw fw', t: 'đến VIP', kind: 'probe' }] },
      { t: 'FortiGate áp VIP: đổi đích 203.0.113.2 thành 172.16.1.10, giữ nguyên nguồn 172.16.1.50, rồi đưa gói lại vào LAN.', flows: [{ path: 'fw sw srv', t: 'DNAT', kind: 'ok' }] },
      { t: 'Server thấy nguồn 172.16.1.50 cùng subnet nên trả lời <b>thẳng</b> cho PC, không qua firewall. PC đang chờ gói từ 203.0.113.2, thấy nguồn lạ nên bỏ. Kết nối treo.', hot: ['pc'], flows: [{ path: 'srv sw pc', t: 'src .10', kind: 'bad' }] },
    ] },
    { t: 'Sửa bằng SNAT', steps: [
      { t: 'Thêm SNAT cho đúng luồng này: nguồn từ LAN, đích là VIP. Firewall đổi nguồn thành IP của chính nó, 172.16.1.1.', flows: [{ path: 'pc sw fw', t: 'đến VIP', kind: 'probe' }] },
      { t: 'FortiGate vừa DNAT vừa SNAT: gói tới server có đích .10 và nguồn .1. Đổi lại server mất IP thật của client trong log.', flows: [{ path: 'fw sw srv', t: 'DNAT + SNAT', kind: 'ok' }] },
      { t: 'Server trả lời cho .1, tức là firewall. Firewall dịch ngược cả hai chiều rồi gửi PC với nguồn 203.0.113.2, đúng thứ PC chờ.', flows: [{ path: 'srv sw fw sw pc', t: 'về .1', kind: 'ok' }] },
      { t: 'Cách gọn hơn: <b>split DNS</b>. DNS nội bộ trả luôn 172.16.1.10 cho tên này, PC đi thẳng tới server, không cần hairpin.', flows: [{ path: 'pc sw srv', t: 'split DNS', kind: 'ok' }] },
    ] },
  ],
},

'pbr-hai-wan': {
  title: 'PBR: đẩy một nhóm PC ra WAN2', h: 360,
  nodes: {
    pca: { x: 60, y: 50, i: 'pc', t: 'PC kế toán', sub: '10.0.1.20', info: 'Thuộc nhóm 10.0.1.0/24, nhóm được PBR đẩy ra wan2.' },
    pcb: { x: 60, y: 170, i: 'pc', t: 'PC khác', sub: '10.0.2.30', info: 'Không thuộc nhóm PBR, đi theo routing table như bình thường.' },
    srv: { x: 60, y: 300, i: 'server', t: 'File server', sub: '10.0.20.5', info: 'Server nội bộ. Kế toán phải vào được nó qua mạng nội bộ, không qua ISP.' },
    fw: { x: 220, y: 175, i: 'fw', t: 'FortiGate', sub: 'policy route', k: 'fw', info: 'Có policy route: nguồn 10.0.1.0/24 đi gateway 198.51.100.1 qua wan2. Policy route được xét trước routing table.' },
    isp1: { x: 380, y: 70, i: 'cloud', t: 'ISP1', sub: '203.0.113.1', k: 'cloud', info: 'Đường mặc định theo routing table, nối wan1.' },
    isp2: { x: 380, y: 280, i: 'cloud', t: 'ISP2', sub: '198.51.100.1', k: 'cloud', info: 'Đường của nhóm kế toán, nối wan2. Không có route tới địa chỉ private của mình.' },
  },
  links: { la: { a: 'pca', b: 'fw' }, lb: { a: 'pcb', b: 'fw' }, ls: { a: 'srv', b: 'fw' }, w1: { a: 'fw', b: 'isp1', t: 'wan1', dx: 8 }, w2: { a: 'fw', b: 'isp2', t: 'wan2', dx: 8 } },
  views: [
    { t: 'PBR theo nhóm', steps: [
      { t: 'Policy route: nguồn 10.0.1.0/24 thì ra wan2. PC kế toán khớp nên gói bỏ qua bảng route và đi ISP2.', hot: ['fw'], flows: [{ path: 'pca fw w2:isp2', t: 'Internet', kind: 'ok' }] },
      { t: 'PC khác không khớp policy route nào. FortiGate tra routing table như thường và đi wan1.', flows: [{ path: 'pcb fw w1:isp1', t: 'Internet', kind: 'ok' }] },
    ] },
    { t: 'Lỗi: nội bộ cũng ra WAN2', steps: [
      { t: 'Kế toán mở file server 10.0.20.5. Policy route chỉ ghi nguồn, không ghi đích, nên khớp luôn gói này và đẩy ra wan2.', hot: ['fw'], flows: [{ path: 'pca fw w2:isp2', t: 'tới server', kind: 'bad' }] },
      { t: 'ISP2 không có đường tới địa chỉ private 10.0.20.5 nên bỏ gói. Kế toán mất file server, còn Internet vẫn chạy bình thường nên khó đoán ra nguyên nhân.', hot: ['isp2'], flows: [{ path: 'pca fw w2:isp2', t: 'tới server', kind: 'bad' }] },
      { t: 'Sửa: thêm policy route <b>đặt trên cùng</b>: đích 10.0.0.0/8, action Stop policy routing (CLI là deny). Gói nội bộ quay về routing table và tới được server.', sub: { fw: 'có dòng loại trừ' }, flows: [{ path: 'pca fw srv', t: 'nội bộ', kind: 'ok' }] },
      { t: 'Policy route cũ vẫn còn bên dưới: kế toán ra Internet vẫn đi wan2. Policy route xét từ trên xuống nên thứ tự dòng rất quan trọng.', sub: { fw: 'có dòng loại trừ' }, flows: [{ path: 'pca fw w2:isp2', t: 'Internet', kind: 'ok' }] },
    ] },
  ],
},

'design-collapsed-core': {
  title: 'Collapsed core: hai core chạy như một', h: 470,
  nodes: {
    fw: { x: 220, y: 45, i: 'fw', t: 'Firewall', sub: 'ra Internet', k: 'fw', info: 'Trong bài là cặp HA. Hình rút gọn còn một cái, nối vào cả hai core.' },
    c1: { x: 100, y: 165, i: 'l3', t: 'Core 1', sub: 'stack / MLAG', info: 'Cùng Core 2 chạy như một thiết bị logic (stack, VSS hoặc MLAG). Cả hai cùng chuyển tiếp.' },
    c2: { x: 340, y: 165, i: 'l3', t: 'Core 2', sub: 'stack / MLAG', info: 'Cùng Core 1 chạy như một thiết bị logic. Hỏng một cái thì cái còn lại gánh hết.' },
    a1: { x: 100, y: 300, i: 'switch', t: 'Access 1', sub: 'LACP 2 uplink', info: 'Nối cả hai core. Hai uplink gộp thành một bundle LACP nên STP không phải chặn đường nào.' },
    a2: { x: 340, y: 300, i: 'switch', t: 'Access 2', sub: 'LACP 2 uplink', info: 'Giống Access 1. Mỗi access phải có hai uplink thì dự phòng mới có thật.' },
    pc: { x: 100, y: 410, i: 'pc', t: 'PC', sub: 'tầng 1', info: 'Máy người dùng ở tầng 1, cắm vào Access 1.' },
  },
  links: { f1: { a: 'fw', b: 'c1' }, f2: { a: 'fw', b: 'c2' }, cc: { a: 'c1', b: 'c2', t: 'stack / MLAG' }, a1c1: { a: 'a1', b: 'c1' }, a1c2: { a: 'a1', b: 'c2' }, a2c1: { a: 'a2', b: 'c1' }, a2c2: { a: 'a2', b: 'c2' }, pa: { a: 'pc', b: 'a1' } },
  views: [
    { t: 'Chạy bình thường', steps: [
      { t: 'Hai core chạy như một thiết bị, mỗi access gộp hai uplink bằng LACP. Một flow của PC được hash vào uplink tới Core 1.', flows: [{ path: 'pc a1 c1 fw', t: 'flow 1', kind: 'ok' }] },
      { t: 'Flow khác được hash vào uplink tới Core 2. Cả hai core cùng chuyển tiếp, không có core nào nằm không.', flows: [{ path: 'pc a1 c2 fw', t: 'flow 2', kind: 'ok' }] },
    ] },
    { t: 'Hỏng một core', steps: [
      { t: 'Core 1 mất điện. Các link LACP tới nó rớt, nhưng bundle của mỗi access vẫn còn member nối Core 2.', off: ['c1'], hot: ['a1', 'a2'] },
      { t: 'Traffic dồn hết sang Core 2, không phải chờ STP tính lại. Cái giá là uplink của mỗi access chỉ còn một nửa băng thông, cần tính sẵn từ lúc thiết kế.', off: ['c1'], flows: [{ path: 'pc a1 c2 fw', t: 'flow 2', kind: 'ok' }] },
    ] },
    { t: 'Lỗi: access chỉ 1 uplink', steps: [
      { t: 'Access 2 chỉ được nối vào Core 1. Trên sơ đồ có hai core nên trông vẫn dự phòng.', off: ['a2c2'], label: { a2c2: 'không nối' }, hot: ['a2'] },
      { t: 'Core 1 hỏng: Access 2 mất hết đường lên, cả tầng 2 mất mạng dù Core 2 vẫn sống.', off: ['c1', 'a2c2'], label: { a2c2: 'không nối' }, hot: ['a2'], flows: [{ path: 'a2 c1', t: 'mất đường', kind: 'bad' }] },
      { t: 'Sửa: nối Access 2 vào cả hai core. Dự phòng phải liền mạch từ access lên tới ISP, thiếu một mắt xích là hết tác dụng.', off: ['c1'], flows: [{ path: 'a2 c2 fw', t: 'đường mới', kind: 'ok' }] },
    ] },
  ],
},

'design-dmz': {
  title: 'DMZ: luồng nào được, luồng nào bị chặn', h: 480,
  zones: [{ x: 6, y: 245, w: 132, h: 225, t: 'LAN' }, { x: 302, y: 245, w: 132, h: 125, t: 'DMZ' }],
  nodes: {
    net: { x: 220, y: 45, i: 'cloud', t: 'Internet', k: 'cloud', info: 'Khách hàng và cả kẻ tấn công đều đến từ đây.' },
    fw: { x: 220, y: 170, i: 'fw', t: 'FortiGate', sub: 'ba vùng', k: 'fw', info: 'Mỗi cặp vùng có policy riêng. Cặp nào không có policy thì bị implicit deny.' },
    pc: { x: 70, y: 290, i: 'pc', t: 'User', sub: '10.0.10.20', info: 'Máy người dùng trong LAN.' },
    db: { x: 70, y: 400, i: 'db', t: 'DB nội bộ', sub: '10.0.20.5', info: 'Cơ sở dữ liệu của ứng dụng, ở vùng trong. Không được lộ ra Internet.' },
    web: { x: 370, y: 300, i: 'server', t: 'Web server', sub: '172.16.10.10', info: 'Server mở ra Internet nên đặt trong DMZ. Là chỗ dễ bị chiếm nhất.' },
  },
  links: { wan: { a: 'net', b: 'fw' }, lp: { a: 'fw', b: 'pc' }, ld: { a: 'fw', b: 'db', bend: -35 }, lw: { a: 'fw', b: 'web' } },
  views: [
    { t: 'Internet vào', steps: [
      { t: 'Khách ngoài vào web công ty. Policy wan → dmz cho đúng port 443, đích là VIP của web server. Gói tới DMZ.', flows: [{ path: 'net fw web', t: 'HTTPS', kind: 'ok' }] },
      { t: 'Cũng người đó thử vào thẳng DB nội bộ. Không có policy wan → lan nên firewall bỏ gói bằng implicit deny.', hot: ['fw'], flows: [{ path: 'net fw', t: 'tới DB', kind: 'bad' }] },
    ] },
    { t: 'Web bị chiếm', steps: [
      { t: 'Ứng dụng cần gọi DB nên có đúng một policy dmz → lan: từ web tới db, TCP 3306. Hình này là ứng dụng hai lớp. Nếu có ba lớp thì chỉ app server được gọi DB.', flows: [{ path: 'web fw db', t: 'tcp 3306', kind: 'ok' }] },
      { t: 'Giả sử web bị khai thác. Kẻ tấn công thử nhảy sang PC người dùng, firewall chặn vì không có policy. Từ DMZ chỉ chạm được DB qua đúng một port.', hot: ['fw'], flows: [{ path: 'web fw', t: 'SMB tới PC', kind: 'bad' }] },
    ] },
    { t: 'LAN đi ra', steps: [
      { t: 'User vào web để quản trị theo policy lan → dmz, chỉ mở port cần.', flows: [{ path: 'pc fw web', t: 'quản trị', kind: 'ok' }] },
      { t: 'User ra Internet qua policy lan → wan có NAT. Chiều về đi theo session, không cần policy riêng.', flows: [{ path: 'pc fw net', t: 'HTTPS', kind: 'ok' }] },
    ] },
  ],
},

'design-spine-leaf': {
  title: 'Spine-leaf: ECMP và hỏng một spine', h: 400,
  nodes: {
    s1: { x: 130, y: 50, i: 'l3', t: 'Spine 1', info: 'Nối với mọi leaf, các spine không nối với nhau. Chỉ làm nhiệm vụ chuyển gói Layer 3 giữa các leaf.' },
    s2: { x: 310, y: 50, i: 'l3', t: 'Spine 2', info: 'Giống Spine 1. Thêm spine là thêm băng thông giữa các leaf.' },
    l1: { x: 70, y: 200, i: 'switch', t: 'Leaf 1', info: 'Switch nối server. Có link tới mọi spine và chạy routing Layer 3 với ECMP.' },
    l2: { x: 220, y: 200, i: 'switch', t: 'Leaf 2', info: 'Leaf trống, chưa nối server. Thêm leaf là thêm port cho server.' },
    l3: { x: 370, y: 200, i: 'switch', t: 'Leaf 3', info: 'Nối Server B.' },
    sa: { x: 70, y: 340, i: 'server', t: 'Server A', sub: '10.10.1.11', info: 'Chỉ nối vào Leaf 1.' },
    sb: { x: 370, y: 340, i: 'server', t: 'Server B', sub: '10.10.3.11', info: 'Chỉ nối vào Leaf 3.' },
  },
  links: { s1l1: { a: 's1', b: 'l1' }, s1l2: { a: 's1', b: 'l2' }, s1l3: { a: 's1', b: 'l3' }, s2l1: { a: 's2', b: 'l1' }, s2l2: { a: 's2', b: 'l2' }, s2l3: { a: 's2', b: 'l3' }, la: { a: 'l1', b: 'sa' }, lb: { a: 'l3', b: 'sb' } },
  views: [
    { t: 'ECMP', steps: [
      { t: 'Server A gửi tới Server B. Mọi đường đều dạng leaf, spine, leaf: hai đường cùng cost qua Spine 1 và Spine 2. Leaf 1 dùng cả hai (ECMP).', flows: [{ path: 'sa l1 s1 l3 sb', t: 'flow 1', kind: 'ok' }] },
      { t: 'ECMP chia theo flow: leaf hash IP và port. Flow khác có thể đi Spine 2. Một flow luôn đi một đường nên gói không bị đảo thứ tự.', flows: [{ path: 'sa l1 s2 l3 sb', t: 'flow 2', kind: 'ok' }] },
    ] },
    { t: 'Hỏng một spine', steps: [
      { t: 'Spine 1 hỏng. Các link tới nó rớt, giao thức routing gỡ next-hop này khỏi bảng của mọi leaf.', off: ['s1'], hot: ['l1'] },
      { t: 'Mọi flow dồn sang Spine 2. Mạng vẫn thông, nhưng chỉ còn một nửa băng thông giữa các leaf. Vì vậy phải tính sẵn độ dư băng thông.', off: ['s1'], flows: [{ path: 'sa l1 s2 l3 sb', t: 'mọi flow', kind: 'ok' }] },
    ] },
    { t: 'Lỗi: server chỉ 1 leaf', steps: [
      { t: 'Leaf 1 hỏng. Server A chỉ nối vào leaf này nên mất đường ra.', off: ['l1'], hot: ['sa'], flows: [{ path: 'sa l1', t: 'mất đường', kind: 'bad' }] },
      { t: 'Fabric vẫn thông nhưng Server A mất mạng, spine dư cũng không cứu được. Server quan trọng thường nối hai leaf (MLAG hoặc EVPN multihoming).', off: ['l1'], hot: ['sa'] },
    ] },
  ],
},

'asym-routing': {
  title: 'Asymmetric routing: đi FW A, về FW B', h: 410,
  nodes: {
    core: { x: 60, y: 200, i: 'l3', t: 'Site 1', sub: '10.0.1.0/24', info: 'Mạng gửi gói. Chọn đi qua FW A.' },
    fwa: { x: 220, y: 70, i: 'fw', t: 'FW A', sub: 'độc lập', k: 'fw', info: 'Firewall stateful. Thấy SYN đầu tiên nên tạo session.' },
    fwb: { x: 220, y: 330, i: 'fw', t: 'FW B', sub: 'độc lập', k: 'fw', info: 'Firewall stateful thứ hai. Không biết gì về session của FW A.' },
    rt: { x: 380, y: 200, i: 'l3', t: 'Site 2', sub: '10.0.2.0/24', info: 'Mạng nhận gói. Routing của nó chọn đường về, có thể khác đường đi.' },
  },
  links: { ca: { a: 'core', b: 'fwa' }, cb: { a: 'core', b: 'fwb' }, ra: { a: 'rt', b: 'fwa' }, rb: { a: 'rt', b: 'fwb' }, ha: { a: 'fwa', b: 'fwb', t: 'không sync', dx: 44 } },
  views: [
    { t: 'Đối xứng', steps: [
      { t: 'Site 1 gửi tới Site 2 qua FW A. FW A thấy gói SYN đầu tiên, tạo session rồi cho đi.', sub: { fwa: 'có session' }, flows: [{ path: 'core fwa rt', t: 'SYN', kind: 'ok' }] },
      { t: 'Gói trả lời cũng đi qua FW A, khớp session đã có và được cho qua.', sub: { fwa: 'có session' }, flows: [{ path: 'rt fwa core', t: 'SYN-ACK', kind: 'ok' }] },
    ] },
    { t: 'Lỗi: bất đối xứng', steps: [
      { t: 'Gói đi qua FW A như trước. Chỉ FW A có session, FW B chưa hay biết gì.', sub: { fwa: 'có session', fwb: 'không có' }, flows: [{ path: 'core fwa rt', t: 'SYN', kind: 'ok' }] },
      { t: 'Routing của Site 2 chọn đường về qua FW B. FW B nhận SYN-ACK mà chưa từng thấy SYN, không có session nên bỏ gói. Kết nối treo.', sub: { fwa: 'có session', fwb: 'không có' }, hot: ['fwb'], flows: [{ path: 'rt fwb', t: 'SYN-ACK', kind: 'bad' }] },
    ] },
    { t: 'Cách xử lý', steps: [
      { t: 'Cách 1, nên làm trước: chỉnh routing để hai chiều đi cùng một firewall. Ở Site 2, chọn FW A làm đường về.', sub: { fwa: 'có session' }, flows: [{ path: 'rt fwa core', t: 'đối xứng', kind: 'ok' }] },
      { t: 'Cách 2: SNAT tại FW A, đổi nguồn thành IP của FW A. Site 2 phải trả lời tới IP đó, tức là về FW A.', sub: { fwa: 'có session' }, flows: [{ path: 'fwa rt', t: 'nguồn = FW A', kind: 'ok' }] },
      { t: 'Cách 3: đồng bộ session giữa hai firewall (ví dụ FGSP trên FortiGate). FW B đã có bản sao session nên nhận gói về từ Site 2.', sub: { fwa: 'có session', fwb: 'có bản sao' }, label: { ha: 'session sync' }, flows: [{ path: 'fwa fwb', kind: 'probe' }, { path: 'rt fwb core', kind: 'ok' }] },
    ] },
  ],
},

'trung-ip': {
  title: 'Trùng IP khi sáp nhập: NAT hai chiều qua dải đại diện', h: 390,
  nodes: {
    pca: { x: 100, y: 60, i: 'pc', t: 'PC công ty A', sub: '192.168.1.20', info: 'Máy ở công ty A, dải 192.168.1.0/24. Gọi server B bằng IP đại diện 10.102.1.50.' },
    fwa: { x: 100, y: 190, i: 'fw', t: 'FortiGate A', sub: 'gw 192.168.1.1', k: 'fw', info: 'Đổi nguồn 192.168.1.0/24 thành dải 10.101.1.0/24 (IP Pool) khi đi vào tunnel. Phase 2 và route dùng dải đại diện.' },
    fwb: { x: 340, y: 190, i: 'fw', t: 'FortiGate B', sub: 'gw 192.168.1.1', k: 'fw', info: 'Dùng VIP đổi đích 10.102.1.50 thành 192.168.1.50 thật. Dải 10.102.1.0/24 là đại diện của B.' },
    srvb: { x: 340, y: 320, i: 'server', t: 'Server B', sub: '192.168.1.50', info: 'Server ở công ty B, cũng dải 192.168.1.0/24. Chỉ thấy nguồn đã đổi sang 10.101.1.x.' },
  },
  links: { l1: { a: 'pca', b: 'fwa' }, ov: { a: 'fwa', b: 'fwb', over: true, t: 'IPsec', dy: 24 }, l2: { a: 'fwb', b: 'srvb' } },
  views: [
    { t: 'Gọi sang bên kia', steps: [
      { t: 'PC A gọi 10.102.1.50. Đây là IP <b>đại diện</b> của server B trong mắt công ty A, không trùng dải nào của A, nên PC gửi cho gateway.', flows: [{ path: 'pca fwa', t: 'đến 10.102.1.50', kind: 'probe' }] },
      { t: 'FortiGate A có route 10.102.1.0/24 qua tunnel. Nó đổi nguồn 192.168.1.20 thành 10.101.1.20 bằng IP Pool, vì 192.168.1.0/24 cũng là dải của B.', flows: [{ path: 'fwa ov:fwb', t: 'src 10.101.1.20', kind: 'ok' }] },
      { t: 'FortiGate B dùng VIP đổi đích 10.102.1.50 thành 192.168.1.50 rồi gửi cho server. Server B thấy nguồn 10.101.1.20, không trùng LAN của nó.', flows: [{ path: 'fwb srvb', t: 'dst 192.168.1.50', kind: 'ok' }] },
      { t: 'Chiều về chạy ngược. Server B trả lời tới 10.101.1.20, qua tunnel, FortiGate A dịch lại thành 192.168.1.20 cho PC A.', flows: [{ path: 'srvb fwb ov:fwa pca', t: 'trả lời', kind: 'ok' }] },
    ] },
    { t: 'Lỗi: không NAT', steps: [
      { t: 'Không có NAT, PC A gọi thẳng 192.168.1.50. Theo mask /24 thì đích <b>cùng subnet</b> với PC A, nên PC A ARP ngay trong LAN của mình.', hot: ['pca'], flows: [{ path: 'pca fwa', t: 'ARP .50?', kind: 'bad' }] },
      { t: 'LAN của A không có máy .50 nên không ai trả lời. Gói không bao giờ vào gateway, càng không vào tunnel. Hai mạng trùng dải thì không nối trực tiếp được.', hot: ['pca'] },
    ] },
  ],
},

'dr-site': {
  title: 'DR site: sao chép và backup', h: 400,
  nodes: {
    pc: { x: 220, y: 40, i: 'user', t: 'Người dùng', info: 'Người dùng ứng dụng. Họ vào site nào là do DNS hoặc VIP chỉ tới.' },
    ds: { x: 80, y: 190, i: 'building', t: 'Site chính', sub: 'dữ liệu gốc', info: 'Nơi ứng dụng chạy hàng ngày.' },
    dr: { x: 360, y: 190, i: 'building', t: 'DR site', sub: 'bản sao', info: 'Có hệ thống và nhận dữ liệu sao chép từ site chính. Lên thay khi site chính hỏng.' },
    bk: { x: 220, y: 340, i: 'db', t: 'Backup', sub: 'bản offline', info: 'Bản sao lưu cất offline hoặc không sửa được, chống mất và hỏng dữ liệu.' },
  },
  links: { pa: { a: 'pc', b: 'ds' }, pd: { a: 'pc', b: 'dr' }, rep: { a: 'ds', b: 'dr', t: 'sao chép', dy: 14 }, bak: { a: 'ds', b: 'bk', t: 'backup', dx: -38 } },
  views: [
    { t: 'Bình thường', steps: [
      { t: 'Người dùng vào site chính. Dữ liệu được sao chép liên tục sang DR site.', flows: [{ path: 'pc ds', t: 'truy cập', kind: 'ok' }, { path: 'ds dr', kind: 'probe' }] },
      { t: 'Sao chép đồng bộ cho RPO gần 0, nhưng mỗi lần ghi phải chờ DR xác nhận nên hai site không được quá xa. Bất đồng bộ thì xa được nhưng có thể mất ít giây dữ liệu cuối.', flows: [{ path: 'ds dr', kind: 'probe' }], hot: ['dr'] },
    ] },
    { t: 'Site chính hỏng', steps: [
      { t: 'Site chính mất điện và mất mạng. Người dùng không vào được.', off: ['ds'], flows: [{ path: 'pc ds', t: 'truy cập', kind: 'bad' }] },
      { t: 'Đổi DNS hoặc VIP sang DR site, hệ thống lên. Thời gian phục hồi thực tế phải nằm trong <b>RTO</b>. Phần dữ liệu chưa kịp sao chép là phần mất, giới hạn bởi <b>RPO</b>.', off: ['ds'], flows: [{ path: 'pc dr', t: 'vào DR', kind: 'ok' }] },
    ] },
    { t: 'Ransomware', steps: [
      { t: 'Dữ liệu ở site chính bị mã hoá.', hot: ['ds'] },
      { t: 'Sao chép không phân biệt tốt xấu nên bản mã hoá cũng được chép sang DR. DR không cứu được trường hợp này.', hot: ['dr'], flows: [{ path: 'ds dr', t: 'đã mã hoá', kind: 'bad' }] },
      { t: 'Phải có bản <b>backup offline</b> hoặc không sửa được để khôi phục. Sao chép chống hỏng phần cứng, backup chống mất và hỏng dữ liệu.', flows: [{ path: 'bk ds', t: 'khôi phục', kind: 'ok' }] },
    ] },
  ],
},

'fgt-goi-dau': {
  title: 'Gói đầu tiên đi qua FortiGate', h: 385,
  nodes: {
    in: { x: 120, y: 50, t: '1 Vào lan', sub: 'interface vào', w: 120, info: 'Gói đi vào một interface của FortiGate. Mọi bước sau đều nhớ interface này.' },
    dnat: { x: 330, y: 50, t: '2 DNAT (VIP)', sub: 'đổi IP đích', w: 120, info: 'Nếu IP đích là một VIP thì đổi sang IP thật. Làm trước route và policy, nên hai bước đó thấy địa chỉ đã đổi.' },
    rpf: { x: 330, y: 145, t: '3 RPF + route', sub: 'tìm cổng ra', w: 120, info: 'Kiểm tra có route về nguồn qua đúng interface vào không, rồi tra route để chọn interface ra.' },
    pol: { x: 120, y: 145, t: '4 Policy', sub: 'xét từ trên xuống', w: 120, info: 'Firewall policy xét từ trên xuống, dừng ở dòng đầu khớp. Không khớp thì rơi vào implicit deny (policy 0).' },
    prof: { x: 120, y: 240, t: '5 Profile', sub: 'chỉ policy accept', w: 120, info: 'Security profile (AV, IPS, web filter...) chỉ chạy trên policy accept.' },
    snat: { x: 330, y: 240, t: '6 SNAT', sub: 'nếu bật NAT', w: 120, info: 'Đổi IP nguồn nếu policy bật NAT.' },
    out: { x: 330, y: 335, t: '7 Ra wan1', sub: 'interface ra', w: 120, info: 'Gói rời FortiGate qua interface ra. Lúc này session đã được tạo.' },
    ses: { x: 120, y: 335, t: 'Session', sub: 'gói sau khớp', w: 120, info: 'Gói đầu tạo session. Gói sau khớp session thì đi theo kết quả đã lưu trong đó.' },
  },
  links: {
    l1: { a: 'in', b: 'dnat' }, l2: { a: 'dnat', b: 'rpf' }, l3: { a: 'rpf', b: 'pol' }, l4: { a: 'pol', b: 'prof' }, l5: { a: 'prof', b: 'snat' }, l6: { a: 'snat', b: 'out' },
    s1: { a: 'in', b: 'ses', bend: 85 }, s2: { a: 'ses', b: 'out' },
  },
  views: [
    { t: 'Gói đầu được phép', steps: [
      { t: 'Gói đầu tiên của kết nối vào interface lan. Bước đầu là DNAT. Gói này không gửi tới VIP nào nên IP đích giữ nguyên.', flows: [{ path: 'in dnat', t: 'gói đầu', kind: 'ok' }] },
      { t: 'RPF check hỏi: có route về nguồn qua đúng interface lan không? Có thì tra route chọn cổng ra, rồi tới firewall policy, xét từ trên xuống.', flows: [{ path: 'in dnat rpf pol', t: 'gói đầu', kind: 'ok' }], hot: ['rpf', 'pol'] },
      { t: 'Policy accept nên security profile được chạy. Sau đó SNAT đổi IP nguồn nếu policy bật NAT.', flows: [{ path: 'in dnat rpf pol prof snat', t: 'gói đầu', kind: 'ok' }] },
      { t: 'Gói ra wan1, và FortiGate lưu kết quả vào một <b>session</b>. Từ đây các gói cùng kết nối không phải xét lại từng bước.', flows: [{ path: 'in dnat rpf pol prof snat out', t: 'gói đầu', kind: 'ok' }], hot: ['ses'] },
    ] },
    { t: 'Các gói sau', steps: [
      { t: 'Gói thứ hai của cùng kết nối tới. Nó khớp session nên đi theo kết quả đã lưu, không tra lại route và policy.', flows: [{ path: 'in ses out', t: 'gói sau', kind: 'ok' }], hot: ['ses'] },
      { t: 'Bạn sửa policy. Mặc định (<b>check-all</b>) mọi session dùng policy đó bị xét lại. Nếu đặt <b>check-new</b> thì session cũ chạy như trước, chỉ session mới theo cấu hình mới.', hot: ['ses', 'pol'] },
    ] },
    { t: 'Bị chặn ở policy', steps: [
      { t: 'Gói tới policy nhưng không dòng nào khớp (sai interface, source, destination hay service).', flows: [{ path: 'in dnat rpf pol', t: 'gói đầu', kind: 'ok' }], hot: ['pol'] },
      { t: 'Rơi vào <b>implicit deny, policy 0</b>. Gói dừng ở đây, không tới profile hay SNAT. Debug flow ghi: Denied by forward policy check (policy 0).', flows: [{ path: 'rpf pol', t: 'drop', kind: 'bad' }], hot: ['pol'] },
    ] },
  ],
},

'fgt-vip-rpf': {
  title: 'VIP và RPF: hai chỗ gói hay bị drop', h: 410,
  nodes: {
    user: { x: 62, y: 45, i: 'laptop', t: 'Người dùng', sub: '203.0.113.50', w: 100, info: 'Người dùng ngoài Internet. Nó chỉ biết IP công khai của VIP, không biết IP thật của server.' },
    net: { x: 250, y: 45, i: 'cloud', t: 'Internet', k: 'cloud', info: 'Mạng Internet. FortiGate nối ra đây bằng hai đường WAN.' },
    fgt: { x: 250, y: 205, i: 'fw', t: 'FortiGate', sub: 'VIP 198.51.100.10', k: 'fw', w: 140, info: 'wan1 giữ VIP 198.51.100.10 trỏ về 10.0.1.10. Có hai default route: wan1 distance 10, wan2 distance 20.' },
    srv: { x: 250, y: 355, i: 'server', t: 'Web server', sub: '10.0.1.10', info: 'Server nội bộ. Chỉ có IP riêng, người ngoài vào được nhờ VIP.' },
  },
  links: {
    u1: { a: 'user', b: 'net' }, l1: { a: 'net', b: 'fgt', bend: 38, t: 'wan1', dx: -4 }, l2: { a: 'net', b: 'fgt', bend: -38, t: 'wan2', dx: 4 }, lan: { a: 'fgt', b: 'srv' },
  },
  views: [
    { t: 'Vào VIP (DNAT)', steps: [
      { t: 'Người dùng mở web tới <b>198.51.100.10</b>, là IP VIP trên wan1. Gói tới FortiGate.', flows: [{ path: 'user net l1:fgt', t: '→ VIP', kind: 'ok' }] },
      { t: 'FortiGate làm <b>DNAT</b> trước: đổi IP đích từ 198.51.100.10 sang 10.0.1.10. Nhờ vậy route và policy phía sau đều thấy địa chỉ thật của server.', sub: { fgt: 'đích → 10.0.1.10' }, hot: ['fgt'] },
      { t: 'Policy wan1 → lan có đích là VIP cho phép gói đi tiếp tới server. Gói trả lời khớp session nên được đổi ngược nguồn về IP VIP.', sub: { fgt: 'đích → 10.0.1.10' }, flows: [{ path: 'fgt srv', t: '→ 10.0.1.10', kind: 'ok' }] },
    ] },
    { t: 'Lỗi RPF ở wan2', steps: [
      { t: 'Route wan2 có distance 20, cao hơn wan1 nên không active. Về phía 203.0.113.50 chỉ có route active qua wan1.', label: { l1: 'wan1 d=10', l2: 'wan2 d=20' }, hot: ['fgt'] },
      { t: 'Người dùng gửi gói vào wan2. FortiGate tìm route về nguồn qua wan2, không có route active, nên RPF fail và gói bị drop. Debug flow ghi: reverse path check fail, drop.', label: { l1: 'wan1 d=10', l2: 'wan2 d=20' }, flows: [{ path: 'user net l2:fgt', t: 'vào wan2', kind: 'bad' }], hot: ['fgt'] },
    ] },
    { t: 'Sửa lỗi RPF', steps: [
      { t: 'Đặt wan2 cùng distance 10 với wan1, nhưng <b>priority</b> lớn hơn. Cả hai route đều active, wan1 vẫn là đường ra chính vì priority nhỏ hơn.', label: { l1: 'd=10 p=1', l2: 'd=10 p=10' }, hot: ['fgt'] },
      { t: 'Gói vào wan2 giờ tìm được route active về nguồn qua wan2, RPF qua, FortiGate nhận gói. Đừng sửa bằng cách tăng distance: route đó vẫn không active.', label: { l1: 'd=10 p=1', l2: 'd=10 p=10' }, flows: [{ path: 'user net l2:fgt', t: 'vào wan2', kind: 'ok' }] },
    ] },
  ],
},

'ipsec-hai-phase': {
  title: 'IPsec: hai phase, NAT-T, route và policy', h: 350,
  nodes: {
    pca: { x: 110, y: 40, i: 'pc', t: 'PC LAN A', sub: '10.0.1.20', info: 'Máy ở site A, muốn nói chuyện với máy ở site B.' },
    pcb: { x: 330, y: 40, i: 'pc', t: 'PC LAN B', sub: '10.0.2.30', info: 'Máy ở site B.' },
    fga: { x: 110, y: 170, i: 'fw', t: 'FortiGate A', sub: '198.51.100.2', k: 'fw', w: 120, info: 'Đầu tunnel phía A. Tunnel là một interface, nên cần route và policy trỏ vào nó.' },
    fgb: { x: 330, y: 170, i: 'fw', t: 'FortiGate B', sub: '203.0.113.2', k: 'fw', w: 120, info: 'Đầu tunnel phía B. Selector của B là ảnh gương của A.' },
    net: { x: 220, y: 300, i: 'cloud', t: 'Internet', sub: 'không NAT', k: 'cloud', info: 'Đường underlay giữa hai FortiGate. Lúc có NAT ở giữa thì hai đầu phải dùng NAT-T.' },
  },
  links: {
    la: { a: 'pca', b: 'fga' }, lb: { a: 'pcb', b: 'fgb' }, ua: { a: 'fga', b: 'net' }, ub: { a: 'net', b: 'fgb' }, tn: { a: 'fga', b: 'fgb', over: true, t: 'tunnel', dy: -14 },
  },
  views: [
    { t: 'Dựng tunnel', steps: [
      { t: '<b>Phase 1 (IKE SA)</b>: hai FortiGate xác thực nhau và dựng kênh điều khiển, qua UDP 500. Phải khớp IKE version, encryption, hash, DH group và PSK hoặc certificate.', flows: [{ path: 'fga ua:net ub:fgb', t: 'IKE UDP 500', kind: 'probe' }] },
      { t: '<b>Phase 2 (IPsec SA)</b>: dựng kênh chở dữ liệu bên trong kênh trên. Phải khớp proposal, PFS và selector đối xứng: local của A là remote của B. Với IKEv2, PFS lệch chỉ lộ ra khi rekey.', flows: [{ path: 'fga ua:net ub:fgb', t: 'Phase 2', kind: 'probe' }] },
      { t: 'Tunnel up. Gói từ PC A tới PC B vào tunnel, được mã hoá thành ESP (IP protocol 50 khi không có NAT) rồi đi qua Internet.', flows: [{ path: 'pca fga tn:fgb pcb', t: '10.0.1.20 → 10.0.2.30', kind: 'ok' }] },
    ] },
    { t: 'Có NAT ở giữa', steps: [
      { t: 'Có thiết bị NAT trên đường đi. ESP trần khó qua NAT.', sub: { net: 'có NAT' }, hot: ['net'] },
      { t: 'Hai đầu chuyển sang <b>NAT-T</b>: ESP được bọc trong <b>UDP 4500</b>, qua NAT như một gói UDP thường.', sub: { net: 'có NAT' }, flows: [{ path: 'fga ua:net ub:fgb', t: 'ESP trong UDP 4500', kind: 'ok' }] },
    ] },
    { t: 'Tunnel up mà vẫn lỗi', steps: [
      { t: 'Phase 1 và Phase 2 đều up. Nhưng FortiGate A chưa có static route tới 10.0.2.0/24 qua tunnel.', hot: ['fga'] },
      { t: 'Không có route riêng, gói theo default route ra wan1 lên Internet và chết ở đó. Dấu hiệu: sniffer thấy gói tới subnet xa đi ra wan1.', flows: [{ path: 'pca fga ua:net', t: 'theo default route', kind: 'bad' }], hot: ['net'] },
      { t: 'Thêm route rồi nhưng thiếu firewall policy lan → tunnel. Gói bị chặn ở FortiGate A. Policy cần cả hai chiều nếu hai bên đều chủ động kết nối.', flows: [{ path: 'pca fga', t: 'implicit deny', kind: 'bad' }], hot: ['fga'] },
      { t: 'Đầu A đã đúng, gói đi tới B, nhưng B thiếu route hoặc policy cho chiều về. Ở A, encaps tăng mà decaps đứng yên: gửi được, không nhận được.', flows: [{ path: 'pca fga tn:fgb', t: 'encaps tăng', kind: 'ok' }, { path: 'pcb fgb', t: 'bị chặn', kind: 'bad' }], hot: ['fgb'] },
    ] },
  ],
},

'sdwan-rule-lookup': {
  title: 'Thứ tự tra: policy route, rule SD-WAN, implicit rule', h: 460,
  nodes: {
    pc: { x: 120, y: 40, i: 'laptop', t: 'Laptop', w: 100, info: 'Máy gửi traffic ra ngoài. Mỗi session mới đi qua chuỗi tra bên dưới.' },
    pr: { x: 120, y: 145, t: 'Policy route', sub: 'ID từ 1 tới 65535', w: 140, info: 'Policy route thường được xét đầu tiên và thắng SD-WAN rule. Nếu khớp quá rộng, nó nuốt traffic đáng lẽ thuộc SD-WAN. (ISDB route nằm giữa policy route và rule, hình bỏ qua.)' },
    r1: { x: 120, y: 235, t: 'Rule 1', sub: 'oif: wan1, wan2', w: 140, info: 'SD-WAN rule xét từ trên xuống. Rule này khớp traffic, danh sách interface ra là wan1 rồi wan2.' },
    r2: { x: 120, y: 325, t: 'Rule 2', sub: 'oif: wan2', w: 140, info: 'Rule kế. Chỉ được xét khi rule 1 không khớp hoặc không có member nào dùng được.' },
    imp: { x: 120, y: 415, t: 'Implicit rule', sub: 'tra FIB thường', w: 140, info: 'Hết rule thì traffic đi theo FIB như bình thường. Nếu route tốt nhất là ECMP, FortiGate chia tải.' },
    w1: { x: 345, y: 180, i: 'port', t: 'wan1', sub: 'alive', w: 100, info: 'Member wan1. Đang alive nhưng trong tình huống lỗi lại không có route tới đích.' },
    w2: { x: 345, y: 340, i: 'port', t: 'wan2', sub: 'alive', w: 100, info: 'Member wan2, alive và có route tới đích.' },
  },
  links: {
    a: { a: 'pc', b: 'pr' }, b: { a: 'pr', b: 'r1' }, c: { a: 'r1', b: 'r2' }, d: { a: 'r2', b: 'imp' },
    pw1: { a: 'pr', b: 'w1' }, rw1: { a: 'r1', b: 'w1' }, rw2: { a: 'r1', b: 'w2' }, iw2: { a: 'imp', b: 'w2' },
  },
  views: [
    { t: 'Policy route thắng', steps: [
      { t: 'Laptop mở một kết nối. Chỗ đầu tiên được xét là <b>policy route</b>, trước cả rule SD-WAN.', flows: [{ path: 'pc pr', t: 'session mới', kind: 'ok' }], hot: ['pr'] },
      { t: 'Policy route này khớp quá rộng (ví dụ mọi traffic từ LAN) nên gói đi theo nó, SD-WAN rule bên dưới không được xét. Hãy thu hẹp tiêu chí của policy route.', flows: [{ path: 'pc pr pw1:w1', t: 'bị nuốt', kind: 'ok' }], hot: ['pr'] },
    ] },
    { t: 'Rule khớp, chọn member', steps: [
      { t: 'Policy route không khớp. Tới SD-WAN rule, xét từ trên xuống. Rule 1 khớp tiêu chí (nguồn, đích, ứng dụng).', flows: [{ path: 'pc pr r1', t: 'session mới', kind: 'probe' }], hot: ['r1'] },
      { t: 'Rule duyệt danh sách interface ra từ trên xuống, lấy member <b>acceptable</b> đầu tiên: member alive và có route tới đích. wan1 đạt, nên chọn wan1.', flows: [{ path: 'pc pr r1 rw1:w1', t: 'qua wan1', kind: 'ok' }], hot: ['w1'] },
    ] },
    { t: 'Member không có route', steps: [
      { t: 'Rule 1 khớp. wan1 đứng đầu danh sách và đang alive.', flows: [{ path: 'pc pr r1', t: 'session mới', kind: 'probe' }], hot: ['r1', 'w1'] },
      { t: 'Nhưng wan1 không có route hợp lệ tới đích nên không acceptable. Rule bỏ qua wan1, dù nó vẫn đạt SLA.', flows: [{ path: 'r1 rw1:w1', t: 'không có route', kind: 'bad' }], hot: ['w1'] },
      { t: 'Xét member kế trong danh sách: wan2 alive và có route, nên được chọn.', label: { rw1: 'không route' }, off: ['rw1'], flows: [{ path: 'pc pr r1 rw2:w2', t: 'qua wan2', kind: 'ok' }] },
    ] },
    { t: 'Không rule nào khớp', steps: [
      { t: 'Traffic này không khớp tiêu chí của rule 1 nên xét rule 2. Nếu rule khớp mà không member nào <b>acceptable</b> thì rule đó cũng bị bỏ qua y như vậy.', flows: [{ path: 'pc pr r1 r2', t: 'session mới', kind: 'probe' }], hot: ['r2'] },
      { t: 'Rule 2 cũng không khớp. Hết rule, traffic rơi vào <b>implicit rule</b>: tra FIB như bình thường. Nếu nhiều route ngang nhau (ECMP) thì chia tải, ở đây session này ra wan2.', flows: [{ path: 'pc pr r1 r2 imp iw2:w2', t: 'theo FIB', kind: 'ok' }], hot: ['imp'] },
    ] },
  ],
},

'sdwan-failover-session': {
  title: 'Session cũ khi đổi đường', h: 470,
  nodes: {
    pc: { x: 220, y: 40, i: 'laptop', t: 'PC LAN', sub: '10.0.1.20', info: 'Máy có session đang chạy ra ngoài.' },
    fg: { x: 220, y: 175, i: 'fw', t: 'FortiGate', sub: 'đã lưu member', k: 'fw', w: 140, info: 'Lưu member đã chọn vào session. Chỉ tra lại route và policy khi session bị đánh dấu dirty.' },
    isp1: { x: 64, y: 305, i: 'cloud', t: 'ISP 1', sub: 'cổng wan1', k: 'cloud', w: 96, info: 'Đường chính, cổng wan1.' },
    isp2: { x: 376, y: 305, i: 'cloud', t: 'ISP 2', sub: 'cổng wan2', k: 'cloud', w: 96, info: 'Đường phụ, cổng wan2.' },
    web: { x: 220, y: 430, i: 'web', t: 'Web', sub: '192.0.2.80', k: 'cloud', w: 104, info: 'Đích ngoài Internet.' },
  },
  links: {
    lan: { a: 'pc', b: 'fg' }, w1: { a: 'fg', b: 'isp1' }, w2: { a: 'fg', b: 'isp2' }, h1: { a: 'isp1', b: 'web' }, h2: { a: 'isp2', b: 'web' },
  },
  views: [
    { t: 'Session không SNAT', steps: [
      { t: 'Session đang chạy qua wan1. FortiGate lưu kết quả tra route và policy vào session, các gói sau không tra lại.', flows: [{ path: 'pc fg w1:isp1 h1:web', t: 'session', kind: 'ok' }] },
      { t: 'wan1 chết, route thay đổi. Session bị đánh dấu <b>dirty</b>: nó phải được tra lại.', off: ['isp1', 'w1', 'h1'], hot: ['fg'] },
      { t: 'Gói kế tiếp làm FortiGate tra lại: chiều đi tra route và policy, chiều về chỉ tra route. Session sang wan2. Nếu policy giờ là deny thì session bị block.', off: ['isp1', 'w1', 'h1'], flows: [{ path: 'pc fg w2:isp2 h2:web', t: 'sang wan2', kind: 'ok' }] },
      { t: 'wan1 sống lại, route đổi nên session lại dirty và được tra lại. Rule chọn lại wan1 thì session quay về wan1 (fail-back).', flows: [{ path: 'pc fg w1:isp1 h1:web', t: 'về wan1', kind: 'ok' }] },
    ] },
    { t: 'Có SNAT, mặc định', steps: [
      { t: 'wan1 đang chết, session có SNAT chạy trên wan2. Nguồn bị đổi sang IP của wan2.', sub: { fg: 'SNAT: IP wan2' }, off: ['isp1', 'w1', 'h1'], flows: [{ path: 'fg w2:isp2 h2:web', t: 'session cũ', kind: 'ok' }] },
      { t: 'wan1 sống lại. Session mới đi wan1. Session SNAT cũ <b>không dirty</b> vì route nó dùng vẫn còn trong FIB, nên ở lại wan2 và không fail-back.', sub: { fg: 'SNAT: IP wan2' }, flows: [{ path: 'fg w2:isp2 h2:web', t: 'session cũ', kind: 'probe' }, { path: 'fg w1:isp1 h1:web', t: 'session mới', kind: 'ok' }] },
    ] },
    { t: 'snat-route-change', steps: [
      { t: 'Bật <b>snat-route-change</b>: session SNAT luôn được tra lại sau thay đổi route. Nhưng nếu đường mới cho ra IP SNAT khác, FortiGate drop gói và xoá session. Ứng dụng TCP phải mở kết nối mới.', sub: { fg: 'IP SNAT đổi' }, flows: [{ path: 'pc fg', t: 'IP SNAT khác', kind: 'bad' }], hot: ['fg'] },
      { t: 'Nếu hai đường dùng chung một <b>IP pool</b> gắn vào policy thì IP SNAT không đổi. Session chuyển đường được mà không bị xoá.', sub: { fg: 'cùng IP pool' }, flows: [{ path: 'pc fg w1:isp1 h1:web', t: 'cùng IP SNAT', kind: 'ok' }] },
    ] },
  ],
},

'advpn-shortcut': {
  title: 'ADVPN 1.0: từ đi qua hub tới shortcut', h: 420,
  nodes: {
    hub: { x: 220, y: 55, i: 'fw', t: 'FortiGate hub', sub: 'auto-discovery-sender', k: 'fw', w: 160, info: 'Hub thấy hai spoke nói chuyện với nhau thì gửi shortcut offer. Tunnel giữa hub và spoke gọi là parent.' },
    spa: { x: 90, y: 215, i: 'fw', t: 'Spoke A', sub: 'LAN 10.0.1.0/24', k: 'fw', info: 'Spoke có auto-discovery-receiver. Nhận offer và gửi query để dựng shortcut.' },
    spb: { x: 350, y: 215, i: 'fw', t: 'Spoke B', sub: 'LAN 10.0.2.0/24', k: 'fw', info: 'Spoke đầu kia. Trả lời query qua hub, rồi hai spoke tự thương lượng IKE.' },
    pca: { x: 90, y: 365, i: 'pc', t: 'PC A', sub: '10.0.1.20', info: 'Máy ở LAN spoke A.' },
    pcb: { x: 350, y: 365, i: 'pc', t: 'PC B', sub: '10.0.2.30', info: 'Máy ở LAN spoke B.' },
  },
  links: {
    pa: { a: 'spa', b: 'hub', over: true, t: 'parent', dx: -44, dy: 10 }, pb: { a: 'spb', b: 'hub', over: true, t: 'parent', dx: 44, dy: 10 }, sc: { a: 'spa', b: 'spb', over: true, t: 'shortcut', dy: -14 },
    la: { a: 'pca', b: 'spa' }, lb: { a: 'pcb', b: 'spb' },
  },
  views: [
    { t: 'Dựng shortcut', steps: [
      { t: 'Chưa có shortcut. Gói đầu từ PC A tới PC B đi spoke A, qua hub, rồi tới spoke B.', off: ['sc'], flows: [{ path: 'pca spa pa:hub pb:spb pcb', t: 'gói đầu', kind: 'ok' }] },
      { t: 'Hub thấy hai spoke nói chuyện với nhau nên gửi <b>shortcut offer</b> cho spoke A.', off: ['sc'], flows: [{ path: 'hub pa:spa', t: 'shortcut offer', kind: 'probe' }], hot: ['hub'] },
      { t: 'Spoke A gửi <b>query</b> qua hub tới spoke B, spoke B gửi <b>reply</b> về cũng qua hub. Xong, hai spoke tự thương lượng IKE với nhau.', off: ['sc'], flows: [{ path: 'spa pa:hub pb:spb', back: true, t: 'query, reply', kind: 'probe' }] },
      { t: 'Shortcut lên. Các gói sau đi thẳng spoke A tới spoke B, không qua hub nữa. Vì vậy việc kiểm tra bảo mật phải làm ngay tại từng site.', flows: [{ path: 'pca spa sc:spb pcb', t: 'đi thẳng', kind: 'ok' }] },
    ] },
    { t: 'Shortcut bị coi là dead', steps: [
      { t: 'Shortcut vừa lên, xuất hiện trong SD-WAN và được đưa lên đầu danh sách. Khoảng 10 giây sau FortiGate bắt đầu ping tới IP overlay của spoke kia để đo.', flows: [{ path: 'spa sc:spb', t: 'ping đo', kind: 'probe' }] },
      { t: 'Overlay không cho phép ping, nên probe không được trả lời. Shortcut bị coi là <b>dead</b>. Phải cho phép ping trên overlay.', flows: [{ path: 'spa sc:spb', t: 'ping bị chặn', kind: 'bad' }], hot: ['spb'] },
      { t: 'SD-WAN không chọn shortcut dead nữa, traffic quay lại đi qua hub bằng tunnel parent.', off: ['sc'], flows: [{ path: 'pca spa pa:hub pb:spb pcb', t: 'qua hub', kind: 'ok' }] },
    ] },
  ],
},

'ha-failover': {
  title: 'HA: primary, secondary và heartbeat', h: 470,
  nodes: {
    isp: { x: 220, y: 45, i: 'cloud', t: 'Internet', k: 'cloud', info: 'Đường ra ngoài. Cả hai FortiGate đều nối tới đây.' },
    fga: { x: 110, y: 175, i: 'fw', t: 'FortiGate A', sub: 'primary', k: 'fw', w: 120, info: 'Máy đang nhận traffic. Phải cùng model và cùng firmware với máy kia.' },
    fgb: { x: 330, y: 175, i: 'fw', t: 'FortiGate B', sub: 'secondary', k: 'fw', w: 120, info: 'Máy dự phòng. Nhận cấu hình đồng bộ, và session nếu bật session-pickup.' },
    sw: { x: 220, y: 305, i: 'switch', t: 'Switch LAN', info: 'Switch phía LAN. Nó học MAC của cụm HA theo cổng nào nhận được gói.' },
    pc: { x: 220, y: 420, i: 'pc', t: 'PC LAN', sub: '10.0.1.20', info: 'Máy người dùng, gateway là IP của cụm HA.' },
  },
  links: {
    ia: { a: 'isp', b: 'fga' }, ib: { a: 'isp', b: 'fgb' }, sa: { a: 'fga', b: 'sw' }, sb: { a: 'fgb', b: 'sw' }, sp: { a: 'sw', b: 'pc' },
    hb1: { a: 'fga', b: 'fgb', bend: 14, t: 'hb1', dy: 16 }, hb2: { a: 'fga', b: 'fgb', bend: -14, t: 'hb2', dy: -16 },
  },
  views: [
    { t: 'Bình thường', steps: [
      { t: 'Chỉ primary xử lý traffic của người dùng.', flows: [{ path: 'pc sw sa:fga ia:isp', t: 'traffic', kind: 'ok' }] },
      { t: 'Hai máy gửi <b>heartbeat</b> cho nhau qua link riêng để biết máy kia còn sống, và đồng bộ cấu hình. Nên có ít nhất 2 heartbeat link.', flows: [{ path: 'fga hb1:fgb', back: true, kind: 'probe' }, { path: 'fga hb2:fgb', back: true, kind: 'probe' }] },
    ] },
    { t: 'Primary chết', steps: [
      { t: 'FortiGate A chết. Heartbeat dừng, B không còn nghe thấy A.', off: ['fga'], hot: ['fgb'] },
      { t: 'B lên làm primary. Nó gửi <b>gratuitous ARP</b> để switch học lại: MAC của cụm giờ nằm ở cổng nối B.', off: ['fga'], sub: { fgb: 'primary mới' }, flows: [{ path: 'fgb sb:sw', t: 'GARP', kind: 'probe' }] },
      { t: 'Traffic đi qua B. Phiên TCP chỉ sống tiếp nếu đã bật <b>session-pickup</b>, nếu không phải kết nối lại.', off: ['fga'], sub: { fgb: 'primary mới' }, flows: [{ path: 'pc sw sb:fgb ib:isp', t: 'traffic', kind: 'ok' }] },
    ] },
    { t: 'Mất heartbeat', steps: [
      { t: 'Mất một heartbeat link nhưng còn link kia. Hai máy vẫn thấy nhau, không có gì xảy ra.', off: ['hb1'], flows: [{ path: 'fga hb2:fgb', back: true, kind: 'probe' }] },
      { t: 'Mất cả hai link. Cả hai máy vẫn sống nhưng mỗi máy tưởng máy kia đã chết, nên <b>cả hai cùng làm primary</b>: split-brain.', off: ['hb1', 'hb2'], sub: { fga: 'primary', fgb: 'tự lên primary' }, hot: ['fga', 'fgb'] },
      { t: 'Hai máy cùng nhận traffic cho cùng một IP gateway, switch có thể đẩy gói sang máy nào cũng được. Vì thế dùng ít nhất 2 heartbeat link, đi đường vật lý khác nhau.', off: ['hb1', 'hb2'], sub: { fga: 'primary', fgb: 'tự lên primary' }, flows: [{ path: 'sw sa:fga ia:isp', t: 'traffic', kind: 'bad' }, { path: 'sw sb:fgb ib:isp', t: 'traffic', kind: 'bad' }], hot: ['fga', 'fgb'] },
    ] },
  ],
},

'fmg-ba-tang': {
  title: 'FortiManager: ba tầng dữ liệu và hai chiều đi', h: 440,
  zones: [{ x: 6, y: 14, w: 208, h: 250, t: 'FortiManager' }],
  nodes: {
    eng: { x: 330, y: 60, i: 'user', t: 'Admin', sub: 'sửa trong FMG', info: 'Kỹ sư sửa policy và object trong FortiManager. Sửa xong vẫn chưa tác động lên firewall.' },
    adom: { x: 110, y: 60, i: 'doc', t: 'ADOM', sub: 'policy + object', info: 'Tầng ADOM: policy package và object database dùng chung cho cả nhóm thiết bị.' },
    dev: { x: 110, y: 200, i: 'db', t: 'Device DB', sub: 'cấp thiết bị', info: 'Device database: interface, route, DNS, HA... và revision history của từng FortiGate.' },
    fgt: { x: 110, y: 380, i: 'fw', t: 'FortiGate', sub: 'running config', k: 'fw', w: 132, info: 'Cấu hình đang chạy thật. Chỉ đổi khi FMG install, hoặc khi có người sửa tại chỗ.' },
    eng2: { x: 330, y: 380, i: 'user', t: 'Admin', sub: 'sửa tại chỗ', info: 'Kỹ sư đăng nhập thẳng FortiGate để sửa, không qua FMG.' },
  },
  links: {
    ea: { a: 'eng', b: 'adom' }, ad: { a: 'adom', b: 'dev', t: 'install', dx: -46 }, fg: { a: 'dev', b: 'fgt', t: 'FGFM tcp/541', dx: 56 }, ef: { a: 'eng2', b: 'fgt' },
  },
  views: [
    { t: 'Install: đẩy xuống', steps: [
      { t: 'Admin sửa policy và object trong ADOM. Đây mới chỉ là sửa dữ liệu trong FMG, firewall chưa đổi.', flows: [{ path: 'eng adom', t: 'sửa', kind: 'ok' }], hot: ['adom'] },
      { t: 'Khi <b>install</b>, FMG sao chép phần ADOM xuống device database trước. Vì vậy xem ở tầng thiết bị sẽ chưa thấy policy mới cho tới khi install.', flows: [{ path: 'adom dev', t: 'sao chép', kind: 'ok' }], hot: ['dev'] },
      { t: 'Rồi FMG đẩy lệnh xuống FortiGate qua kênh <b>FGFM</b> (TCP 541). Tunnel dựng từ phía nào cũng được.', flows: [{ path: 'dev fgt', t: 'cấu hình', kind: 'ok' }], hot: ['fgt'] },
    ] },
    { t: 'Sửa tại chỗ: kéo lên', steps: [
      { t: 'Có người sửa thẳng trên FortiGate. Cấu hình đang chạy giờ khác bản FMG đã lưu.', flows: [{ path: 'eng2 fgt', t: 'thêm policy', kind: 'probe' }], hot: ['fgt'] },
      { t: 'FortiGate gửi keepalive, trong đó có checksum cấu hình. FMG thấy checksum đổi và <b>auto-update</b>: kéo cấu hình về, tạo revision mới, cập nhật device database.', flows: [{ path: 'fgt dev', t: 'auto-update', kind: 'ok' }], hot: ['dev'] },
      { t: 'Chỉ phần cấp thiết bị vào device database. Policy không tự vào package nên Policy Package Status thành <b>Out-of-sync</b>. Phải Import Policy, nếu không install lần sau có thể xoá thay đổi đó.', flows: [{ path: 'adom dev fgt', t: 'install xoá', kind: 'bad' }], hot: ['adom'] },
    ] },
    { t: 'Install làm mất tunnel', steps: [
      { t: 'FMG gửi cả lệnh <b>set</b> (áp thay đổi) lẫn <b>unset</b> (để gỡ). FortiGate áp lệnh set chỉ trong bộ nhớ rồi thử lại FGFM.', flows: [{ path: 'dev fgt', t: 'set + unset', kind: 'ok' }] },
      { t: 'Thay đổi vừa rồi làm mất liên lạc nên tunnel không lên lại.', off: ['fg'], hot: ['fgt'] },
      { t: 'Sau <b>15 phút</b> (cố định) FortiGate chạy lệnh unset để quay về cấu hình cũ. Nếu <b>rollback-allow-reboot</b> bật (mặc định tắt) mà tunnel vẫn chết, nó khởi động lại để lấy cấu hình cũ từ file.', off: ['fg'], sub: { fgt: 'unset sau 15 phút' }, hot: ['fgt'] },
    ] },
  ],
},

'fmg-man-hinh': {
  title: 'FortiManager: đọc trạng thái trước khi install',
  screen: { app: 'FortiManager' },
  views: [
    { t: 'Danh sách thiết bị', screen: {
        crumb: 'Device Manager',
        btns: ['Install Wizard', 'Retrieve Config', 'Import Policy'],
        cols: ['Máy', 'Config Status', 'Policy Package Status', 'Device Settings Status'],
        rows: [['HQ', 'Synchronized', 'Synchronized', 'Synchronized'], ['FGT‑A', 'Synchronized', 'Out-of-sync', 'Auto-Updated'], ['FGT‑B', 'Synchronized', 'Synchronized', 'Modified']] },
      steps: [
        { t: 'HQ: cả ba cột đều khớp. Không có gì cần làm.', hit: 'row.0' },
        { t: 'FGT-A: có người sửa tại chỗ, FMG đã tự lấy về (<b>Auto-Updated</b>) nên Config Status vẫn khớp. Nhưng policy thì không tự vào package: <b>Out-of-sync</b>. Cần Import Policy, nếu không install sau có thể xoá thay đổi đó.', hit: ['cell.1.2', 'cell.1.3', 'btn.2'] },
        { t: 'FGT-B: Config Status vẫn khớp, nhưng Device Settings Status là <b>Modified</b>. Bạn đã sửa cấu hình thiết bị trên FMG mà chưa install. Bấm Install Wizard để đẩy xuống.', hit: ['cell.2.3', 'btn.0'] },
      ] },
    { t: 'Xem trước khi install', screen: {
        crumb: 'Install Wizard › Install Preview',
        btns: ['Huỷ', 'Install'],
        fields: [['Thiết bị', 'FGT-A'], ['Kiểu cài', 'Install Policy Package & Device Settings']],
        pre: 'config firewall address\n  edit "BRANCH-LAN"\n    set subnet 172.16.20.0 255.255.255.0\n  next\nend\nconfig firewall policy\n  edit 12\n    set action accept\n  next\n  delete 15\nend' },
      steps: [
        { t: 'Trước khi cài, wizard cho chọn thiết bị đích và kiểu cài. Kiểu này đẩy cả policy lẫn cấu hình thiết bị.', hit: ['field.0', 'field.1'] },
        { t: '<b>Install Preview</b> cho thấy đúng các lệnh sẽ gửi tới FortiGate. Đọc kỹ ở đây, vì đây là lúc còn huỷ được mà chưa có gì thay đổi.', hit: 'pre' },
        { t: '<b>delete 15</b> là policy ai đó thêm tại chỗ mà chưa được import vào package. Không định xoá thì bấm Huỷ, rồi Import Policy. Chỉ khi các lệnh đúng ý mới bấm Install.', hit: ['pre', 'btn.0'] },
      ] },
  ],
},

'fmg-mapping': {
  title: 'Một object, mỗi chi nhánh một giá trị', h: 340,
  nodes: {
    obj: { x: 220, y: 55, i: 'db', t: 'BRANCH-LAN', sub: 'mặc định 172.16.0.0/16', w: 170, info: 'Một object address dùng chung trong policy. Giá trị mặc định là 172.16.0.0/16, và có thể ghi đè riêng cho từng thiết bị bằng dynamic mapping.' },
    bra: { x: 62, y: 235, i: 'fw', t: 'Branch-A', sub: 'có mapping', k: 'fw', info: 'Có mapping riêng: 172.16.10.0/24.' },
    brb: { x: 220, y: 235, i: 'fw', t: 'Branch-B', sub: 'không mapping', k: 'fw', info: 'Không có mapping, nên dùng giá trị mặc định của object.' },
    brc: { x: 378, y: 235, i: 'fw', t: 'Branch-C', sub: 'có mapping', k: 'fw', info: 'Có mapping riêng: 172.16.30.0/24.' },
  },
  links: {
    a: { a: 'obj', b: 'bra' }, b: { a: 'obj', b: 'brb' }, c: { a: 'obj', b: 'brc' },
  },
  views: [
    { t: 'Install', steps: [
      { t: 'Branch-A và Branch-C có <b>dynamic mapping</b>. Khi install, FMG thay object bằng giá trị riêng của từng máy. Policy chỉ nhắc tên BRANCH-LAN.', flows: [{ path: 'obj bra', t: '172.16.10.0/24', kind: 'ok' }, { path: 'obj brc', t: '172.16.30.0/24', kind: 'ok' }], sub: { bra: '172.16.10.0/24', brc: '172.16.30.0/24' } },
      { t: 'Branch-B không có mapping. Nó không bị lỗi và không bị bỏ qua: nó nhận <b>giá trị mặc định</b> 172.16.0.0/16.', flows: [{ path: 'obj brb', t: '172.16.0.0/16', kind: 'ok' }], sub: { bra: '172.16.10.0/24', brb: '172.16.0.0/16', brc: '172.16.30.0/24' } },
    ] },
    { t: 'Xoá object đang dùng', steps: [
      { t: 'Bạn xoá BRANCH-LAN trong khi policy còn dùng nó. FMG cảnh báo và có nút <i>Where Used</i>. Bỏ qua cảnh báo thì object bị xoá.', off: ['obj'], hot: ['obj'] },
      { t: 'Chỗ tham chiếu bị thay bằng object <b>none</b> (giá trị null). Install xong, traffic khớp policy đó bị chặn ở mọi chi nhánh, trừ khi có policy khác rộng hơn cho qua.', off: ['obj'], sub: { bra: 'policy dùng none', brb: 'policy dùng none', brc: 'policy dùng none' }, hot: ['bra', 'brb', 'brc'] },
    ] },
  ],
},

'wifi-roaming': {
  title: 'Roaming: laptop đi từ AP1 sang AP2', h: 470,
  nodes: {
    lap: { x: 220, y: 45, i: 'laptop', t: 'Laptop', sub: 'client', info: 'Client là bên quyết định có roam hay không. AP chỉ gợi ý.' },
    ap1: { x: 90, y: 185, i: 'ap', t: 'AP1', info: 'AP laptop đang kết nối.' },
    ap2: { x: 350, y: 185, i: 'ap', t: 'AP2', info: 'AP gần hơn khi laptop đi tới.' },
    sw: { x: 220, y: 300, i: 'switch', t: 'Switch', info: 'Nối hai AP với mạng có dây.' },
    rad: { x: 220, y: 415, i: 'server', t: 'RADIUS', sub: 'xác thực 802.1X', info: 'Server xác thực. Nếu mỗi lần roam phải hỏi lại nó thì sẽ có độ trễ.' },
  },
  links: {
    a1: { a: 'lap', b: 'ap1', over: true, dx: -44, dy: 4 }, a2: { a: 'lap', b: 'ap2', over: true, dx: 44, dy: 4 }, u1: { a: 'ap1', b: 'sw' }, u2: { a: 'ap2', b: 'sw' }, sr: { a: 'sw', b: 'rad' },
  },
  views: [
    { t: 'Không có 802.11r', steps: [
      { t: 'Laptop đang kết nối AP1 bằng 802.1X. Tín hiệu AP1 còn tốt.', label: { a1: 'RSSI -55', a2: 'RSSI -75' }, flows: [{ path: 'lap ap1', t: 'dữ liệu', kind: 'ok' }] },
      { t: 'Laptop đi xa AP1. Client tự quyết định roam, rồi gửi yêu cầu kết nối lại tới AP2.', label: { a1: 'RSSI -78', a2: 'RSSI -55' }, flows: [{ path: 'lap ap2', t: 'reassociation', kind: 'probe' }], hot: ['lap'] },
      { t: 'Không bật 11r hay OKC/PMK caching, nên lần roam này phải xác thực lại qua RADIUS. Mỗi lần roam thêm một vòng đi về, gây trễ.', label: { a1: 'RSSI -78', a2: 'RSSI -55' }, flows: [{ path: 'lap ap2 u2:sw sr:rad', back: true, t: 'xác thực lại', kind: 'probe' }], hot: ['rad'] },
    ] },
    { t: 'Có 802.11k, v, r', steps: [
      { t: 'AP1 hỗ trợ roam bằng 11k (đưa danh sách AP lân cận, đỡ phải scan) và 11v (gợi ý chuyển sang AP tốt hơn). Đây chỉ là gợi ý.', label: { a1: 'RSSI -78', a2: 'RSSI -55' }, flows: [{ path: 'ap1 a1:lap', t: '11k, 11v', kind: 'probe' }] },
      { t: 'Laptop chuyển sang AP2 bằng <b>802.11r</b> (Fast Transition), bỏ bước handshake đầy đủ. Lần roam không phải qua RADIUS lại, hợp với voice.', label: { a1: 'RSSI -78', a2: 'RSSI -55' }, flows: [{ path: 'lap ap2', t: 'FT', kind: 'ok' }] },
      { t: 'Cái giá: một số laptop đời cũ không nhận được beacon có 802.11r nên không vào được SSID. Thử tắt 11r hoặc dùng chế độ mixed.', flows: [{ path: 'lap ap2', t: 'không kết nối', kind: 'bad' }], hot: ['lap'] },
    ] },
    { t: 'Sticky client', steps: [
      { t: 'Laptop đã xa AP1 (RSSI -78) và đứng ngay cạnh AP2 (RSSI -55), nhưng vẫn bám AP1. Tốc độ thấp nên nó chiếm nhiều airtime, các client khác còn ít thời gian để truyền.', label: { a1: 'RSSI -78', a2: 'RSSI -55' }, flows: [{ path: 'lap ap1', t: 'vẫn bám AP1', kind: 'bad' }], hot: ['lap'] },
      { t: 'AP chỉ <b>gợi ý</b> bằng 11v. Client là bên quyết định nên có thể phớt lờ. Client sticky bám AP xa là lỗi phổ biến.', label: { a1: 'RSSI -78', a2: 'RSSI -55' }, flows: [{ path: 'ap1 a1:lap', t: 'gợi ý 11v', kind: 'probe' }], hot: ['lap'] },
    ] },
  ],
},

'wifi-co-channel': {
  title: 'Co-channel: AP cùng kênh phải chờ nhau', h: 400,
  nodes: {
    c1: { x: 110, y: 45, i: 'laptop', t: 'Laptop', info: 'Client của AP1.' },
    c2: { x: 330, y: 45, i: 'phone', t: 'Điện thoại', info: 'Client của AP2.' },
    ap1: { x: 110, y: 190, i: 'ap', t: 'AP1', sub: 'kênh 6', info: 'AP trên 2.4 GHz. Kênh phải chọn cho khỏi nghe nhau.' },
    ap2: { x: 330, y: 190, i: 'ap', t: 'AP2', sub: 'kênh 6', info: 'AP ở gần AP1, nghe được AP1.' },
    ap3: { x: 220, y: 340, i: 'ap', t: 'AP3', sub: 'kênh 6', info: 'AP thứ ba, cũng nghe được hai AP kia.' },
  },
  links: {
    ca: { a: 'c1', b: 'ap1', over: true }, cb: { a: 'c2', b: 'ap2', over: true },
    x12: { a: 'ap1', b: 'ap2', over: true, t: 'nghe nhau', dy: -12 }, x13: { a: 'ap1', b: 'ap3', over: true, t: 'nghe nhau', dx: -34 }, x23: { a: 'ap2', b: 'ap3', over: true, t: 'nghe nhau', dx: 34 },
  },
  views: [
    { t: 'Cùng kênh 6', steps: [
      { t: 'Ba AP cùng kênh 6 và nghe thấy nhau. Khi AP1 đang phát, các AP còn lại phải chờ.', sub: { ap2: 'chờ', ap3: 'chờ' }, flows: [{ path: 'c1 ap1', t: 'đang phát', kind: 'ok' }], hot: ['ap1'] },
      { t: 'Lượt sau thì AP1 chờ và AP2 phát. Không có gói lỗi, nhưng mọi AP chia nhau <b>airtime</b>. Đây là lý do thêm AP mà Wi-Fi chậm hơn.', sub: { ap1: 'chờ', ap3: 'chờ' }, flows: [{ path: 'c2 ap2', t: 'đang phát', kind: 'ok' }], hot: ['ap2'] },
    ] },
    { t: 'Đổi sang kênh 1, 6, 11', steps: [
      { t: 'Ở 2.4 GHz chỉ có 3 kênh 20 MHz không chồng nhau: 1, 6 và 11. Mỗi AP một kênh.', sub: { ap1: 'kênh 1', ap2: 'kênh 6', ap3: 'kênh 11' }, off: ['x12', 'x13', 'x23'], label: { x12: 'khác kênh', x13: 'khác kênh', x23: 'khác kênh' } },
      { t: 'Khác kênh nên các AP không phải chờ nhau, hai AP phát cùng lúc. Với nhiều AP hơn thì vẫn phải lặp lại kênh, nên kênh lặp phải đặt xa nhau.', sub: { ap1: 'kênh 1', ap2: 'kênh 6', ap3: 'kênh 11' }, off: ['x12', 'x13', 'x23'], label: { x12: 'khác kênh', x13: 'khác kênh', x23: 'khác kênh' }, flows: [{ path: 'c1 ap1', t: 'đang phát', kind: 'ok' }, { path: 'c2 ap2', t: 'đang phát', kind: 'ok' }] },
    ] },
    { t: 'Chọn kênh 1 và 3', steps: [
      { t: 'AP1 kênh 1 và AP2 kênh 3: lệch kênh nhưng phổ vẫn chồng lên nhau. Đây là <b>adjacent-channel</b>.', sub: { ap1: 'kênh 1', ap2: 'kênh 3', ap3: 'kênh 11' }, off: ['x13', 'x23'], label: { x12: 'chồng phổ', x13: 'khác kênh', x23: 'khác kênh' }, hot: ['ap1', 'ap2'] },
      { t: 'Hai AP không chờ nhau mà phát đè lên nhau, gây lỗi gói. Nên dùng kênh 1, 6, 11 chứ đừng đặt kênh lệch nhau.', sub: { ap1: 'kênh 1', ap2: 'kênh 3', ap3: 'kênh 11' }, off: ['x13', 'x23'], label: { x12: 'chồng phổ', x13: 'khác kênh', x23: 'khác kênh' }, flows: [{ path: 'c1 ap1', t: 'lỗi gói', kind: 'bad' }, { path: 'c2 ap2', t: 'lỗi gói', kind: 'bad' }], hot: ['ap1', 'ap2'] },
    ] },
  ],
},

'wifi-central-local': {
  title: 'Central switching và local switching', h: 470,
  nodes: {
    srvh: { x: 330, y: 45, i: 'server', t: 'Server', sub: 'trụ sở', info: 'Dịch vụ nội bộ ở trụ sở, sau controller.' },
    cl: { x: 110, y: 45, i: 'laptop', t: 'Laptop', sub: 'Wi-Fi, chi nhánh', info: 'Client Wi-Fi ở chi nhánh.' },
    wlc: { x: 330, y: 175, i: 'wlc', t: 'WLC', sub: 'trụ sở', info: 'Controller ở trụ sở. Với central switching, nó là chỗ traffic client ra khỏi tunnel và vào VLAN.' },
    ap: { x: 110, y: 175, i: 'ap', t: 'AP chi nhánh', info: 'AP thuộc WLC. Dựng CAPWAP tunnel về WLC, và có thể thả traffic ra tại chỗ tuỳ chế độ.' },
    sw: { x: 110, y: 305, i: 'switch', t: 'Switch', sub: 'chi nhánh', info: 'Switch ở chi nhánh. Với local switching, traffic client ra VLAN ở đây.' },
    wan: { x: 330, y: 305, i: 'cloud', t: 'WAN', k: 'cloud', info: 'Đường WAN nối chi nhánh với trụ sở. Tunnel CAPWAP đi qua đây.' },
    srvb: { x: 110, y: 425, i: 'server', t: 'Server', sub: 'chi nhánh', info: 'Dịch vụ nội bộ ở chi nhánh (ví dụ máy in, file server).' },
  },
  links: {
    air: { a: 'cl', b: 'ap', over: true }, c1: { a: 'ap', b: 'sw' }, c2: { a: 'sw', b: 'srvb' }, c3: { a: 'sw', b: 'wan' }, c4: { a: 'wan', b: 'wlc' }, c5: { a: 'wlc', b: 'srvh' },
    tun: { a: 'ap', b: 'wlc', over: true, t: 'CAPWAP', dy: -12 },
  },
  views: [
    { t: 'Central switching', steps: [
      { t: 'Client gửi dữ liệu tới AP chi nhánh qua Wi-Fi.', flows: [{ path: 'cl ap', t: 'dữ liệu', kind: 'ok' }] },
      { t: 'AP bọc traffic client vào <b>CAPWAP tunnel</b> (UDP 5246 control, 5247 data) gửi về WLC. Về vật lý gói đi qua switch và WAN, nhưng logic là một tunnel AP tới WLC.', flows: [{ path: 'ap tun:wlc', kind: 'ok' }] },
      { t: 'WLC thả traffic ra VLAN tại trụ sở. Mọi traffic của client đều qua WAN, kể cả khi đích nằm ngay tại chi nhánh.', flows: [{ path: 'wlc srvh', t: 'ra VLAN trụ sở', kind: 'ok' }], hot: ['wlc'] },
    ] },
    { t: 'Local switching', steps: [
      { t: 'AP vẫn thuộc WLC (Cisco gọi là FlexConnect, Aruba gọi là bridge mode) nhưng dữ liệu client không vào tunnel. AP thả thẳng ra VLAN tại switch chi nhánh.', flows: [{ path: 'cl ap c1:sw c2:srvb', t: 'ra tại chỗ', kind: 'ok' }], hot: ['sw'] },
      { t: 'Chỉ phần điều khiển còn đi tunnel về WLC. Traffic tới server chi nhánh không phải qua WAN, và Internet có thể thoát tại chỗ.', flows: [{ path: 'ap tun:wlc', kind: 'probe' }] },
    ] },
    { t: 'WAN đứt', steps: [
      { t: 'WAN đứt (hoặc WLC chết): AP không còn liên lạc được với WLC, tunnel chết. Với central switching, dữ liệu client không còn đường ra, client mất mạng.', off: ['wan', 'tun'], flows: [{ path: 'cl ap', t: 'mất mạng', kind: 'bad' }], hot: ['ap'] },
      { t: 'Với local switching, AP vẫn switch tại chỗ nên client tiếp tục dùng mạng. Phần cần RADIUS ở trung tâm thì phải có phương án dự phòng riêng.', off: ['wan', 'tun'], flows: [{ path: 'cl ap c1:sw c2:srvb', t: 'vẫn chạy', kind: 'ok' }] },
    ] },
  ],
},

'radius-8021x': {
  title: '802.1X: client, authenticator, RADIUS, AD', h: 290,
  nodes: {
    cl: { x: 110, y: 50, i: 'laptop', t: 'Laptop', sub: 'supplicant', info: 'Client. Nói EAP với RADIUS server, đi qua authenticator.' },
    wlc: { x: 330, y: 50, i: 'wlc', t: 'AP / WLC', sub: 'authenticator', w: 124, info: 'Chặn hay mở cổng. Nó không tự quyết, chỉ chuyển tiếp EAP của client vào RADIUS và áp kết quả (VLAN, role).' },
    rad: { x: 330, y: 200, i: 'server', t: 'RADIUS', sub: 'auth server', info: 'Quyết định cho vào hay không. Có thể là ISE, ClearPass, FreeRADIUS hoặc NPS.' },
    ad: { x: 110, y: 200, i: 'db', t: 'AD', sub: 'tài khoản', info: 'Nơi lưu user và nhóm. RADIUS server tra ở đây để biết user có hợp lệ không.' },
  },
  links: {
    air: { a: 'cl', b: 'wlc', over: true }, wr: { a: 'wlc', b: 'rad' }, ra: { a: 'rad', b: 'ad' },
  },
  views: [
    { t: 'Đậu 802.1X', steps: [
      { t: 'Client kết nối SSID WPA2/WPA3-Enterprise. Cổng bị chặn, chỉ EAPOL được đi qua. Authenticator hỏi danh tính của client (EAP-Request/Identity).', flows: [{ path: 'cl wlc', back: true, t: 'EAPOL', kind: 'probe' }] },
      { t: 'Authenticator đóng gói EAP vào <b>Access-Request</b> gửi tới RADIUS. Client và server trao đổi EAP qua nó (có thể có nhiều Access-Challenge, đó là bình thường).', flows: [{ path: 'cl wlc rad', back: true, t: 'EAP', kind: 'probe' }] },
      { t: 'RADIUS server kiểm tra user trong AD.', flows: [{ path: 'rad ra:ad', back: true, t: 'tra user', kind: 'probe' }] },
      { t: 'Server trả <b>Access-Accept</b> kèm VLAN. Authenticator áp VLAN 20 cho client, rồi hai bên chạy 4-way handshake và client vào mạng.', sub: { wlc: 'client → VLAN 20' }, flows: [{ path: 'rad wlc cl', t: 'Accept + VLAN 20', kind: 'ok' }] },
    ] },
    { t: 'Access-Reject', steps: [
      { t: 'User nhập sai mật khẩu, hoặc chứng chỉ không hợp lệ, hoặc policy không khớp. Server từ chối.', flows: [{ path: 'cl wlc rad', t: 'EAP', kind: 'probe' }] },
      { t: 'Server trả <b>Access-Reject</b>. Cổng của client vẫn bị chặn. Xem lý do ở log RADIUS server (ISE Live Logs, ClearPass Access Tracker).', flows: [{ path: 'rad wlc', t: 'Access-Reject', kind: 'bad' }], hot: ['wlc'] },
    ] },
    { t: 'Shared secret sai', steps: [
      { t: 'Authenticator gửi Access-Request. Shared secret khai ở hai đầu không giống nhau.', flows: [{ path: 'wlc rad', t: 'Access-Request', kind: 'probe' }] },
      { t: 'Server không trả lời gì, cũng không có Reject: WLC chỉ chờ rồi timeout. Trong log RADIUS thường không thấy request. Log lỗi của server có thể ghi bad authenticator.', flows: [{ path: 'wlc rad', t: 'im lặng', kind: 'bad' }], hot: ['rad'] },
      { t: 'Khi không thấy request, kiểm tra theo thứ tự: đường đi và firewall, IP nguồn của authenticator có khai đúng trên server không, rồi shared secret.', hot: ['rad', 'wlc'] },
    ] },
  ],
},

'radius-coa-guest': {
  title: 'Guest portal: MAB, redirect và CoA', h: 400,
  nodes: {
    cl: { x: 110, y: 50, i: 'phone', t: 'Guest', sub: 'điện thoại', info: 'Khách, không có supplicant 802.1X. Ban đầu chỉ tới được portal.' },
    net: { x: 330, y: 50, i: 'cloud', t: 'Internet', k: 'cloud', info: 'Mạng thật mà guest muốn tới. Chỉ mở sau khi đăng nhập portal và nhận CoA.' },
    wlc: { x: 220, y: 190, i: 'wlc', t: 'WLC', sub: 'authenticator', info: 'Hỏi RADIUS, rồi áp ACL, redirect hoặc quyền thật theo kết quả server trả về.' },
    rad: { x: 110, y: 335, i: 'server', t: 'RADIUS', sub: 'ISE, ClearPass', info: 'Quyết định quyền của guest, ở hai thời điểm: trước và sau khi đăng nhập portal.' },
    portal: { x: 330, y: 335, i: 'web', t: 'Portal', sub: 'guest portal', info: 'Trang đăng nhập cho khách. ISE có sẵn portal, Aruba dùng ClearPass Guest.' },
  },
  links: {
    cw: { a: 'cl', b: 'wlc', over: true }, wn: { a: 'wlc', b: 'net' }, wr: { a: 'wlc', b: 'rad' }, wp: { a: 'wlc', b: 'portal' }, rp: { a: 'rad', b: 'portal', t: 'xác thực', dy: 12 },
  },
  views: [
    { t: 'Tới khi đăng nhập', steps: [
      { t: 'Guest vào SSID mở. Với <b>MAB</b>, WLC dùng địa chỉ MAC của máy làm tên và mật khẩu, gửi tới RADIUS.', flows: [{ path: 'cl wlc rad', t: 'MAB: MAC', kind: 'probe' }] },
      { t: 'RADIUS chưa biết guest là ai nên trả Accept kèm <b>URL redirect</b> và ACL chỉ cho phép tới portal. Guest chưa ra Internet được.', flows: [{ path: 'rad wlc cl', t: 'redirect + ACL', kind: 'ok' }], off: ['wn'], label: { wn: 'ACL chặn' }, hot: ['wlc'] },
      { t: 'Trình duyệt bị đẩy tới portal. Guest đăng nhập ở đó. Hay hỏng ở bước này: ACL redirect sai hoặc DNS không phân giải được.', flows: [{ path: 'cl wlc wp:portal', t: 'đăng nhập', kind: 'ok' }], off: ['wn'], label: { wn: 'ACL chặn' } },
    ] },
    { t: 'CoA cấp quyền', steps: [
      { t: 'Đăng nhập xong, server gửi <b>CoA</b> tới WLC để đổi quyền. Hướng ngược với Access-Request, nên firewall phải mở chiều từ server về WLC.', flows: [{ path: 'rad wlc', t: 'CoA', kind: 'probe' }], hot: ['wlc'] },
      { t: 'WLC áp quyền thật, bỏ ACL redirect. Giờ guest ra được Internet.', sub: { wlc: 'quyền đầy đủ' }, flows: [{ path: 'cl wlc net', t: 'ra Internet', kind: 'ok' }] },
    ] },
    { t: 'CoA không tới', steps: [
      { t: 'Guest đã đăng nhập portal. Server gửi CoA tới port 3799, nhưng WLC Cisco mặc định nghe UDP 1700.', flows: [{ path: 'rad wlc', t: 'CoA, port 3799', kind: 'bad' }], hot: ['wlc'] },
      { t: 'WLC không nhận CoA nên giữ nguyên ACL redirect. Guest đã đăng nhập mà vẫn bị giới hạn. Port CoA khai trên server phải khớp port thiết bị nghe. Key khác nhau hoặc firewall chặn cũng gây ra lỗi này.', off: ['wn'], label: { wn: 'ACL chặn' }, flows: [{ path: 'cl wlc', t: 'vẫn bị giới hạn', kind: 'bad' }], hot: ['wlc'] },
    ] },
  ],
},

'aws-vpc': {
  title: 'VPC: public subnet, private subnet và hai cửa ra', h: 470,
  zones: [{ x: 8, y: 205, w: 424, h: 122, t: 'Public subnet 10.0.1.0/24' }, { x: 8, y: 342, w: 424, h: 122, t: 'Private subnet 10.0.2.0/24' }],
  nodes: {
    net: { x: 220, y: 40, i: 'web', t: 'Internet', sub: '198.51.100.10', k: 'cloud', info: 'Máy ngoài Internet. Nó chỉ thấy public IP, không thấy IP 10.x trong VPC.' },
    igw: { x: 220, y: 150, i: 'router', t: 'Internet Gateway', w: 156, info: 'Cửa ra Internet của VPC. Nó đổi một-một giữa IP private và public IP của từng EC2. Không tính phí giờ, chỉ tính phí dữ liệu ra.' },
    web: { x: 340, y: 262, i: 'server', t: 'EC2 web', sub: 'có public IP', w: 136, info: 'Máy ở public subnet, IP private 10.0.1.10. Bản thân hệ điều hành chỉ thấy IP private.' },
    nat: { x: 96, y: 262, i: 'router', t: 'NAT Gateway', sub: 'có Elastic IP', w: 120, info: 'Cho máy ở private subnet đi ra Internet. Tính phí theo giờ và theo GB, và nằm trong một AZ (loại zonal).' },
    app: { x: 96, y: 399, i: 'db', t: 'EC2 database', sub: '10.0.2.20', w: 120, info: 'Máy ở private subnet, không có public IP. Route 0.0.0.0/0 của subnet trỏ tới NAT Gateway.' },
  },
  links: { a: { a: 'net', b: 'igw' }, b: { a: 'igw', b: 'web' }, c: { a: 'igw', b: 'nat' }, d: { a: 'nat', b: 'app' } },
  views: [
    { t: 'Public subnet', steps: [
      { t: 'EC2 web gửi gói ra ngoài. Route table của subnet có <b>0.0.0.0/0 → Internet Gateway</b>. Chính dòng này làm subnet thành public, không phải cái tên.', flows: [{ path: 'web igw', t: 'nguồn 10.0.1.10', kind: 'probe' }], hot: ['igw'] },
      { t: 'Internet Gateway đổi nguồn từ IP private sang public IP của đúng EC2 đó, rồi gửi đi. Chiều về đổi ngược lại.', flows: [{ path: 'web igw net', back: true, t: 'HTTPS', kind: 'ok' }] },
      { t: 'Khách ngoài cũng gọi vào được public IP này, nếu Security Group và NACL cho phép.', flows: [{ path: 'net igw web', t: 'khách vào', kind: 'ok' }] },
    ] },
    { t: 'Private subnet', steps: [
      { t: 'Database cần tải bản vá. Subnet của nó có <b>0.0.0.0/0 → NAT Gateway</b>. NAT Gateway nằm ở public subnet nên ra được Internet.', flows: [{ path: 'app nat igw net', back: true, t: 'tải bản vá', kind: 'ok' }] },
      { t: 'Người ngoài gọi tới Elastic IP của NAT Gateway thì không có kết nối nào để khớp, gói bị bỏ. NAT Gateway chỉ cho chiều từ trong ra.', flows: [{ path: 'net igw nat', t: 'gọi vào', kind: 'bad' }], hot: ['nat'] },
    ] },
    { t: 'Lỗi: thiếu public IP', steps: [
      { t: 'EC2 nằm ở public subnet, route đúng, nhưng lúc tạo không gắn public IP.', sub: { web: 'chỉ có 10.0.1.10' }, hot: ['web'] },
      { t: 'Gói tới Internet Gateway mà không có public IP để đổi sang nên bị bỏ. Nhìn route table thì mọi thứ vẫn đúng.', sub: { web: 'chỉ có 10.0.1.10' }, flows: [{ path: 'web igw', t: 'không ra được', kind: 'bad' }], hot: ['igw'] },
      { t: 'Sửa: gắn <b>Elastic IP</b> cho EC2. Nếu nó không cần ai gọi vào, chuyển sang private subnet và đi qua NAT Gateway thì hợp hơn.', flows: [{ path: 'web igw net', back: true, t: 'HTTPS', kind: 'ok' }] },
    ] },
    { t: 'Lỗi: hỏng AZ của NAT', steps: [
      { t: 'NAT Gateway loại zonal nằm trong một AZ. AZ đó hỏng thì NAT Gateway chết theo.', off: ['nat'], hot: ['app'] },
      { t: 'Mọi private subnet đang trỏ vào nó mất đường ra, <b>kể cả subnet ở AZ khác còn sống</b>. Vì vậy AWS khuyên mỗi AZ một NAT Gateway, subnet nào dùng cái cùng AZ.', off: ['nat'], flows: [{ path: 'app nat', t: 'mất đường ra', kind: 'bad' }] },
    ] },
  ],
},

'aws-sg-nacl': {
  title: 'Gói đi và gói về qua NACL, Security Group', h: 440,
  nodes: {
    cli: { x: 220, y: 40, i: 'laptop', t: 'Khách', sub: '203.0.113.50:51000', w: 150, info: 'Khách mở web. Port nguồn 51000 do máy khách tự chọn, nên gói trả lời sẽ có port đích 51000.' },
    nacl: { x: 220, y: 160, i: 'doc', t: 'Network ACL', sub: 'stateless, theo subnet', w: 170, info: 'Gắn vào subnet. Có cả allow và deny, xét theo số thứ tự từ nhỏ tới lớn, dừng ở dòng đầu khớp. Không nhớ kết nối.' },
    sg: { x: 220, y: 280, i: 'key', t: 'Security Group', sub: 'stateful, theo máy', w: 160, info: 'Gắn vào card mạng của EC2. Chỉ có rule allow, mọi rule được gộp lại. Nhớ kết nối nên chiều về tự qua.' },
    ec2: { x: 220, y: 400, i: 'server', t: 'EC2 web', sub: '10.0.1.10:443', w: 130, info: 'Web server nghe port 443.' },
  },
  links: { a: { a: 'cli', b: 'nacl' }, b: { a: 'nacl', b: 'sg' }, c: { a: 'sg', b: 'ec2' } },
  views: [
    { t: 'Cấu hình đúng', steps: [
      { t: 'Khách gửi gói tới port <b>443</b>. NACL có inbound 443 nên cho qua. Security Group có inbound 443 nên cho qua và nhớ kết nối này.', flows: [{ path: 'cli nacl sg ec2', t: 'đến :443', kind: 'ok' }] },
      { t: 'Web trả lời tới port <b>51000</b> của khách. Security Group nhớ kết nối nên cho ra, không cần rule. NACL không nhớ, phải có outbound 1024-65535.', flows: [{ path: 'ec2 sg nacl cli', t: 'đến :51000', kind: 'ok' }] },
    ] },
    { t: 'Lỗi: NACL quên chiều về', steps: [
      { t: 'NACL riêng chỉ mở 443 cả hai chiều. Gói của khách vào tới web bình thường.', flows: [{ path: 'cli nacl sg ec2', t: 'đến :443', kind: 'ok' }] },
      { t: 'Gói trả lời có port đích 51000, không khớp outbound 443, rơi vào dòng * và bị chặn. Khách thấy timeout, dù bắt gói trên web vẫn thấy SYN tới.', flows: [{ path: 'ec2 sg nacl', t: 'đến :51000', kind: 'bad' }], hot: ['nacl'] },
      { t: 'Flow log ghi hai dòng: chiều vào <b>ACCEPT</b>, chiều ra <b>REJECT</b>. Thấy cặp này thì nghĩ ngay tới NACL, vì Security Group không chặn gói trả lời.', hot: ['nacl'], flows: [{ path: 'ec2 sg nacl', t: 'REJECT', kind: 'bad' }] },
    ] },
    { t: 'Lỗi: SG chưa mở', steps: [
      { t: 'Security Group mới tạo không có rule inbound nào, nghĩa là chặn hết chiều vào. Khách chỉ thấy timeout, không có thông báo từ chối.', flows: [{ path: 'cli nacl sg', t: 'đến :443', kind: 'bad' }], hot: ['sg'] },
      { t: 'Flow log chỉ có một dòng chiều vào <b>REJECT</b>. Thêm inbound 443 là đủ, không cần rule chiều ra cho gói trả lời.', flows: [{ path: 'cli nacl sg ec2', back: true, t: 'đã mở 443', kind: 'ok' }] },
    ] },
    { t: 'Chặn một IP', steps: [
      { t: 'IP 203.0.113.50 quét web liên tục. Security Group không có deny nên không chặn riêng một IP được khi đang mở cho mọi người.', flows: [{ path: 'cli nacl sg ec2', t: 'quét web', kind: 'bad' }], hot: ['sg'] },
      { t: 'Thêm vào NACL dòng <b>deny 203.0.113.50/32</b> có số nhỏ hơn dòng allow. NACL dừng ở dòng đầu khớp nên đặt sau thì vô tác dụng.', flows: [{ path: 'cli nacl', t: 'deny', kind: 'bad' }], hot: ['nacl'] },
    ] },
  ],
},

'aws-hybrid-vpn': {
  title: 'Nối trụ sở với AWS bằng hai tunnel', h: 270,
  nodes: {
    fw: { x: 90, y: 60, i: 'fw', t: 'FortiGate', sub: 'trụ sở, AS 65010', k: 'fw', w: 130, info: 'Customer gateway device, tức đầu VPN phía mình. Phải dựng cả hai tunnel.' },
    tgw: { x: 350, y: 60, i: 'router', t: 'Transit Gateway', sub: 'AWS, AS 64512', w: 136, info: 'Đầu VPN phía AWS. Nếu chỉ có một VPC thì có thể dùng virtual private gateway thay chỗ này.' },
    pc: { x: 90, y: 220, i: 'pc', t: 'PC trụ sở', sub: '10.0.1.20', info: 'Máy ở trụ sở, cần vào EC2.' },
    ec2: { x: 350, y: 220, i: 'server', t: 'EC2', sub: '10.20.1.10', info: 'Máy trong VPC 10.20.0.0/16. Route table của subnet phải có đường về 10.0.0.0/16 qua Transit Gateway.' },
  },
  links: { lan: { a: 'pc', b: 'fw' }, t1: { a: 'fw', b: 'tgw', over: true, bend: -16, t: 'tunnel 1', dy: -12 }, t2: { a: 'fw', b: 'tgw', over: true, bend: 16, t: 'tunnel 2', dy: 14 }, vpc: { a: 'tgw', b: 'ec2', t: 'VPC attachment', dx: -58 } },
  views: [
    { t: 'Bình thường', steps: [
      { t: 'BGP chạy trên cả hai tunnel. FortiGate học 10.20.0.0/16, AWS học 10.0.0.0/16. Gói từ trụ sở vào tunnel 1 tới EC2.', flows: [{ path: 'pc fw t1:tgw ec2', t: 'tới EC2', kind: 'ok' }] },
      { t: 'AWS tự chọn tunnel cho chiều về, có thể là <b>tunnel 2</b>. Firewall của mình phải chấp nhận gói đi một tunnel, về tunnel kia.', flows: [{ path: 'pc fw t1:tgw ec2', t: 'đi', kind: 'ok' }, { path: 'ec2 tgw t2:fw pc', t: 'về', kind: 'probe' }] },
    ] },
    { t: 'Một tunnel mất', steps: [
      { t: 'AWS bảo trì một đầu tunnel, tunnel 1 xuống. Đây là chuyện bình thường, không phải sự cố hiếm.', off: ['t1'], hot: ['fw'] },
      { t: 'Đã dựng đủ hai tunnel thì BGP bỏ route qua tunnel 1, traffic sang tunnel 2.', off: ['t1'], flows: [{ path: 'pc fw t2:tgw ec2', back: true, t: 'qua tunnel 2', kind: 'ok' }] },
      { t: 'Chỉ dựng một tunnel cho nhanh thì lúc này mất kết nối hoàn toàn.', off: ['t1', 't2'], flows: [{ path: 'pc fw', t: 'hết đường', kind: 'bad' }], hot: ['fw'] },
    ] },
    { t: 'Lỗi: thiếu route về', steps: [
      { t: 'VPN up, BGP up. Gói từ trụ sở tới được EC2.', flows: [{ path: 'pc fw t1:tgw ec2', t: 'tới EC2', kind: 'ok' }] },
      { t: 'EC2 trả lời, nhưng route table của subnet không có dòng 10.0.0.0/16. Gói không vào được Transit Gateway và mất.', flows: [{ path: 'ec2 tgw', t: 'không có route', kind: 'bad' }], hot: ['ec2'] },
      { t: 'Sửa: thêm <b>10.0.0.0/16 → Transit Gateway</b> vào route table của subnet. BGP chỉ đưa route tới Transit Gateway, không tự điền vào VPC.', flows: [{ path: 'ec2 tgw t1:fw pc', t: 'trả lời', kind: 'ok' }] },
    ] },
  ],
},

'aws-inspection': {
  title: 'Firewall tập trung sau Transit Gateway', h: 360,
  zones: [{ x: 8, y: 246, w: 424, h: 108, t: 'VPC firewall' }],
  nodes: {
    a: { x: 76, y: 50, i: 'cloud', t: 'VPC A', sub: '10.20.0.0/16', k: 'cloud', info: 'VPC ứng dụng. Mọi traffic ra khỏi VPC đều trỏ về Transit Gateway.' },
    b: { x: 364, y: 50, i: 'cloud', t: 'VPC B', sub: '10.30.0.0/16', k: 'cloud', info: 'VPC dữ liệu. Muốn tới đây phải qua firewall.' },
    tgw: { x: 220, y: 160, i: 'router', t: 'Transit Gateway', w: 144, info: 'Nối các VPC. Route table của nó đẩy traffic giữa VPC A và B vào VPC firewall trước.' },
    fa: { x: 100, y: 290, i: 'fw', t: 'Firewall 1', sub: 'AZ a', k: 'fw', info: 'Firewall chạy trên EC2. Phải tắt source/destination check thì mới chuyển tiếp được gói không phải của nó.' },
    fb: { x: 280, y: 290, i: 'fw', t: 'Firewall 2', sub: 'AZ b', k: 'fw', info: 'Firewall ở AZ khác, không chia sẻ session với firewall 1 trong ví dụ này.' },
  },
  links: { la: { a: 'a', b: 'tgw' }, lb: { a: 'b', b: 'tgw' }, l1: { a: 'tgw', b: 'fa' }, l2: { a: 'tgw', b: 'fb' } },
  views: [
    { t: 'Chiều đi', steps: [
      { t: 'VPC A gọi VPC B. Transit Gateway không chuyển thẳng mà đẩy sang VPC firewall.', flows: [{ path: 'a tgw fa', t: 'SYN', kind: 'probe' }], hot: ['fa'] },
      { t: 'Firewall 1 cho phép, ghi session, trả gói về Transit Gateway để đi tiếp tới VPC B.', flows: [{ path: 'fa tgw b', t: 'SYN', kind: 'ok' }] },
    ] },
    { t: 'Lỗi: về nhầm firewall', steps: [
      { t: 'VPC B trả lời từ một máy ở AZ b. Mặc định Transit Gateway ưu tiên giữ traffic trong cùng AZ, nên gói về rơi vào firewall 2.', flows: [{ path: 'b tgw fb', t: 'SYN-ACK', kind: 'probe' }], hot: ['fb'] },
      { t: 'Firewall 2 chưa từng thấy SYN nên bỏ gói. Lúc được lúc không, tuỳ máy nằm ở AZ nào, nên rất khó đoán.', sub: { fb: 'không có session' }, flows: [{ path: 'tgw fb', t: 'drop', kind: 'bad' }], hot: ['fb'] },
    ] },
    { t: 'Bật appliance mode', steps: [
      { t: 'Bật <b>appliance mode</b> trên attachment của VPC firewall. Transit Gateway giữ cả hai chiều của một flow vào cùng một firewall.', flows: [{ path: 'b tgw fa', t: 'SYN-ACK', kind: 'ok' }], hot: ['tgw'] },
      { t: 'Firewall 1 có session nên cho qua, kết nối thành công. Nhớ bật ở attachment của VPC firewall, không phải ở VPC A hay B.', flows: [{ path: 'fa tgw a', t: 'SYN-ACK', kind: 'ok' }] },
    ] },
  ],
},

'ts-khoanh-vung': {
  title: 'Khoanh vùng: mỗi phép thử loại bớt một nửa', h: 270,
  nodes: {
    pc: { x: 60, y: 60, i: 'pc', t: 'PC', sub: '10.0.1.20', w: 100, info: 'Nơi bắt đầu thử. Luôn thử từ đúng máy đang bị lỗi trước.' },
    sw: { x: 220, y: 60, i: 'l3', t: 'Gateway', sub: '10.0.1.1', w: 100, info: 'Gateway của VLAN. Ping được nó nghĩa là dây, VLAN và IP của máy đều ổn.' },
    fw: { x: 380, y: 60, i: 'fw', t: 'Firewall', sub: 'policy + NAT', k: 'fw', w: 100, info: 'Có thể cho ping mà chặn port, hoặc ngược lại.' },
    dns: { x: 60, y: 220, i: 'db', t: 'DNS', sub: '10.0.0.53', w: 100, info: 'Đổi tên thành IP. Hỏng DNS thì người dùng nói "mất mạng", dù mạng vẫn thông.' },
    srv: { x: 380, y: 220, i: 'server', t: 'Web', sub: '10.0.20.7:443', w: 106, info: 'Server đích. Cổng 443 đóng thì nó trả RST, khác với bị firewall bỏ gói.' },
  },
  links: { a: { a: 'pc', b: 'sw' }, b: { a: 'sw', b: 'fw' }, c: { a: 'fw', b: 'srv' }, d: { a: 'sw', b: 'dns' } },
  views: [
    { t: 'Ba phép thử', steps: [
      { t: 'Thử 1: <b>ping gateway</b>. Được thì bỏ qua dây, VLAN, IP của máy. Không được thì chỉ tìm trong đoạn này.', flows: [{ path: 'pc sw', back: true, t: 'ping', kind: 'ok' }] },
      { t: 'Thử 2: <b>hỏi DNS</b> bằng nslookup. Ra đúng IP thì bỏ qua DNS.', flows: [{ path: 'pc sw dns', back: true, t: 'nslookup', kind: 'ok' }] },
      { t: 'Thử 3: <b>mở đúng port</b> tới đích. Ping server chưa đủ, vì firewall có thể cho ping mà chặn 443.', flows: [{ path: 'pc sw fw srv', back: true, t: 'TCP 443', kind: 'ok' }] },
    ] },
    { t: 'Không ai trả lời', steps: [
      { t: 'Mở port 443 thì chờ mãi rồi <b>timeout</b>. Gói bị bỏ im lặng ở đâu đó: firewall chặn, sai route, hoặc mất chiều về.', flows: [{ path: 'pc sw fw', t: 'SYN', kind: 'bad' }], hot: ['fw'] },
      { t: 'Bắt gói ở firewall, hai phía. Thấy SYN vào mà không thấy ra: lỗi ở chính firewall. Thấy ra mà không có trả lời: lỗi ở phía sau nó.', hot: ['fw'], flows: [{ path: 'pc sw fw', t: 'SYN', kind: 'probe' }] },
    ] },
    { t: 'Bị từ chối ngay', steps: [
      { t: 'Mở port 443 thì báo <b>connection refused</b>. Server trả RST: đường đi hai chiều đều thông, nhưng không có dịch vụ nào nghe port đó.', flows: [{ path: 'srv fw sw pc', t: 'RST', kind: 'bad' }], hot: ['srv'] },
      { t: 'Chuyển cho đội server kèm bằng chứng. Nhớ ngoại lệ: firewall cũng có thể được đặt để trả RST thay server, nên vẫn cần xem log policy.', hot: ['srv', 'fw'] },
    ] },
    { t: 'DNS hỏng', steps: [
      { t: 'Người dùng báo mất mạng. Mở web bằng tên thì lỗi, hỏi DNS không ai trả lời.', off: ['dns'], flows: [{ path: 'pc sw', t: 'nslookup', kind: 'bad' }] },
      { t: 'Mở port 443 tới IP 10.0.20.7 vẫn được. Vậy mạng thông, chỉ DNS hỏng. Một phép thử này tiết kiệm cả buổi tìm trong routing.', off: ['dns'], flows: [{ path: 'pc sw fw srv', back: true, t: 'TCP 443 theo IP', kind: 'ok' }] },
    ] },
  ],
},

'ts-mtu': {
  title: 'Ping được, web treo: lỗ đen MTU', h: 270,
  nodes: {
    pc: { x: 66, y: 60, i: 'pc', t: 'PC', sub: 'MTU 1500', w: 100, info: 'Trong gói SYN, PC nói với server: gửi cho tôi tối đa 1460 byte data mỗi gói (MSS).' },
    fa: { x: 66, y: 220, i: 'fw', t: 'Firewall A', sub: 'đầu VPN', k: 'fw', w: 116, info: 'Đầu VPN phía người dùng. Chỉnh MSS ở đây hoặc ở đầu kia đều được.' },
    fb: { x: 370, y: 220, i: 'fw', t: 'Firewall B', sub: 'đầu VPN', k: 'fw', w: 116, info: 'Đầu VPN phía server. Gói lớn từ server tới đây thì không chui vừa tunnel.' },
    srv: { x: 370, y: 60, i: 'server', t: 'Web server', sub: 'MTU 1500', info: 'Gửi trang web bằng các gói đầy 1500 byte, có đánh dấu DF (không được cắt nhỏ).' },
  },
  links: { a: { a: 'pc', b: 'fa' }, v: { a: 'fa', b: 'fb', over: true, t: 'VPN, MTU 1446', dy: 20 }, b: { a: 'fb', b: 'srv' } },
  views: [
    { t: 'Vì sao treo', steps: [
      { t: 'Ping và bắt tay TCP đều dùng gói nhỏ nên qua hết. Người dùng thấy "kết nối được".', flows: [{ path: 'pc fa v:fb srv', back: true, t: 'gói nhỏ', kind: 'ok' }] },
      { t: 'Server gửi trang web bằng gói 1500 byte, có DF. Tunnel chỉ chở được 1446 nên firewall B phải bỏ gói.', flows: [{ path: 'srv fb', t: '1500 byte, DF', kind: 'bad' }], hot: ['fb'] },
      { t: 'Đúng ra server phải nhận được ICMP báo gói quá lớn. Nếu ICMP bị chặn, server không biết gì, cứ gửi lại gói cũ. Trang quay mãi.', flows: [{ path: 'srv fb', t: 'gửi lại', kind: 'bad' }], hot: ['srv', 'fb'] },
    ] },
    { t: 'Sửa bằng ICMP', steps: [
      { t: 'Cho <b>ICMP type 3 code 4</b> đi qua. Firewall B báo về: MTU ở đây là 1446.', flows: [{ path: 'fb srv', t: 'ICMP: 1446', kind: 'probe' }] },
      { t: 'Server tự gửi gói nhỏ lại và trang tải được. Đây là cách đúng gốc, gọi là Path MTU Discovery.', flows: [{ path: 'srv fb v:fa pc', t: '1446 byte', kind: 'ok' }] },
    ] },
    { t: 'Sửa bằng MSS', steps: [
      { t: 'Không mở được ICMP thì chỉnh ở firewall: khi SYN đi qua, sửa MSS từ 1460 xuống <b>1406</b> (1446 trừ 40 byte header).', flows: [{ path: 'pc fa v:fb srv', t: 'SYN, MSS 1406', kind: 'probe' }], hot: ['fa'] },
      { t: 'Server tưởng PC chỉ nhận 1406 byte data nên mọi gói đều vừa tunnel. Chỉ có tác dụng với TCP, không giúp được UDP.', flows: [{ path: 'srv fb v:fa pc', t: '1446 byte', kind: 'ok' }] },
    ] },
  ],
},
};
if (typeof module !== 'undefined') module.exports = FIGURES;
