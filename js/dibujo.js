// ═══════════════════════════════════════════════════════════════════
//  DIBUJOS DE LA ESCENA «EFECTO INVERNADERO»
//  Pasados del boceto aprobado (capturas/escena-invernadero/boceto.html) a
//  trazados sobre el lienzo de p5, con las mismas coordenadas: mundo de
//  880 × 540. Una sola vista: lateral.
//   · Modo 1: el limbo de la Tierra visto desde la órbita (sobrio, como Órbitas).
//     La luz no lleva contorno de tinta: trazo fino con resplandor.
//   · Modo 2: carril óptico de laboratorio; los aparatos sí llevan tinta.
//  Usa forma(), R(), E(), T() y anchoT() de js/dibujo-comun.js.
// ═══════════════════════════════════════════════════════════════════

const CO = {
    ink: '#071a2b', cyan: '#00c8ff', txt: '#eef7ff', mut: '#b5d3ec', cam: '#ffd84a', line: '#2d6996',
    headBg: '#0e2238', headEdge: '#9fb9cc',
    VIS: '#ffe9a8', VISp: '#a07a12', IR: '#ff7a66', IRp: '#c43a2c', UV: '#c7a8ff', UVp: '#6b46c1',
    AC: '#56616c', AO: '#e2574c', AN: '#4f86e8', AH: '#f4f7fa',
};
const INK = CO.ink;
const SW = 880, SH = 540;
const CXE = 440, CYE = 1535, RT = 1150, RA = 1320;      // Tierra y borde de la atmósfera (muy exagerada)
const RAD = Math.PI / 180;
const PL = (th, r) => [CXE + r * Math.sin(th * RAD), CYE - r * Math.cos(th * RAD)];   // punto a th grados de la vertical y a r del centro
let KT = 1;                                             // factor de letra en el mundo (en el móvil se dibuja reducido)

Object.assign(GR, {
    espacio:  ['l', [0, 0, 0, 1], [[0, '#030812'], [0.6, '#071428'], [1, '#0a1d38']]],
    lactea:   ['l', [0, 0, 0, 1], [[0, 'rgba(157,183,232,0)'], [0.5, 'rgba(157,183,232,.10)'], [1, 'rgba(157,183,232,0)']]],
    solHalo:  ['r', [0.5, 0.5, 0.5], [[0, 'rgba(255,241,196,.75)'], [0.22, 'rgba(255,217,138,.32)'], [0.6, 'rgba(255,197,106,.08)'], [1, 'rgba(255,197,106,0)']]],
    solBrillo:['r', [0.5, 0.5, 0.5], [[0, 'rgba(255,233,168,.55)'], [0.55, 'rgba(255,233,168,.3)'], [1, 'rgba(255,233,168,0)']]],
    solDisco: ['r', [0.42, 0.4, 0.62], [[0, '#fffef4'], [0.55, '#ffe9a2'], [1, '#ffb648']]],
    atmos:    ['r', [0.5, 0.5, 0.5], [[0, 'rgba(143,210,255,.78)'], [RT / RA, 'rgba(143,210,255,.78)'], [0.895, 'rgba(74,163,238,.48)'], [0.94, 'rgba(47,116,204,.24)'], [1, 'rgba(36,89,184,0)']]],
    tierraG:  ['r', [0.5, 0.5, 0.5], [[0, '#051c34'], [0.86, '#051c34'], [0.95, '#0c4378'], [1, '#2377bd']]],
    hieloG:   ['r', [0.5, 0.5, 0.5], [[0, '#3d6d94'], [0.86, '#3d6d94'], [0.95, '#b9d6ec'], [1, '#ffffff']]],
    modBg:    ['r', [0.45, 0.4, 0.7], [[0, '#1a2e44'], [1, '#0d1824']]],
    vineta:   ['r', [0.5, 0.5, 0.75], [[0, 'rgba(2,8,15,0)'], [0.66, 'rgba(2,8,15,0)'], [1, 'rgba(2,8,15,.5)']]],
    pared:    ['l', [0, 0, 0, 1], [[0, '#0c1c2e'], [1, '#14304a']]],
    focoLab:  ['r', [0.5, 0.5, 0.5], [[0, 'rgba(63,143,202,.42)'], [1, 'rgba(63,143,202,0)']]],
    banco:    ['l', [0, 0, 0, 1], [[0, '#1d3346'], [1, '#0b1826']]],
    acero:    ['l', [0, 0, 0, 1], [[0, '#dfe8f0'], [0.45, '#9fb0bf'], [1, '#56677a']]],
    aceroV:   ['l', [0, 0, 1, 0], [[0, '#56677a'], [0.3, '#dfe8f0'], [0.6, '#9fb0bf'], [1, '#4a5a6c']]],
    grafito:  ['l', [0, 0, 0, 1], [[0, '#4a5868'], [1, '#232d39']]],
    brasa:    ['l', [0, 0, 1, 0], [[0, '#a8261a'], [1, '#ff8a5c']]],
    caraVis:  ['l', [0, 0, 1, 0], [[0, '#d9b24a'], [1, '#fff6cf']]],
    caraUV:   ['l', [0, 0, 1, 0], [[0, '#5b3fb0'], [1, '#d9c8ff']]],
    haloIR:   ['r', [0.5, 0.5, 0.5], [[0, 'rgba(255,122,85,.5)'], [1, 'rgba(255,122,85,0)']]],
    haloVIS:  ['r', [0.5, 0.5, 0.5], [[0, 'rgba(255,233,168,.5)'], [1, 'rgba(255,233,168,0)']]],
    haloUV:   ['r', [0.5, 0.5, 0.5], [[0, 'rgba(183,156,255,.5)'], [1, 'rgba(183,156,255,0)']]],
    bombona:  ['l', [0, 0, 1, 0], [[0, '#5f6f80'], [0.28, '#c9d5e0'], [0.55, '#8d9dae'], [1, '#3f4d5c']]],
    laton:    ['l', [0, 0, 0, 1], [[0, '#f0d38a'], [1, '#a47a2c']]],
    resplandor: ['r', [0.5, 0.5, 0.5], [[0, 'rgba(255,255,255,.55)'], [1, 'rgba(255,255,255,0)']]],
});

