// Logic mạng thuần, không đụng DOM. Chạy được cả trong trình duyệt lẫn Node (test.js).
const Net = {
  // ---------- IP ----------
  ip(s) {
    const p = String(s).trim().split('.');
    if (p.length !== 4 || p.some(x => !/^\d{1,3}$/.test(x) || +x > 255)) return null;
    return p.reduce((n, x) => n * 256 + +x, 0);
  },
  str: n => [24, 16, 8, 0].map(b => (n >>> b) & 255).join('.'),
  mask: len => len === 0 ? 0 : (0xffffffff << (32 - len)) >>> 0,
  cidr(s) {
    const m = String(s).trim().match(/^([\d.]+)\/(\d{1,2})$/);
    const ip = m && Net.ip(m[1]);
    if (!m || ip === null || +m[2] > 32) return null;
    const len = +m[2];
    return { net: (ip & Net.mask(len)) >>> 0, len };
  },
  inCidr: (ip, c) => ((ip & Net.mask(c.len)) >>> 0) === c.net,
  // "all" hoặc CIDR; null nếu gõ sai
  addr: s => /^(all|any)$/i.test(String(s).trim()) ? { net: 0, len: 0 } : Net.cidr(s),

  subnet(ip, len) {
    const mask = Net.mask(len), net = (ip & mask) >>> 0, bc = (net | ~mask) >>> 0;
    const total = 2 ** (32 - len);
    return {
      mask, wild: ~mask >>> 0, net, bc, total,
      hosts: len === 32 ? 1 : len === 31 ? 2 : total - 2, // /31: RFC 3021
      first: len >= 31 ? net : net + 1, last: len >= 31 ? bc : bc - 1,
    };
  },

  // ---------- Routing ----------
  // Pha 1: mỗi prefix chỉ giữ route AD thấp nhất, rồi metric thấp nhất. Pha 2: longest prefix match.
  rib(routes) {
    const ok = routes.filter(r => r.up && r.c);
    return ok.filter(r => !ok.some(o => o.c.net === r.c.net && o.c.len === r.c.len &&
      (o.ad < r.ad || (o.ad === r.ad && o.metric < r.metric))));
  },
  lookup(table, dst) {
    const hit = table.filter(r => Net.inCidr(dst, r.c));
    const len = Math.max(-1, ...hit.map(r => r.c.len));
    return { hit, best: hit.filter(r => r.c.len === len) };
  },

  // ---------- OSPF ----------
  // shortcut: liệt kê mọi đường đi (đúng và có sẵn ECMP), chỉ hợp đồ thị ~10 node; lớn hơn thì dùng Dijkstra.
  paths(links, from, to) {
    const all = [];
    (function go(n, seen, cost) {
      if (n === to) return void all.push({ path: seen, cost });
      for (const l of links) {
        if (!l.up) continue;
        const m = l.a === n ? l.b : l.b === n ? l.a : null;
        if (m && !seen.includes(m)) go(m, [...seen, m], cost + l.cost);
      }
    })(from, [from], 0);
    all.sort((x, y) => x.cost - y.cost);
    return { best: all.filter(p => p.cost === all[0].cost), all };
  },

  // ---------- BGP ----------
  bgpSteps: [
    ['weight', 'Weight cao nhất (nội bộ router)', -1],
    ['lp', 'Local preference cao nhất', -1],
    ['aslen', 'AS path ngắn nhất', 1],
    ['origin', 'Origin thấp nhất (IGP < EGP < incomplete)', 1],
    ['med', 'MED thấp nhất', 1],
    ['ibgp', 'eBGP thắng iBGP', 1],
    ['igp', 'IGP metric tới next-hop thấp nhất', 1],
    ['rid', 'Router ID thấp nhất', 1],
  ],
  // Loại dần theo từng tiêu chí, dùng chung cho BGP và HA
  eliminate(items, steps) {
    let left = items;
    const log = [];
    for (const [k, name, dir] of steps) {
      if (left.length < 2) break;
      const best = Math.min(...left.map(x => +x[k] * dir));
      const keep = left.filter(x => +x[k] * dir === best);
      log.push({ name, out: left.filter(x => !keep.includes(x)), keep });
      left = keep;
    }
    return { winner: left[0], log };
  },

  // ---------- ACL ----------
  // "any" | "host 1.2.3.4" | "10.0.0.0 0.0.0.255"
  wild(s) {
    const t = String(s).trim().toLowerCase();
    if (t === 'any') return { net: 0, wild: 0xffffffff };
    const h = t.match(/^host\s+(\S+)$/);
    if (h) { const net = Net.ip(h[1]); return net === null ? null : { net, wild: 0 }; }
    const p = t.split(/\s+/);
    if (p.length !== 2) return null;
    const net = Net.ip(p[0]), wild = Net.ip(p[1]);
    return net === null || wild === null ? null : { net, wild };
  },
  wildMatch: (ip, w) => (((ip ^ w.net) & ~w.wild) >>> 0) === 0,
  acl(rules, p) {
    const log = [];
    for (let i = 0; i < rules.length; i++) {
      const r = rules[i], s = Net.wild(r.src), d = Net.wild(r.dst);
      const why = !s || !d ? 'cú pháp địa chỉ sai, bỏ qua dòng này'
        : r.proto !== 'ip' && r.proto !== p.proto ? `protocol ${r.proto} khác ${p.proto}`
        : !Net.wildMatch(p.src, s) ? 'source không khớp'
        : !Net.wildMatch(p.dst, d) ? 'destination không khớp'
        : r.port && (r.proto === 'tcp' || r.proto === 'udp') && +r.port !== +p.port ? `port ${r.port} khác ${p.port}`
        : '';
      log.push({ i, why });
      if (!why) return { act: r.act, i, log };
    }
    return { act: 'deny', i: -1, log };
  },

  // ---------- Switching ----------
  l2(s) {
    const steps = [], add = (ok, t) => (steps.push({ ok, t }), ok);
    const end = ok => ({ ok, steps });
    const trunk = v => s['t' + v];
    if (s.bnet === '10') {
      add(true, 'B (10.0.10.22) cùng subnet với A → A gửi ARP broadcast hỏi thẳng MAC của B.');
      if (s.avlan !== s.bvlan)
        return end(add(false, `A ở VLAN ${s.avlan}, B ở VLAN ${s.bvlan}. Broadcast không vượt VLAN → ARP không có trả lời.`));
      if (!trunk(s.avlan))
        return end(add(false, `Trunk SW1–SW2 không cho VLAN ${s.avlan} đi qua → frame bị bỏ tại SW1.`));
      add(true, `Frame gắn tag 802.1Q VLAN ${s.avlan} đi qua trunk, SW2 gỡ tag rồi đẩy ra port của B.`);
      return end(add(true, 'B trả lời ARP → ping thành công, không cần router.'));
    }
    add(true, 'B (10.0.20.22) khác subnet → A không ARP tìm B mà ARP tìm gateway 10.0.10.1.');
    if (!s.router) return end(add(false, 'Không có router/SVI nào giữ IP gateway → ARP không có trả lời.'));
    if (s.avlan !== '10')
      return end(add(false, 'A có IP của VLAN 10 nhưng port lại ở VLAN 20 → không thấy gateway 10.0.10.1.'));
    add(true, 'Gateway trả lời. A gửi frame: MAC đích = gateway, IP đích = B.');
    add(true, 'Router định tuyến VLAN 10 → VLAN 20, ghi lại MAC nguồn/đích, TTL giảm 1.');
    if (!trunk('20')) return end(add(false, 'Trunk không cho VLAN 20 đi qua → ARP tìm B chết tại SW1.'));
    if (s.bvlan !== '20') return end(add(false, 'B có IP của VLAN 20 nhưng port lại ở VLAN 10 → router ARP không thấy B.'));
    return end(add(true, 'Frame tag VLAN 20 qua trunk tới B → ping thành công.'));
  },

  // ---------- NAT ----------
  // PAT: giữ source port nếu còn trống, trùng thì lấy port kế tiếp
  pat(sessions, p, pub) {
    const same = sessions.find(x => x.src === p.src && x.sport === p.sport && x.dst === p.dst && x.dport === p.dport);
    if (same) return { session: same, isNew: false };
    let port = p.sport;
    while (sessions.some(x => x.nport === port)) port = port >= 65535 ? 1024 : port + 1;
    return { session: { ...p, nip: pub, nport: port }, isNew: true };
  },

  // ---------- FortiGate ----------
  fgIf: {
    lan: { net: '10.0.1.0/24', ip: '10.0.1.1' },
    dmz: { net: '172.16.1.0/24', ip: '172.16.1.1' },
    wan1: { net: '203.0.113.0/30', ip: '203.0.113.2', gw: '203.0.113.1' },
    wan2: { net: '198.51.100.0/30', ip: '198.51.100.2', gw: '198.51.100.1' },
  },
  fgRib(s) {
    const up = dev => s.up[dev] !== false;
    const conn = Object.entries(Net.fgIf).map(([dev, f]) =>
      ({ c: Net.cidr(f.net), dev, ad: 0, metric: 0, up: up(dev), type: 'C' }));
    const st = s.routes.map(r => ({ c: Net.cidr(r.dst), dev: r.dev, ad: +r.ad, metric: 0, pri: +r.pri, up: up(r.dev), type: 'S' }));
    return Net.rib([...conn, ...st]);
  },
  forti(s) {
    const steps = [], p = s.pkt, src = Net.ip(p.src);
    let dst = Net.ip(p.dst), port = +p.port, vip = null;
    const add = (ok, name, t, dbg) => steps.push({ ok, name, t, dbg });
    const end = (ok, extra) => ({ ok, steps, ...extra });
    if (src === null || dst === null) { add(false, 'Nhập liệu', 'IP nguồn hoặc đích chưa đúng dạng x.x.x.x.'); return end(false); }
    if (s.up[p.in] === false) { add(false, 'Interface', `${p.in} đang down, gói không vào được.`); return end(false); }
    add(true, 'Nhận gói', `Gói vào ${p.in}, chưa có session nên phải đi đủ các bước dưới đây.`,
      `received a packet(proto=6, ${p.src}:51000->${p.dst}:${p.port}) from ${p.in}. flag [S]`);

    // DNAT chỉ chạy khi VIP được một policy đang bật sử dụng
    const v = s.vip;
    if (v && v.on && p.in === 'wan1' && p.dst === v.ext && port === +v.extport) {
      if (s.policies.some(x => x.on && x.dst === 'VIP')) {
        vip = v; dst = Net.ip(v.map); port = +v.mapport;
        add(true, 'DNAT (VIP)', `Đích đổi ${v.ext}:${v.extport} → ${v.map}:${v.mapport} trước khi tra route và policy.`,
          `DNAT ${v.ext}:${v.extport}->${v.map}:${v.mapport}`);
      } else add(true, 'DNAT (VIP)', 'Có VIP khớp nhưng không policy nào dùng VIP làm destination → không DNAT.');
    } else add(true, 'DNAT (VIP)', 'Không có VIP nào khớp, giữ nguyên đích.');

    const rib = Net.fgRib(s);
    const back = Net.lookup(rib, src);
    const minPri = Math.min(...back.best.map(r => r.pri || 0));
    const rpf = s.strict
      ? back.best.some(r => r.dev === p.in && (r.pri || 0) === minPri)
      : back.hit.some(r => r.dev === p.in);
    if (!rpf) {
      add(false, 'RPF check', s.strict
        ? `Chế độ strict: đường về tốt nhất tới ${p.src} không đi qua ${p.in}.`
        : `Không có route active nào về ${p.src} qua ${p.in}.`, 'reverse path check fail, drop');
      return end(false);
    }
    add(true, 'RPF check', `Có route active về ${p.src} qua ${p.in}.`);

    const self = Object.values(Net.fgIf).some(f => Net.ip(f.ip) === dst);
    if (self) {
      add(false, 'Local-in', 'Đích là chính IP của FortiGate → xét local-in policy, không xét firewall policy. Lab này không mở dịch vụ nào trên firewall.',
        'iprope_in_check() check failed on policy 0, drop');
      return end(false);
    }

    let out = null, by = '', pr; // pr: policy route đã khớp, để giao diện tô sáng
    for (const [i, r] of (s.proutes || []).entries()) {
      const a = Net.addr(r.src), d = Net.addr(r.dst);
      if (!r.on || !a || !d || r.in !== p.in || !Net.inCidr(src, a) || !Net.inCidr(dst, d) || (r.port && +r.port !== port)) continue;
      if (r.act === 'stop') {
        add(true, 'Policy route', `Khớp policy route #${i + 1}, action Stop policy routing → quay về routing table.`);
        by = 'stop'; pr = i; break;
      }
      if (s.up[r.out] === false) { add(true, 'Policy route', `#${i + 1} khớp nhưng ${r.out} down → bỏ qua, xét dòng tiếp.`); continue; }
      out = r.out; by = 'pbr'; pr = i;
      add(true, 'Policy route', `Khớp policy route #${i + 1} → ép ra ${out}, KHÔNG xem routing table.`,
        `Match policy routing id=${i + 1}: to ${Net.str(dst)} via ifindex-${out}`);
      break;
    }
    if (s.proutes && !by) add(true, 'Policy route', 'Không dòng nào khớp → tra routing table.');
    if (!out) {
      const f = Net.lookup(rib, dst);
      if (!f.best.length) { add(false, 'Routing table', `Không có route tới ${Net.str(dst)}.`, 'no route to host, drop'); return end(false); }
      const m = Math.min(...f.best.map(r => r.pri || 0));
      const win = f.best.filter(r => (r.pri || 0) === m);
      out = win[0].dev; by = by || 'fib';
      add(true, 'Routing table', `Longest match ${Net.str(win[0].c.net)}/${win[0].c.len} → ra ${out}` +
        (win.length > 1 ? ` (ECMP với ${win.slice(1).map(r => r.dev).join(', ')}, lab lấy đường đầu)` : '') + '.',
        `find a route: gw-${Net.fgIf[out].gw || Net.str(dst)} via ${out}`);
    }

    for (const [i, r] of s.policies.entries()) {
      const a = Net.addr(r.src), d = r.dst === 'VIP' ? null : Net.addr(r.dst);
      const dstOk = vip ? r.dst === 'VIP' : r.dst !== 'VIP' && d && Net.inCidr(dst, d);
      if (!r.on || r.in !== p.in || r.out !== out || !a || !Net.inCidr(src, a) || !dstOk || (r.port && +r.port !== port)) continue;
      if (r.act === 'deny') {
        add(false, 'Firewall policy', `Khớp policy ${i + 1}, action DENY.`, `Denied by forward policy check (policy ${i + 1})`);
        return end(false, { out, by, pr, policy: i + 1 });
      }
      add(true, 'Firewall policy', `Khớp policy ${i + 1} (${r.in} → ${r.out}), ACCEPT. Các policy bên dưới không xét nữa.`,
        `Allowed by Policy-${i + 1}:${r.nat ? ' SNAT' : ''}`);
      const snat = r.nat ? Net.fgIf[out].ip : null;
      const toPublic = out.startsWith('wan');
      if (snat) add(true, 'SNAT', `Nguồn đổi ${p.src} → ${snat} (IP của ${out}).`, `SNAT ${p.src}->${snat}`);
      else if (toPublic && p.in !== out) {
        add(false, 'SNAT', 'Policy không bật NAT: gói ra Internet với IP private, ISP bỏ và không có trả lời.');
        return end(false, { out, by, pr, policy: i + 1 });
      } else add(true, 'SNAT', 'Policy không bật NAT, giữ nguyên IP nguồn.');
      add(true, 'Ra ngoài', `Gói ra ${out}, session được tạo. Gói tiếp theo và gói trả lời đi theo session này.`);
      return end(true, { out, by, pr, policy: i + 1, snat, vip: !!vip });
    }
    add(false, 'Firewall policy', `Không policy nào khớp ${p.in} → ${out} → implicit deny (policy 0).`, 'Denied by forward policy check (policy 0)');
    return end(false, { out, by, pr, policy: 0 });
  },

  // ---------- IPsec ----------
  vpn(a, b) {
    const steps = [];
    const chk = (name, ok, good, bad) => (steps.push({ name, ok, t: ok ? good : bad }), ok);
    // IKEv2 không gửi PFS trong IKE_AUTH nên tunnel vẫn lên, tới rekey (CREATE_CHILD_SA) mới lộ lỗi
    const pfs = a.pfs === b.pfs, late = !pfs && +a.ike === 2;
    const ok =
      chk('IKE version', a.ike === b.ike, `Hai đầu cùng IKE${a.ike}.`, 'Khác IKE version → gói IKE đầu tiên đã bị từ chối.') &&
      chk('Phase 1 proposal', a.p1 === b.p1 && a.dh === b.dh, 'Encryption, hash và DH group khớp.', 'Không có proposal chung. Log thường gặp: "no SA proposal chosen".') &&
      chk('Pre-shared key', a.psk !== '' && a.psk === b.psk, 'PSK khớp, hai đầu xác thực được nhau → Phase 1 up.', 'PSK lệch → xác thực thất bại, Phase 1 không lên.') &&
      chk('Phase 2 proposal', a.p2 === b.p2 && (pfs || late), late ? 'Encryption khớp. PFS lệch nhưng IKEv2 chưa báo lỗi lúc này: tunnel sẽ rớt khi rekey.' : 'Encryption và PFS khớp.', 'Phase 1 up nhưng Phase 2 down: proposal hoặc PFS lệch.') &&
      chk('Phase 2 selector', a.local === b.remote && a.remote === b.local, 'Local/remote hai đầu là ảnh gương của nhau → Phase 2 up.', 'Selector không đối xứng: local của đầu này phải là remote của đầu kia.') &&
      chk('Route', a.route && b.route, 'Hai đầu đều có route tới subnet bên kia qua tunnel.', 'Tunnel UP nhưng thiếu route → gói đi ra default route, không vào tunnel.') &&
      chk('Firewall policy', a.pol && b.pol, 'Policy LAN ↔ tunnel có đủ ở hai đầu → traffic chạy.', 'Tunnel UP, có route, nhưng thiếu policy LAN ↔ tunnel → bị implicit deny.');
    return { ok, steps, flap: ok && late };
  },

  // ---------- SD-WAN ----------
  sdwan(s) {
    const m = s.members.map((x, i) => ({ ...x, i, pass: x.up && +x.lat <= +s.sla.lat && +x.jit <= +s.sla.jit && +x.loss <= +s.sla.loss }));
    let list = m.filter(x => x.up);
    if (s.mode === 'best') {
      // Member đứng trước được lợi thế link-cost-threshold: member sau phải tốt hơn hẳn mới vượt lên.
      // shortcut: không mô phỏng độ trễ lúc tụt lại xuống, cần khi lab có yếu tố thời gian
      const order = [];
      for (const x of list) { let j = order.length; while (j && +x.lat < +order[j - 1].lat * 100 / (100 + +s.thr)) j--; order.splice(j, 0, x); }
      list = order;
    }
    if (s.mode === 'cost') list.sort((a, b) => b.pass - a.pass || a.cost - b.cost || a.i - b.i);
    if (s.mode === 'max') { const ok = list.filter(x => x.pass); if (ok.length) list = ok; }
    return { members: m, wins: s.mode === 'max' ? list : list.slice(0, 1) };
  },

  // ---------- Wi-Fi 802.1X qua RADIUS ----------
  radius(s) {
    const steps = [], want = { staff: '20', vendor: '30' }[s.group];
    const chk = (name, ok, good, bad) => (steps.push({ name, ok, t: ok ? good : bad }), ok);
    const ok =
      chk('Tới RADIUS', s.nas === s.nad, `Server nhận ra controller ${s.nas}.`, `Request đến từ ${s.nas}, nhưng server chỉ khai ${s.nad}. Server lờ đi, controller chờ tới timeout.`) &&
      chk('Shared secret', s.sec !== '' && s.sec === s.sec2, 'Hai bên dùng chung một secret.', 'Secret hai bên khác nhau. Server coi request là không hợp lệ và bỏ, controller cũng thấy timeout.') &&
      chk('Cert của server', s.ca, 'Laptop tin CA đã ký chứng chỉ của server.', 'Laptop không tin chứng chỉ của server nên tự ngắt. Lỗi nằm ở laptop, không phải do sai mật khẩu.') &&
      chk('Danh tính', s.eap === 'tls' ? s.cert : s.pass, s.eap === 'tls' ? 'Chứng chỉ của laptop hợp lệ.' : 'Mật khẩu đúng.', s.eap === 'tls' ? 'EAP-TLS cần chứng chỉ trên laptop, nhưng laptop chưa có. Server trả Access-Reject.' : 'Sai mật khẩu. Server trả Access-Reject.') &&
      chk('Áp VLAN', s.override, `Server trả VLAN ${want}, controller áp đúng VLAN ${want}.`, `Server trả VLAN ${want}, nhưng controller bỏ qua và xếp laptop vào VLAN mặc định 99.`) &&
      chk('DHCP', s['v' + want], `VLAN ${want} đi qua được trunk, laptop nhận IP.`, `Trunk từ controller xuống switch không cho VLAN ${want} qua, laptop không nhận được IP.`);
    return { ok, steps, vlan: ok ? want : s.override ? '' : '99' };
  },

  // ---------- AWS: EC2 trong VPC ra vào Internet ----------
  // dir 'out': EC2 mở kết nối ra ngoài. 'in': khách ngoài vào web trên EC2. rt: 0.0.0.0/0 của subnet trỏ đi đâu.
  vpc(s) {
    const steps = [], out = s.dir === 'out';
    const chk = (name, g, ok, good, bad) => (steps.push({ name, g, ok, t: ok ? good : bad }), ok);
    const ok = out
      ? chk('SG chiều ra', 'sg', s.sgo, 'Security Group cho EC2 mở kết nối ra 443.', 'Security Group không có rule outbound nào cho 443.') &&
        chk('NACL chiều ra', 'nacl', s.no443, 'NACL cho port đích 443 đi ra.', 'NACL của subnet không cho port đích 443 đi ra.') &&
        chk('Route table', 'rt', s.rt !== 'none', `0.0.0.0/0 trỏ tới ${s.rt === 'igw' ? 'Internet Gateway' : 'NAT Gateway'}.`, 'Bảng route của subnet chỉ có route local. Không có đường ra ngoài VPC.') &&
        (s.rt === 'igw'
          ? chk('Cửa ra Internet', 'ec2', s.pub, 'Internet Gateway đổi IP private của EC2 sang public IP gắn với nó.', 'Gói tới Internet Gateway, nhưng EC2 không có public IP nên không có gì để đổi sang. Gói bị bỏ.')
          : chk('Cửa ra Internet', 'nat', s.natrt === 'igw', 'NAT Gateway nằm ở public subnet, đổi sang Elastic IP của nó rồi ra Internet Gateway.', 'NAT Gateway nằm trong subnet không có route tới Internet Gateway, nên chính nó cũng không ra được.')) &&
        chk('NACL chiều về', 'nacl', s.niEph, 'NACL cho gói trả lời vào port 1024-65535.', 'Gói trả lời về tới subnet với port đích trong dải 1024-65535, NACL không có rule cho nên chặn. NACL không nhớ chiều đi.') &&
        chk('SG chiều về', 'sg', true, 'Security Group nhớ kết nối nên cho gói trả lời vào, không cần rule.')
      : chk('Public IP', 'ec2', s.pub, 'Khách gọi tới public IP, Internet Gateway đổi về IP private của EC2.', 'EC2 không có public IP, khách không có địa chỉ nào để gọi.') &&
        chk('NACL chiều vào', 'nacl', s.ni443, 'NACL cho port đích 443 đi vào.', 'NACL của subnet không cho port đích 443 đi vào.') &&
        chk('SG chiều vào', 'sg', s.sgi, 'Security Group cho 443 từ 0.0.0.0/0.', 'Security Group không có rule inbound cho 443. Không có rule nghĩa là chặn.') &&
        chk('SG chiều về', 'sg', true, 'Security Group nhớ kết nối nên cho gói trả lời ra, không cần rule.') &&
        chk('NACL chiều về', 'nacl', s.noEph, 'NACL cho gói trả lời ra port 1024-65535 của khách.', 'Server đã trả lời, nhưng NACL không cho gói đi ra port 1024-65535 của khách. Khách chỉ thấy timeout.') &&
        chk('Route chiều về', 'rt', s.rt === 'igw', 'Gói trả lời ra đúng Internet Gateway.', s.rt === 'nat' ? 'Gói trả lời đi sang NAT Gateway, khác đường lúc vào. Kết nối hỏng.' : 'Subnet không có route 0.0.0.0/0 nên gói trả lời không có đường ra.');
    return { ok, steps };
  },

  // ---------- MTU và MSS qua VPN ----------
  // path: MTU nhỏ nhất trên đường. Hai máy đầu cuối dùng MTU 1500 và đặt DF. mss: 0 là không chỉnh.
  mtu(s) {
    const mss = +s.mss ? Math.min(1460, +s.mss) : 1460, pkt = mss + 40, ping = +s.size + 28, fit = pkt <= s.path;
    return { mss, pkt, ping, pingOk: ping <= s.path, big: fit || s.icmp, how: fit ? 'fit' : s.icmp ? 'pmtud' : 'hole' };
  },

  // ---------- FortiManager ----------
  // fgt: đang chạy trên FortiGate. rev: revision mới nhất FMG lưu. db: device database. pkg: policy package.
  // base: danh sách policy lúc package và firewall còn khớp nhau (lần import hay install gần nhất).
  fmg(s) {
    const same = (a, b) => a.join('|') === b.join('|');
    const ahead = s.fgt.dns !== s.rev.dns || !same(s.fgt.pol, s.rev.pol), mod = s.db !== s.rev.dns;
    const local = !same(s.fgt.pol, s.base), dirty = !same(s.pkg, s.base);
    const config = ahead ? (mod ? 'Conflict' : 'Out-of-Sync') : 'Synchronized', device = mod ? 'Modified' : 'Không có gì chờ';
    const pack = local ? (dirty ? 'Conflict' : 'Out-of-sync') : dirty ? 'Modified' : s.how;
    const add = s.pkg.filter(x => !s.fgt.pol.includes(x)), del = s.fgt.pol.filter(x => !s.pkg.includes(x));
    return { config, device, pack, dns: s.db !== s.fgt.dns, add, del, ok: !ahead && !mod && !local && !dirty };
  },
  fmgDo(s, act) {
    const snap = () => { s.rev = { dns: s.fgt.dns, pol: [...s.fgt.pol] }; s.n++; };
    // Kéo cấu hình về: thay đổi đang chờ install trong device database được giữ lại
    const pull = () => { if (s.db === s.rev.dns) s.db = s.fgt.dns; if (Net.fmg(s).config !== 'Synchronized') snap(); };
    ({
      dns: () => { s.db = s.db === '8.8.8.8' ? '10.0.0.53' : '8.8.8.8'; },
      pol: () => { if (!s.pkg.includes('Chặn Telnet')) s.pkg.push('Chặn Telnet'); },
      local: () => { if (!s.fgt.pol.includes('VENDOR')) s.fgt.pol.push('VENDOR'); if (s.auto) pull(); },
      retrieve: pull,
      import: () => { s.pkg = [...s.rev.pol]; if (Net.fmg(s).config === 'Synchronized') { s.base = [...s.pkg]; s.how = 'Imported'; } },
      dev: () => { s.fgt.dns = s.db; snap(); },
      all: () => { s.fgt = { dns: s.db, pol: [...s.pkg] }; snap(); s.base = [...s.pkg]; s.how = 'Installed'; },
    })[act]();
  },

  // ---------- HA ----------
  ha(units, override) {
    // Uptime chênh không quá 300 giây (mặc định) thì coi như bằng nhau
    const gap = Math.abs(units[0].uptime - units[1].uptime) > 5;
    const u = units.map(x => ({ ...x, age: gap ? x.uptime : 0, ports: x.down ? 0 : 1 }));
    const mon = ['ports', 'Số monitored interface đang up', -1], age = ['age', 'HA uptime lâu hơn (chênh trên 5 phút)', -1],
      pri = ['pri', 'Device priority cao hơn', -1], sn = ['sn', 'Serial number cao hơn', -1];
    return Net.eliminate(u, override ? [mon, pri, age, sn] : [mon, age, pri, sn]);
  },

  // ---------- Thiết kế: dựng sơ đồ theo lựa chọn, phá từng nút để tìm điểm hỏng đơn ----------
  topo(s) {
    const leaf = s.arch === 'leaf', rows = [], links = [], kind = {};
    const pair = (name, two) => two ? [name + '1', name + '2'] : [name + '1'];
    const row = (k, names) => (rows.push(names), names.forEach(n => { kind[n] = k; }), names);
    const full = (a, b) => a.forEach(x => b.forEach(y => links.push([x, y])));
    const side = (a, b) => a.forEach((x, i) => links.push([x, b[i % b.length]])); // mỗi nút chỉ một uplink
    row('end', ['Internet']);
    const isp = row('isp', pair('ISP', s.isp2));
    const shared = s.isp2 && s.duct;
    if (shared) { kind['Tuyến cáp'] = 'duct'; rows.splice(1, 0, ['Tuyến cáp']); links.push(['Internet', 'Tuyến cáp']); full(['Tuyến cáp'], isp); }
    else full(['Internet'], isp);
    const wan = s.fw2 ? row('sw', pair('WAN-SW', s.isp2)) : isp;
    if (s.fw2) side(isp, wan);
    const fw = row('fw', pair('FW', s.fw2));
    full(wan, fw);
    let up = fw;
    const layer = name => { const n = row('sw', pair(name, s.core2)); full(up, n); if (!leaf && n[1]) links.push(n); return up = n; };
    if (leaf) layer('B-LEAF');
    const core = layer(leaf ? 'SPINE' : 'CORE');
    if (s.arch === 'three') layer('DIST');
    const acc = row('acc', leaf ? ['LEAF1', 'LEAF2'] : ['ACC1', 'ACC2']);
    if (leaf || s.dual) full(acc, up); else side(acc, up);
    const users = leaf ? ['Rack 1', 'Rack 2'] : ['Tầng 1', 'Tầng 2'];
    row('end', leaf ? users : [...users, 'Server']);
    if (leaf && s.dual) full(users, acc); else side(users, acc);
    if (!leaf) full(['Server'], s.dual ? core : [core[0]]);

    const path = (from, to, down) => { // BFS, không cho gói đi xuyên qua thiết bị đầu cuối
      const prev = { [from]: null }, q = [from];
      while (q.length) {
        const n = q.shift();
        if (n === to) { const p = []; for (let x = n; x; x = prev[x]) p.unshift(x); return p; }
        if (n !== from && kind[n] === 'end') continue;
        for (const [a, b] of links) { const m = a === n ? b : b === n ? a : null; if (m && !(m in prev) && !down.includes(m)) { prev[m] = n; q.push(m); } }
      }
      return null;
    };
    const flows = [...users.map(u => [u, 'Internet']), ...(leaf ? [users] : users.map(u => [u, 'Server']))];
    const broken = down => flows.filter(([a, b]) => !path(a, b, down)).map(([a, b]) => `${a} → ${b}`);
    const devices = Object.keys(kind).filter(n => kind[n] !== 'end');
    const down = (s.down || []).filter(n => devices.includes(n));
    const risk = devices.map(n => ({ n, lost: broken([n]) })).filter(x => x.lost.length);
    // Switch access chỉ kéo theo đúng tầng của nó: máy trạm có một card mạng nên thường chấp nhận
    const accept = x => kind[x.n] === 'acc' && !leaf;
    return {
      rows, links, kind, devices, down, broken: broken(down), path: path(users[0], 'Internet', down) || [],
      spof: risk.filter(x => !accept(x)), accepted: risk.filter(accept),
      count: devices.filter(n => ['sw', 'fw', 'acc'].includes(kind[n])).length,
    };
  },

  sizing(s) {
    const v = k => Math.max(0, +s[k] || 0), grow = 1 + v('grow') / 100;
    const ports = Math.ceil(+((v('wired') + v('ap') + v('cam')) * grow).toFixed(6));
    const sw = Math.max(1, Math.ceil(ports / v('per')));
    const uplink = v('upn') * v('upg');
    const hosts = Math.ceil(+(v('wired') * grow).toFixed(6)) + 1; // thêm gateway
    let len = 30; while (len > 1 && 2 ** (32 - len) - 2 < hosts) len--;
    return { ports, sw, over: uplink ? v('per') / uplink : Infinity, poe: Math.ceil((v('ap') * v('wap') + v('cam') * v('wcam')) * grow / sw), len, net: v('wired') * v('mbps') };
  },
};
if (typeof module !== 'undefined') module.exports = Net;
