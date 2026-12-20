// node --test
const test = require('node:test'), assert = require('node:assert/strict');
const Net = require('./engine.js'), LABS = require('./labs.js');
const eq = assert.equal;

test('subnet', () => {
  const r = Net.subnet(Net.ip('192.168.1.77'), 27);
  eq(Net.str(r.net), '192.168.1.64'); eq(Net.str(r.bc), '192.168.1.95'); eq(r.hosts, 30); eq(Net.str(r.wild), '0.0.0.31');
  eq(Net.subnet(0, 0).hosts, 2 ** 32 - 2); eq(Net.subnet(5, 31).hosts, 2); eq(Net.subnet(5, 32).hosts, 1);
  eq(Net.str(Net.subnet(Net.ip('255.255.255.255'), 1).net), '128.0.0.0');
  for (const bad of ['', '1.2.3', '1.2.3.256', 'a.b.c.d', '1.2.3.4.5']) eq(Net.ip(bad), null);
  for (const bad of ['10.0.0.0', '10.0.0.0/33', 'x/8']) eq(Net.cidr(bad), null);
});

test('longest prefix thắng AD, AD chỉ so trong cùng prefix', () => {
  const R = (dst, ad, via, metric = 0, up = true) => ({ c: Net.cidr(dst), ad, via, metric, up });
  const go = (rs, d) => Net.lookup(Net.rib(rs), Net.ip(d)).best.map(r => r.via).join();
  eq(go([R('10.1.0.0/16', 1, 'S'), R('10.1.1.0/24', 110, 'O')], '10.1.1.9'), 'O');
  eq(go([R('0.0.0.0/0', 1, 'A'), R('0.0.0.0/0', 250, 'B')], '8.8.8.8'), 'A');
  eq(go([R('0.0.0.0/0', 1, 'A', 0, false), R('0.0.0.0/0', 250, 'B')], '8.8.8.8'), 'B');
  eq(go([R('0.0.0.0/0', 1, 'A'), R('0.0.0.0/0', 1, 'B')], '8.8.8.8'), 'A,B');
  eq(go([R('10.0.0.0/8', 1, 'A')], '8.8.8.8'), '');
});

test('wildcard, kể cả wildcard không liền mạch', () => {
  const m = (ip, w) => Net.wildMatch(Net.ip(ip), Net.wild(w));
  assert(m('10.0.3.9', '10.0.0.0 0.0.3.255')); assert(!m('10.0.4.1', '10.0.0.0 0.0.3.255'));
  assert(m('200.1.1.1', 'any')); assert(m('10.0.0.5', 'host 10.0.0.5')); assert(!m('10.0.0.6', 'host 10.0.0.5'));
  assert(m('10.0.0.4', '10.0.0.0 0.0.0.254')); assert(!m('10.0.0.5', '10.0.0.0 0.0.0.254'));
  eq(Net.wild('10.0.0.0/8'), null);
});

test('FortiGate: từng chốt', () => {
  const base = LABS.forti.init(), run = (pkt, p = {}) => Net.forti({ ...base, ...p, pkt: { port: 443, ...pkt } });
  const last = r => r.steps.at(-1).name;
  const lan = { in: 'lan', src: '10.0.1.20', dst: '8.8.8.8' };
  assert(run(lan).ok); eq(run(lan).snat, '203.0.113.2');
  eq(last(run({ in: 'wan2', src: '192.0.2.5', dst: '198.51.100.2' })), 'RPF check');
  eq(last(run({ in: 'lan', src: '10.9.9.9', dst: '8.8.8.8' })), 'RPF check');
  eq(last(run(lan, { up: { wan1: false, wan2: false } })), 'Routing table');
  eq(last(run({ ...lan, dst: '10.0.1.1' })), 'Local-in');
  eq(run(lan, { policies: [] }).policy, 0);
  eq(last(run(lan, { policies: [{ ...base.policies[0], nat: false }] })), 'SNAT');
  // strict: wan2 active nhưng kém ưu tiên thì vẫn trượt
  const routes = [{ ...base.routes[0] }, { ...base.routes[1], ad: 10, pri: 5 }], w2 = { in: 'wan2', src: '192.0.2.5', dst: '198.51.100.2' };
  eq(last(run(w2, { routes })), 'Local-in'); eq(last(run(w2, { routes, strict: true })), 'RPF check');
});

test('HA: mốc 5 phút và override', () => {
  const u = (a, b) => [{ n: 'A', uptime: a, pri: 200, sn: 1 }, { n: 'B', uptime: b, pri: 100, sn: 2 }];
  eq(Net.ha(u(0, 5), false).winner.n, 'A'); eq(Net.ha(u(0, 6), false).winner.n, 'B'); eq(Net.ha(u(0, 6), true).winner.n, 'A');
});

test('PAT tránh trùng port, kể cả ở 65535', () => {
  const s = [{ src: 'a', sport: 65535, dst: 'x', dport: 1, nport: 65535 }];
  eq(Net.pat(s, { src: 'b', sport: 65535, dst: 'x', dport: 1 }, 'p').session.nport, 1024);
  eq(Net.pat(s, { src: 'a', sport: 65535, dst: 'x', dport: 1 }, 'p').isNew, false);
});