// Atajos
const rect_ = (x, y, w, h, r, o) => forma(R(x, y, w, h, r), Object.assign({ bb: [x, y, w, h] }, o));
const circ_ = (cx, cy, r, o) => forma(E(cx, cy, r, r), Object.assign({ bb: [cx - r, cy - r, 2 * r, 2 * r] }, o));
const elip_ = (cx, cy, rx, ry, o) => forma(E(cx, cy, rx, ry), Object.assign({ bb: [cx - rx, cy - ry, 2 * rx, 2 * ry] }, o));
const f1 = (v, d = 1) => (v < -0.5 * Math.pow(10, -d) ? '−' : '') + Math.abs(v).toFixed(d).replace('.', i18n.lang === 'en' ? '.' : ',');
const ancho = (t, fs, w = 700, sys) => anchoT(t, { fs, w, sys });
const limita = (v, a, b) => Math.max(a, Math.min(b, v));
function grupo(o, fn) {
    const ctx = cx2(); ctx.save();
    if (o.x || o.y) ctx.translate(o.x || 0, o.y || 0);
    if (o.rot) ctx.rotate(o.rot);
    if (o.s || o.sx || o.sy) ctx.scale(o.sx || o.s || 1, o.sy || o.s || 1);
    if (o.op != null) ctx.globalAlpha *= o.op;
    try { fn(); } finally { ctx.restore(); }
}
function gen(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
// Elipse girada (tierras, nubes, hielo): sin memorizar el trazado, porque se mueve
function elipseGirada(cx, cy, rx, ry, grados, fill, op = 1) {
    const ctx = cx2(), a0 = ctx.globalAlpha;
    ctx.beginPath(); ctx.ellipse(cx, cy, Math.max(0.1, rx), Math.max(0.1, ry), grados * RAD, 0, 2 * Math.PI);
    ctx.globalAlpha = a0 * op; ctx.fillStyle = fill; ctx.fill(); ctx.globalAlpha = a0;
}
function disco(x, y, r, fill, op = 1, stroke, sw) {
    const ctx = cx2(), a0 = ctx.globalAlpha;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.globalAlpha = a0 * op;
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = sw || 1; ctx.setLineDash([]); ctx.stroke(); }
    ctx.globalAlpha = a0;
}
function trazoLibre(pts, col, sw, op = 1, dash) {
    const ctx = cx2(), a0 = ctx.globalAlpha;
    ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
    ctx.globalAlpha = a0 * op; ctx.strokeStyle = col; ctx.lineWidth = sw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.setLineDash(dash || []); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = a0;
}
function arcoTierra(r, a0, a1, col, sw, op = 1, dash) {
    const ctx = cx2(), g0 = ctx.globalAlpha;
    ctx.beginPath(); ctx.arc(CXE, CYE, r, (a0 - 90) * RAD, (a1 - 90) * RAD);
    ctx.globalAlpha = g0 * op; ctx.strokeStyle = col; ctx.lineWidth = sw; ctx.lineCap = 'butt';
    ctx.setLineDash(dash || []); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = g0;
}

