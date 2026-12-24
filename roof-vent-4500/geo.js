// 4.5 m 喉口气楼加工几何。单位 mm。x=0 为气楼中线，z=0 为放样基准（托梁顶面以下 350），托梁顶面 z=350，主梁屋脊顶面 z=ZR。
// 所有构件先算左半（x<0），再镜像。剖面图、3D、下料表共用这一份几何。
const Fab = (() => {
  const D = Math.PI / 180, SL = 8 * D, c8 = Math.cos(SL), s8 = Math.sin(SL);
  const add = (p, d, k) => [p[0] + d[0] * k, p[1] + d[1] * k], sub = (p, q) => [p[0] - q[0], p[1] - q[1]], len = d => Math.hypot(d[0], d[1]), unit = d => { const l = len(d); return [d[0] / l, d[1] / l]; };
  const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
  const Z0 = 350, X = 2250, S1 = 75, S2 = 50, S3 = 40, BAY = 2500;
  // 主体：托座 TCTZ 低侧边（x=2350）自主梁顶到顶板面 500，托梁顶面与顶板平，气楼柱直接落在上面；主梁 H450×200×6×10，坡 8%
  const HS = 500, ZR = Z0 - HS + .08 * (X + 100);
  // ---- 弧肋外缘：四段相切圆弧（t 为自圆心起算的角度，逆时针，度）
  const A = { c: [-2800, 2458], R: 1420 }, u = t => [Math.cos(t * D), Math.sin(t * D)];
  const t0 = 107.0, t1 = 206, t2 = 221, RU = 7300, RB = 3375, RC = 2400;
  const U = { c: add(A.c, u(t0), -(RU - A.R)), R: RU }, B = { c: add(A.c, u(t1), -(RB - A.R)), R: RB }, C = { c: add(B.c, u(t2), RB - RC), R: RC };
  // 顶端：外缘通过 x=-1350；下端：外缘 z=385
  const tTop = Math.acos((-1350 - U.c[0]) / RU) / D, tEnd = 360 - Math.acos(0) / D * 0 - (Math.asin(-(385 - C.c[1]) / RC) / D) * 1 > 270 ? 0 : 0;
  const tE = 180 + Math.asin((C.c[1] - 385) / RC) / D;
  const ARC = [{ n: 'U', ...U, a: tTop, b: t0 }, { n: 'A', ...A, a: t0, b: t1 }, { n: 'B', ...B, a: t1, b: t2 }, { n: 'C', ...C, a: t2, b: tE }];
  const zTop = U.c[1] + RU * Math.sin(tTop * D);
  const shell = off => { const P = []; for (const a of ARC) { const n = Math.max(4, Math.ceil((a.b - a.a) / 2)); for (let i = P.length ? 1 : 0; i <= n; i++) { const t = a.a + (a.b - a.a) * i / n; P.push(add(a.c, u(t), a.R + off)); } } return P; };
  // 弧面板 PG 760 SB：波距 190，波高 24，底宽 66，顶宽 19；肋沿气楼长向
  const SL_ = ARC.reduce((s, a) => s + a.R * (a.b - a.a) * D, 0), atS = (s, h) => { for (const a of ARC) { const l = a.R * (a.b - a.a) * D; if (s <= l + 1e-6 || a === ARC[3]) return add(a.c, u(a.a + s / a.R / D), a.R + h); s -= l; } };
  const PANEL = (() => { const P = [], flat = (a, b) => { const n = Math.max(1, Math.ceil((b - a) / 45)); for (let i = 0; i <= n; i++) P.push(atS(a + (b - a) * i / n, 2)); }; let p = 0; for (let c = 60; c + 33 < SL_; c += 190) { flat(p, c - 33); P.push(atS(c - 9.5, 26), atS(c + 9.5, 26)); p = c + 33; } flat(p, SL_); { const a = ARC[3], q = add(a.c, u(a.b), a.R + 2), d = [-Math.sin(a.b * D), Math.cos(a.b * D)]; P.push(add(q, d, (-2388 - q[0]) / d[0])); } return P; })();
  // ---- 与目标面求交
  const onLine = (p, d, L) => { const k = cross(sub(L[0], p), L[1]) / cross(d, L[1]); return add(p, d, k); };
  const onShell = (p, d, off) => { let best = null; for (const a of ARC) { const R = a.R + off, f = sub(p, a.c), b = f[0] * d[0] + f[1] * d[1], q = b * b - (f[0] ** 2 + f[1] ** 2 - R * R); if (q < 0) continue; for (const k of [-b - Math.sqrt(q), -b + Math.sqrt(q)]) { const x = add(p, d, k), t = (Math.atan2(x[1] - a.c[1], x[0] - a.c[0]) / D + 360) % 360; if (k > 1 && t >= a.a - .3 && t <= a.b + .3 && (best === null || k < best[0])) best = [k, x]; } } return best && best[1]; };
  const hit = (p, d, T) => T.shell !== undefined ? onShell(p, d, T.shell) : onLine(p, d, T);
  // 直杆：中心线 P→Q，宽 w，两端切割面
  function bar(P, Q, w, eP, eQ) {
    const d = unit(sub(Q, P)), n = [-d[1], d[0]], bk = [-d[0], -d[1]], mid = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2], pts = [];
    const e = [1, -1].map(s => { const m = add(mid, n, s * w / 2); return [eP ? hit(m, bk, eP) : add(P, n, s * w / 2), eQ ? hit(m, d, eQ) : add(Q, n, s * w / 2)]; });
    pts.push(e[0][0], e[0][1], e[1][1], e[1][0]);
    const s = pts.map(p => (p[0] - P[0]) * d[0] + (p[1] - P[1]) * d[1]), L = Math.max(...s) - Math.min(...s);
    const bev = k => Math.round(Math.atan(Math.abs(k) / w) / D * 2) / 2;
    return { poly: pts, L, a1: bev(s[0] - s[3]), a2: bev(s[1] - s[2]), w, P, Q };
  }
  const top = x => 2815 + x * Math.tan(SL);                       // 斜梁顶面（左半，x≤0）
  const dn = [s8, -c8], along = [-c8, -s8];                       // 垂直斜梁向下 / 沿坡向檐口
  const ridge = [0, 2815], fTop = [ridge, along], fBot = [add(ridge, dn, S1), along];
  const M = {};
  const rBot = x => onLine([x, 0], [0, 1], fBot);
  // 立撑：垂直于挑臂，底中心 x=-2925
  const P0 = rBot(-2925), upw = [-dn[0], -dn[1]];
  M.V1 = bar(P0, add(P0, upw, 1400), S2, fBot, { shell: -S2 });
  const sP = (P0[0] - fBot[0][0]) * along[0] + (P0[1] - fBot[0][1]) * along[1], Lr = sP - S2 / 2 - 160;
  const rc = add(ridge, dn, S1 / 2);
  M.R1 = bar(add(rc, along, Lr), rc, S1, null, [[0, 0], [0, 1]]);
  const col = x => [[x, 0], [0, 1]];
  M.C1 = bar([-X, Z0], rBot(-X), S1, [[0, Z0 + 10], [1, 0]], fBot);
  for (const [k, o] of [['A1', 25], ['A2', 75]]) { const p = add(fBot[0], dn, o); M[k] = bar(add(p, along, 2400), add(p, along, 4100), S2, col(-X - S1 / 2), { shell: -S2 }); }
  M.T1 = bar([-X, 935], [X, 935], S1, col(-X + S1 / 2), col(X - S1 / 2));
  M.K1 = bar([-X, 1063.4], rBot(-1017), S2, col(-X + S1 / 2), fBot);
  const kd = unit(sub(M.K1.Q, M.K1.P)), kn = [kd[1], -kd[0]], kf = add(M.K1.P, kn, S2 / 2);
  M.T2 = bar([-1100, 2447], [1100, 2447], S2, [kf, kd], [[-kf[0], kf[1]], [-kd[0], kd[1]]]);
  M.K2 = bar([-X, 1179.8], [-3390, 882.4], S2, col(-X - S1 / 2 - 6), { shell: -S2 });
  { const q = unit(sub([-3390, 882.4], [-X, 1179.8])), n = [q[1], -q[0]], o = n[1] < 0 ? n : [-n[0], -n[1]], m = add([-X, 1179.8], q, 640), f = add(m, o, S2 / 2); M.K3 = bar(m, [-2575, 440], S3, [f, q], { shell: -S2 }); }
  { const a = add(P0, upw, 700), n = [c8, s8], f = add(a, n, S2 / 2); M.B1 = bar(a, [-2240.7, 4000], S3, [f, upw], { shell: -S2 }); }
  M.H1 = bar([-1350, zTop - 25], [1350, zTop - 25], S2, null, null);
  const so = shell(0), si = shell(-S2);
  M.G1 = { poly: [...so, ...si.slice().reverse()], L: ARC.reduce((s, a) => s + (a.R - S2 / 2) * (a.b - a.a) * D, 0), w: S2, arc: true };
  // 节点板：PL1 下撑处柱面贴板，PL2 下横杆下方筋板，PL3 柱脚板
  const f0 = -X - S1 / 2, f1 = -X + S1 / 2, PL = { PL1: [[f0 - 6, 1095], [f0, 1095], [f0, 1245], [f0 - 6, 1245]], PL2: [[f1, 897.5], [f1 + 100, 897.5], [f1, 797.5]], PL3: [[-X - 75, 350], [-X + 75, 350], [-X + 75, 360], [-X - 75, 360]] };
  // 弧肋外缘上自上端 P0 起的弧长
  const sOut = p => { let s = 0, b = [1e9, 0]; for (const a of ARC) { const t = (Math.atan2(p[1] - a.c[1], p[0] - a.c[0]) / D + 360) % 360, r = Math.abs(Math.hypot(p[0] - a.c[0], p[1] - a.c[1]) - a.R); if (t >= a.a - .01 && t <= a.b + .01 && r < b[0]) b = [r, s + a.R * (t - a.a) * D]; s += a.R * (a.b - a.a) * D; } return b[1]; };
  // 定位点：杆件中心线与所焊构件表面的交点；双拼挑臂取两管接触线
  const mid2 = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], ND = {};
  for (const [k, m] of Object.entries(M)) if (!m.arc) ND[k] = [mid2(m.poly[0], m.poly[3]), mid2(m.poly[1], m.poly[2])];
  { const q = M.A1.poly; ND.A = [q[0], q[1]]; }
  ND.G1 = [[-1350, zTop - 25], mid2(so[so.length - 1], si[si.length - 1])];
  // 檩条：顶面与斜梁平，4 道
  const s0 = 200, s3 = Lr - 34, PU = [0, 1, 2, 3].map(i => s0 + (s3 - s0) * i / 3), sq = (c, w, d) => { const n = [-d[1], d[0]]; return [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => [c[0] + d[0] * a * w / 2 + n[0] * b * w / 2, c[1] + d[1] * a * w / 2 + n[1] * b * w / 2]); };
  const LONG = { P1: PU.map(s => sq(add(add(ridge, dn, 25), along, s), S2, along)), E1: [sq([-1350 + 0, zTop - 25], S2, [1, 0])], E2: [sq([-500, zTop - 20], S3, [1, 0])], L1: [sq([-X, 935], S2, [1, 0])] };
  // ---- 钣金断面（折线）
  const pl = (p, segs) => { const P = [p]; for (const [l, a] of segs) { const q = P[P.length - 1]; P.push([q[0] + l * Math.cos(a * D), q[1] + l * Math.sin(a * D)]); } return P; };
  const gB = add(P0, [c8, s8], S2 / 2);                            // 天沟底外角 = 立撑内侧面与挑臂顶面交点
  const GUT = [add(add(gB, upw, 135), [c8, s8], 10), add(gB, upw, 135), gB, add(gB, [c8, s8], 160), add(add(gB, [c8, s8], 160), upw, 75), add(add(add(gB, [c8, s8], 160), upw, 75), [c8, s8], 50)];
  const FL = pl([0, 0], [[15, 252], [100, 270], [90, 213.6], [250, 270], [250, 184.574], [70, 218]]);
  const fx = -X - S1 / 2 - 5 - FL[2][0], fz = 410 - FL[2][1], FLP = FL.map(p => [p[0] + fx, p[1] + fz]);
  // 主屋面（8%，Z 檩条 220，屋面板肋高 39）：供 Flashing-1 对高
  const RS = .08, cr = Math.cos(Math.atan(RS)), sr = Math.sin(Math.atan(RS)), roof = (x, h) => [x, ZR - RS * Math.abs(x) + h / cr], xw = -2520;
  const ZP = (() => { const o = [xw, ZR + RS * xw], t = [-cr, -sr], n = [-sr, cr], q = (a, b) => [o[0] + t[0] * a + n[0] * b, o[1] + t[1] * a + n[1] * b]; return [q(68, 18), q(68, 0), q(0, 0), q(0, 220), q(-68, 220), q(-68, 202)]; })();
  const ROOF = [[roof(-2440, 220), roof(-3650, 220)], [roof(-2440, 259), roof(-3650, 259)]];
  const cap = [[-220 / 1, 0]], cL = 220 / c8, CAP = [[-220 - 26 * Math.cos(38 * D), -220 * Math.tan(SL) - 26 * Math.sin(38 * D)], [-220, -220 * Math.tan(SL)], [0, 0], [220, -220 * Math.tan(SL)], [220 + 26 * Math.cos(38 * D), -220 * Math.tan(SL) - 26 * Math.sin(38 * D)]];
  const RC_ = (() => { const h = pl([0, 0], [[97, 214.5], [158, 184.6], [77, 215.6]]); return [...h.slice().reverse(), ...h.slice(1).map(p => [-p[0], p[1]])]; })();
  const plen = P => P.slice(1).reduce((s, p, i) => s + len(sub(p, P[i])), 0);
  const pvc = [add(add(gB, [c8, s8], 80), dn, 0), null]; pvc[1] = add(pvc[0], unit([0.139, -0.99]), 1900); pvc.push(add(pvc[1], [-.707, -.707], 170));
  // 排水：落水管贴框架，从第 2 榀起每 5000；每根落水管处设一道溢水溜槽，与管同轴
  const DR = { first: 2000, pitch: 5000, side: 80, ow: 100, oh: 50, inv: 40, L: 1000, lip: 15, seat: [400, 900] };
  // 溢水溜槽：自天沟外侧立边沿挑臂挑出，槽底高出挑臂顶 40，水从槽口落到下方弧面板内面；托件 L40×40×3 立在 A1 顶面
  const OV = (() => { const q = (s, h) => add(add(gB, along, s), upw, h), a = DR.inv, b = a + DR.oh, L = DR.L; return { q, floor: [q(0, a - 20), q(0, a), q(L, a), q(L + 4, a - DR.lip)], side: [q(0, a), q(L, a), q(L, b), q(0, b)], seat: DR.seat.map(s => [q(s - 20, a), q(s + 20, a), q(s + 20, a - 3), q(s - 17, a - 3), q(s - 17, 0), q(s - 20, 0)]), sec: pl([-10, 0], [[10, 0], [50, 270], [100, 0], [50, 90], [10, 0]]) }; })();
  const mir = P => P.map(p => [-p[0], p[1]]);
  // ---- 端头封板。端榀外侧面 y=37.5；抗风立柱 x=±750；横梁中心 z=400/1700/2950；50、40 管外移 12.5 与 75 管外侧面平
  const END = (() => {
    const xE = 750, v = x => [[x, 0], [0, 1]], M_ = {}, kb = add(M.K1.P, kn, -S2 / 2), vn = [c8, s8], vl = [add(P0, vn, -S2 / 2), upw], vr = [add(P0, vn, S2 / 2), upw], f = X - S1 / 2, e = xE + S1 / 2;
    M_.EPa = bar([-xE, Z0 + 10], [-xE, 897.5], S1, null, null); M_.EPb = bar([-xE, 972.5], rBot(-xE), S1, null, fBot); M_.EPc = bar([-xE, top(-xE)], [-xE, zTop - S2], S1, fTop, null);
    M_.W1a = bar([-f, 400], [-e, 400], S2); M_.W1c = bar([-e + S1, 400], [e - S1, 400], S2);
    M_.W2a = bar([-3500, 1700], [-X, 1700], S2, { shell: -S2 }, col(-X - S1 / 2)); M_.W2b = bar([-f, 1700], [-1750, 1700], S2, null, [kb, kd]); M_.W2d = bar([-1700, 1700], [-e, 1700], S2, [kf, kd], null); M_.W2c = bar([-e + S1, 1700], [e - S1, 1700], S2);
    M_.W3a = bar([-3500, 2950], [-3100, 2950], S2, { shell: -S2 }, vl); M_.W3b = bar([-2900, 2950], [-e, 2950], S2, vr, null); M_.W3c = bar([-e + S1, 2950], [e - S1, 2950], S2);
    M_.T2a = bar([-1100, 2447], [-e, 2447], S2, [kf, kd], null); M_.T2c = bar([-e + S1, 2447], [e - S1, 2447], S2);
    const a = ARC[3], q = so[so.length - 1], d = [-Math.sin(a.b * D), Math.cos(a.b * D)], zb = x => roof(x, 259)[1] + 20, L = [...so, add(q, d, (-2370 - q[0]) / d[0]), [-2370, zb(2370)], [0, zb(0)]], OUT = [...L, ...L.slice(0, -1).reverse().map(p => [-p[0], p[1]])];
    const span = x => { const z = []; OUT.forEach((p, i) => { const q = OUT[(i + 1) % OUT.length]; if ((p[0] - x) * (q[0] - x) <= 0 && p[0] !== q[0]) z.push(p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0])); }); return z.length ? [Math.min(...z), Math.max(...z)] : null; };
    const SH = [0, 1, 2, 3, 4, 5].map(i => { let lo = 1e9, hi = -1e9; for (let x = i * 760; x <= Math.min(4219, i * 760 + 760); x += 5) { const s = span(x); if (s) { lo = Math.min(lo, s[0]); hi = Math.max(hi, s[1]); } } return Math.ceil((hi - lo) / 10) * 10; });
    // 包边：弧段沿切线延长到转角，与转角收边在 mO–mI 斜接，面宽同为 100
    const ex = (o, x) => { const p = add(a.c, u(a.b), a.R + o); return add(p, d, (x - p[0]) / d[0]); }, mO = ex(28, -2373), mI = ex(-72, -2273);
    const trimO = [...shell(28), mO], TR = [...trimO, mI, ...shell(-72).slice().reverse()], CO = [mO, mI, [-2273, zb(2273)], [-2373, zb(2373)]];
    // 节点断面：横轴 y（向外为右），竖轴 z；st 钢管 sk 板 et 包边 rf 泛水 gy 主体 fo 泡沫
    const rc4 = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]], rib = (z0, z1) => [['sk', [[38, z0], [38, z1]], 2.4], ['sk', [[62, z0], [62, z1]], 1, 1]];
    const dz = ZR + 115, up_ = P => P.map(p => [p[0], p[1] + dz]); // 底部节点随主屋面高度
    const DT = {
      A: [['p50', rc4(-12.5, -50, 37.5, 0)], ['sk', [[-330, 2], [60, 2]], 2.4], ['sk', [[-330, 26], [60, 26]], 1, 1], ['fo', rc4(-20, 3, 55, 26)], ['fo', rc4(39, -62, 62, -22)], ...rib(-330, -10), ['et', [[56, -72], [64, -72], [64, 28], [-86, 28], [-97, 18]], 2.8]],
      C: [['p75', rc4(-37.5, -75, 37.5, 0)], ['sk', [[-330, 2], [33, 2]], 2.4], ['sk', [[-330, 27], [33, 27]], 1, 1], ...rib(-200, 260), ['rf', [[36, 127], [36, 28], [-114, 28], [-125, 17]], 2.8]],
      B: [['gy', rc4(-163, 340, 37, 350)], ['gy', rc4(-67, 110, -59, 340)], ['gy', rc4(-163, 100, 37, 110)], ['pl', rc4(-75, 350, 37.5, 360)], ['p75', rc4(-37.5, 360, 37.5, 620)], ['p50', rc4(-12.5, 375, 37.5, 425)], ['sk', up_([[42, 72], [44, 46], [150, 46], [165, 85], [185, 85], [200, 46], [430, 46]]), 2.4], ...rib(105 + dz, 620), ['rf', up_([[36, 236], [36, 86], [236, 86], [260, 54]]), 2.8]],
      D: [['sk', [[-20, 38], [70, 38], [82, 62], [96, 62], [108, 38], [330, 38]].map(p => [p[0] + 18, p[1]]), 2.4], ['fl', [[0, -200], [0, 36]], 2.4], ['et', [[-3, 4], [-3, 65], [97, 65]], 2.8]] };
    return { xE, dz, M: M_, OUT, span, SH, TR, trimO, CO, mO, mI, DT, zb };
  })();
  // ---- 纵向斜撑，共 3 道：第 1–2、22–23、42–43 榀之间。v 为离低点榀轴线的距离
  // XB1 柱间：低点在端榀柱脚，高点在第 2 榀柱顶，遇 L1 断开；XB2 屋面（只设端跨）：EP 顶到第 2 榀 C1 顶，贴 R1 底面以下 10
  // 总长 104000 = 2000 + 40×2500 + 2000，43 榀；BR 端跨 2000，BM 正中跨 2500
  const LAY = { n: 43, end: 2000, mid: 40, L: 104000 }, BRf = bay => {
    const v0 = S1 / 2, v1 = bay - S1 / 2, zA = 405, zB = 2320, k = (zB - zA) / (v1 - v0), a1 = Math.atan(k), hv = S2 / 2 / Math.cos(a1), z = (v, o) => zA + k * (v - v0) + o * hv, at = (zz, o) => v0 + (zz - o * hv - zA) / k;
    const a = [[v0, z(v0, -1)], [at(910, -1), 910], [at(910, 1), 910], [v0, z(v0, 1)]], b = [[at(960, -1), 960], [v1, z(v1, -1)], [v1, z(v1, 1)], [at(960, 1), 960]];
    const len = P => { const c = Math.cos(a1), s = Math.sin(a1), q = P.map(p => p[0] * c + p[1] * s); return Math.max(...q) - Math.min(...q); };
    const xE = 750, dx = (X - xE) / Math.cos(SL * D || 0), a2 = Math.atan((X - xE) / Math.cos(8 * D) / (v1 - v0)), hx = S2 / 2 / Math.cos(a2) * Math.cos(8 * D);
    const pr = [[-xE - hx, v0], [-xE + hx, v0], [-X + hx, v1], [-X - hx, v1]], zr = (x, d) => rBot(x)[1] - d / Math.cos(8 * D), L2 = (v1 - v0) / Math.cos(a2) + S2 * Math.tan(a2);
    return { a, b, La: len(a), Lb: len(b), a1: a1 / D, zA, zB, vL: at(935, 0), pr, zr, L2, a2: a2 / D, v0, v1, bay };
  }, BR = BRf(LAY.end), BM = BRf(BAY);
  return { BR, BM, LAY, END, M, ARC, ND, PL, sOut, PANEL, SL_, LONG, GUT, FLP, FL, CAP, capL: cL, RC: RC_, pvc, shell, plen, mir, top, zTop, Lr, PU, SL, X, Z0, BAY, add, along, dn, upw, ridge, P0, gB, DR, OV, ZP, ROOF, roof, ZR, HS, u, D, S1, S2, S3, onShell };
})();
if (typeof module !== 'undefined') module.exports = Fab;