test('thiết kế: điểm hỏng đơn', () => {
  const all = { isp2: true, fw2: true, core2: true, dual: true }, spof = s => Net.topo(s).spof.map(x => x.n).join();
  eq(spof({ arch: 'flat' }), 'ISP1,FW1,CORE1');
  for (const arch of ['flat', 'three', 'leaf']) eq(spof({ arch, ...all }), '', arch);
  eq(spof({ arch: 'flat', ...all, duct: true }), 'Tuyến cáp');
  eq(spof({ arch: 'flat', ...all, isp2: false }), 'ISP1,WAN-SW1'); // HA với một ISP: WAN switch vẫn là SPOF
  eq(spof({ arch: 'flat', ...all, dual: false }), 'CORE1,CORE2'); // hai core nhưng access một uplink
  eq(spof({ arch: 'leaf', ...all, dual: false }), 'LEAF1,LEAF2');
});

test('tính dung lượng', () => {
  const r = Net.sizing({ wired: 300, ap: 30, cam: 40, grow: 20, per: 48, upn: 2, upg: 10, wap: 30, wcam: 15, mbps: 2 });
  eq(r.ports, 444); eq(r.sw, 10); eq(r.over, 2.4); eq(r.len, 23); eq(r.net, 600);
});

// Mỗi thử thách phải: chưa đạt lúc mở lab, và đạt được khi làm theo gợi ý. Thêm thử thách mới thì thêm lời giải vào đây.
const SOLVE = {
  'subnet.a': s => { s.ip = '10.20.30.40'; s.len = '26'; }, 'subnet.b': s => { s.ip = '172.16.5.1'; s.len = '22'; },
  'l2.a': s => { s.router = s.t20 = true; s.bvlan = '20'; }, 'l2.b': s => { s.bnet = '10'; },
  'route.a': s => { s.dst = '8.8.8.8'; s.routes[0].up = false; }, 'route.b': s => { s.routes[4].ad = '100'; }, 'route.c': s => { s.routes[2].dst = '10.1.1.0/25'; },
  'ospf.a': s => LABS.ospf.act.flip(s, 2), 'ospf.b': s => { s.links[6].cost = '5'; }, 'ospf.c': s => { s.links[3].cost = '15'; },
  'bgp.a': s => { s.p[0].lp = '200'; }, 'bgp.b': s => { s.p[2].med = '10'; },
  'acl.a': s => s.rules.reverse(),
  'acl.b': s => s.rules.unshift({ act: 'permit', proto: 'udp', src: 'any', dst: 'any', port: '67' }),
  'acl.c': s => { s.rules = [['permit', 'host 10.0.10.25', 'any'], ['deny', '10.0.10.0 0.0.0.255', '10.0.20.0 0.0.0.255'], ['permit', 'any', 'any']].map(([act, src, dst]) => ({ act, proto: 'ip', src, dst, port: '' })); },
  'nat.a': s => { LABS.nat.act.send(s); s.src = '10.0.1.30'; LABS.nat.act.send(s); }, 'nat.b': s => { s.src = '10.0.1.30'; LABS.nat.act.send(s); },
  'forti.a': s => { LABS.forti.act.pWeb(s); s.policies[2].dst = 'VIP'; },
  'forti.b': s => { s.routes[1].ad = '10'; s.routes[1].pri = '5'; },
  'forti.c': s => { s.up.wan1 = false; s.policies.push(LABS.forti.blank.policies()); },
  'pbr.a': s => { s.policies.push(LABS.pbr.blank.policies()); },
  'pbr.b': s => { s.policies.push(LABS.pbr.blank.policies()); s.proutes.unshift(LABS.pbr.blank.proutes()); },
  'pbr.c': s => { s.policies.push(LABS.pbr.blank.policies()); s.proutes[0].port = '443'; },
  'vpn.a': s => { s.b.p1 = s.a.p1; }, 'vpn.b': s => { s.b = { ...s.a, local: s.a.remote, remote: s.a.local }; },
  'sdwan.a': s => { s.mode = 'cost'; s.members[0].loss = '10'; }, 'sdwan.b': s => { s.members[0].loss = '10'; },
  'topo.a': s => { s.isp2 = true; }, 'topo.b': s => { s.isp2 = s.fw2 = s.core2 = s.dual = true; },
  'topo.c': s => { s.isp2 = s.fw2 = s.core2 = s.dual = true; s.down = ['ISP1', 'FW1', 'CORE1']; },
  'sizing.a': s => { s.upg = '10'; }, 'sizing.b': s => { s.poe = '740'; },
  'ha.a': s => { s.u[0].uptime = '5000'; }, 'ha.b': s => { s.override = true; s.u[0].down = true; },
};
for (const [id, lab] of Object.entries(LABS)) test(`lab ${id}`, () => {
  assert(lab.form(lab.init()) && lab.out(lab.init()));
  for (const t of lab.tasks) {
    const s = lab.init(), key = `${id}.${t.id}`;
    assert(!t.ok(s), `${key} đã đạt sẵn lúc mở`);
    assert(SOLVE[key], `${key} chưa có lời giải mẫu trong test.js`);
    SOLVE[key](s);
    assert(t.ok(s), `${key} không đạt được bằng lời giải mẫu`);
    assert(!/undefined|NaN/.test(lab.form(s) + lab.out(s)), `${key} hiện undefined/NaN`);
  }
});

test('giá trị người dùng nhập được escape', () => {
  const x = '"><img src=x onerror=alert(1)>';
  for (const lab of Object.values(LABS)) {
    const s = lab.init();
    for (const [, key] of lab.form(s).matchAll(/<input data-k="([^"]+)"(?![^>]*type="(?:number|range)")/g)) {
      const p = key.split('.'), last = p.pop();
      p.reduce((o, k) => o[k], s)[last] = x;
    }
    assert(!(lab.form(s) + lab.out(s)).includes('<img'));
  }
});