// ═════════ RÓTULOS ═════════
// Rótulo de escena, sobrio: texto con píldora translúcida
function llamada(x, y, t, col, an = 'start', op = 1) {
    if (op <= 0.01) return 0;
    const fs = 15 * KT, w = ancho(t, fs, 600) + 22 * KT, h = 28 * KT, x0 = an === 'middle' ? x - w / 2 : an === 'end' ? x - w : x;
    grupo({ op }, () => {
        forma(R(x0, y - h / 2, w, h, h / 2), { f: '#06182a', fo: 0.78, s: col, sw: 1.5 });
        T(x0 + w / 2, y + letraLegible(fs) * 0.35, t, { fs, w: 600, a: 'middle', c: col });
    });
    return w;
}
function rotuloEsc(x, y, t, an = 'start', op = 1) {
    const fs = 15 * KT, w = ancho(t, fs, 400, true) + 26 * KT, h = 30 * KT, x0 = an === 'end' ? x - w : x;
    grupo({ op }, () => {
        forma(R(x0, y, w, h, h / 2), { f: '#06182a', op: 0.72 });
        T(x0 + 13 * KT, y + h * 0.68, t, { fs, c: '#dcebf6', sys: true });
    });
    return w;
}
function numero(x, y, n, s = 1) {
    grupo({ x, y, s }, () => {
        disco(0, 0, 12, CO.cam, 1, INK, 2.2);
        T(0, 5.3, String(n), { fs: 15, w: 700, a: 'middle', c: INK, fija: true });
    });
}
function destello(x, y, col, r = 9, op = 1) {
    const ctx = cx2(), a0 = ctx.globalAlpha;
    disco(x, y, r * 1.7, col, 0.22 * op); disco(x, y, r * 0.9, col, 0.3 * op);
    ctx.globalAlpha = a0 * op; ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; ctx.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.3; ctx.moveTo(x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
    ctx.stroke(); ctx.globalAlpha = a0;
}
function anilloFinal(x, y, r, t0) {
    grupo({ x, y, s: salto(t0) }, () => {
        disco(0, 0, r, null, 1, CO.cam, 3);
        chispaD(r * 0.78, -r * 0.78, 6.5); chispaD(-r * 0.85, r * 0.6, 5);
    });
}
function halo(x, y, r, op = 1) {
    disco(x, y, r + 3, CO.cam, 0.10 * op); disco(x, y, r, CO.cam, 0.16 * op);
    const ctx = cx2(), a0 = ctx.globalAlpha;
    ctx.globalAlpha = a0 * op; ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.strokeStyle = CO.cam; ctx.lineWidth = 1.6; ctx.setLineDash([3, 4]); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = a0;
}
// Sello de papel del momento clave
function selloPapel(x, y, t, sub, t0) {
    const fsT = 23 * KT, fsS = 15 * KT;
    const w = Math.max(250 * KT, ancho(t, fsT) + 50 * KT, ancho(sub, fsS, 600) + 40 * KT), h = 82 * KT;
    grupo({ x: x + w / 2, y: y + h / 2, rot: -5 * RAD, s: salto(t0) }, () => {
        rect_(-w / 2 + 3, -h / 2 + 4, w, h, 10, { f: INK, op: 0.35 });
        rect_(-w / 2, -h / 2, w, h, 10, { f: '#fff6d6', s: '#a5281b', sw: 3.5 });
        rect_(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 7, { s: '#a5281b', sw: 1.2 });
        T(0, -h / 2 + 38 * KT, t, { fs: fsT, w: 700, a: 'middle', c: '#a5281b' });
        T(0, -h / 2 + 63 * KT, sub, { fs: fsS, w: 600, a: 'middle', c: '#a5281b' });
    });
    return w;
}

// ═════════ LA LUZ: paquetes de onda finos, con resplandor y sin tinta ═════════
const LONG = { VIS: 11, IR: 27, UV: 7 }, AMP = { VIS: 3.4, IR: 6.4, UV: 2.8 }, GRO = { VIS: 2, IR: 2.6, UV: 2 };
// Tramo de onda entre las distancias d0 y d1 de la recta que sale de (x1, y1) con dirección (ux, uy)
function ondaTramo(x1, y1, ux, uy, d0, d1, tipo, env, fase, o = {}) {
    if (d1 - d0 < 1.5) return;
    const ctx = cx2(), col = o.col || CO[tipo], lam = o.lam || LONG[tipo], A = o.amp || AMP[tipo], sw = o.w || GRO[tipo];
    const nx = -uy, ny = ux, k = 2 * Math.PI / lam, a0 = ctx.globalAlpha, op = o.op == null ? 1 : o.op;
    ctx.beginPath();
    let d = d0, i = 0;
    for (;;) {
        const a = A * env(d) * Math.sin(k * d + fase), x = x1 + ux * d + nx * a, y = y1 + uy * d + ny * a;
        if (i++) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        if (d >= d1) break;
        d = Math.min(d1, d + 1.5);
    }
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = col; ctx.setLineDash([]);
    ctx.globalAlpha = a0 * op * 0.13; ctx.lineWidth = sw * 4.8; ctx.stroke();
    ctx.globalAlpha = a0 * op * 0.2; ctx.lineWidth = sw * 2.7; ctx.stroke();
    if (o.punta) {                                        // punta de flecha abierta en la cabeza
        const hx = x1 + ux * o.punta, hy = y1 + uy * o.punta, ang = Math.atan2(uy, ux), hd = 7.5;
        ctx.moveTo(hx - hd * Math.cos(ang + 0.5), hy - hd * Math.sin(ang + 0.5)); ctx.lineTo(hx, hy);
        ctx.lineTo(hx - hd * Math.cos(ang - 0.5), hy - hd * Math.sin(ang - 0.5));
    }
    ctx.globalAlpha = a0 * op; ctx.lineWidth = sw; ctx.stroke();
    ctx.globalAlpha = a0;
}
// Onda quieta de a a b (como en el boceto): envolvente de paquete o plana, con punta
function onda(x1, y1, x2, y2, tipo, o = {}) {
    const L = Math.hypot(x2 - x1, y2 - y1); if (L < 4) return;
    const ux = (x2 - x1) / L, uy = (y2 - y1) / L, fin = L - (o.punta === false ? 0 : 7);
    const env = o.plana ? (d) => Math.min(1, d / 14, (fin - d) / 10 + 0.2) : (d) => Math.pow(Math.sin(Math.PI * Math.min(1, (d + fin * 0.08) / (fin * 1.08))), 0.75);
    ondaTramo(x1, y1, ux, uy, 0, fin, tipo, env, o.fase || 0, Object.assign({}, o, { punta: o.punta === false ? 0 : L }));
}
// Paquete que viaja de a a b: la cabeza va a la distancia s; la cola, a s − len
function paquete(a, b, s, len, tipo, o = {}) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 2) return;
    const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, cola = s - len;
    const d0 = Math.max(0, cola), libre = s <= L, d1 = libre ? s - 7 : L;
    const env = (d) => Math.pow(Math.sin(Math.PI * limita((d - cola + len * 0.06) / (len * 1.06), 0, 1)), 0.75);
    ondaTramo(a[0], a[1], ux, uy, d0, d1, tipo, env, -2 * Math.PI * s / (o.lam || LONG[tipo]), Object.assign({}, o, { punta: libre ? s : 0 }));
}

