// 剖面与节点 SVG。所有尺寸从 geo.js 取。
const Draw = (() => {
  const F = Fab, r0 = v => Math.round(v), c8 = Math.cos(F.SL), s8 = Math.sin(F.SL);
  const COL = { 75: '#c8401f', 50: '#2f6fb3', 40: '#d99a1e' };
  const NAME = { C1: ['柱', 'เสา'], XB1: ['柱间斜撑', 'ค้ำยันทแยงระหว่างเสา'], XB2: ['屋面斜撑', 'ค้ำยันทแยงแนวจันทัน'], R1: ['斜梁', 'จันทัน'], T1: ['下横杆', 'คานยึดล่าง'], T2: ['上横杆', 'คานยึดบน'], A1: ['挑臂 上根', 'แขนยื่น ท่อนบน'], A2: ['挑臂 下根', 'แขนยื่น ท่อนล่าง'], V1: ['上立撑', 'ค้ำตั้งบน'], K1: ['内斜撑', 'ค้ำเฉียงใน'], K2: ['下撑', 'ค้ำล่าง'], K3: ['下端小撑', 'ค้ำเล็กปลายล่าง'], B1: ['上斜撑', 'ค้ำเฉียงบน'], G1: ['弧形肋', 'โครงโค้ง'], H1: ['顶部横杆', 'คานบนสุด'], P1: ['檩条', 'แป'], E1: ['开口边梁', 'คานขอบช่องเปิด'], E2: ['网片支撑梁', 'คานรับตะแกรง'], L1: ['柱间下系杆', 'เหล็กยึดล่างระหว่างเสา'] };
  const SEC = { 75: '□75×75×3.2', 50: '□50×50×2.3', 40: '□40×40×2.3' };
  const wOf = k => F.M[k] ? F.M[k].w : k === 'E2' ? 40 : 50;
  function sheet(vb, W) {                       // vb=[x0,z0,w,h]（z 向上）；W=像素宽
    const k = W / vb[2], H = vb[3] * k, o = [], X = x => ((x - vb[0]) * k), Y = z => ((vb[1] + vb[3] - z) * k), pt = p => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1);
    const g = {
      k, poly: (P, c, s = 'var(--ink)', w = .8, x = '') => { o.push(`<path d="M${P.map(pt).join('L')}Z" fill="${c}" stroke="${s}" stroke-width="${w}" ${x}/>`); return g; },
      line: (P, s = 'var(--ink)', w = 1, x = '') => { o.push(`<path d="M${P.map(pt).join('L')}" fill="none" stroke="${s}" stroke-width="${w}" ${x}/>`); return g; },
      text: (p, t, a = 'middle', dx = 0, dy = 0, cls = '', rot = 0) => { const x = X(p[0]) + dx, y = Y(p[1]) + dy; o.push(`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${a}" class="${cls}"${rot ? ` transform="rotate(${rot.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})"` : ''}>${t}</text>`); return g; },
      // 对齐尺寸：p→q，向法线方向偏移 off 像素
      dim: (p, q, off, t, { th = '', in: ins = false } = {}) => {
        const a = [X(p[0]), Y(p[1])], b = [X(q[0]), Y(q[1])], L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [d[1], -d[0]], A = [a[0] + n[0] * off, a[1] + n[1] * off], B = [b[0] + n[0] * off, b[1] + n[1] * off], sg = Math.sign(off) || 1;
        const l = (u, v) => `M${u[0].toFixed(1)} ${u[1].toFixed(1)}L${v[0].toFixed(1)} ${v[1].toFixed(1)}`, tk = c => l([c[0] - (d[0] + n[0]) * 4, c[1] - (d[1] + n[1]) * 4], [c[0] + (d[0] + n[0]) * 4, c[1] + (d[1] + n[1]) * 4]);
        o.push(`<path class="dl" d="${l([a[0] + n[0] * 3 * sg, a[1] + n[1] * 3 * sg], [A[0] + n[0] * 5 * sg, A[1] + n[1] * 5 * sg])}${l([b[0] + n[0] * 3 * sg, b[1] + n[1] * 3 * sg], [B[0] + n[0] * 5 * sg, B[1] + n[1] * 5 * sg])}${l(A, B)}"/><path class="tk" d="${tk(A)}${tk(B)}"/>`);
        let an = Math.atan2(d[1], d[0]) * 180 / Math.PI; if (an > 90.5) an -= 180; if (an <= -89.5) an += 180;
        const r = an * Math.PI / 180, up = [Math.sin(r), -Math.cos(r)], m = [(A[0] + B[0]) / 2 + up[0] * 5, (A[1] + B[1]) / 2 + up[1] * 5];
        o.push(`<text class="dt" x="${m[0].toFixed(1)}" y="${m[1].toFixed(1)}" text-anchor="middle" transform="rotate(${an.toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)})">${t ?? r0(Math.hypot(q[0] - p[0], q[1] - p[1]))}${th ? `<tspan class="t2"> ${th}</tspan>` : ''}</text>`); return g;
      },
      // 引线标注：点 p，文字像素偏移
      call: (p, dx, dy, zh, th, sub = '', a = null) => { const x = X(p[0]), y = Y(p[1]), x2 = x + dx, y2 = y + dy, e = a || (dx < 0 ? 'end' : 'start'), s = e === 'end' ? -1 : 1; o.push(`<path class="ld" d="M${x} ${y}L${x2} ${y2}l${s * 8} 0"/><circle cx="${x}" cy="${y}" r="2.6"/><text x="${x2 + s * 12}" y="${y2 + 1}" text-anchor="${e}"><tspan class="b">${zh}</tspan>${th ? `<tspan class="t2" x="${x2 + s * 12}" dy="15">${th}</tspan>` : ''}${sub ? `<tspan x="${x2 + s * 12}" dy="15">${sub}</tspan>` : ''}</text>`); return g; },
      raw: s => { o.push(s); return g; }, X, Y,
      out: () => `<svg viewBox="0 0 ${W} ${H.toFixed(0)}" width="${W}" height="${H.toFixed(0)}" role="img">${o.join('')}</svg>`
    }; return g;
  }
  const both = P => [P, F.mir(P)];
  function body(g, o = {}) {                    // 剖面公共底图
    const G = 'var(--steel)', X = F.X;
    // 主体结构（灰）
    // 托座 TCTZ：顶板 200×200×12，立板和中间肋 t=8，低侧高 500；托梁顶面与顶板平
    for (const s of [-1, 1]) { const f = x => F.roof(s * X + x, 0)[1]; const Q = (a, b) => [[s * X + a, 338], [s * X + b, 338], [s * X + b, f(b)], [s * X + a, f(a)]]; g.poly(Q(-100, 100), G, 'var(--dim)', .9, 'fill-opacity=".7"'); g.poly(Q(-4, 4), 'var(--dim)', 'var(--dim)', .5); g.poly([[s * X - 100, 338], [s * X + 100, 338], [s * X + 100, 350], [s * X - 100, 350]], G, 'var(--dim)', 1.2); }
    g.poly([[-3700, -296], [0, 0], [3700, -296], [3700, -747], [0, -451], [-3700, -747]].map(p => [p[0], p[1] + F.ZR]), G, 'none', 0, 'opacity=".55"');
    for (const P of both(F.ZP)) g.line(P, 'var(--dim)', Math.max(1.4, 2.5 * g.k)); for (const s of [1, -1]) { const m = P => P.map(p => [p[0] * s, p[1]]); g.poly([...m(F.ROOF[0]), ...m(F.ROOF[1]).reverse()], 'var(--steel)', 'var(--dim)', .8); }
    // 围护板
    for (const P of both(F.PANEL)) g.line(P, 'var(--skin)', 2);
    const e = F.add(F.ridge, F.along, F.Lr + 30), up = 24;
    for (const P of both([[0, 2815 + 3], [e[0], e[1] + 3], [e[0] + F.upw[0] * up, e[1] + 3 + F.upw[1] * up], [0, 2815 + 3 + up]])) g.poly(P, 'var(--skin)', 'none');
    // PVC
    for (const P of both(F.pvc)) g.line(P, 'var(--pvc)', Math.max(3, 60 * g.k), 'stroke-linejoin="round" opacity=".75"');
    // 溢水溜槽（贴框架一侧，在框架之前）
    for (const P of both(F.OV.side)) g.poly(P, 'var(--gut)', 'var(--gut)', 1, 'fill-opacity=".45"');
    // 构件
    for (const [k, m] of Object.entries(F.M)) for (const P of (['T1', 'T2', 'H1'].includes(k) ? [m.poly] : both(m.poly))) g.poly(P, COL[m.w]);
    for (const P0 of Object.values(F.PL)) for (const P of both(P0)) g.poly(P, 'var(--ink)', 'var(--ink)', .6);
    for (const [k, a] of Object.entries(F.LONG)) for (const q of a) for (const P of both(q)) g.poly(P, 'var(--panel)', 'var(--ink)', 1.4);
    // 丝网
    g.line([[-1370, F.zTop + 8], [1370, F.zTop + 8]], 'var(--mesh)', 3, 'stroke-dasharray="4 2"');
    // 钣金
    for (const P of both(F.GUT)) g.line(P, 'var(--gut)', 2.4); for (const P of both(F.FLP)) g.line(P, 'var(--fl)', 2.4);
    g.line(F.CAP.map(p => [p[0], p[1] + 2815 + 34]), 'var(--fl)', 2.4);
    return g;
  }
  const V = {
    sec: W => {
      const g = sheet([-6300, -1480, 12600, 7200], W); body(g);
      const L = -4220, zt = F.zTop;
      g.line([[0, 5150], [0, -1150]], 'var(--dim)', 1, 'stroke-dasharray="10 4 2 4"');
      const N = F.ND, n = v => r0(v), xV = n(N.V1[1][0]), xB = n(N.B1[1][0]), zV = n(N.V1[1][1]), zA = n(N.A[1][1]), zK = n(N.K2[1][1]), xA = n(N.A[1][0]), xK = n(N.K2[1][0]);
      const hx = (P, z, off) => P.slice(1).forEach((b, i) => g.dim([P[i], z], [b, z], off, String(Math.abs(b - P[i])))), vz = (P, x, off) => P.slice(1).forEach((b, i) => g.dim([x, P[i]], [x, b], off, String(b - P[i])));
      const gd = P => g.line(P, 'var(--line)', .9, 'stroke-dasharray="8 3 2 3"');
      g.text([-3620, 3010], '溢水溜槽', 'middle', 0, 0, 'b'); g.text([-3620, 3010], 'รางน้ำล้น', 'middle', 0, 15, 't2');
      // 顶部三道：总宽 / 弧段与开口 / 节点
      g.dim([-4220, zt], [4220, zt], 106, '8440'); hx([-4220, -1350, 1350, 4220], zt, 78);
      hx([-4220, xV, xB, -1350, -500, 0], zt, 44); hx([0, -xV, 4220], zt, 44);
      gd([[xV, zt], [xV, zV]]); gd([[xB, zt], [xB, n(N.B1[1][1])]]); gd([[-xV, zt], [-xV, zV]]);
      // 底部：喉口 / 右半自中线的节点距离 / 左半内斜撑、立撑
      const zb = -710; g.dim([-2250, zb], [2250, zb], -58, '4500', { th: 'ช่องคอ' });
      hx([-4220, xA, xK, -2925, -2250, -1017, 0], zb, -26); hx([0, 2250, -xK, -xA, 4220], zb, -26);
      gd([[xA, zA], [xA, zb]]); gd([[xK, zK], [xK, zb]]); gd([[-xA, zA], [-xA, zb]]); gd([[-xK, zK], [-xK, zb]]); gd([[-2925, 2328], [-2925, zb]]); gd([[-1017, 2596], [-1017, zb]]);
      // 左侧三道：总高 / 柱和屋脊 / 弧肋节点
      const ZR = F.ZR, lv = [ZR, 350, 935, 1170, 2815, 4130]; for (const z of lv) gd([[-5320, z], [z === 2815 ? 0 : z > 4000 ? -1350 : z > ZR ? -2250 : -3700, z]]);
      g.dim([-5320, ZR], [-5320, 4130], 32, '4092'); vz(lv, -5320, 4);
      const rv = [ZR, 315, zK, zA, zV, 4130]; vz(rv, -4640, 4); for (const [z, x] of [[315, -2496], [zK, xK], [zA, xA], [zV, xV]]) gd([[-4640, z], [x, z]]);
      g.dim([-2060, F.ZR - 188], [-2060, 350], 2, '500'); g.line([[-2350, F.ZR - 188], [-2040, F.ZR - 188]], 'var(--dim)', .9, 'stroke-dasharray="5 3"');
      // 内部：内斜撑下端、上横杆高度
      vz([935, 1110], -1980, 2); vz([935, 2447], -620, 2); gd([[-2212, 1110], [-1980, 1110]]);
      const rp = s => F.add(F.ridge, F.along, s), R = p => [-p[0], p[1]];
      [[0, F.PU[0]], [F.PU[0], F.PU[1]], [F.PU[1], F.PU[2]], [F.PU[2], F.PU[3]]].forEach(([a, b]) => g.dim(R(rp(a)), R(rp(b)), 26, String(r0(b - a))));
      g.raw(`<text x="${W / 2}" y="${g.Y(-1380)}" text-anchor="middle" class="b">所有方管均为镀锌钢管　<tspan class="t2">ท่อเหลี่ยมทั้งหมดเป็นเหล็กกัลวาไนซ์</tspan></text>`);
      const c = (k, p, dx, dy, a) => g.call(p, dx, dy, k + ' ' + NAME[k][0], NAME[k][1], (k[0] === 'A' ? '2×' : '') + SEC[wOf(k)], a), S = W / 1100;
      const mid = (k, s = 1) => { const m = F.M[k].poly, n = m.length, q = [0, 1].map(i => m.reduce((a, p) => a + p[i], 0) / n); return [q[0] * s, q[1]]; };
      const bx = 5150, at = (p, z) => [(bx - p[0]) * g.k, -(z - p[1]) * g.k];
      const at2 = (p, q) => [(q[0] - p[0]) * g.k, -(q[1] - p[1]) * g.k];
      const list = [['G1', [3960, 3180], 4150], ['V1', mid('V1', -1), 3500], ['A1', [3700, 2170], 2850], ['C1', [2250, 1900], 2200], ['K2', mid('K2', -1), 1550], ['K3', mid('K3', -1), 900], ['T1', [1500, 935], 250]];
      for (const [k, p, z] of list) c(k === 'A1' ? 'A1' : k, p, ...at(p, z), 'start');
      c('H1', [-700, zt - 25], -10 * S, 44 * S + 8, 'start'); c('B1', mid('B1'), 60 * S, 6, 'start'); c('R1', [-700, 2675], 18 * S, 34 * S, 'start'); c('T2', [420, 2447], 10 * S, 34 * S, 'start'); c('K1', [-1750, 1660], 40 * S, 20 * S, 'start');
      g.call([500, 4138], 14 * S, 40 * S, '不锈钢 304 丝网', 'ลวดตาข่ายสแตนเลส 304', '1″ 孔，线径 1.2 mm', 'start');
      g.call([-3560, 3700], ...at2([-3560, 3700], [-4420, 5480]), '弧面板 PG 760 SB 0.47', 'เมทัลชีทโค้ง PG 760 SB 0.47', '支承跨距 ช่วงพาด 2500', 'end');
      g.call([-1500, 2632], ...at2([-1500, 2632], [-2000, 2960]), '内屋面 รุ่น 720', 'หลังคาชั้นใน รุ่น 720', '', 'start');
      g.raw(`<text x="${g.X(-3230)}" y="${g.Y(1560)}" text-anchor="middle" class="b">PVC 2″ @5000</text>`);
      for (const [p, r, n] of [[[-2830, 2400], 260, '详图 1'], [[0, 2810], 300, '详图 2'], [[-2480, 200], 420, 'Flashing-1']]) g.raw(`<circle cx="${g.X(p[0])}" cy="${g.Y(p[1])}" r="${r * g.k}" fill="none" stroke="var(--red)" stroke-width="1.4"/>`);
      g.raw(`<text class="rd" x="${g.X(-3130)}" y="${g.Y(2640)}" text-anchor="end">详图 1</text><text class="rd" x="${g.X(-300)}" y="${g.Y(3020)}" text-anchor="end">详图 2</text><text class="rd" x="${g.X(-2940)}" y="${g.Y(140)}" text-anchor="end">Flashing-1</text>`);
      return g.out();
    },
    rib: W => {
      const g = sheet([-5450, -450, 6050, 5150], W), so = F.shell(0), si = F.shell(-50);
      g.poly(F.M.G1.poly, COL[50]); g.line([[0, 4550], [0, -200]], 'var(--dim)', 1, 'stroke-dasharray="10 4 2 4"'); g.line([[-5000, 0], [300, 0]], 'var(--dim)', 1, 'stroke-dasharray="10 4 2 4"');
      F.ARC.forEach((a, i) => { const p = F.add(a.c, F.u(a.a), a.R), q = F.add(a.c, F.u(a.b), a.R), m = F.u((a.a + a.b) / 2); if (i < F.ARC.length - 1) { const n = F.u(a.b), z = F.add(a.c, n, a.R + 60), y = F.add(a.c, n, a.R - 110); g.line([y, z], 'var(--red)', 1.6); }
        const mp = F.add(a.c, m, a.R), ins = F.add(a.c, m, a.R - (i === 0 ? 420 : 560)); g.line([ins, mp], 'var(--dim)', 1); g.text(ins, `R${a.R}　${(a.b - a.a).toFixed(1)}°　弧长 ${r0(a.R * (a.b - a.a) * F.D)}`, i ? 'start' : 'middle', 0, i === 0 ? 16 : 4, 'dt'); });
      for (const [k, l] of [['B1', 'B1'], ['V1', 'V1'], ['A', 'A1/A2 接触线'], ['K2', 'K2'], ['K3', 'K3']]) { const p = F.ND[k][1], a = F.ARC.find(a => { const t = (Math.atan2(p[1] - a.c[1], p[0] - a.c[0]) / F.D + 360) % 360; return t >= a.a && t <= a.b && Math.abs(Math.hypot(p[0] - a.c[0], p[1] - a.c[1]) - a.R + 50) < 1; }), u = [(a.c[0] - p[0]) / Math.hypot(a.c[0] - p[0], a.c[1] - p[1]), (a.c[1] - p[1]) / Math.hypot(a.c[0] - p[0], a.c[1] - p[1])];
        g.line([F.add(p, u, -50), F.add(p, u, 60)], 'var(--ink)', 2); g.text(F.add(p, u, 90), `${l}　${r0(F.sOut(p))}`, 'start', 4, k === 'B1' || k === 'V1' ? 14 : 4, 'b'); }
      const aE = F.ARC[F.ARC.length - 1], N = ['P0', 'P1', 'P2', 'P3'], pts = [...F.ARC.map(a => F.add(a.c, F.u(a.a), a.R)), F.add(aE.c, F.u(aE.b), aE.R)];
      const off = [[20, -34], [-22, -34], [-40, 6], [-46, 26]];
      pts.forEach((p, i) => { g.raw(`<circle cx="${g.X(p[0])}" cy="${g.Y(p[1])}" r="4" fill="var(--red)"/>`); g.text(p, `${N[i]} (${r0(p[0])}, ${r0(p[1])})`, i === 0 ? 'start' : 'end', off[i][0], off[i][1], 'b'); });
      g.dim([-1350, 4130], [0, 4130], 60, '1350'); g.dim([-4220, 4130], [-1350, 4130], 60, '2870'); g.text([0, 0], '(0, 0)', 'start', 8, -8, 'b'); g.text([0, 0], '气楼中线 × 托梁顶面以下 350', 'end', -10, 18); g.text([0, 0], 'เส้นศูนย์กลาง × ต่ำกว่าหลังคานรองรับ 350', 'end', -10, 34, 't2');
      return g.out();
    },
    d1: W => {
      const g = sheet([-3330, 2010, 1040, 660], W); body(g); const u = [c8, s8], a = F.gB, G = F.GUT;
      g.dim(G[2], G[3], 30, '160'); g.dim(G[1], G[2], 40, '135'); g.dim(G[3], G[4], 26, '75'); g.dim(G[4], G[5], 62, '50');
      const e = F.add(F.ridge, F.along, F.Lr), f = F.add(F.ridge, F.along, F.Lr + 30); g.dim(F.add(f, F.upw, 30), F.add(e, F.upw, 30), 14, '30');
      g.call(F.add(G[2], u, 60), -14, -262, '彩板天沟 0.5 mm', 'รางน้ำเมทัลชีท 0.5 มม.', '展开宽 ความกว้างแผ่คลี่ 430', 'start');
      g.call(F.add(F.ridge, F.along, F.Lr - 60), 20, -110, '内屋面 720 型 0.40 mm', 'หลังคาชั้นใน รุ่น 720 หนา 0.40 มม.', '', 'start');
      g.call(F.add(F.add(F.ridge, F.along, F.Lr - 34), F.dn, 25), 60, 118, 'P1 檩条', 'P1 แป', '□50×50×2.3', 'start');
      g.call(F.add(F.pvc[0], [.139, -.99], 200), -40, 30, 'PVC 2″，间距 5000', 'ท่อ PVC 2″ ระยะ 5000', '贴框架，中心偏 80 ชิดโครง เยื้อง 80', 'end'); g.call([-3150, 2235], -10, 60, 'A1、A2 挑臂', 'แขนยื่น', '2×□50×50×2.3', 'end'); g.call(F.OV.q(230, 70), -20, -110, '溢水溜槽 0.5 mm', 'รางน้ำล้น 0.5 มม.', '见「溢水溜槽」 ดูแบบรางน้ำล้น', 'end'); g.call([-2965, 2560], -40, -10, 'V1 上立撑', 'ค้ำตั้งบน', '□50×50×2.3', 'end'); g.call(F.add(F.add(F.ridge, F.along, 2560), F.dn, 45), 70, 22, 'R1 斜梁', 'จันทัน', '□75×75×3.2', 'start');
      return g.out();
    },
    d3: W => {
      const g = sheet([-2640, 2060, 800, 520], W); body(g); const f = -2287.5;
      g.dim([-2287.5, 2150], [-2212.5, 2150], -30, '75'); g.line([[-2250, 2560], [-2250, 2070]], 'var(--dim)', 1, 'stroke-dasharray="10 4 2 4"');
      const e = F.M.C1.poly[1][1], i = F.M.C1.poly[2][1];
      g.call([f, F.M.C1.poly[1][1]], -90, -96, 'C1 外侧边长 ' + r0(e - 360), 'ด้านนอกยาว ' + r0(e - 360), '顶端斜切 8° ปลายตัด 8°', 'end'); g.call([-2212.5, F.M.C1.poly[2][1]], 60, 110, 'C1 内侧边长 ' + r0(i - 360), 'ด้านในยาว ' + r0(i - 360), '', 'start');
      g.call([f, 2367], -120, 96, 'A1、A2 上下叠放，端头贴柱满焊', 'A1 A2 ซ้อนกัน เชื่อมรอบกับเสา', '两管接触线在柱面处 z = 2367', 'end'); g.call([-2060, 2470], 40, 70, 'R1 斜梁，连续通过柱顶', 'จันทันวางต่อเนื่องบนหัวเสา', '坡度 8° ความลาด 8°', 'start');
      g.raw(`<text x="${W / 2}" y="${520 * g.k - 14}" text-anchor="middle" class="b">C1 顶与 R1 底：四周角焊 4 mm；A1、A2 与柱：四周角焊 3 mm，A1 顶面贴 R1 底面，两侧间断焊 50@200</text>`);
      return g.out();
    },
    d4: W => {
      const g = sheet([-2760, 180, 1240, 1130], W); body(g);
      g.line([[-2250, 1300], [-2250, 200]], 'var(--dim)', 1, 'stroke-dasharray="10 4 2 4"');
      const vz = (P, x, off) => P.slice(1).forEach((b, i) => g.dim([x, P[i]], [x, b], off, String(r0(b - P[i]))));
      vz([350, 935, 1110], -1940, -10); vz([350, 1170], -1940, -48);
      vz([350, 410, 510], -2430, 4); vz([1095, 1170, 1245], -2330, 26); g.dim([-2325, 350], [-2175, 350], -30, '150');
      g.dim([-2212.5, 797.5], [-2112.5, 797.5], -20, '100'); g.dim([-2112.5, 897.5], [-2112.5, 797.5], -20, '100');
      g.call([-2291, 1200], -80, -50, 'PL1 贴板 70×150×6', 'แผ่นเสริมหน้าเสา 70×150×6', 'K2 焊在贴板上', 'end'); g.call([-2180, 860], 150, 70, 'PL2 三角筋板 100×100×6', 'แผ่นสามเหลี่ยม 100×100×6', '', 'start'); g.call([-2190, 355], 130, 30, 'PL3 柱脚板 150×150×10', 'แผ่นฐานเสา 150×150×10', '四周角焊 5 mm 到托梁顶面', 'start');
      g.call([-2000, 935], 60, -36, 'T1', '', '□75×75×3.2', 'start'); g.call([-2100, 1248], 60, -6, 'K1', '', '□50×50×2.3', 'start'); g.call([-2480, 1120], -40, 60, 'K2', '', '□50×50×2.3', 'end'); g.call([-2250, 935], -110, 50, 'L1', '', '□50×50×2.3', 'end'); g.call([-2363, 250], -60, 20, 'Flashing-1', 'แฟลชชิ่ง-1', '', 'end');
      return g.out();
    },
    d5: W => {
      const g = sheet([-3000, -330, 1400, 910], W), f = -2368; body(g); const R = F.roof;
      g.dim([f, 360], [f, 110], -46, '250'); g.dim([-2388, F.PANEL[F.PANEL.length - 1][1]], [f, F.PANEL[F.PANEL.length - 1][1]], -16, '20');
      const w = F.ZP[2], t = F.ZP[3]; g.dim(w, t, 30, '220');
      g.dim([-2130, F.ZR - 188], [-2130, 350], -14, '500'); g.line([[-2350, F.ZR - 188], [-2100, F.ZR - 188]], 'var(--ink)', 1, 'stroke-dasharray="6 4"'); g.line([[-2700, R(-2700, 0)[1]], [-2000, R(-2000, 0)[1]]], 'var(--ink)', 1.6);
      g.call([-2440 - 160, R(-2600, 259)[1]], -40, -70, '主屋面板，按肋高 39 计', 'แผ่นหลังคาหลัก คิดลอนสูง 39', '坡度 8% ความลาด 8%', 'end'); g.call([f, 190], 26, -92, 'Flashing-1', 'แฟลชชิ่ง-1', '0.47 mm', 'start');
      g.call([-2440, 297], -130, 40, '弧面板下端伸过弧肋端头', 'ปลายแผ่นโค้งยื่นเลยปลายโครงโค้ง', '与 Flashing 留 20 排水缝 เว้นร่อง 20', 'end'); g.call([w[0], (w[1] + t[1]) / 2], -60, 50, 'Z 檩条 220', 'แปตัว Z 220', '', 'end'); g.call([-2170, 344], 110, 44, 'TCTZ 顶板 200×200×12', 'แผ่นบน TCTZ 200×200×12', '托梁顶面与顶板平 หลังคานเสมอแผ่นบน', 'start'); g.call([-2190, -40], 130, 6, '托座 TCTZ，t = 8', 'แท่นรับ TCTZ หนา 8', '500 从低侧量 วัดจากด้านต่ำ', 'start');
      g.text([-2900, -290], '主梁 H450×200×6×10，坡度 8%', 'start', 0, 0, 'b'); g.text([-2900, -290], 'คานหลัก ความลาด 8%', 'start', 0, 16, 't2');
      return g.out();
    },
    br: W => {
      const g = sheet([-250, -900, 10950, 5900], W), ink = 'var(--ink)', T = (o, s) => p => [o[0] + p[0] * s, o[1] + p[1] * s], rc = (t, a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]].map(t), F1 = 'opacity=".4"';
      // 总布置：断开画法，43 榀
      const s = T([200, 3330], .43), G3 = [[[0, 1], [2000, 2], [4500, 3], [7000, 4]], [[8100, 21], [10600, 22], [13100, 23], [15600, 24]], [[16700, 40], [19200, 41], [21700, 42], [23700, 43]]];
      G3.forEach((a, n) => { const l = a[0][0] - (n ? 330 : 40), r = a[3][0] + (n < 2 ? 330 : 40);
        g.poly(rc(s, l, -110, r, 0), 'var(--steel)'); g.poly(rc(s, l, 560, r, 610), COL[50], 'none', 0, F1); g.poly(rc(s, l, 2073, r, 2150), COL[75], 'none', 0, F1);
        for (const [x, k] of a) { g.poly(rc(s, x - 45, 0, x + 45, 2073), COL[75], 'none', 0, F1); g.text(s([x, 2150]), `第${k}榀`, 'middle', 0, -8, 'dt'); }
        for (const x of [n ? l : null, n < 2 ? r : null]) if (x !== null) g.line([[x, -200], [x, 900], [x - 90, 1000], [x + 90, 1150], [x, 1250], [x, 2260]].map(s), 'var(--dim)', 1); });
      const pf = (x, d, B) => { for (const P of [B.a, B.b]) g.poly(P.map(p => s([x + d * p[0], p[1] - 350])), COL[50], ink, .8); }; pf(0, 1, F.BR); pf(10600, 1, F.BM); pf(23700, -1, F.BR);
      g.dim(s([0, -110]), s([2000, -110]), -16, '2000'); g.dim(s([2000, -110]), s([21700, -110]), -16, '40 × 2500 = 100000'); g.dim(s([21700, -110]), s([23700, -110]), -16, '2000'); g.dim(s([0, -110]), s([23700, -110]), -40, '104000');
      for (const [x, a] of [[1000, '端跨斜撑 ช่วงริม'], [11850, '正中斜撑 ช่วงกลาง'], [22700, '端跨斜撑 ช่วงริม']]) g.text(s([x, 2150]), a, 'middle', 0, -26, 'b');
      g.text([-150, 4860], '斜撑总布置：总长 104 m，42 跨、43 榀，斜撑 3 道，设在第 1–2、22–23、42–43 榀之间', 'start', 0, 0, 'b'); g.text([-150, 4860], 'ผังค้ำยัน: ยาวรวม 104 ม. 42 ช่วง 43 โครง ค้ำยัน 3 ชุด ระหว่างโครงที่ 1–2, 22–23 และ 42–43', 'start', 0, 17, 't2');
      // 立面：端跨、正中跨
      const el = (ox, B, n1, n2, a, b, ids) => { const e = T([ox, -350], 1), L = B.bay, P_ = (P, c, x) => g.poly(P.map(e), c, ink, .8, x || '');
        g.poly(rc(e, -200, 240, L + 200, 350), 'var(--steel)', 'var(--dim)', .8); P_([[37.5, 910], [L - 37.5, 910], [L - 37.5, 960], [37.5, 960]], COL[50], F1);
        for (const v of [0, L]) { P_([[v - 37.5, 360], [v + 37.5, 360], [v + 37.5, 2423], [v - 37.5, 2423]], COL[75], F1); P_([[v - 37.5, 2423], [v + 37.5, 2423], [v + 37.5, 2499], [v - 37.5, 2499]], COL[75], F1); P_([[v - 75, 350], [v + 75, 350], [v + 75, 360], [v - 75, 360]], ink); }
        P_(B.a, COL[50]); P_(B.b, COL[50]);
        g.dim(e([0, 350]), e([L, 350]), -44, String(L)); for (const [p, q, t] of [[350, B.zA, '55'], [B.zA, B.zB, String(B.zB - B.zA)], [B.zB, 2423, '103']]) g.dim(e([-37.5, p]), e([-37.5, q]), 30, t); g.dim(e([L + 37.5, 350]), e([L + 37.5, 935]), -26, '585'); g.dim(e([37.5, 935]), e([B.vL, 935]), 26, String(r0(B.vL - 37.5)));
        const v = L * .68; g.call(e([v, B.zA + (v - 37.5) * Math.tan(B.a1 * F.D)]), -24, -52, 'XB1 柱间斜撑', 'ค้ำยันระหว่างเสา', ids, 'end'); g.call(e([L * .55, 935]), 20, 30, 'L1 通长不断', 'L1 ไม่ตัด', '斜撑在此断开', 'start');
        g.text(e([0, 350]), n1, 'middle', 0, 34, 'b'); g.text(e([L, 350]), n2, 'middle', 0, 34, 'b');
        g.text(e([L / 2, 350]), `${a}，倾角 ${B.a1.toFixed(1)}°`, 'middle', 0, 68, 'b'); g.text(e([L / 2, 350]), b, 'middle', 0, 84, 't2'); };
      el(700, F.BR, '端榀', '第 2 榀', '端跨立面 x = ±2250', 'รูปด้านช่วงริม 2000 (สองปลายสมมาตร)', 'XB1a、XB1b'); el(3850, F.BM, '第 22 榀', '第 23 榀', '正中跨立面 x = ±2250', 'รูปด้านช่วงกลาง 2500', 'XB1c、XB1d');
      // 端跨屋面平面（半幅）
      const B = F.BR, L = B.bay, q = p => [7750 + p[1], 2560 + p[0]], Q = (P, c, x) => g.poly(P.map(q), c, ink, .8, x || '');
      for (const x of [-195, -1035, -1875, -2715]) Q([[x - 25, 37.5], [x - 25, L - 37.5], [x + 25, L - 37.5], [x + 25, 37.5]], COL[50], 'opacity=".18"');
      for (const v of [0, L]) Q([[-2747, v - 37.5], [-2747, v + 37.5], [0, v + 37.5], [0, v - 37.5]], COL[75], 'opacity=".3"');
      Q(B.pr, COL[50]); for (const [x, v] of [[-750, 0], [-2250, 0], [-2250, L]]) Q([[x - 37.5, v - 37.5], [x - 37.5, v + 37.5], [x + 37.5, v + 37.5], [x + 37.5, v - 37.5]], COL[75]);
      g.line([q([0, -500]), q([0, L + 300])], 'var(--dim)', 1, 'stroke-dasharray="10 4 2 4"'); g.text(q([0, -480]), '气楼中线 เส้นศูนย์กลาง', 'start', 0, -6, 'dt');
      g.dim(q([0, -37.5]), q([-750, -37.5]), -30, '750'); g.dim(q([-750, -37.5]), q([-2250, -37.5]), -30, '1500'); g.dim(q([-2747, 0]), q([-2747, L]), -24, String(L));
      g.call(q([-1300, 37.5 + 550 / 1500 * (L - 75)]), 60, -44, 'XB2 屋面斜撑', 'ค้ำยันแนวจันทัน', '在檩条下面', 'start'); g.call(q([-750, 10]), 34, -70, 'EP 抗风立柱', 'เสารับลม', '', 'start'); g.call(q([-2250, L + 20]), 26, 10, 'C1 柱顶', 'หัวเสา C1', '', 'start'); g.call(q([-1875, 500]), -12, 40, 'P1 檩条', 'แป P1', '', 'start');
      g.text(q([-2747, L / 2]), '端跨屋面斜撑平面（半幅，左右对称）', 'middle', 0, 62, 'b'); g.text(q([-2747, L / 2]), 'แปลนครึ่งซีก สมมาตรซ้ายขวา เฉพาะช่วงริม', 'middle', 0, 78, 't2');
      return g.out();
    },
    e1: W => {
      const E = F.END, g = sheet([-5450, -900, 11300, 5750], W), N = F.X, half = P => P.map(p => [Math.min(0, p[0]), p[1]]), ink = 'var(--ink)';
      g.poly([[-3700, -296], [0, 0], [3700, -296], [3700, -747], [0, -451], [-3700, -747]].map(p => [p[0], p[1] + F.ZR]), 'var(--steel)', 'none', 0, 'opacity=".55"');
      g.poly([[-N - 100, 350], [0, 350], [0, 340], [-N - 100, 340]], 'var(--steel)', 'var(--dim)', .8); g.poly([[-N - 100, 110], [0, 110], [0, 100], [-N - 100, 100]], 'var(--steel)', 'var(--dim)', .8);
      // 左半骨架：原榀构件淡显，新增构件加重
      for (const [k, m] of Object.entries(F.M)) if (k !== 'T2') g.poly(['T1', 'H1'].includes(k) ? half(m.poly) : m.poly, COL[m.w], ink, .6, 'opacity=".38"');
      for (const [k, m] of Object.entries(E.M)) g.poly(k.endsWith('c') && k !== 'EPc' ? half(m.poly) : m.poly, COL[m.w], ink, 1);
      // 右半封板
      const R = E.OUT.filter(p => p[0] >= 0); g.poly([[0, F.zTop], ...R.filter(p => p[0] > 0).reverse(), [0, E.zb(0)]].sort((a, b) => 0), 'var(--skin)', 'var(--skin)', 1, 'fill-opacity=".16"');
      for (let i = 1; i * 190 < 4200; i++) { const s = E.span(i * 190); g.line([[i * 190, s[0]], [i * 190, s[1]]], 'var(--skin)', i % 4 ? .8 : 2); }
      const B = F.mir(E.TR); g.poly(B, 'var(--et)', ink, .6); g.poly([[0, F.zTop + 28], [1350, F.zTop + 28], [1350, F.zTop - 72], [0, F.zTop - 72]], 'var(--et)', ink, .6);
      g.poly([[0, E.zb(0) + 130], [2370, E.zb(2370) + 130], [2370, E.zb(2370) - 20], [0, E.zb(0) - 20]], 'var(--fl)', 'none', 0, 'opacity=".45"'); g.poly(F.mir(E.CO), 'var(--et)', ink, .6);
      g.line([[0, 4700], [0, -800]], 'var(--dim)', 1, 'stroke-dasharray="10 4 2 4"');
      const vz = (P, x, off) => P.slice(1).forEach((b, i) => g.dim([x, P[i]], [x, b], off, String(r0(b - P[i])))), gd = P => g.line(P, 'var(--line)', .9, 'stroke-dasharray="8 3 2 3"');
      for (const z of [350, 400, 1700, 2950]) gd([[-4700, z], [-2250, z]]); vz([400, 1700, 2950, 4130], -4700, 4); g.dim([-4700, 350], [-4700, 400], 4, '50'); g.dim([-4700, 350], [-4700, 4130], 34, '3780');
      for (const x of [-2250, -750]) gd([[x, 340], [x, -640]]); g.dim([-2250, -640], [-750, -640], -10, '1500'); g.dim([-750, -640], [0, -640], -10, '750'); for (let i = 0; i < 5; i++) g.dim([i * 760, -640], [i * 760 + 760, -640], -10, '760'); g.dim([3800, -640], [4220, -640], -10, '420');
      const c = (p, x, z, a, b, s, an) => g.call(p, (x - p[0]) * g.k, -(z - p[1]) * g.k, a, b, s, an);
      c([-750, 3500], -1750, 4560, 'EP 抗风立柱', 'เสารับลม', '□75×75×3.2，在 T1、R1 处断开', 'end'); c([-2600, 1700], -3350, 1250, 'W2 横梁', 'คานยึดแผ่น', '□50×50×2.3', 'end'); c([-1500, 400], -3350, -330, 'W1 横梁', 'คานยึดแผ่น', '□50×50×2.3', 'end'); c([-3400, 2950], -4020, 4300, 'W3 横梁', 'คานยึดแผ่น', '□50×50×2.3', 'end');
      c([-1700, 130], -3350, 130, '端横梁，立柱落在上面', 'คานขวางปลาย รับเสา', '按主体结构图 ตามแบบโครงสร้างหลัก', 'end');
      c([2280, 1900], 4650, 2600, '端封板 PG 760 SB', 'แผ่นปิดปลาย PG 760 SB', '0.47，竖向 ตั้ง', 'start'); c([3870, 3380], 4450, 3700, '弧边包边', 'แฟลชชิ่งขอบโค้ง', '节点 A', 'start'); c([1700, E.zb(1700) + 60], 4450, 700, '底部泛水', 'แฟลชชิ่งฐาน', '节点 B', 'start'); c([2330, 150], 4450, 60, '转角收边', 'แฟลชชิ่งมุม', '节点 D，与 A 斜接', 'start');
      g.text([-2100, 4700], '左半：骨架 โครงเหล็ก', 'middle', 0, -4, 'b'); g.text([2100, 4700], '右半：封板 แผ่นปิด', 'middle', 0, -4, 'b'); return g.out();
    },
    e2: W => {
      const g = sheet([0, -75, 1700, 1265], W), CL = { p50: COL[50], p75: COL[75], pl: 'var(--ink)', gy: 'var(--steel)', fo: 'var(--mesh)' }, LN = { sk: 'var(--skin)', et: 'var(--et)', rf: 'var(--fl)', fl: 'var(--fl)' };
      const O = { A: [450, 1080], C: [1290, 870], B: [420, 0], D: [1150, 270] };
      const put = (n, zh, th, x, z) => { const o = O[n], q = p => [p[0] + o[0], p[1] + o[1]]; for (const [c, P, w, ds] of F.END.DT[n]) CL[c] ? g.poly(P.map(q), CL[c], 'var(--ink)', .8, c === 'fo' ? 'fill-opacity=".45"' : '') : g.line(P.map(q), LN[c], w * 1.2, ds ? 'stroke-dasharray="7 4"' : ''); g.text([x, z], n + '　' + zh, 'middle', 0, 0, 'b'); g.text([x, z], th, 'middle', 0, 17, 't2'); return q; };
      let q = put('A', '弧边包边（剖面）', 'ขอบโค้ง (รูปตัด)', 330, 700);
      g.dim(q([64, 28]), q([64, -72]), 30, '100'); g.dim(q([-86, 28]), q([64, 28]), 22, '150');
      g.call(q([-250, 2]), -20, 44, '弧面板 760 SB', 'แผ่นโค้ง 760 SB', '端头伸到 y = 60', 'start'); g.call(q([12, -30]), -46, 62, 'G1 弧形肋', 'โครงโค้ง G1', '', 'end'); g.call(q([38, -230]), -40, 0, '端封板 760 SB', 'แผ่นปิดปลาย', '竖向 ลอนตั้ง', 'end'); g.call(q([64, -10]), 76, -26, '锌色板包边 0.47', 'แฟลชชิ่งสีซิงค์ 0.47', '展开 แผ่คลี่ 275', 'start'); g.call(q([52, -45]), 86, 46, '波形泡沫堵头', 'โฟมปิดลอน', '上、前两道 บนและหน้า', 'start');
      q = put('C', '内屋面泛水（剖面）', 'แฟลชชิ่งหลังคาชั้นใน (รูปตัด)', 1180, 630);
      g.dim(q([36, 127]), q([36, 28]), -64, '100'); g.dim(q([-114, 28]), q([36, 28]), -34, '150');
      g.call(q([-250, 2]), 10, -60, '内屋面 720', 'หลังคาชั้นใน 720', '', 'start'); g.call(q([0, -40]), -50, 34, 'R1 斜梁', 'จันทัน R1', '', 'end'); g.call(q([38, 200]), 44, -16, '端封板 760 SB', 'แผ่นปิดปลาย', '从 R1 外侧通长过', 'start'); g.call(q([36, 95]), 60, 6, '内泛水 0.47', 'แฟลชชิ่งใน 0.47', '展开 แผ่คลี่ 275', 'start');
      q = put('B', '封板底部（x = 750 处剖面）', 'ฐานแผ่นปิด (รูปตัดที่ x = 750)', 440, -20);
      const dz = F.END.dz; g.dim(q([36, 236 + dz]), q([36, 86 + dz]), 250, '150'); g.dim(q([36, 86 + dz]), q([236, 86 + dz]), 26, '200'); g.dim(q([62, 105 + dz]), q([62, 86 + dz]), 66, '20');
      g.call(q([0, 560]), -60, 0, 'EP □75×75×3.2', 'เสารับลม', '', 'end'); g.call(q([10, 400]), -90, -22, 'W1 □50×50×2.3', 'คานยึดแผ่น', '中心 z = 400', 'end'); g.call(q([-70, 355]), -34, 26, 'PL4 150×112×10', 'แผ่นฐาน PL4', '外边与立柱外侧面平', 'end'); g.call(q([-63, 220]), -96, 0, '端横梁', 'คานขวางปลาย', '按主体图，外边 y ≤ 37', 'end');
      g.call(q([38, 575]), 50, -10, '端封板 760 SB', 'แผ่นปิดปลาย', '底边随屋面 8% 斜切', 'start'); g.call(q([36, 222 + dz]), 60, -62, '底部泛水 0.47', 'แฟลชชิ่งฐาน 0.47', '展开 แผ่คลี่ 405', 'start'); g.call(q([330, 46 + dz]), 0, 40, '主屋面板', 'แผ่นหลังคาหลัก', '', 'start');
      q = put('D', '转角（水平剖面）', 'มุม (รูปตัดแนวราบ)', 1240, -20);
      g.dim(q([-3, 4]), q([-3, 65]), 26, '60'); g.dim(q([-3, 65]), q([97, 65]), 24, '100');
      g.call(q([0, -120]), 40, 10, 'Flashing-1 立边', 'แฟลชชิ่ง-1 ขอบตั้ง', '', 'start'); g.call(q([260, 38]), 20, 40, '端封板 760 SB', 'แผ่นปิดปลาย', '', 'start'); g.call(q([-3, 40]), -50, 30, '转角收边 0.47 锌色', 'แฟลชชิ่งมุม 0.47 สีซิงค์', '展开 แผ่คลี่ 180', 'end');
      return g.out();
    },
    parts: W => {
      const K = ['C1', 'R1', 'T1', 'T2', 'A1', 'A2', 'V1', 'K1', 'K2', 'K3', 'B1', 'H1'], Q = { T1: 1, T2: 1, H1: 1 }, g = sheet([0, -350, 10700, 5350], W);
      K.forEach((k, i) => { const m = F.M[k], p = m.poly, a = Math.atan2(p[1][1] - p[0][1], p[1][0] - p[0][0]), c = Math.cos(-a), s = Math.sin(-a), q = p.map(([x, y]) => [x * c - y * s, x * s + y * c]), x0 = Math.min(...q.map(v => v[0])), y0 = Math.min(...q.map(v => v[1])), ox = 250 + (i % 2) * 5500, oy = 4230 - (i >> 1) * 800, r = q.map(v => [v[0] - x0 + ox, v[1] - y0 + oy]);
        g.poly(r, COL[m.w]); const up = r[0][1] > r[3][1], T = up ? [r[0], r[1]] : [r[3], r[2]], B = up ? [r[3], r[2]] : [r[0], r[1]]; g.dim(T[0], T[1], 14); g.dim(B[0], B[1], -20);
        const e = Math.max(T[1][0], B[1][0]), an = [m.a1, m.a2]; g.text([ox, T[0][1]], `<tspan class="b">${k} ${NAME[k][0]}</tspan><tspan class="t2"> ${NAME[k][1]}</tspan>  ${SEC[m.w]}  ×${Q[k] || 2}`, 'start', 0, -34); g.text([e, oy + m.w / 2], `左 ${an[0]}° 右 ${an[1]}°`, 'start', 12, 4, 'rd'); });
      g.raw(`<text x="${W / 2}" y="${g.Y(-230)}" text-anchor="middle" class="b">所有方管均为镀锌钢管　<tspan class="t2">ท่อเหลี่ยมทั้งหมดเป็นเหล็กกัลวาไนซ์</tspan></text>`);
      return g.out();
    },
    d2: W => {
      const g = sheet([-480, 2510, 960, 500], W); body(g); const t = p => [p[0], p[1] + 2849];
      g.dim(t(F.CAP[1]), [220, t(F.CAP[3])[1]], 90, '440'); g.dim(t(F.CAP[0]), t(F.CAP[1]), 16, '26'); g.dim(t(F.CAP[3]), t(F.CAP[4]), 16, '26');
      g.dim(F.mir([F.ridge])[0], F.mir([F.add(F.ridge, F.along, 200)])[0], -(75 * g.k + 26), '200');
      g.call([90, 2849 - 90 * Math.tan(F.SL)], 170, -96, '彩板脊盖 0.40 mm', 'ฝาปิดสัน เมทัลชีท 0.40 มม.', '展开宽 ความกว้างแผ่คลี่ 496', 'start'); g.call([-198, 2761], -40, 175, 'P1 檩条', 'แป', '□50×50×2.3', 'end'); g.call([-60, 2770], -20, 175, 'R1 斜梁，脊部对接焊', 'จันทัน เชื่อมชนที่สัน', '□75×75×3.2', 'end');
      return g.out();
    },
    gut: W => prof(F.GUT, W, ['10', '135', '160', '75', '50'], [-22, -34, -34, -26, 26], '展开宽 430 mm　彩板 0.5 mm', 'ความกว้างแผ่คลี่ 430 มม. เมทัลชีท 0.5 มม.', [1, 1, 1, 1], 'var(--gut)'),
    dr: W => {
      const g = sheet([-900, -1350, 19600, 11950], W), D = F.DR, y0 = 8000, h = 620, px = i => D.first + i * D.pitch; // 每侧 21 根
      g.poly([[0, y0], [17500, y0], [17500, y0 + h], [0, y0 + h]], 'var(--gut)', 'none', 0, 'opacity=".35"').line([[0, y0], [17500, y0]], 'var(--gut)', 3);
      // 断开画法：左段第 1–5 榀，右段第 40–43 榀
      const fx = [[0, 1], [2000, 2], [4500, 3], [7000, 4], [9500, 5], [10500, 40], [13000, 41], [15500, 42], [17500, 43]], pp = fx.filter(f => f[1] % 2 === 0);
      for (const [x, k] of fx) { g.line([[x, y0 - 300], [x, y0 + h + 260]], COL[50], 3); g.text([x, y0 + h + 260], '第' + k + '榀', 'middle', 0, -6, 'b'); }
      for (const [x0] of pp) { const x = x0 - D.side * 1.6; g.poly([[x - 70, y0], [x + 10, y0], [x + 10, y0 - 1250], [x - 70, y0 - 1250]], 'var(--pvc)'); g.poly([[x - 120, y0 + 190], [x + 60, y0 + 190], [x + 60, y0 + 420], [x - 120, y0 + 420]], 'var(--gut)'); }
      g.poly([[9800, y0 - 400], [10200, y0 - 400], [10200, y0 + h + 100], [9800, y0 + h + 100]], 'var(--panel)', 'none', 0); for (const x of [9800, 10200]) g.line([[x, y0 - 420], [x, y0 + 200], [x - 90, y0 + 260], [x + 90, y0 + 360], [x, y0 + 420], [x, y0 + h + 120]], 'var(--dim)', 1);
      for (const [a, b, t] of [[0, 2000, '2000'], [2000, 7000, '5000'], [7000, 10500, '18 × 5000'], [10500, 15500, '5000'], [15500, 17500, '2000']]) g.dim([a, y0 - 1250], [b, y0 - 1250], -26, t);
      for (const [a, b, t] of [[0, 2000, '2000'], [2000, 4500, '2500'], [4500, 7000, '2500'], [7000, 9500, '2500'], [10500, 13000, '2500'], [13000, 15500, '2500'], [15500, 17500, '2000']]) g.dim([a, y0 + h + 260], [b, y0 + h + 260], 26, t);
      g.call([px(0) - 250, y0 + 300], -40, 4, '溢水溜槽', 'รางน้ำล้น', '', 'end'); g.call([px(0) - 160, y0 - 700], 34, 8, '落水管 PVC 2″', 'ท่อระบาย PVC 2″', '', 'start');
      // 放大图：天沟外侧立面，溜槽开口、落水管与框架
      const T = (o, s) => p => [o[0] + p[0] * s, o[1] + p[1] * s], b = T([8750, 2900], 15), R = (t, x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(t), s = -D.side;
      g.poly(R(b, -260, 0, 200, 135), 'var(--gut)', 'var(--ink)', 1, 'fill-opacity=".35"'); g.poly(R(b, s - 30, -190, s + 30, 0), 'var(--pvc)');
      for (const z of [-50, -100]) g.poly(R(b, -25, z, 25, z + 50), COL[50]); g.poly(R(b, -25, 0, 25, 170), COL[50]);
      g.poly(R(b, s - 50, D.inv, s + 50, D.inv + D.oh), 'var(--panel)', 'var(--ink)', 2);
      g.line([b([-260, 75]), b([200, 75])], 'var(--red)', 1.4, 'stroke-dasharray="7 4"');
      g.line([b([0, 190]), b([0, -200])], 'var(--dim)', 1, 'stroke-dasharray="10 4 2 4"').line([b([s, 150]), b([s, -200])], 'var(--dim)', 1, 'stroke-dasharray="10 4 2 4"');
      g.dim(b([s, -190]), b([0, -190]), -18, '80'); g.dim(b([s - 50, 135]), b([s + 50, 135]), 22, '100'); g.dim(b([-260, 0]), b([-260, 135]), 26, '135'); g.dim(b([-200, 0]), b([-200, 40]), .01, '40'); g.dim(b([-200, 40]), b([-200, 90]), .01, '50');
      g.text(b([200, 75]), '内侧立边顶 75', 'start', 10, -4, 'rd'); g.text(b([200, 75]), 'ขอบด้านในสูง 75', 'start', 10, 13, 't2');
      g.call(b([25, -60]), 30, 6, 'A1、A2 挑臂', 'แขนยื่น', '', 'start'); g.call(b([25, 155]), 30, -4, 'V1 上立撑', 'ค้ำตั้งบน', '', 'start'); g.call(b([s - 30, -120]), -30, 0, 'PVC 2″ 外径 60', 'ท่อ PVC 2″ OD 60', '天沟底开孔 φ60 เจาะรู φ60', 'end'); g.call(b([s - 30, 55]), -150, 40, '溢水溜槽开口 100×50', 'ช่องต่อรางน้ำล้น 100×50', '与落水管同轴 ตรงศูนย์กลางท่อ', 'end');
      g.text(b([0, -42]), '天沟外侧立面：溜槽开口在落水管正上方', 'middle', 0, 162 * 15 * g.k + 38, 'b'); g.text(b([0, -42]), 'ด้านนอกรางน้ำ ช่องน้ำล้นอยู่เหนือท่อระบาย', 'middle', 0, 162 * 15 * g.k + 55, 't2');
      return g.out();
    },
    ov: W => {
      const g = sheet([-4480, 1380, 2260, 1390], W), O = F.OV, D = F.DR, q = O.q, ink = 'var(--ink)', cl = P => P.filter(p => p[1] > 1400 && p[1] < 2740);
      g.poly([...cl(F.shell(0)), ...cl(F.shell(-50)).reverse()], COL[50]); g.line(cl(F.PANEL), 'var(--skin)', 3);
      g.line([F.pvc[0], F.add(F.pvc[0], [.139, -.99], 330)], 'var(--pvc)', 60 * g.k, 'opacity=".75"');
      for (const k of ['A1', 'A2', 'V1']) g.poly(k === 'V1' ? [F.M.V1.poly[0], F.add(F.M.V1.poly[0], F.upw, 330), F.add(F.M.V1.poly[3], F.upw, 330), F.M.V1.poly[3]] : F.M[k].poly, COL[50], ink, .8, 'opacity=".55"');
      for (const P of O.seat) g.poly(P, ink, ink, .6);
      g.poly(O.side, 'var(--gut)', 'var(--gut)', 1.2, 'fill-opacity=".45"').line(O.floor, 'var(--gut)', 3).line(F.GUT, 'var(--gut)', 3);
      const L = D.L; g.dim(q(L, 90), q(0, 90), 62, '1000'); g.dim(q(L, 90), q(900, 90), 30, '100'); g.dim(q(900, 90), q(400, 90), 30, '500'); g.dim(q(400, 90), q(0, 90), 30, '400');
      g.dim(q(-190, 0), q(-190, 40), .01, '40'); g.line([q(0, 40), q(-215, 40)], 'var(--dim)', .8, 'stroke-dasharray="5 3"'); g.dim(q(640, 40), q(640, 90), .01, '50'); { const e = q(L + 4, 25), z = [e[0] - 50, 1595]; g.line([e, [e[0] - 12, e[1] - 150], [e[0] - 35, e[1] - 380], z], 'var(--fl)', 2, 'stroke-dasharray="6 4"'); }
      g.call(q(L + 4, 28), 34, 128, '槽口下折 15，水落到弧面板内面', 'ปลายพับลง 15 น้ำตกลงผิวในแผ่นโค้ง', '再顺板流到底部 20 排水缝', 'start');
      g.call(F.onShell(q(400, 350), F.along, 2), 60, -16, '弧面板 760 SB', 'แผ่นโค้ง 760 SB', '', 'start'); g.call(q(560, 65), 20, -150, '溢水溜槽，彩板 0.5，同天沟', 'รางน้ำล้น เมทัลชีท 0.5 เหมือนรางน้ำ', '', 'start');
      g.call(q(400, 20), 10, 100, '托件 L40×40×3×155 镀锌', 'ฉากรับ L40×40×3×155 กัลวาไนซ์', '每道 2 件，焊在 A1 顶面 2 ชิ้นต่อราง', 'start'); g.call(q(-100, 0), 60, 40, '天沟 0.5 mm', 'รางน้ำ 0.5 มม.', '', 'start'); g.call(F.add(F.pvc[0], [.139, -.99], 260), 40, 16, '落水管 PVC 2″', 'ท่อระบาย PVC 2″', '', 'start');
      const S = 2.4, o = [-3200, 1790], t = p => [o[0] + p[0] * S, o[1] + p[1] * S], e = O.sec.map(t);
      g.line(e, 'var(--gut)', 3.4); g.dim(e[1], e[2], 30, '50'); g.dim(e[2], e[3], -28, '100'); g.dim(e[3], e[4], 30, '50'); g.dim(e[0], e[1], 16, '10'); g.dim(e[4], e[5], 16, '10');
      g.text(t([50, -50]), '溜槽断面，展开宽 220', 'middle', 0, 58, 'b'); g.text(t([50, -50]), 'หน้าตัดรางน้ำล้น กว้างแผ่คลี่ 220', 'middle', 0, 75, 't2');
      return g.out();
    },
    fl: W => prof(F.FL, W, ['15', '100', '90', '250', '250', '70'], [26, 40, -30, 56, 30, 30], '展开宽 775 mm　彩板 0.47 mm', 'ความกว้างแผ่คลี่ 775 มม. เมทัลชีท 0.47 มม.', [-1, -1, 1, 1, -1]),
    mesh: W => {
      const g = sheet([-1900, -2500, 3800, 3250], W), E = 'var(--mesh)', by = 60, H = [[-1370, -470, 0], [-600, 600, 26], [470, 1370, 0]], z1 = -650, z0 = -1950;
      // 横剖面（丝网高度为示意）
      g.poly([[-1350, by - 50], [1350, by - 50], [1350, by], [-1350, by]], COL[50], 'none', 0, 'opacity=".35"');
      for (const s of [-1, 1]) { g.poly([[s * 1325, by - 50], [s * 1375, by - 50], [s * 1375, by], [s * 1325, by]], COL[50]); g.poly([[s * 520, by - 40], [s * 480, by - 40], [s * 480, by], [s * 520, by]], COL[40]); }
      for (const [a, b, u] of H) g.line([[a, by + 14 + u], [b, by + 14 + u]], E, 4);
      g.dim([-1350, by], [-500, by], 34, '850'); g.dim([-500, by], [500, by], 34, '1000'); g.dim([500, by], [1350, by], 34, '850'); g.dim([-1350, by], [1350, by], 64, '2700');
      g.call([-1350, by - 25], -26, 40, 'E1 开口边梁', 'คานขอบช่องเปิด', '□50×50×2.3', 'end'); g.call([500, by - 30], 40, 44, 'E2 网片支撑梁，2 根', 'คานรับตะแกรง 2 เส้น', '□40×40×2.3，顶面与 E1 平', 'start');
      // 平面
      for (const [a, b, u] of H) g.poly([[a, z0], [b, z0], [b, z1], [a, z1]], E, E, 1.6, `fill-opacity="${u ? .28 : .14}"`);
      for (const s of [-1, 1]) { g.line([[s * 1350, z0 - 60], [s * 1350, z1 + 60]], COL[50], 5); g.line([[s * 500, z0 - 60], [s * 500, z1 + 60]], COL[40], 5); }
      g.dim([-1370, z0], [-470, z0], -30, '900'); g.dim([470, z0], [1370, z0], -30, '900'); g.dim([-600, z0], [600, z0], -58, '1200'); g.dim([470, z1], [600, z1], 26, '130'); g.dim([-600, z1], [-470, z1], 26, '130');
      for (const [x, t] of [[-950, '0.9 m 卷'], [0, '1.2 m 卷，压在上面'], [950, '0.9 m 卷']]) g.text([x, (z0 + z1) / 2], t, 'middle', 0, -4, 'b'); for (const [x, t] of [[-950, 'ม้วน 0.9 ม.'], [0, 'ม้วน 1.2 ม. วางทับด้านบน'], [950, 'ม้วน 0.9 ม.']]) g.text([x, (z0 + z1) / 2], t, 'middle', 0, 14, 't2');
      g.text([-1420, (z0 + z1) / 2], '气楼长向', 'end', -6, -4); g.text([-1420, (z0 + z1) / 2], 'แนวยาว', 'end', -6, 13, 't2'); g.line([[-1500, z0 + 150], [-1500, z0 + 420]], 'var(--ink)', 1.4).line([[-1530, z0 + 350], [-1500, z0 + 420], [-1470, z0 + 350]], 'var(--ink)', 1.4);
      g.raw(`<text x="${W / 2}" y="${g.Y(-2290)}" text-anchor="middle" class="b">接缝压在 E2 上，用不锈钢丝约每 150 mm 绑扎；卷与卷端头搭接 150，中间留 30–40 mm 自然下垂</text><text x="${W / 2}" y="${g.Y(-2290) + 19}" text-anchor="middle" class="t2">รอยทาบอยู่บน E2 มัดด้วยลวดสแตนเลสทุกประมาณ 150 มม. ปลายม้วนทาบ 150 มม. ปล่อยให้หย่อน 30–40 มม.</text>`);
      return g.out();
    },
    p760: W => {
      const g = sheet([-90, -190, 940, 420], W), P = [[-33, 0]]; for (let i = 0; i < 5; i++) { const c = i * 190; P.push([c - 33, 0], [c - 9.5, 24], [c + 9.5, 24], [c + 33, 0]); if (i < 4) for (const s of [c + 66, c + 95, c + 124]) P.push([s - 14, 0], [s - 9.5, 2], [s + 9.5, 2], [s + 14, 0]); }
      g.line(P, 'var(--skin)', 3.5, 'stroke-linejoin="round"'); for (let i = 0; i < 4; i++) g.dim([i * 190, 24], [i * 190 + 190, 24], 34, '190'); g.dim([0, 24], [760, 24], 66, '760');
      g.dim([223, 0], [347, 0], -34, '124'); g.dim([347, 0], [413, 0], -34, '66'); g.dim([793, 24], [793, 0], 18, '24'); g.dim([370.5, 24], [389.5, 24], 12, '19');
      g.raw(`<text x="${W / 2}" y="${g.Y(-105)}" text-anchor="middle" class="b">PG 760 SB　0.47 mm　มอก. 1128-2562　螺钉固定</text><text x="${W / 2}" y="${g.Y(-105) + 18}" text-anchor="middle" class="t2">ระบบยึดสกรู ใช้กับแผ่นโค้งสองข้าง</text><text x="${W / 2}" y="${g.Y(-105) + 42}" text-anchor="middle">肋沿气楼长向铺，跨在两榀弧肋之间，跨距 2500</text><text x="${W / 2}" y="${g.Y(-105) + 60}" text-anchor="middle" class="t2">วางลอนตามแนวยาว พาดระหว่างโครงโค้ง ช่วงพาด 2500</text>`); return g.out();
    },
    rc: W => { const P = F.RC; return prof(P, W, ['77', '158', '97', '97', '158', '77'], [28, 28, 28, 28, 28, 28], '展开宽 664 mm　彩板 0.47 mm', 'ความกว้างแผ่คลี่ 664 มม. เมทัลชีท 0.47 มม.', [1, -1, 1, -1, 1], 'var(--fl)', g => { g.dim([P[0][0], P[0][1]], [P[6][0], P[6][1]], -40, '600'); }); }
  };
  function prof(P, W, L, off, t1, t2, sg, c = 'var(--fl)', extra) {
    const xs = P.map(p => p[0]), ys = P.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = Math.max(x1 - x0, (y1 - y0) * 1.5) * 1.5, h = Math.max((y1 - y0) * 1.5, w * .5);
    const g = sheet([(x0 + x1) / 2 - w / 2, (y0 + y1) / 2 - h * .54, w, h], W); g.line(P, c, 3.5, 'stroke-linejoin="round"');
    for (let i = 0; i < L.length; i++) g.dim(P[i], P[i + 1], off[i], L[i]);
    // 折弯内角
    for (let i = 1; i < P.length - 1; i++) { const a = [P[i - 1][0] - P[i][0], P[i - 1][1] - P[i][1]], b = [P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]], an = Math.acos((a[0] * b[0] + a[1] * b[1]) / Math.hypot(...a) / Math.hypot(...b)) * 180 / Math.PI, m = [a[0] / Math.hypot(...a) + b[0] / Math.hypot(...b), a[1] / Math.hypot(...a) + b[1] / Math.hypot(...b)], l = Math.hypot(...m) || 1; g.text(P[i], r0(an) + '°', 'middle', m[0] / l * 26 * sg[i - 1], -m[1] / l * 26 * sg[i - 1] + 4, 'rd'); }
    if (extra) extra(g); g.raw(`<text x="${W / 2}" y="${h * g.k - 34}" text-anchor="middle" class="b">${t1}</text><text x="${W / 2}" y="${h * g.k - 16}" text-anchor="middle" class="t2">${t2}</text>`); return g.out();
  }
  return { V, NAME, SEC, COL, wOf };
})();
if (typeof module !== 'undefined') module.exports = Draw;