// ═════════ MOLÉCULAS (bolas con contorno de tinta y brillo) ═════════
function bola(x, y, r, col) {
    const ctx = cx2();
    if (r >= 3.6) { ctx.beginPath(); ctx.arc(x + 1.2, y + 1.8, r, 0, 6.2832); ctx.fillStyle = 'rgba(7,26,43,.5)'; ctx.fill(); }
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fillStyle = col; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1, r * 0.14); ctx.stroke();
    if (r >= 2.4) { ctx.beginPath(); ctx.ellipse(x - r * 0.32, y - r * 0.36, r * 0.36, r * 0.24, 0, 0, 6.2832); ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fill(); }
}
function enlaceMol(x1, y1, x2, y2, r, doble) {
    const ctx = cx2(), L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L * r * 0.22, ny = (x2 - x1) / L * r * 0.22;
    ctx.lineCap = 'round';
    const tira = (dx, dy, w1, w2) => {
        ctx.beginPath(); ctx.moveTo(x1 + dx, y1 + dy); ctx.lineTo(x2 + dx, y2 + dy); ctx.strokeStyle = INK; ctx.lineWidth = w1; ctx.stroke();
        ctx.strokeStyle = '#d9e3ec'; ctx.lineWidth = w2; ctx.stroke();
    };
    if (!doble) tira(0, 0, r * 0.42, r * 0.2); else { tira(nx, ny, r * 0.3, r * 0.13); tira(-nx, -ny, r * 0.3, r * 0.13); }
}
// CO₂ lineal: O=C=O. dobla: cuánto se dobla al vibrar (los oxígenos a un lado y el carbono al otro)
function co2(x, y, r, ang = 0, dobla = 0, estira = 0) {
    const d = r * 1.75 + estira, c = Math.cos(ang), s_ = Math.sin(ang), nx = -s_, ny = c;
    const o1 = [x - d * c + nx * dobla, y - d * s_ + ny * dobla], o2 = [x + d * c + nx * dobla, y + d * s_ + ny * dobla], cc = [x - nx * dobla * 0.6, y - ny * dobla * 0.6];
    if (r >= 3.6) { enlaceMol(o1[0], o1[1], cc[0], cc[1], r, true); enlaceMol(cc[0], cc[1], o2[0], o2[1], r, true); }
    bola(o1[0], o1[1], r * 0.95, CO.AO); bola(o2[0], o2[1], r * 0.95, CO.AO); bola(cc[0], cc[1], r, CO.AC);
}
function diat(x, y, r, col, ang = 0) { const d = r * 0.95, c = Math.cos(ang), s_ = Math.sin(ang); bola(x - d * c, y - d * s_, r, col); bola(x + d * c, y + d * s_, r, col); }
function agua(x, y, r, ang = 0, abre = 0) {
    const a1 = ang + 2.2 + abre, a2 = ang + 0.94 - abre;
    bola(x + Math.cos(a1) * r * 1.25, y + Math.sin(a1) * r * 1.25, r * 0.6, CO.AH); bola(x + Math.cos(a2) * r * 1.25, y + Math.sin(a2) * r * 1.25, r * 0.6, CO.AH); bola(x, y, r, CO.AO);
}
function metano(x, y, r, ang = 0, abre = 0) {
    [[-1.1, -0.6], [1.1, -0.6], [0, 1.15], [0.15, -1.25]].forEach(([a, b], i) => {
        const k = 1 + abre * (i % 2 ? 1 : -1), c = Math.cos(ang), s_ = Math.sin(ang);
        bola(x + (a * c - b * s_) * r * k, y + (a * s_ + b * c) * r * k, r * 0.55, CO.AH);
    });
    bola(x, y, r, CO.AC);
}
function ozono(x, y, r, ang = 0, abre = 0) {
    const c = Math.cos(ang), s_ = Math.sin(ang), p = (a, b) => [x + (a * c - b * s_) * r, y + (a * s_ + b * c) * r];
    const a1 = p(-1.3 - abre, 0.55), a2 = p(1.3 + abre, 0.55), a3 = p(0, -0.2 - abre * 0.6);
    bola(a1[0], a1[1], r * 0.9, CO.AO); bola(a2[0], a2[1], r * 0.9, CO.AO); bola(a3[0], a3[1], r * 0.9, CO.AO);
}
// Arcos de vibración alrededor de una molécula
function vibra(x, y, r, op = 1, ang = 0) {
    grupo({ x, y, rot: ang, op: 0.9 * op }, () => {
        const ctx = cx2(); ctx.strokeStyle = CO.cam; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.beginPath();
        [1, -1].forEach(k => { ctx.moveTo(-r * 1.2, k * r * 0.95); ctx.quadraticCurveTo(0, k * r * 1.7, r * 1.2, k * r * 0.95); });
        ctx.stroke();
    });
}
// Una molécula cualquiera. v: vibración de −1 a 1
function molecula(tipo, x, y, r, ang, v = 0) {
    if (tipo === 'co2') co2(x, y, r, ang, v * r * 0.5);
    else if (tipo === 'h2o') agua(x, y, r * 1.05, ang, v * 0.28);
    else if (tipo === 'ch4') metano(x, y, r * 1.05, ang, v * 0.16);
    else if (tipo === 'o3') ozono(x, y, r * 0.95, ang, v * 0.25);
    else diat(x, y, r, tipo === 'n2' ? CO.AN : CO.AO, ang);
}

// ═════════ MODO 1 · LA TIERRA DESDE LA ÓRBITA ═════════
const ESTRELLAS = (() => { const k = gen(12), out = []; for (let i = 0; i < 90; i++) { const x = k() * SW, y = k() * 300, r = k() < 0.12 ? 1.5 : k() * 0.9 + 0.35; out.push([x, y, r, k() < 0.2 ? '#ffe9c4' : '#dfeaff', 0.3 + k() * 0.6, k() * 6.28]); } return out; })();
function espacio() {
    rect_(0, 0, SW, SH, 0, { f: 'g:espacio' });
    grupo({ x: 440, y: 140, rot: -24 * RAD }, () => rect_(-640, -80, 1300, 170, 0, { f: 'g:lactea' }));
}
function estrellas(tm) { ESTRELLAS.forEach(([x, y, r, col, op, f]) => disco(x, y, r, col, op * (0.82 + 0.18 * Math.sin(tm * 1.3 + f)))); }
function sol() {
    const x = 58, y = 52;
    circ_(x, y, 300, { f: 'g:solHalo' });
    forma(`M${x - 150} ${y + 4}H${x + 330}`, { s: '#ffe9b0', sw: 1.4, op: 0.28 });
    forma(`M${x + 10} ${y - 80}L${x + 50} ${y + 250}`, { s: '#ffe9b0', sw: 1, op: 0.16 });
    circ_(x, y, 66, { f: 'g:solBrillo' });
    circ_(x, y, 38, { f: 'g:solDisco', s: '#fff6d8', sw: 1.5 });
}
const TIERRAS = [[-18.5, 78, 30, '#3c7a57'], [-15.4, 40, 16, '#6f8a55'], [-7, 118, 38, '#3f8258'], [-3.2, 54, 18, '#8d8f58'], [5, 70, 24, '#4a8a5a'], [11.5, 96, 34, '#3c7a57'], [13.6, 40, 14, '#8d8f58']];
const NUBES = [[-16.2, 46, 5.5, 0.8], [-9.5, 34, 4.5, 0.7], [1.2, 60, 8, 0.95], [3.3, 30, 5, 0.8], [8.4, 40, 5, 0.7], [15.8, 50, 6, 0.8], [-22.5, 38, 5, 0.75]];
const CLIP_TIERRA = E(CXE, CYE, RT, RT);
// Lo que no se mueve: atmósfera y planeta con sus tierras, el hielo y el reflejo del Sol
function tierraBase(o) {
    circ_(CXE, CYE, RA, { f: 'g:atmos' });
    arcoTierra(RA, -24, 24, '#9fd0ff', 1.2, 0.5, [2, 7]);
    if (o.ozono) { arcoTierra(RT + 128, -24, 24, '#b79cff', 26, 0.2); arcoTierra(RT + 128, -24, 24, '#d6c6ff', 1.4, 0.7, [1, 5]); }
    circ_(CXE, CYE, RT, { f: 'g:tierraG' });
    recortar(CLIP_TIERRA, () => {
        TIERRAS.forEach(([th, rx, ry, col]) => { const p = PL(th, RT - ry * 0.42); elipseGirada(p[0], p[1], rx, ry, th, col); });
        disco(CXE, CYE, RT - 34, null, 0.42, '#04182c', 60);                 // sombra hacia el interior para dar volumen
        const hi = o.hielo, p = PL(21, RT - 12);                             // casquete de hielo a la derecha
        elipseGirada(p[0], p[1], hi, 30, 21, '#f4faff'); elipseGirada(p[0] - 20, p[1] + 16, hi * 0.8, 16, 21, '#bcd9ee', 0.7);
        const q = PL(-24.5, RT - 12);
        elipseGirada(q[0], q[1], hi * 0.55, 26, -24.5, '#f4faff');
        if (o.helada > 0.01) circ_(CXE, CYE, RT, { f: 'g:hieloG', op: 0.92 * o.helada });   // sin gases: una bola de hielo
        const e = PL(-12.5, RT - 30); elipseGirada(e[0], e[1], 120, 12, -12.5, '#ffffff', 0.10);   // reflejo del Sol en el océano
    });
}
function nubesTierra(deriva, op = 1) {
    NUBES.forEach(([th0, rx, ry, o]) => {
        let th = ((th0 + deriva + 26) % 52 + 52) % 52 - 26;
        const borde = limita((26 - Math.abs(th)) / 3, 0, 1), p = PL(th, RT + 3 + ry * 0.4);
        elipseGirada(p[0], p[1], rx, ry, th, '#ffffff', o * op * borde);
        elipseGirada(p[0], p[1] + ry * 0.5, rx * 0.8, ry * 0.45, th, '#9fc3df', 0.55 * op * borde);
    });
}
function limbo() {
    arcoTierra(RT, -24, 24, '#bfe6ff', 9, 0.12); arcoTierra(RT, -24, 24, '#bfe6ff', 5, 0.22);
    arcoTierra(RT, -24, 24, '#e6f6ff', 1.4, 0.9);
}
function rotulosCapas() {
    T(16, 236, i18n.t('ESPACIO'), { fs: 15 * KT, w: 600, c: '#8fa9c9', fija: KT > 1 });
    T(16, 338, i18n.t('ATMÓSFERA'), { fs: 15 * KT, w: 600, c: '#bfe0ff', fija: KT > 1 });
}
// Destello cálido donde la luz del Sol o el infrarrojo llegan al suelo
function calorSuelo(x, y, col, k) {
    if (k <= 0) return;
    grupo({ x, y, op: k }, () => { elip_(0, 0, 26 * (1.3 - 0.3 * k), 7, { f: col, op: 0.32 }); elip_(0, 0, 11, 3.2, { f: '#ffffff', op: 0.5 }); });
}
// Lectura de la temperatura, anclada a la superficie
function lectura(x, y, val, nota, col, compacta) {
    const w = 156, h = 50, th = Math.asin((x - CXE) / RT) / RAD, sup = PL(th, RT);
    forma(`M${x} ${y}V${sup[1] + 3}`, { s: CO.headEdge, sw: 1.6 });
    disco(x, sup[1] + 3, 4, '#fff', 1, INK, 1.6);
    rect_(x - w / 2 + 3, y + 4, w, h, 13, { f: INK, op: 0.6 });
    rect_(x - w / 2, y, w, h, 13, { f: CO.headBg, s: CO.headEdge, sw: 2 });
    T(x, y + 35, val, { fs: 29, w: 700, a: 'middle', c: '#fff' });
    if (!compacta) {
        T(x - w / 2 - 12, y + 22, i18n.t('temperatura media'), { fs: 15, w: 600, a: 'end', c: '#e6f1fb', sys: true, borde: '#0a2238', bw: 4 });
        T(x - w / 2 - 12, y + 41, i18n.t('de la superficie'), { fs: 15, a: 'end', c: '#e6f1fb', sys: true, borde: '#0a2238', bw: 4 });
    }
    if (nota) llamada(x + w / 2 + 12, y + h / 2, nota, col || CO.cam);
}
// Leyenda fija de abajo: se mide sola para que quepa también con el ultravioleta
function leyenda(x, y, uv) {
    const fs = 15, tx = (s) => ancho(s, fs, 400, true);
    const items = [['VIS', i18n.t(uv ? 'visible' : 'luz visible')], ['IR', i18n.t('infrarrojo')]];
    if (uv) items.push(['UV', 'UV']);
    items.push(['co2', 'CO₂'], ['h2o', i18n.t('vapor de agua')]);
    if (uv) items.push(['o3', i18n.t('ozono')]);
    const wIcono = { VIS: 46, IR: 62, UV: 40, co2: 22, h2o: 18, o3: 18 }, sep = uv ? 14 : 22;
    let w = 12; items.forEach(([k, s]) => { w += wIcono[k] + tx(s) + sep; });
    rect_(x, y, w - sep + 12, 30, 15, { f: '#06182a', op: 0.8 });
    let xx = x + 12;
    items.forEach(([k, s]) => {
        if (CO[k]) onda(xx, y + 15, xx + wIcono[k] - 6, y + 15, k, { plana: true, punta: false, amp: k === 'IR' ? 5 : undefined });
        else if (k === 'co2') co2(xx + 9, y + 15, 3.6, 0);
        else if (k === 'h2o') agua(xx + 6, y + 13, 3.8, 0);
        else ozono(xx + 7, y + 15, 3.2, 0);
        xx += wIcono[k];
        T(xx, y + 20.5, s, { fs, c: '#dcebf6', sys: true });
        xx += tx(s) + sep;
    });
    return w - sep + 12;
}
// Círculo del modelo: qué le pasa al infrarrojo con cada molécula. t: reloj (s)
const MOD_FONDO = (() => { const k = gen(21), out = []; for (let i = 0; i < 14; i++) out.push([(k() - 0.5) * 1.8, (k() - 0.5) * 1.8, k() < 0.78 ? 'n2' : 'o2', k() * 3, k() * 6.28, 0.4 + k() * 0.5]); return out; })();
function modeloAire(cx, cy, r, fx, fy, t, opRot) {
    const a = Math.atan2(fy - cy, fx - cx), n = [-Math.sin(a), Math.cos(a)], b = [cx + Math.cos(a) * r * 0.5, cy + Math.sin(a) * r * 0.5];
    trazoCono(fx, fy, b[0] + n[0] * r * 0.84, b[1] + n[1] * r * 0.84, b[0] - n[0] * r * 0.84, b[1] - n[1] * r * 0.84);
    circ_(cx + 5, cy + 7, r, { f: INK, op: 0.5 });
    circ_(cx, cy, r, { f: 'g:modBg' });
    recortar(E(cx, cy, r - 4, r - 4), () => {
        MOD_FONDO.forEach(([x, y, tipo, ang, f, v]) => {
            const px = cx + x * r + Math.sin(t * v * 0.5 + f) * 5, py = cy + y * r + Math.cos(t * v * 0.4 + f * 2) * 5;
            if (Math.hypot(px - cx + 8, py - cy + 2) < 46 || Math.hypot(px - cx - 52, py - cy - 20) < 26) return;
            grupo({ op: 0.5 }, () => diat(px, py, 5, tipo === 'n2' ? CO.AN : CO.AO, ang + t * 0.25 * v));
        });
        // a la derecha: una onda de infrarrojo cruza junto al N₂ sin que le pase nada
        diat(cx + 44, cy + 34, 7.5, CO.AN, 0.5 + Math.sin(t * 0.6) * 0.25);
        const A = [cx + 62, cy + r + 30], B = [cx + 50, cy - r - 40], LA = Math.hypot(B[0] - A[0], B[1] - A[1]);
        paquete(A, B, ((t * 62) % (LA + 150)), 110, 'IR', { amp: 5, op: 0.9 });
        // a la izquierda: el CO₂ absorbe la onda, vibra y emite otra en cualquier dirección
        const ciclo = 4.2, u = (t % ciclo), nC = Math.floor(t / ciclo), M = [cx - 8, cy - 18];
        const A2 = [cx - 44, cy + r + 8], L2 = Math.hypot(M[0] - A2[0], M[1] - A2[1]) - 12;
        const dirs = [-2.55, -0.6, 2.2, -1.9, 0.5], dir = dirs[nC % dirs.length], S2 = [M[0] + Math.cos(dir) * 14, M[1] + Math.sin(dir) * 14], B2 = [M[0] + Math.cos(dir) * (r * 2.2), M[1] + Math.sin(dir) * (r * 2.2)];
        const v1 = 78, tLlega = (L2 + 0) / v1, tVib = 1.25;
        let vib = 0;
        if (u < tLlega + 1.1) paquete(A2, [A2[0] + (M[0] - A2[0]) * L2 / (L2 + 12), A2[1] + (M[1] - A2[1]) * L2 / (L2 + 12)], u * v1, 86, 'IR', { amp: 6 });
        if (u > tLlega && u < tLlega + tVib + 0.5) vib = Math.sin((u - tLlega) * 19) * Math.min(1, (u - tLlega) * 4, (tLlega + tVib + 0.5 - u) * 2.2);
        if (u > tLlega + tVib) paquete(S2, B2, (u - tLlega - tVib) * v1, 86, 'IR', { amp: 6 });
        if (vib) vibra(M[0], M[1], 12, Math.min(1, Math.abs(vib) + 0.5), -0.15);
        co2(M[0], M[1], 9.5, -0.15, vib * 5);
    });
    circ_(cx, cy, r, { s: INK, sw: 9 });
    forma(E(cx, cy, r - 1, r - 1), { s: CO.cyan, sw: 2.2, dash: [10, 7] });
    const tit = i18n.t('Modelo: el CO₂ y el infrarrojo'), tw = ancho(tit, 16) + 30;
    rect_(cx - tw / 2 + 3, cy + r - 5, tw, 32, 16, { f: INK });
    rect_(cx - tw / 2, cy + r - 8, tw, 32, 16, { f: '#0f2c45', s: CO.cyan, sw: 2 });
    T(cx, cy + r + 13.5, tit, { fs: 16, w: 700, a: 'middle', c: CO.txt });
    if (opRot > 0.01) grupo({ op: opRot }, () => {
        forma(`M${cx - r - 10} ${cy - 26}H${cx - 24}`, { s: CO.cam, sw: 1.4, dash: [2, 4] });
        forma(`M${cx - r - 10} ${cy + 34}H${cx + 30}`, { s: '#9cc0ff', sw: 1.4, dash: [2, 4] });
        llamada(cx - r - 12, cy - 26, i18n.t('el CO₂ lo absorbe y vibra'), CO.cam, 'end');
        llamada(cx - r - 12, cy + 34, i18n.t('el N₂ y el O₂ lo dejan pasar'), '#9cc0ff', 'end');
    });
}
function trazoCono(fx, fy, x1, y1, x2, y2) {
    const ctx = cx2(), a0 = ctx.globalAlpha;
    ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.closePath();
    ctx.globalAlpha = a0 * 0.12; ctx.fillStyle = '#bfe9ff'; ctx.fill(); ctx.globalAlpha = a0;
}

// ═════════ MODO 2 · EL EXPERIMENTO DEL TUBO ═════════
const YT = 250, TX0 = 236, TX1 = 604, TH = 88, YR = 396, YB = 432;
function laboratorio() {
    rect_(0, 0, SW, SH, 0, { f: 'g:pared' });
    elip_(430, 250, 430, 210, { f: 'g:focoLab' });
    rect_(0, YB, SW, SH - YB, 0, { f: 'g:banco' });
    rect_(0, YB, SW, 5, 0, { f: '#5b7f9c' });
    rect_(0, YB + 5, SW, 2, 0, { f: INK, op: 0.6 });
}
function carrilOptico() {
    elip_(466, YB + 3, 390, 7, { f: '#000', op: 0.35 });
    [140, 790].forEach(x => forma(`M${x - 26} ${YB}L${x - 12} ${YR + 12}H${x + 12}L${x + 26} ${YB}Z`, { f: 'g:grafito', s: INK, sw: 3, lj: 'round', bb: [x - 26, YR + 12, 52, YB - YR - 12] }));
    rect_(96, YR, 748, 15, 4, { f: 'g:acero', s: INK, sw: 3 });
    rect_(100, YR + 2.5, 740, 2.4, 0, { f: '#fff', op: 0.6 });
    let d = ''; for (let i = 0; i <= 36; i++) { const x = 110 + i * 20; d += `M${x} ${YR + 15}v${i % 5 ? -4 : -7}`; }
    forma(d, { s: INK, sw: 1.2, op: 0.7 });
}
function poste(x, yTop) {
    rect_(x - 13, YR - 9, 26, 12, 3, { f: 'g:grafito', s: INK, sw: 2.6 });
    rect_(x - 5, yTop, 10, YR - 9 - yTop, 0, { f: 'g:aceroV', s: INK, sw: 2.4 });
}
// Bombona con su etiqueta, la válvula y el manorreductor (la aguja marca el caudal: 0 a 1)
function bombonaGas(x, lab, col, caudal) {
    const y0 = 206, w = 46;
    elip_(x, YB + 2, 30, 5, { f: '#000', op: 0.4 });
    forma(`M${x - w / 2} ${YB} V${y0 + 22} Q${x - w / 2} ${y0} ${x - 9} ${y0 - 6} H${x + 9} Q${x + w / 2} ${y0} ${x + w / 2} ${y0 + 22} V${YB}Z`, { f: 'g:bombona', s: INK, sw: 3.5, lj: 'round', bb: [x - w / 2, y0 - 6, w, YB - y0 + 6] });
    forma(`M${x - w / 2 + 1.5} ${y0 + 26}H${x + w / 2 - 1.5}V${y0 + 40}H${x - w / 2 + 1.5}Z`, { f: col, op: 0.95 });
    forma(`M${x - w / 2} ${y0 + 26}H${x + w / 2}M${x - w / 2} ${y0 + 40}H${x + w / 2}`, { s: INK, sw: 1.6 });
    forma(`M${x - w / 2 + 9} ${y0 + 50}V${YB - 14}`, { s: '#fff', sw: 3, op: 0.22, lc: 'round' });
    const fsL = lab.length > 4 ? 10.5 : lab.length > 3 ? 12.5 : 16, wl = lab.length > 4 ? 42 : 34;
    rect_(x - wl / 2, y0 + 78, wl, 44, 4, { f: '#f4f8fb', s: INK, sw: 2 });
    T(x, y0 + 100 + fsL * 0.36, lab, { fs: fsL, w: 700, a: 'middle', c: INK, fija: true });
    rect_(x - 7, y0 - 24, 14, 19, 0, { f: 'g:laton', s: INK, sw: 2.4 });
    rect_(x - 14, y0 - 31, 28, 8, 4, { f: '#c0392b', s: INK, sw: 2.2 });
    rect_(x + 6, y0 - 19, 16, 8, 0, { f: 'g:laton', s: INK, sw: 2 });
    circ_(x + 32, y0 - 15, 12, { f: '#f4f8fb', s: INK, sw: 2.6 });
    const a = (-135 + 180 * caudal) * RAD - Math.PI / 2 + Math.PI / 2;
    trazoLibre([[x + 32, y0 - 15], [x + 32 + Math.cos(a) * 8.5, y0 - 15 + Math.sin(a) * 8.5]], '#c0392b', 2);
    disco(x + 32, y0 - 15, 2, INK);
}
function manguera(x1, y1, x2, y2) {
    const d = `M${x1} ${y1} C${x1 + 10} ${y1 - 64} ${x2} ${y2 - 110} ${x2} ${y2}`;
    forma(d, { s: INK, sw: 8.5, lc: 'round' }); forma(d, { s: '#3d5a73', sw: 5, lc: 'round' });
    grupo({ x: -1, y: -1 }, () => forma(d, { s: '#7fa3c0', sw: 1.4, lc: 'round', op: 0.8 }));
}
// Foco: caja con la cara que emite. luz: ir | vis | uv. late: 0 a 1 (respiración del resplandor)
function focoLuz(x, luz, late) {
    const y0 = YT - 46, w = 66, h = 92;
    poste(x, y0 + h);
    elip_(x + w / 2 + 26, YT, 46 + 5 * late, 70 + 6 * late, { f: 'g:halo' + { ir: 'IR', vis: 'VIS', uv: 'UV' }[luz], op: 0.82 + 0.18 * late });
    rect_(x - w / 2 + 3, y0 + 5, w, h, 9, { f: INK, op: 0.5 });
    rect_(x - w / 2, y0, w, h, 9, { f: 'g:grafito', s: INK, sw: 3.5 });
    for (let i = 0; i < 5; i++) rect_(x - w / 2 + 9, y0 + 34 + i * 10, 30, 4, 2, { f: '#141c26' });
    rect_(x - w / 2 + 6, y0 + 6, w - 24, 3, 1.5, { f: '#fff', op: 0.3 });
    rect_(x + w / 2 - 13, y0 + 7, 13, h - 14, 3, { f: 'g:' + { ir: 'brasa', vis: 'caraVis', uv: 'caraUV' }[luz], s: INK, sw: 2.4 });
    rect_(x + w / 2 - 4.5, y0 + 12, 2, h - 24, 0, { f: luz === 'ir' ? '#ffd9c2' : '#ffffff', op: 0.8 });
    rect_(x - w / 2 + 8, y0 + 10, 36, 18, 4, { f: '#0b141d', s: INK, sw: 1.6 });
    T(x - w / 2 + 26, y0 + 23.5, { ir: '100 °C', vis: 'LED', uv: 'UV-C' }[luz], { fs: 11, w: 700, a: 'middle', c: { ir: '#ff9a7a', vis: '#ffe9a8', uv: '#c7a8ff' }[luz], fija: true });
}
// Tubo de vidrio: primero el fondo; después de las moléculas y la luz, el vidrio por delante
function tuboFondo(tinte, llave) {
    poste(300, YT + TH / 2 + 12); poste(540, YT + TH / 2 + 12);
    [300, 540].forEach(x => {
        const d = `M${x - 30} ${YT + TH / 2 - 4} Q${x} ${YT + TH / 2 + 26} ${x + 30} ${YT + TH / 2 - 4}`;
        forma(d, { s: INK, sw: 10, lc: 'round' }); forma(d, { s: '#8fa2b4', sw: 5.5, lc: 'round' });
    });
    rect_(284, YT - TH / 2 - 20, 12, 22, 0, { f: 'g:laton', s: INK, sw: 2.4 });
    grupo({ x: 290, y: YT - TH / 2 - 11.5, rot: llave * Math.PI / 2 }, () => rect_(-16, -3.5, 32, 7, 3.5, { f: '#f0d38a', s: INK, sw: 2 }));
    rect_(554, YT - TH / 2 - 16, 12, 18, 0, { f: 'g:laton', s: INK, sw: 2.4 });
    rect_(TX0, YT - TH / 2, TX1 - TX0, TH, 10, { f: '#0a1c2e', op: 0.55 });
    rect_(TX0, YT - TH / 2, TX1 - TX0, TH, 10, { f: tinte.col, op: tinte.op });
}
function tuboVidrio() {
    rect_(TX0, YT - TH / 2, TX1 - TX0, TH, 10, { s: INK, sw: 7 });
    rect_(TX0, YT - TH / 2, TX1 - TX0, TH, 10, { s: '#d8efff', sw: 2.6 });
    forma(`M${TX0 + 16} ${YT - TH / 2 + 9}H${TX1 - 16}`, { s: '#fff', sw: 3, op: 0.3, lc: 'round' });
    forma(`M${TX0 + 26} ${YT + TH / 2 - 8}H${TX1 - 90}`, { s: '#fff', sw: 1.6, op: 0.14, lc: 'round' });
    [TX0, TX1].forEach(x => {                              // ventanas de los extremos (sal gema: deja pasar el infrarrojo)
        rect_(x - 5, YT - TH / 2 - 6, 10, TH + 12, 3, { f: '#eaf6ff', fo: 0.85, s: INK, sw: 2.4 });
        rect_(x - 2.5, YT - TH / 2, 2, TH - 10, 0, { f: '#fff' });
    });
}
// Detector: bocina que recoge la luz y caja con un piloto que brilla según lo que llega (0 a 1)
function detector(x, llega) {
    const y0 = YT - 46, w = 66, h = 92;
    poste(x, y0 + h);
    forma(`M${x - w / 2 - 20} ${YT - 36} L${x - w / 2 + 2} ${YT - 18} V${YT + 18} L${x - w / 2 - 20} ${YT + 36}Z`, { f: 'g:acero', s: INK, sw: 3, lj: 'round', bb: [x - w / 2 - 20, YT - 36, 22, 72] });
    forma(`M${x - w / 2 - 17} ${YT - 29} L${x - w / 2 - 1} ${YT - 15}`, { s: '#fff', sw: 2, op: 0.6 });
    rect_(x - w / 2 + 3, y0 + 5, w, h, 9, { f: INK, op: 0.5 });
    rect_(x - w / 2, y0, w, h, 9, { f: 'g:grafito', s: INK, sw: 3.5 });
    rect_(x - w / 2 + 6, y0 + 6, w - 12, 3, 1.5, { f: '#fff', op: 0.3 });
    rect_(x - w / 2, YT - 18, 9, 36, 0, { f: '#0b141d', s: INK, sw: 2 });
    const col = llega > 0.03 ? '#5ee89a' : '#ff6b5e';
    disco(x + 12, y0 + 22, 9 + 2 * llega, col, 0.12 + 0.2 * llega);
    disco(x + 12, y0 + 22, 5, col, 1, INK, 1.6);
    for (let i = 0; i < 3; i++) rect_(x - 10, y0 + 52 + i * 10, 30, 4, 2, { f: '#141c26' });
}
function medidor(x, val, sub_) {
    const w = 132, h = 96, y0 = YT - h / 2 - 4;
    poste(x, y0 + h);
    const d = `M${x - w / 2 - 28} ${YT + 14} q14 18 28 0`;
    forma(d, { s: INK, sw: 6.5, lc: 'round' }); forma(d, { s: '#3d5a73', sw: 3.2, lc: 'round' });
    rect_(x - w / 2 + 3, y0 + 5, w, h, 14, { f: INK, op: 0.55 });
    rect_(x - w / 2, y0, w, h, 14, { f: 'g:grafito', s: INK, sw: 3.5 });
    rect_(x - w / 2 + 9, y0 + 9, w - 18, h - 18, 8, { f: CO.headBg, s: CO.headEdge, sw: 2 });
    T(x, y0 + 50, val, { fs: 36, w: 700, a: 'middle', c: '#fff' });
    T(x, y0 + 73, sub_, { fs: 15, w: 600, a: 'middle', c: CO.mut, sys: true });
}
// Rótulo numerado bajo cada aparato
function estacion(x, n, t, yObj, soloNumero) {
    const fs = 15, w = soloNumero ? 30 : ancho(t, fs, 600) + 50, y = 476;
    forma(`M${x} ${y - 14}V${yObj}`, { s: CO.mut, sw: 1.5, dash: [2, 4] });
    if (soloNumero) { numero(x, y, n, KT); return; }
    rect_(x - w / 2, y - 15, w, 30, 15, { f: '#06182a', fo: 0.85, s: CO.line, sw: 1.5 });
    numero(x - w / 2 + 15, y, n);
    T(x - w / 2 + 33, y + 5.2, t, { fs, w: 600, c: CO.txt });
}

// ═════════ BALANZA de la gráfica de energía ═════════
// Se inclina hacia lo que pesa más: a la izquierda lo que entra, a la derecha lo que sale
function balancita(x, y, giro, k = 1) {
    grupo({ x, y, s: k }, () => {
        forma('M-9 16L0 0L9 16Z', { f: THEME.paperInk });
        grupo({ rot: giro * RAD }, () => {
            forma('M-30 0H30', { s: THEME.paperInk, sw: 3.5, lc: 'round' });
            rect_(-38, -13, 16, 12, 3, { f: CO.VIS, s: CO.VISp, sw: 2 });
            rect_(22, -13, 16, 12, 3, { f: CO.IR, s: CO.IRp, sw: 2 });
        });
        disco(0, 0, 2.6, THEME.paperInk);
    });
}
