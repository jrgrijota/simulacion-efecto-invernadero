// ═══════════════════════════════════════════════════════════════════
//  ESCENA DE «EFECTO INVERNADERO» (plantilla v1.1)
//  Común: js/escena-comun.js, js/arranque-comun.js, js/dibujo-comun.js, js/retos-comun.js.
//  Física y datos (con su fuente): js/fisica.js. Dibujos del boceto aprobado: js/dibujo.js.
//
//  Retícula «escena grande» (como Rayos y Fuerzas): tarjeta de la escena de
//  880 × 680 a la izquierda (mundo de 540 arriba y mandos debajo) y columna
//  de 434 a la derecha con el panel de estado y dos gráficas ampliables.
//  Móvil: una columna de 370 (escena → mandos → panel → gráficas).
//
//  Modo 1, «La Tierra y el Sol»: el limbo de la Tierra desde la órbita. La
//  luz son paquetes de onda que viajan sin parar; las moléculas de CO₂ y de
//  vapor de agua absorben el infrarrojo, vibran y lo vuelven a emitir.
//  Modo 2, «El experimento del tubo»: foco, tubo de 1 m con el gas y detector.
// ═══════════════════════════════════════════════════════════════════
let CV_W = 1330, CV_H = 680;       // usados por arranque-comun.js
let ESC_MOVIL = null;
let LAY = null;

const ANIOS_POR_S = 6.5;            // el tiempo de la Tierra: años por segundo de pantalla
const DT_PASO = 0.35;               // un paso del transporte (⏭), en segundos de pantalla
const EQ_UMBRAL = 0.05;             // W/m²: por debajo, entra = sale

const S = {
    modo: 'tierra',                 // tierra | tubo
    zoom: null,                     // gráfica ampliada: 'g1' | 'g2' | null
    tag: '', tagT0: 0,
    tm: 0, treal: 0,                // reloj de la escena (sigue al transporte) y reloj real, en s
    // La Tierra
    ppm: DATOS.ppmHoy, sin: false, temp: T_HOY, anio: 0, hist: [], eq: false, eqDesde: 0,
    rapido: false, modelo: true, uv: false, uvT: 0,
    rot: 1, rotObj: 1,              // rótulos de la escena: se apagan al tocar el deslizador
    mols: [], prota: null, paq: [], luego: [], calor: [], proxIR: 0.4, proxGuion: 0.2,
    sigue: null, nFoton: 0, deriva: 0, bal: 0, balV: 0,
    selloK: '', selloT0: 0, selloHasta: 0, selloTxt: null,
    // El tubo
    gas: 'co2', gasVisto: 'co2', luz: 'ir', cant: 1, p: 1, caudal: 0,
    tmols: [], tren: [], proxTren: [0, 0.37, 0.71, 0.18, 0.55], medido: { ir: {}, vis: {}, uv: {} }, pmax: {},
    pulso: 0, absT: -9,
};

// Colores de cada tema para lo que rodea a la escena (texto del panel, curvas en el papel)
const TEMA_PROPIO = {
    pizarra:   { gT: '#c43a2c', gEq: '#8a5a00', ejePapel: '#6f8aa1', cursor: '#00c8ff', mut: '#b5d3ec', linea: '#2d6996', tagNeutro: '#9fc4e0', gPunto: '#ffd84a' },
    dia:       { gT: '#c43a2c', gEq: '#8a5a00', ejePapel: '#6f8aa1', cursor: '#0369a1', mut: '#3f5f7a', linea: '#a9c6de', tagNeutro: '#9fc4e0', gPunto: '#ffd84a' },
    marca:     { gT: '#b91c1c', gEq: '#a16207', ejePapel: '#94a3b8', cursor: '#0369a1', mut: '#475569', linea: '#cbd5e1', tagNeutro: '#cbd5e1', gPunto: '#facc15' },
    contraste: { gT: '#ff6b5e', gEq: '#ffff00', ejePapel: '#ffffff', cursor: '#00ffff', mut: '#dddddd', linea: '#ffff00', tagNeutro: '#ffffff', gPunto: '#ffff00' },
};

// ═════════ RETÍCULA ═════════
function calcularEscena() {
    const movil = esMovil(), cambia = movil !== ESC_MOVIL;
    ESC_MOVIL = movil;
    const antesH = CV_H;
    LAY = movil ? retMovil() : retEscritorio();
    CV_W = LAY.W; CV_H = LAY.H;
    colocarMandos();
    return cambia || antesH !== CV_H;
}
function retEscritorio() {
    return { W: 1330, H: 680, movil: false, esc: { x: 0, y: 0, w: 880, h: 680 }, mundo: { w: 880, h: 540 },
        mandos: { x: 0, y: 540, w: 880, h: 140 }, panel: { x: 896, y: 0, w: 434, h: 290 }, graf: { x: 896, y: 306, w: 434, h: 374 } };
}
const MOV = { s: 370 / 880 };
function retMovil() {
    const HE = Math.round(SH * MOV.s), hM = S.modo === 'tubo' ? 266 : 250, hP = 322, hG = 400;
    const y2 = HE + 16, y3 = y2 + hM + 16, y4 = y3 + hP + 16;
    return { W: 370, H: y4 + hG + 6, movil: true, esc: { x: 0, y: 0, w: 370, h: HE }, mundo: { w: 370, h: HE },
        mandos: { x: 0, y: y2, w: 370, h: hM }, panel: { x: 0, y: y3, w: 370, h: hP }, graf: { x: 0, y: y4, w: 370, h: hG } };
}
function colocarMandos() {
    if (!LAY) return;
    const M = LAY.mandos, m = LAY.movil;
    ['mandos-tierra', 'mandos-tubo'].forEach(id => colocarSobreLienzo($(id), m ? { x: M.x + 16, y: M.y + 14, w: M.w - 32 } : { x: 24, y: M.y + 10, w: M.w - 48 }, CV_W, CV_H));
    colocarZoom();
}

// ═════════ TARJETAS Y PAPEL ═════════
function tarjetaE(x, y, w, h, r = 24, fill) {
    if (THEME.fun) forma(R(x + 4, y + 5, w, h, r), { f: INK, op: 0.55 });
    forma(R(x, y, w, h, r), { f: fill || THEME.cardBg, s: THEME.cardEdge, sw: 1.5 });
}
function papel(x, y, w, h) {
    if (THEME.fun) forma(R(x + 4, y + 5, w, h, 16), { f: INK, op: 0.55 });
    forma(R(x, y, w, h, 16), { f: THEME.paper, s: THEME.fun ? INK : THEME.paperLine, sw: THEME.fun ? 2.5 : 1.5 });
}
// Capas que no cambian en cada fotograma (fondo del mundo), guardadas en un lienzo aparte
const CAPAS = new Map();
function capa(id, clave0, w, h, pinta) {
    const pd = Math.max(1, pixelDensity()), clave = [clave0, pd].join('|');
    let c = CAPAS.get(id);
    if (!c || c.clave !== clave) {
        const cv = c ? c.cv : document.createElement('canvas');
        cv.width = Math.ceil(w * pd); cv.height = Math.ceil(h * pd);
        const ctx = cv.getContext('2d');
        ctx.setTransform(pd, 0, 0, pd, 0, 0);
        CTX_FUERA = ctx;
        try { pinta(); } finally { CTX_FUERA = null; }
        c = { clave, cv }; CAPAS.set(id, c);
    }
    drawingContext.drawImage(c.cv, 0, 0, w, h);
}

// ═════════ LA TIERRA: MOLÉCULAS ═════════
const azar = (a, b) => a + Math.random() * (b - a);
function crearMoleculas() {
    const j = gen(17), k = gen(5), libre = (th, r) => { const p = PL(th, r); return !(p[0] < 150 && Math.abs(p[1] - 332) < 20) && Math.hypot(th - 9.5, (r - RT - 92) / 12) > 2.2; };
    S.mols = [];
    const nueva = (tipo, th, r, g) => ({ tipo, th, r, ang: g() * 6.28, f1: g() * 6.28, f2: g() * 6.28, w1: 0.25 + g() * 0.3, w2: 0.3 + g() * 0.3, w3: (g() - 0.5) * 0.5, op: 0, act: 0, vibT: -9, usada: -9 });
    for (let i = 0; i < 64; i++) { let th, r, n = 0; do { th = -21 + j() * 42; r = RT + 14 + j() * 132; } while (!libre(th, r) && n++ < 8); const m = nueva('co2', th, r, j); m.i = i; S.mols.push(m); }
    for (let i = 0; i < 34; i++) { let th, r, n = 0; do { th = -21 + k() * 42; r = RT + 10 + Math.pow(k(), 1.8) * 80; } while (!libre(th, r) && n++ < 8); S.mols.push(nueva('h2o', th, r, k)); }
    S.prota = nueva('co2', 9.5, RT + 92, j); S.prota.prota = true; S.prota.ang = 0.3; S.prota.w3 = 0.06;
    S.mols.push(S.prota);
}
const OZONOS = (() => { const k = gen(8), out = []; for (let i = 0; i < 26; i++) out.push([-22 + i * 1.75 + k() * 0.5, RT + 120 + k() * 16, k() * 6.28]); return out; })();
function posMol(m) { return PL(m.th + 0.3 * Math.sin(S.tm * m.w1 + m.f1), m.r + 4 * Math.sin(S.tm * m.w2 + m.f2)); }
const visibleMol = (m) => !S.sin && (m.tipo === 'h2o' || m.prota || m.i < nCO2Dibujo(S.ppm, false));
function actualizarMoleculas(dtR) {
    const ahora = S.tm;
    S.mols.forEach(m => {
        const obj = visibleMol(m) ? 1 : 0;
        m.op += (obj - m.op) * Math.min(1, dtR * 4);
        const activa = (ahora - m.vibT < 0.95 && ahora >= m.vibT) || m.apunta > 0 || (m.prota && S.modelo && !LAY.movil && !S.sin) || (S.sigue && S.sigue.mols.includes(m));
        m.act += ((activa ? 1 : 0) - m.act) * Math.min(1, dtR * 7);
    });
}
// Vibración de una molécula que acaba de absorber: de −1 a 1 (0 si está tranquila)
function vibracion(m, dur = 0.85) {
    const u = S.tm - m.vibT;
    if (u < 0 || u > dur) return 0;
    return Math.sin(u * 30) * Math.min(1, u * 9, (dur - u) * 4);
}
function dibujarMoleculas(atenua) {
    grupo({ op: atenua }, () => {
        S.mols.forEach(m => {
            if (m.op < 0.02) return;
            const p = posMol(m), v = vibracion(m), ang = m.ang + S.tm * m.w3, quieta = S.sigue && S.sigue.mols.includes(m) && S.sigue.vib === m;
            const ctx = cx2(), a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * m.op * (m.tipo === 'h2o' ? 0.9 : 1);
            const r = m.tipo === 'co2' ? 3.3 + 2.3 * m.act : 2.6 + 1.6 * m.act;
            if (m.act > 0.03) grupo({ op: 1 / Math.max(0.05, atenua) }, () => {
                halo(p[0], p[1], 17, m.act);
                if (v || quieta) vibra(p[0], p[1], 8, quieta ? 1 : Math.min(1, Math.abs(v) + 0.4), ang);
                molecula(m.tipo, p[0], p[1], r, ang, quieta ? 0.9 : v);
            });
            else molecula(m.tipo, p[0], p[1], r, ang, v);
            ctx.globalAlpha = a0;
        });
    });
}

// ═════════ LA TIERRA: PAQUETES DE LUZ ═════════
const VEL = { VIS: 150, IR: 96, UV: 150 }, LARGO = { VIS: 66, IR: 74, UV: 60 };
const DS = [0.5, 0.866];                                  // dirección de la luz del Sol
function lanzar(tipo, a, b, alLlegar, o = {}) {
    S.paq.push({ tipo, a, b, s: 0, len: o.len || LARGO[tipo], v: o.v || VEL[tipo], alLlegar, dest: o.dest || null, sale: !!o.sale, llego: false });
    if (o.dest) o.dest.apunta = (o.dest.apunta || 0) + 1;
}
const finPaq = (q) => { if (!q.dest) return q.b; const p = posMol(q.dest), L = Math.hypot(p[0] - q.a[0], p[1] - q.a[1]) || 1, k = Math.max(0, L - 9) / L; return [q.a[0] + (p[0] - q.a[0]) * k, q.a[1] + (p[1] - q.a[1]) * k]; };
function avanzarPaquetes(dt) {
    S.paq.forEach(q => {
        q.s += q.v * dt;
        const b = finPaq(q), L = Math.hypot(b[0] - q.a[0], b[1] - q.a[1]);
        if (!q.llego && q.s >= L) { q.llego = true; if (q.dest) q.dest.apunta--; if (q.alLlegar) q.alLlegar(b); }
        if (q.s - q.len >= L) q.fin = true;
    });
    S.paq = S.paq.filter(q => !q.fin);
    const pend = S.luego.filter(x => x.t <= S.tm); S.luego = S.luego.filter(x => x.t > S.tm);
    pend.forEach(x => x.fn());
    S.calor = S.calor.filter(c => S.tm - c.t < 0.9);
}
function dibujarPaquetes(atenua) {
    S.paq.forEach(q => {
        const b = finPaq(q);
        let op = atenua;
        if (q.sale) { const hx = q.a[0] + (b[0] - q.a[0]) * Math.min(1, q.s / Math.hypot(b[0] - q.a[0], b[1] - q.a[1])), hy = q.a[1] + (b[1] - q.a[1]) * Math.min(1, q.s / Math.hypot(b[0] - q.a[0], b[1] - q.a[1])); op *= 1 - limita((Math.hypot(hx - CXE, hy - CYE) - RA - 30) / 90, 0, 1); }
        if (op > 0.02) paquete(q.a, b, q.s, q.len, q.tipo, { op });
    });
}
const calentarSuelo = (p, col) => S.calor.push({ x: p[0], y: p[1], t: S.tm, col });
// Busca una molécula visible y libre cerca de (th, r)
function molCerca(th, r, dTh, rMin, rMax, excluye = []) {
    let mejor = null, dm = 1e9;
    S.mols.forEach(m => {
        if (m.op < 0.6 || m.apunta > 0 || S.tm - m.vibT < 1.2 || excluye.includes(m) || m.r < rMin || m.r > rMax || Math.abs(m.th - th) > dTh) return;
        const d = Math.hypot((m.th - th) * 18, m.r - r) * (m.tipo === 'co2' ? 1 : 1.5);
        if (d < dm) { dm = d; mejor = m; }
    });
    return mejor;
}
// Un paquete de infrarrojo sale del suelo: o escapa al espacio o lo absorbe una molécula
function emitirIR(th, forzar) {
    const a = PL(th, RT + 6), pA = pAbsorbe(S.ppm, S.sin);
    const m = forzar || (Math.random() < pA ? molCerca(th + azar(-2, 2), RT + azar(40, 110), 4.5, RT + 28, RT + 140) : null);
    if (m) lanzar('IR', a, null, () => absorber(m, 1), { dest: m });
    else { const th2 = forzar === false ? th : th + azar(-3, 3); lanzar('IR', a, PL(th2, RA + 130), null, { sale: true }); }
}
function absorber(m, n) {
    m.vibT = S.tm;
    S.luego.push({ t: S.tm + 0.8, fn: () => reemitir(m, n) });
}
// La molécula vuelve a emitir en cualquier dirección: hacia abajo regresa al suelo; hacia arriba, sale o la absorbe otra
function reemitir(m, n) {
    if (m.op < 0.3) return;
    const p = posMol(m), baja = m.prota && S.rot > 0.5 ? true : Math.random() < 0.5;
    if (baja) {
        const th = m.prota && S.rot > 0.5 ? 6 : m.th + azar(-4, 4), b = PL(th, RT + 4);
        const L = Math.hypot(b[0] - p[0], b[1] - p[1]);
        lanzar('IR', [p[0] + (b[0] - p[0]) * 14 / L, p[1] + (b[1] - p[1]) * 14 / L], b, (q) => calentarSuelo(q, CO.IR));
        return;
    }
    const m2 = n < 4 && Math.random() < pAbsorbe(S.ppm, S.sin) * 0.6 ? molCerca(m.th + azar(-4, 4), m.r + azar(30, 70), 6, m.r + 22, RT + 150, [m]) : null;
    const b = m2 ? posMol(m2) : PL(m.th + azar(-5, 5), RA + 130), L = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const a = [p[0] + (b[0] - p[0]) * 14 / L, p[1] + (b[1] - p[1]) * 14 / L];
    if (m2) lanzar('IR', a, null, () => absorber(m2, n + 1), { dest: m2 }); else lanzar('IR', a, b, null, { sale: true });
}
function avanzarLuzTierra(dt) {
    if (dt <= 0) return;
    S.proxIR -= dt; S.proxGuion -= dt;
    const guion = S.rot > 0.5 && !S.sin;
    if (guion && S.proxGuion <= 0) {                      // los dos caminos que señalan los rótulos: uno sale, otro vuelve
        S.proxGuion = 5.2;
        emitirIR(16, false);
        S.luego.push({ t: S.tm + 1.1, fn: () => { if (S.rot > 0.5 && !S.sin && !(S.prota.apunta > 0)) emitirIR(9.5, S.prota); } });
    }
    if (S.proxIR <= 0 && S.paq.length < 11) {
        S.proxIR = azar(0.55, 1.05) * Math.pow(288 / (S.temp + 273.15), 4);
        let th, n = 0; do { th = azar(-19.5, 21); } while (guion && th > 3.5 && th < 18.5 && n++ < 20);
        emitirIR(th);
    }
    avanzarPaquetes(dt);
}
// Luz del Sol en formación: tres carriles por la izquierda (y dos de ultravioleta si está encendido)
function cruce(x0, y0, r) {                               // distancia desde (x0, y0), en la dirección del Sol, hasta el círculo de radio r
    const fx = x0 - CXE, fy = y0 - CYE, b = fx * DS[0] + fy * DS[1], c = fx * fx + fy * fy - r * r;
    return -b - Math.sqrt(Math.max(0, b * b - c));
}
function dibujarLuzSol(atenua) {
    const paso = 174;
    for (let k = 0; k < 3; k++) {
        const x0 = 118 + k * 84 - 110 * DS[0], y0 = 92 - 110 * DS[1], L = cruce(x0, y0, RT), fin = [x0 + DS[0] * L, y0 + DS[1] * L];
        const base = (S.tm * VEL.VIS + k * 58) % paso;
        for (let s = base; s - LARGO.VIS < L; s += paso) {
            paquete([x0, y0], fin, s, LARGO.VIS, 'VIS', { op: atenua });
            if (s > L) calorSuelo(fin[0], fin[1] + 2, CO.VIS, Math.sin(Math.PI * limita((s - L) / 80, 0, 1)) * atenua);
        }
    }
    if (!S.uv) return;
    const kUV = limita((S.treal - S.uvT) * 1.5, 0, 1);
    [[134, 193], [214, 181]].forEach(([px, py], k) => {
        const x0 = px - 150 * DS[0], y0 = py - 150 * DS[1], Lo = cruce(x0, y0, RT + 128), Ls = cruce(x0, y0, RT);
        const avance = S.tm * VEL.UV + k * 70, base = avance % paso, n0 = Math.floor(avance / paso);
        let i = 0;
        for (let s = base; s - LARGO.UV < Ls; s += paso, i++) {
            const llega = ((n0 - i) % 4 + 4) % 4 === 3, L = llega ? Ls : Lo;     // 1 de cada 4 (el UVA) llega al suelo
            if (s - LARGO.UV >= L) continue;
            const fin = [x0 + DS[0] * L, y0 + DS[1] * L];
            paquete([x0, y0], fin, s, LARGO.UV, 'UV', { op: atenua * kUV });
            if (s > L && !llega) destello(fin[0] + 2, fin[1] + 4, CO.UV, 9, Math.sin(Math.PI * limita((s - L) / 70, 0, 1)) * atenua * kUV);
        }
    });
}

// ═════════ SEGUIR UN FOTÓN ═════════
function nuevoViaje() {
    S.nFoton++;
    const thS = azar(-9, -2), S1 = PL(thS, RT), V0 = [S1[0] - 200 * DS[0], S1[1] - 200 * DS[1]];
    const tramos = [{ a: { pt: V0 }, b: { pt: S1 }, tipo: 'VIS', clase: 'sol' }], mols = [];
    let th = thS, desde = { pt: S1 }, n = 0, r = RT, guardia = 0;
    const pA = pAbsorbe(S.ppm, S.sin);
    while (guardia++ < 12) {
        const enSuelo = !desde.mol;
        const quiereAbs = !S.sin && n < 5 && (enSuelo ? (n === 0 || Math.random() < pA + 0.2) : Math.random() < pA * 0.6);
        const m = quiereAbs ? molViaje(th + azar(1.2, 3.6), enSuelo ? RT + azar(60, 105) : r + azar(28, 55), enSuelo ? RT + 40 : r + 18, mols) : null;
        if (m) { tramos.push({ a: desde, b: { mol: m }, tipo: 'IR', clase: enSuelo ? (n ? 'reemite' : 'sube') : 'entre' }); mols.push(m); n++; desde = { mol: m }; th = m.th; r = m.r;
            if (Math.random() < 0.5 && n < 5) { th += azar(1.6, 3.2); const s2 = PL(th, RT); tramos.push({ a: desde, b: { pt: s2 }, tipo: 'IR', clase: 'baja' }); desde = { pt: s2 }; r = RT; }
            continue; }
        tramos.push({ a: desde, b: { pt: PL(th + azar(2, 4.5), Math.max(RT + 235, r + 120)) }, tipo: 'IR', clase: enSuelo && n === 0 ? 'directo' : 'sale' });
        break;
    }
    S.sigue = { n: S.nFoton, tramos, mols, i: 0, u: 0, espera: 0, abs: n, vib: null, finT0: 0 };
}
function molViaje(th, r, rMin, usadas) {
    let mejor = null, dm = 1e9;
    S.mols.forEach(m => {
        if (m.op < 0.6 || usadas.includes(m) || m.r < rMin || m.r > RT + 150 || m.th > 19) return;
        const d = Math.hypot((m.th - th) * 20, m.r - r) * (m.tipo === 'co2' ? 1 : 1.7);
        if (d < dm) { dm = d; mejor = m; }
    });
    return dm < 70 ? mejor : null;
}
const puntoDe = (e) => e.mol ? posMol(e.mol) : e.pt;
function extremosTramo(t) {                               // el tramo, recortado para no tapar las moléculas
    const a = puntoDe(t.a), b = puntoDe(t.b), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    const da = t.a.mol ? 14 : t.clase === 'sol' ? 0 : 6, db = t.b.mol ? 16 : t.clase === 'sol' ? 4 : t.clase === 'baja' ? 5 : 0;
    return [[a[0] + u[0] * da, a[1] + u[1] * da], [b[0] - u[0] * db, b[1] - u[1] * db]];
}
function pasoViaje() {                                    // ⏭: termina el tramo en marcha o empieza el siguiente
    const V = S.sigue; if (!V) return;
    if (V.u < 1) { V.u = 1; alAcabarTramo(); return; }
    if (V.i >= V.tramos.length - 1) { nuevoViaje(); return; }
    V.i++; V.u = 0; V.espera = 0; V.vib = null;
}
function alAcabarTramo() {
    const V = S.sigue, t = V.tramos[V.i];
    V.vib = t.b.mol || null;
    if (t.b.mol) t.b.mol.vibT = S.tm;
    if (V.i === V.tramos.length - 1) {
        V.finT0 = millis();
        if (V.abs >= 3) RETOS_ESCENA.hecho('foton');
        anunciar({ tag: 'foton-fin-' + V.n, txt: textoSalida(V) });
    }
}
function avanzarViaje(dtR) {
    const V = S.sigue; if (!V) return;
    if (V.u < 1) {
        const [a, b] = extremosTramo(V.tramos[V.i]);
        V.u = Math.min(1, V.u + dtR * 190 / Math.max(40, Math.hypot(b[0] - a[0], b[1] - a[1])));
        if (V.u >= 1) alAcabarTramo();
    } else if (!TIEMPO.pausa) {                           // en marcha: los tramos se encadenan solos
        V.espera += dtR;
        if (V.espera > (V.i >= V.tramos.length - 1 ? 2.6 : 0.9)) pasoViaje();
    }
}
const textoSalida = (V) => V.abs === 0 ? i18n.t('sale directo al espacio') : V.abs === 1 ? i18n.t('sale al espacio tras 1 absorción') : i18n.t('sale al espacio tras {n} absorciones', { n: V.abs });
function dibujarViaje(m) {
    const V = S.sigue; if (!V) return;
    const pts = [puntoDe(V.tramos[0].a)];
    for (let i = 0; i <= V.i; i++) { const t = V.tramos[i], a = puntoDe(t.a), b = puntoDe(t.b), u = i < V.i ? 1 : V.u; pts.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); }
    trazoLibre(pts, CO.cam, 1.4, 0.75, [2, 6]);
    for (let i = 0; i <= V.i; i++) {
        const t = V.tramos[i], [a, b] = extremosTramo(t), L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = i < V.i ? 1 : V.u;
        paquete(a, b, L * u, L, t.tipo);
        if (t.clase === 'sol' && u >= 1) calorSuelo(b[0], b[1] + 4, CO.VIS, i === V.i ? 0.9 : 0.35);
        if (t.clase === 'baja' && u >= 1) calorSuelo(b[0], b[1] + 2, CO.IR, i === V.i ? 0.9 : 0.35);
    }
    if (!m) for (let i = 0; i <= V.i; i++) {
        const t = V.tramos[i], [a, b] = extremosTramo(t), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L;
        const lado = (i % 2 ? 1 : -1) * (ny < 0 ? 1 : -1), u = i < V.i ? 1 : V.u;
        if (u > 0.5) numero((a[0] + b[0]) / 2 + nx * 21 * lado, (a[1] + b[1]) / 2 + ny * 21 * lado, i + 1);
    }
    if (V.i === V.tramos.length - 1 && V.u >= 1) {
        const f = extremosTramo(V.tramos[V.i])[1];
        anilloFinal(f[0], f[1], 17, V.finT0);
        if (!m) llamada(f[0] - 28, f[1] - 8, textoSalida(V), CO.cam, 'end');
    }
}
function alternarFoton(v) {
    const on = v == null ? !S.sigue : v;
    if (on === !!S.sigue) return;
    if (on) { S.rapido = false; nuevoViaje(); if (TIEMPO.ui) TIEMPO.ui.pausar(true); S.rotObj = 0; anunciar({ tag: 'foton-' + Date.now(), txt: i18n.t('Siguiendo un fotón, paso a paso. Pulsa «paso adelante» para avanzar.') }); }
    else { S.sigue = null; if (TIEMPO.ui) TIEMPO.ui.pausar(false); }
    actualizarUI();
}

// ═════════ LA TIERRA: CLIMA ═════════
function nuevaTierra() {
    S.ppm = DATOS.ppmHoy; S.sin = false; S.temp = T_HOY; S.anio = 0; S.hist = [[0, T_HOY]]; S.eq = false; S.eqDesde = 0;
    S.rapido = false; S.paq = []; S.luego = []; S.calor = []; S.sigue = null; S.nFoton = 0; S.rot = 1; S.rotObj = 1;
    S.proxIR = 0.4; S.proxGuion = 0.2; S.selloK = ''; S.bal = -9; S.balV = 0;
    crearMoleculas();
    S.mols.forEach(m => { m.op = visibleMol(m) ? 1 : 0; });
}
const queda = () => seQueda(S.temp, S.ppm, S.sin);
function avanzarClima(dt) {
    if (dt > 0) {
        const da = dt * ANIOS_POR_S * (S.rapido ? 9 : 1);
        S.temp = pasoClima(S.temp, S.ppm, S.sin, da); S.anio += da;
        const u = S.hist[S.hist.length - 1];
        if (S.anio - u[0] >= 0.5) { S.hist.push([S.anio, S.temp]); if (S.hist.length > 1200) S.hist.splice(0, 300); }
    }
    const N = queda(), eq = Math.abs(N) < EQ_UMBRAL;
    if (eq && !S.eq) {
        S.eqDesde = S.anio; S.rapido = false;
        const clave = (S.sin ? 'sin' : S.ppm) + '';
        S.selloK = clave; S.selloT0 = millis(); S.selloHasta = S.treal + 7;
        S.selloTxt = [i18n.t('¡EQUILIBRIO!'), i18n.t('vuelve a salir lo que entra… a {t} °C', { t: f1(S.temp, Math.abs(S.temp) < 10 || Math.abs(S.temp - Math.round(S.temp)) > 0.05 ? 1 : 0) })];
        if (!S.sin && S.ppm === 2 * DATOS.ppm1750) RETOS_ESCENA.hecho('doble');
        if (S.sin) RETOS_ESCENA.hecho('helada');
        actualizarUI();
    }
    if (!eq && S.eq) { S.selloK = ''; actualizarUI(); }
    S.eq = eq;
    if (S.uv && S.treal - S.uvT > 6) RETOS_ESCENA.hecho('ozono');
    // la balanza: un muelle hacia su inclinación, para que oscile un poco al cambiar
    const obj = -limita(N * 9, -17, 17);
    if (S.bal < -8.99 && S.balV === 0 && Math.abs(obj + 9) < 0.01) S.bal = obj;
}
function moverBalanza(dtR) {
    const obj = -limita(queda() * 9, -17, 17);
    S.balV += ((obj - S.bal) * 40 - S.balV * 5.5) * dtR; S.bal += S.balV * dtR;
}
function fijarCO2(ppm, sin, desdeMando) {
    const antes = S.sin ? 'sin' : S.ppm;
    S.sin = !!sin;
    if (!sin) S.ppm = limita(Math.round(ppm / 10) * 10, PPM_MIN, PPM_MAX);
    if ((S.sin ? 'sin' : S.ppm) !== antes) { S.rapido = false; if (desdeMando) S.rotObj = 0; }
    actualizarUI();
}
function irAlEquilibrio() {
    if (S.modo !== 'tierra' || S.eq) return;
    if (S.sigue) alternarFoton(false);
    if (TIEMPO.pausa && TIEMPO.ui) TIEMPO.ui.pausar(false);
    S.rapido = !S.rapido;
    actualizarUI();
    if (S.rapido) anunciar({ tag: 'rapido-' + Date.now(), txt: i18n.t('Avanzando deprisa hasta el equilibrio.') });
}

// ═════════ EL TUBO ═════════
const CARRILES = [222, 236, 250, 264, 278], X_FOCO = 195, X_DET = 641;
const MEZCLA = {
    n2: { n2: 12 }, o2: { o2: 12 }, aire: { n2: 9, o2: 2, co2: 1 }, co2: { co2: 11 },
    vapor: { n2: 7, o2: 2, h2o: 3 }, metano: { ch4: 10 }, ozono: { o2: 7, o3: 5 },
};
const ABSORBE = { ir: ['co2', 'h2o', 'ch4', 'o3'], vis: [], uv: ['o3'] };
function crearGasTubo() {
    const k = gen(9 + ORDEN_GASES.indexOf(S.gasVisto) * 7), mez = MEZCLA[S.gasVisto], lista = [];
    Object.keys(mez).forEach(tipo => { for (let i = 0; i < mez[tipo]; i++) lista.push(tipo); });
    // repartidas: las que pueden absorber van primero y cada una tiene su carril
    lista.sort((a, b) => (ABSORBE.ir.includes(b) ? 1 : 0) - (ABSORBE.ir.includes(a) ? 1 : 0));
    let nA = 0;
    S.tmols = lista.map((tipo, i) => {
        const absorbe = ABSORBE.ir.includes(tipo), carril_ = absorbe ? [2, 0, 4, 1, 3][nA++ % 5] : Math.floor(k() * 5);
        return { tipo, x: TX0 + 26 + (i * 97 % (TX1 - TX0 - 52)), y: absorbe ? CARRILES[carril_] : YT - TH / 2 + 14 + k() * (TH - 28), vx: (k() - 0.5) * 30, vy: (k() - 0.5) * 20,
            ang: k() * 6.28, w: (k() - 0.5) * 1.4, carril: carril_, absorbe, op: 0, vibT: -9, orden: 0 };
    });
    // el orden en que entran al llenar: intercaladas
    const ord = S.tmols.map((_, i) => i).sort((a, b) => ((a * 7) % S.tmols.length) - ((b * 7) % S.tmols.length));
    ord.forEach((i, n) => { S.tmols[i].orden = n; });
    if (S.gasVisto === 'aire' || S.gasVisto === 'vapor' || S.gasVisto === 'ozono') S.tmols.filter(m => m.absorbe).forEach((m, n) => { m.orden = n * 2; });   // las protagonistas, de las primeras
    S.tren = [];
}
function nuevoTubo() {
    S.gas = 'co2'; S.gasVisto = 'co2'; S.luz = 'ir'; S.cant = 1; S.p = 1; S.caudal = 0;
    S.medido = { ir: {}, vis: {}, uv: {} }; S.pmax = {}; S.absT = -9;
    crearGasTubo(); S.tmols.forEach(m => { m.op = 1; });
}
const pasaAhora = () => pasaTubo(S.gasVisto, S.luz, S.p);
const tipoLuz = () => ({ ir: 'IR', vis: 'VIS', uv: 'UV' }[S.luz]);
function avanzarTubo(dt, dtR) {
    // llenar y vaciar: al cambiar de gas, primero se vacía
    const obj = S.gasVisto !== S.gas ? 0 : S.cant, antes = S.p;
    S.p += limita(obj - S.p, -1.7 * dtR, 1.3 * dtR);
    if (S.gasVisto !== S.gas && S.p <= 0.001) { S.gasVisto = S.gas; crearGasTubo(); }
    S.caudal += (limita(Math.abs(S.p - antes) / Math.max(dtR, 1e-3) / 1.3, 0, 1) - S.caudal) * Math.min(1, dtR * 8);
    const clave = S.gas + S.luz;
    if (S.gasVisto === S.gas) S.pmax[clave] = Math.max(S.pmax[clave] || 0, S.p);
    if (S.gasVisto === S.gas && S.p > 0.995 && S.medido[S.luz][S.gas] == null) medirGas();
    // moléculas: agitación suave; las que absorben rondan su carril
    const visibles = Math.round(S.tmols.length * S.p + (S.p > 0.02 ? 0.4 : 0));
    S.tmols.forEach(m => {
        m.op += ((m.orden < visibles ? 1 : 0) - m.op) * Math.min(1, dtR * 6);
        if (dt <= 0) return;
        m.vx += (Math.random() - 0.5) * 90 * dt; m.vy += (Math.random() - 0.5) * 90 * dt;
        if (m.absorbe) m.vy += (CARRILES[m.carril] - m.y) * 14 * dt;
        const v = Math.hypot(m.vx, m.vy), vmax = 26; if (v > vmax) { m.vx *= vmax / v; m.vy *= vmax / v; }
        m.vx *= 1 - 0.6 * dt; m.vy *= 1 - (m.absorbe ? 2.5 : 0.6) * dt;
        m.x += m.vx * dt; m.y += m.vy * dt; m.ang += m.w * dt;
        if (m.x < TX0 + 18) { m.x = TX0 + 18; m.vx = Math.abs(m.vx); } if (m.x > TX1 - 18) { m.x = TX1 - 18; m.vx = -Math.abs(m.vx); }
        if (m.y < YT - TH / 2 + 13) { m.y = YT - TH / 2 + 13; m.vy = Math.abs(m.vy); } if (m.y > YT + TH / 2 - 13) { m.y = YT + TH / 2 - 13; m.vy = -Math.abs(m.vy); }
    });
    if (dt <= 0) return;
    // trenes de onda por los cinco carriles; a algunos los absorbe una molécula
    const pasa = pasaAhora() / 100, capaces = S.tmols.filter(m => m.op > 0.6 && ABSORBE[S.luz].includes(m.tipo));
    const carrilesCon = new Set(capaces.map(m => m.carril));
    for (let c = 0; c < 5; c++) {
        S.proxTren[c] -= dt;
        if (S.proxTren[c] > 0) continue;
        S.proxTren[c] += 0.94;
        let dest = null;
        if (carrilesCon.has(c) && Math.random() < Math.min(1, (1 - pasa) * 5 / carrilesCon.size)) {
            const cand = capaces.filter(m => m.carril === c); dest = cand[Math.floor(Math.random() * cand.length)];
        }
        S.tren.push({ c, s: 0, dest, tipo: tipoLuz(), llego: false });
    }
    S.tren.forEach(q => {
        q.s += 150 * dt;
        const L = (q.dest ? q.dest.x - 9 : X_DET) - X_FOCO;
        if (!q.llego && q.s >= L) { q.llego = true; if (q.dest) { q.dest.vibT = S.tm; S.absT = S.treal; } else S.pulso = 1; }
        if (q.s - 104 >= L) q.fin = true;
    });
    S.tren = S.tren.filter(q => !q.fin);
    S.pulso = Math.max(0, S.pulso - dt * 2.5);
}
function medirGas() {
    const v = Math.round(pasaTubo(S.gas, S.luz, 1));
    S.medido[S.luz][S.gas] = v;
    if (S.medido.ir.n2 === 100 && S.medido.ir.o2 === 100) RETOS_ESCENA.hecho('dejan');
    if (S.medido.uv.ozono != null) RETOS_ESCENA.hecho('uv');
    if (v <= 97) {
        S.selloK = S.gas + S.luz; S.selloT0 = millis(); S.selloHasta = S.treal + 6;
        S.selloTxt = [i18n.t('¡LO ABSORBE!'), v < 1 ? i18n.t('al detector no llega nada') : i18n.t('de cada 100 rayos, llegan {n}', { n: v })];
    }
}
function fijarGas(g) { if (!GASES[g] || g === S.gas) return; S.gas = g; S.selloK = ''; if (S.cant < 0.05) S.cant = 1; actualizarUI(); }
function fijarLuz(l) { if (!ABSORBE[l] || l === S.luz) return; S.luz = l; S.tren = []; S.selloK = ''; actualizarUI(); }
function fijarCantidad(c) { S.cant = limita(Math.round(c * 20) / 20, 0, 1); S.selloK = ''; actualizarUI(); }

// ═════════ TIEMPO COMÚN ═════════
function avanzar() {
    const dtR = Math.min(deltaTime || 16.7, 50) / 1000;
    const paso = TIEMPO.pausa && TIEMPO.pendientes > 0;
    const dt = dtDelFotograma(dtR, DT_PASO);
    S.treal += dtR; S.tm += dt; S.deriva += dt * 0.35;
    S.rot += limita(S.rotObj - S.rot, -dtR * 1.8, dtR * 1.8);
    if (S.modo === 'tierra') {
        if (S.sigue) { if (paso) pasoViaje(); avanzarViaje(dtR); }
        avanzarClima(dt); avanzarLuzTierra(dt); actualizarMoleculas(dtR); moverBalanza(dtR);
    } else avanzarTubo(dt, dtR);
}
function reiniciar() {
    if (S.modo === 'tierra') nuevaTierra(); else nuevoTubo();
    if (TIEMPO.pausa && TIEMPO.ui) TIEMPO.ui.pausar(false);
    S.zoom = null; colocarZoom(); S.selloK = '';
    actualizarUI();
    anunciar({ tag: 'reinicio-' + Date.now(), txt: i18n.t('Vuelta al principio.') });
}

// ═════════ MUNDO: LA TIERRA ═════════
function dibujarMundoTierra(m) {
    const hielo = Math.round(limita(96 - 8 * (S.temp - 14), 44, 150)), helada = Math.round(limita((-2 - S.temp) / 12, 0, 1) * 20) / 20;
    capa('tierra', ['t', S.uv, hielo, helada].join('|'), SW, SH, () => { espacio(); estrellas(0); sol(); tierraBase({ ozono: S.uv, hielo, helada }); });
    nubesTierra(S.deriva, 1 - 0.55 * helada); limbo(); KT = m ? 1.7 : 1; rotulosCapas(); KT = 1;
    const at = S.sigue ? 0.28 : 1;
    if (S.uv) grupo({ op: 0.9 * limita((S.treal - S.uvT) * 1.5, 0, 1) }, () => OZONOS.forEach(([th, r, a]) => { const p = PL(th + 0.2 * Math.sin(S.tm * 0.4 + a), r); ozono(p[0], p[1], 2.3, a + S.tm * 0.2); }));
    dibujarMoleculas(S.sigue ? 0.55 : 1);
    dibujarLuzSol(at);
    S.calor.forEach(c => calorSuelo(c.x, c.y, c.col, Math.sin(Math.PI * (S.tm - c.t) / 0.9) * at));
    dibujarPaquetes(at);
    if (S.modelo && !m && !S.sin) { const p = posMol(S.prota); modeloAire(716, 116, 88, p[0] + 6, p[1] - 17, S.tm, S.rot); }
    dibujarViaje(m);
}
function hudTierra(m) {
    const N = queda(), sube = N > EQ_UMBRAL, baja = N < -EQ_UMBRAL;
    const nota = sube ? i18n.t('subiendo') : baja ? i18n.t('bajando') : i18n.t('estable'), col = sube ? '#ff9a7a' : baja ? '#9ec9ff' : '#5ee89a';
    const val = f1(S.temp, 1) + ' °C';
    if (!m) {
        if (S.rot > 0.01 && !S.sin && !S.sigue) {
            const a = PL(16, RT + 150), b = PL(7.4, RT + 52), c = PL(12.6, RT - 76);
            llamada(a[0] - 22, a[1] - 30, i18n.t('sale al espacio'), CO.IR, 'end', S.rot);
            llamada(b[0] - 18, b[1], i18n.t('vuelve al suelo'), CO.IR, 'end', S.rot);
            llamada(c[0], c[1], i18n.t('el suelo emite infrarrojo'), CO.IR, 'middle', S.rot);
        }
        if (S.uv) llamada(292, 292, i18n.t('el ozono absorbe el ultravioleta'), CO.UV, 'start', limita(9 - (S.treal - S.uvT), 0, 1) * limita((S.treal - S.uvT) * 2, 0, 1));
        lectura(330, 426, val, nota, col);
        const w = leyenda(18, 502, S.uv);
        rotuloEsc(SW - 18, 502, i18n.t('dibujo sin escala'), 'end');
        if (S.sigue) rotuloEsc(250, 10, i18n.t('paso a paso · fotón n.º {n}', { n: S.sigue.n }));
        else if (S.rapido) rotuloEsc(250, 10, i18n.t('avance rápido hasta el equilibrio'));
        rect_(0, 0, SW, SH, 0, { f: 'g:vineta' });
        if (S.selloK && S.treal < S.selloHasta) selloPapel(540, 444, S.selloTxt[0], S.selloTxt[1], S.selloT0);
    } else {
        const k = MOV.s, w = 104, x = 330 * k, y = 426 * k - 6;
        rect_(x - w / 2, y, w, 32, 10, { f: CO.headBg, s: CO.headEdge, sw: 1.6 });
        T(x, y + 23, val, { fs: 19, w: 700, a: 'middle', c: '#fff' });
        KT = 0.86; llamada(x + w / 2 + 6, y + 16, nota, col);
        rotuloEsc(8, LAY.mundo.h - 30, i18n.t('dibujo sin escala'));
        if (S.sigue) rotuloEsc(110, 6, i18n.t('fotón n.º {n}', { n: S.sigue.n }));
        if (S.selloK && S.treal < S.selloHasta) { KT = 0.62; selloPapel(150, 12, S.selloTxt[0], S.selloTxt[1], S.selloT0); }
        KT = 1;
    }
}

// ═════════ MUNDO: EL TUBO ═════════
function dibujarMundoTubo(m) {
    const g = GASES[S.gasVisto], luz = tipoLuz(), pasa = pasaAhora() / 100;
    capa('lab', 'lab', SW, SH, () => { laboratorio(); carrilOptico(); });
    bombonaGas(56, GASES[S.gas].f, GASES[S.gas].col, S.caudal);
    focoLuz(160, S.luz, 0.5 + 0.5 * Math.sin(S.tm * 2.2));
    tuboFondo({ col: g.col, op: 0.07 + 0.1 * S.p }, limita(S.caudal * 3, 0, 1));
    // la luz, del foco al detector (o hasta la molécula que la absorbe)
    S.tren.forEach(q => { const y = CARRILES[q.c], xf = q.dest ? q.dest.x - 9 : X_DET; paquete([X_FOCO, y], [xf, y], q.s, 104, q.tipo, { amp: q.tipo === 'IR' ? 4.6 : undefined, lam: q.tipo === 'IR' ? 24 : undefined }); });
    S.tmols.forEach(mo => {
        if (mo.op < 0.02) return;
        const u = S.tm - mo.vibT, v = u >= 0 && u < 0.9 ? Math.sin(u * 30) * Math.min(1, u * 9, (0.9 - u) * 4) : 0;
        grupo({ op: mo.op }, () => {
            if (v) { halo(mo.x, mo.y, 16, Math.min(1, Math.abs(v) + 0.5)); vibra(mo.x, mo.y, 8, Math.min(1, Math.abs(v) + 0.4), mo.tipo === 'co2' ? mo.ang : 0); }
            molecula(mo.tipo, mo.x, mo.y, v ? 5.6 : 4.8, mo.ang, v);
        });
    });
    tuboVidrio();
    manguera(88, 180, 290, YT - TH / 2 - 20);
    detector(676, pasa * (0.75 + 0.25 * S.pulso));
    medidor(802, Math.round(pasa * 100) + ' %', i18n.t('llega'));
}
function hudTubo(m) {
    if (!m) {
        estacion(160, 1, i18n.t('Foco: emite la luz'), YR + 18); estacion(430, 2, i18n.t('Tubo con el gas'), YR + 18); estacion(730, 3, i18n.t('Detector: mide lo que llega'), YR + 18);
        const kAbs = limita(2.2 - (S.treal - S.absT), 0, 1);
        if (kAbs > 0 && S.p > 0.3) { const f = GASES[S.gasVisto].f, quien = S.gasVisto === 'aire' ? 'CO₂' : S.gasVisto === 'vapor' ? i18n.t('vapor') : S.gasVisto === 'ozono' ? i18n.t('ozono') : S.gasVisto === 'metano' ? i18n.t('metano') : f; llamada(420, YT - TH / 2 - 26, i18n.t('el {g} lo absorbe', { g: quien }), CO.cam, 'middle', kAbs); }
        rotuloEsc(18, 506, S.luz === 'ir' ? i18n.t('así lo midió John Tyndall en 1859 · moléculas muy ampliadas') : i18n.t('moléculas muy ampliadas'));
        if (S.selloK && S.treal < S.selloHasta) selloPapel(548, 30, S.selloTxt[0], S.selloTxt[1], S.selloT0);
    } else {
        const k = MOV.s;
        KT = 1;
        rotuloEsc(8, LAY.mundo.h - 30, i18n.t('moléculas muy ampliadas'));
        if (S.selloK && S.treal < S.selloHasta) { KT = 0.62; selloPapel(150, 8, S.selloTxt[0], S.selloTxt[1], S.selloT0); KT = 1; }
    }
}

// ═════════ PANEL DE ESTADO ═════════
function estadoPanel() { return S.modo === 'tierra' ? estadoTierra() : estadoTubo(); }
function estadoTierra() {
    const N = queda(), teq = tEquilibrio(S.ppm, S.sin), tag2 = S.sin ? i18n.t('sin gases') : 'CO₂: ' + S.ppm + ' ppm';
    const g1 = (v) => f1(v, 1), g0 = (v) => f1(v, 0);
    if (S.sigue) {
        const V = S.sigue, t = V.tramos[V.i], vapor = t.b.mol && t.b.mol.tipo === 'h2o';
        const msg = {
            sol: 'La luz visible del Sol atraviesa el aire: ni el CO₂ ni el vapor de agua la absorben. Llega al suelo y lo calienta.',
            sube: vapor ? 'El suelo, caliente, emite un fotón de infrarrojo. Sube… y lo absorbe una molécula de vapor de agua, que empieza a vibrar.' : 'El suelo, caliente, emite un fotón de infrarrojo. Sube… y lo absorbe una molécula de CO₂, que empieza a vibrar.',
            reemite: 'El suelo vuelve a emitir un fotón de infrarrojo. Sube… y otra molécula lo absorbe y empieza a vibrar.',
            entre: 'La molécula emite otro fotón de infrarrojo, en cualquier dirección. Este sale hacia arriba y lo absorbe otra molécula.',
            baja: 'La molécula emite otro fotón de infrarrojo, en cualquier dirección. Este va hacia abajo: regresa al suelo y lo calienta un poco más.',
            sale: 'Este fotón sale hacia arriba y ya no encuentra más moléculas: se va al espacio. Ha tardado más, pero ha salido.',
            directo: 'El suelo, caliente, emite un fotón de infrarrojo. Ninguna molécula lo absorbe: sale directo al espacio.',
        }[t.clase];
        const fin = V.i === V.tramos.length - 1 && V.u >= 1, nAbs = V.tramos.slice(0, V.i + 1).filter(x => x.b.mol).length;
        return { k: 'f' + V.n + '-' + V.i, tag: i18n.t('SIGUIENDO UN FOTÓN'), col: CO.cam, tag2: i18n.t('paso {k}', { k: V.i + 1 }), msg: i18n.t(msg),
            eq: [fin ? i18n.t('Nada queda atrapado para siempre') : i18n.t('Absorciones hasta ahora: {n}', { n: nAbs }), fin ? i18n.t('Pulsa ⏭ para seguir a otro fotón') : i18n.t('Pulsa ⏭ para avanzar un paso')] };
    }
    if (S.sin) {
        if (Math.abs(N) < EQ_UMBRAL) return { k: 'sin-eq', tag: i18n.t('UNA BOLA DE HIELO'), col: '#9ec9ff', tag2, msg: i18n.t('Sin gases de efecto invernadero, la Tierra emite directo al espacio todo lo que recibe y se queda a {t} °C, congelada.', { t: g0(T_SIN_GASES) }),
            eq: [i18n.t('El efecto invernadero natural: {n} °C más', { n: g0(DATOS.T1750 - T_SIN_GASES) }), i18n.t('Gracias a él hay agua líquida')] };
        return { k: 'sin', tag: i18n.t('SIN EFECTO INVERNADERO'), col: '#9ec9ff', tag2, msg: i18n.t('Sin CO₂ ni vapor de agua, nada absorbe el infrarrojo del suelo: escapa directo al espacio y la Tierra se enfría muy deprisa.'),
            eq: [i18n.t('Sale más de lo que entra: se enfría'), i18n.t('Sin gases, el equilibrio está a {t} °C', { t: g0(T_SIN_GASES) })] };
    }
    const eqTxt = i18n.t('Con {c} ppm, el equilibrio ronda los {t} °C', { c: S.ppm, t: f1(teq, Math.abs(teq - Math.round(teq)) < 0.25 ? 0 : 1) });
    if (N > EQ_UMBRAL) return { k: 'sube', tag: i18n.t('LA TIERRA SE CALIENTA'), col: '#ff8a6a', tag2, msg: i18n.t('El suelo, caliente por el Sol, emite infrarrojo. El CO₂ y el vapor de agua lo absorben y el aire lo emite en todas direcciones: una parte regresa al suelo.'),
        eq: [i18n.t('Sale menos de lo que entra: se calienta'), eqTxt] };
    if (N < -EQ_UMBRAL) return { k: 'baja', tag: i18n.t('LA TIERRA SE ENFRÍA'), col: '#9ec9ff', tag2, msg: i18n.t('Con menos CO₂, más infrarrojo escapa directo al espacio. La Tierra pierde más energía de la que recibe y se enfría hasta volver a igualarlas.'),
        eq: [i18n.t('Sale más de lo que entra: se enfría'), eqTxt] };
    const dif = S.temp - DATOS.T1750, ultimo = S.uv ? i18n.t('El ozono es otro asunto: frena el UV') : Math.abs(dif) < 0.06 ? i18n.t('Así estaba la Tierra hacia 1750') : i18n.t('Respecto a 1750: {s}{d} °C', { s: dif > 0 ? '+' : '', d: g1(dif) });
    const msg = S.ppm > DATOS.ppm1750 + 5 ? 'Con más CO₂, más infrarrojo vuelve al suelo. La Tierra se ha calentado hasta emitir lo bastante para soltar otra vez todo lo que recibe.'
        : S.ppm < DATOS.ppm1750 - 5 ? 'Con menos CO₂, la Tierra se ha enfriado hasta que vuelve a salir justo la energía que entra. Sigue habiendo efecto invernadero, pero menor.'
        : 'Con 280 ppm, el efecto invernadero natural mantiene la Tierra a unos 14 °C. Entra y sale la misma energía: la temperatura no cambia.';
    return { k: 'eq' + S.ppm, tag: i18n.t(Math.abs(dif) < 0.06 ? 'EQUILIBRIO' : 'NUEVO EQUILIBRIO'), col: CO.cam, tag2, msg: i18n.t(msg), eq: [i18n.t('Nada queda atrapado para siempre'), ultimo] };
}
const NOMBRE_LUZ = { ir: 'infrarrojo', vis: 'luz visible', uv: 'ultravioleta' };
function estadoTubo() {
    const g = S.gasVisto, G_ = GASES[g], pasa = Math.round(pasaAhora()), pleno = Math.round(pasaTubo(g, S.luz, 1)), tag2 = i18n.t(NOMBRE_LUZ[S.luz]);
    const llega = i18n.t('Llega el {n} % de la luz del foco', { n: pasa });
    if (S.gasVisto !== S.gas || (S.p < S.cant - 0.02)) return { k: 'llena', tag: i18n.t('ENTRA EL GAS'), col: THEME.tagNeutro, tag2, msg: i18n.t('El tubo se vacía y se llena con el gas de la bombona. El foco y el detector no se tocan: así la comparación es justa.'), eq: [llega, i18n.t('Solo cambia una cosa cada vez')] };
    if (S.p < 0.03) return { k: 'vacio', tag: i18n.t('TUBO VACÍO'), col: THEME.tagNeutro, tag2, msg: i18n.t('Sin gas en el tubo, toda la luz del foco llega al detector. Es la referencia: el 100 %. Ahora deja entrar el gas poco a poco.'), eq: [i18n.t('Llega el 100 % de la luz del foco'), i18n.t('Mueve «Cantidad de gas»')] };
    const parcial = S.p < 0.97 ? ' ' + i18n.t('Con más gas en el tubo, pasa menos.') : '';
    if (S.luz === 'vis') return { k: 'vis' + g, tag: i18n.t('PASA TODO'), col: '#5ee89a', tag2, msg: i18n.t('La luz visible atraviesa el gas como si no estuviera: ninguna de sus moléculas la absorbe. Por eso el aire es transparente… para nuestros ojos.'), eq: [llega, i18n.t('Así entra la luz del Sol hasta el suelo')] };
    if (S.luz === 'uv') {
        if (g === 'ozono') return { k: 'uvo3', tag: i18n.t('EL OZONO FRENA EL UV'), col: CO.UV, tag2, msg: i18n.t('Con una pizca de ozono en el tubo, el ultravioleta no llega al detector. En la atmósfera, la capa de ozono nos protege así del ultravioleta del Sol.'), eq: [llega, i18n.t('Y el infrarrojo, ¿lo frena? Compruébalo')] };
        return { k: 'uv' + g, tag: i18n.t('PASA TODO'), col: '#5ee89a', tag2, msg: i18n.t('Este ultravioleta atraviesa el gas sin que nada lo absorba. Hay otro gas que sí lo frena, y nos protege del que llega del Sol. ¿Cuál será?'), eq: [llega, i18n.t('Prueba con los demás gases')] };
    }
    if (g === 'n2' || g === 'o2') return { k: 'ir' + g, tag: i18n.t('PASA TODO'), col: '#5ee89a', tag2, msg: i18n.t(g === 'n2' ? 'El infrarrojo atraviesa el nitrógeno como si no estuviera. Sus moléculas, de dos átomos iguales, no pueden absorberlo.' : 'El infrarrojo atraviesa el oxígeno como si no estuviera. Sus moléculas, de dos átomos iguales, no pueden absorberlo.'), eq: [llega, i18n.t(g === 'n2' ? 'El N₂ es el 78 % del aire' : 'El O₂ es el 21 % del aire')] };
    if (g === 'aire') return { k: 'iraire', tag: i18n.t('PASA CASI TODO'), col: CO.cam, tag2, msg: i18n.t('El aire es 99 % N₂ y O₂, que no absorben. Lo poco que falta lo absorbe su pizca de CO₂. En 1 m apenas se nota; en kilómetros de atmósfera, sí.') + '', eq: [llega, i18n.t('CO₂ en el aire: 1 de cada {n} moléculas', { n: Math.round(1e6 / DATOS.ppmHoy / 100) * 100 })] };
    if (g === 'co2') return { k: 'irco2', tag: i18n.t('EL CO₂ ABSORBE INFRARROJO'), col: CO.cam, tag2, msg: i18n.t('Con CO₂, parte del infrarrojo no llega al detector: sus moléculas lo absorben y vibran. El N₂ y el O₂, el 99 % del aire, lo dejan pasar.') + parcial, eq: [llega, i18n.t('¿Y con luz visible? Cambia la luz del foco')] };
    if (g === 'vapor') return { k: 'irvapor', tag: i18n.t('EL VAPOR ABSORBE INFRARROJO'), col: CO.cam, tag2, msg: i18n.t('En este aire húmedo solo 3 de cada 100 moléculas son de agua, y aun así absorben mucho. El vapor es el gas de efecto invernadero que más abunda.'), eq: [llega, i18n.t('Con el CO₂ puro llega el {n} %', { n: Math.round(pasaTubo('co2', 'ir', 1)) })] };
    if (g === 'metano') return { k: 'irch4', tag: i18n.t('EL METANO ABSORBE INFRARROJO'), col: CO.cam, tag2, msg: i18n.t('El metano también absorbe infrarrojo: sus moléculas, de cinco átomos, vibran con él. En el aire hay muy poco, pero cada molécula cuenta mucho.') + parcial, eq: [llega, i18n.t('Tres átomos o más: absorben infrarrojo')] };
    return { k: 'iro3', tag: i18n.t('PASA CASI TODO'), col: CO.cam, tag2, msg: i18n.t('Con esta pizca de ozono casi todo el infrarrojo pasa. El ozono también es un gas de efecto invernadero, pero su gran papel es otro: cambia la luz del foco.'), eq: [llega, i18n.t('Prueba con luz ultravioleta')] };
}
function partir(txt, w, o) {
    const pal = pegarUnidades(txt).split(' '), out = []; let l = '';
    for (const p of pal) { const prueba = l ? l + ' ' + p : p; if (l && anchoT(prueba, o) > w) { out.push(l); l = p; } else l = prueba; }
    if (l) out.push(l);
    return out;
}
function dibujarPanel() {
    const Pn = LAY.panel, m = LAY.movil, e = estadoPanel();
    if (e.k !== S.tag) { S.tag = e.k; S.tagT0 = millis(); anunciar({ tag: e.k, txt: e.tag + '. ' + e.msg }); }
    tarjetaE(Pn.x, Pn.y, Pn.w, Pn.h, m ? 22 : 24, THEME.panelBg);
    const px = Pn.x + (m ? 18 : 24), ancho_ = Pn.w - (m ? 36 : 48);
    let fsT = m ? 16 : 17; if (anchoT(e.tag, { fs: fsT, w: 700 }) + 34 > ancho_) fsT = m ? 13.5 : 15.5;
    const tw = anchoT(e.tag, { fs: fsT, w: 700 }) + 34, sal = salto(S.tagT0);
    grupo({ x: px + tw / 2, y: Pn.y + 37, s: sal }, () => {
        if (THEME.fun) forma(R(-tw / 2 + 3, -15, tw, 36, 18), { f: INK });
        forma(R(-tw / 2, -18, tw, 36, 18), { f: e.col, s: INK, sw: 2.5 });
        T(0, 6, e.tag, { fs: fsT, w: 700, a: 'middle', c: INK, fija: fsT < 15 });
    });
    if (e.tag2 && anchoT(e.tag2, { fs: 15, w: 600, sys: true }) < ancho_ - tw - 12) T(Pn.x + Pn.w - (m ? 18 : 24), Pn.y + 43, e.tag2, { fs: 15, w: 600, c: THEME.mut, a: 'end', sys: true });
    const fs = m ? 17 : 18.5, lead = m ? 24 : 26;
    let lin = partir(e.msg, ancho_, { fs, w: 500 }), fsM = fs, leadM = lead;
    if (lin.length > 4) { fsM = fs - 1.5; leadM = lead - 3.5; lin = partir(e.msg, ancho_, { fs: fsM, w: 500 }); }
    lin.forEach((l, i) => T(px, Pn.y + 90 + i * leadM, l, { fs: fsM, w: 500, c: THEME.text }));
    const ly = Math.max(Pn.y + 90 + lin.length * leadM - 6, Pn.y + 90 + 4 * lead - 6 - (lin.length > 4 ? 0 : 0));
    forma(`M${px} ${ly}H${Pn.x + Pn.w - (m ? 18 : 24)}`, { s: THEME.linea, sw: 1.4 });
    e.eq.forEach((q, i) => T(px, ly + 32 + i * 30, q, { fs: m ? 16 : 17, w: 600, c: THEME.text }));
}

// ═════════ GRÁFICAS (siempre visibles, en papel) ═════════
function rango(lo, hi, n = 4) {
    if (hi - lo < 1e-6) hi = lo + 1;
    const bruto = (hi - lo) / n, p = Math.pow(10, Math.floor(Math.log10(bruto)));
    const paso = [1, 2, 2.5, 5, 10].map(k => k * p).find(s => s >= bruto - 1e-9);
    return { y0: Math.floor(lo / paso + 1e-9) * paso, y1: Math.ceil(hi / paso - 1e-9) * paso, dy: paso };
}
const CAPAS_GRAF = new Map();
function capaGrafica(x, y, w, h, clave0, pinta) {
    const pd = pixelDensity(), M = 8, clave = [clave0, w, h, temaActual(), pd, ESC_MOVIL].join('|');
    let c = CAPAS_GRAF.get(x + '|' + y);
    if (!c || c.clave !== clave) {
        const cv = c ? c.cv : document.createElement('canvas');
        cv.width = Math.ceil((w + 2 * M) * pd); cv.height = Math.ceil((h + 2 * M) * pd);
        const ctx = cv.getContext('2d');
        ctx.setTransform(pd, 0, 0, pd, (M - x) * pd, (M - y) * pd);
        CTX_FUERA = ctx;
        try { pinta(); } finally { CTX_FUERA = null; }
        c = { clave, cv }; CAPAS_GRAF.set(x + '|' + y, c);
        if (CAPAS_GRAF.size > 12) CAPAS_GRAF.delete(CAPAS_GRAF.keys().next().value);
    }
    drawingContext.drawImage(c.cv, x - M, y - M, w + 2 * M, h + 2 * M);
}
// o = { tit, ud, ux, t0, t1, dt, y0, y1, dy, series: [{ pts, c, lab, w, disc }], tramos, cursor, puntos }
function grafica(x, y, w, h, o, G) {
    const mv = LAY.movil && !G, L = x + (G ? 64 : 50), Rr = x + w - (G ? 24 : 16), Tp = y + (G ? 62 : mv ? 80 : 52), B = y + h - (G ? 34 : 26);
    const t0 = o.t0 || 0, X = (t) => L + (t - t0) / (o.t1 - t0) * (Rr - L), Y = (v) => B - (v - o.y0) / (o.y1 - o.y0) * (B - Tp);
    const fsE = G ? 15 : 13, fsL = G ? 16 : 14.5;
    const clave = [o.tit, o.ud, t0, o.t1, o.dt, o.y0, o.y1, o.dy, G, o.series.map(s => s.lab + s.c + (s.disc ? 'd' : '')).join(','), !!o.puntos].join('|');
    capaGrafica(x, y, w, h, clave, () => {
        papel(x, y, w, h);
        T(x + (G ? 22 : 16), y + (G ? 30 : 24), o.tit, { fs: G ? 19 : 15, w: 700, c: THEME.paperInk });
        let rej = '';
        const ti = Math.ceil(t0 / o.dt - 1e-9) * o.dt;
        for (let t = ti; t <= o.t1 + 1e-9; t += o.dt) rej += `M${X(t)} ${Tp}V${B}`;
        for (let v = o.y0; v <= o.y1 + 1e-9; v += o.dy) if (Math.abs(v) > 1e-9) rej += `M${L} ${Y(v)}H${Rr}`;
        forma(rej, { s: THEME.paperGrid, sw: 1 });
        if (o.y0 <= 1e-9) forma(`M${L} ${Y(0)}H${Rr}`, { s: THEME.ejePapel, sw: 1.8 });
        for (let t = ti; t <= o.t1 + 1e-9; t += o.dt) if (t < o.t1 - 1e-9) T(X(t), B + (G ? 21 : 17), i18n.num(+t.toFixed(2)), { fs: fsE, a: 'middle', c: THEME.paperInk, sys: true });
        const salto_ = (B - Tp) / Math.round((o.y1 - o.y0) / o.dy) < (G ? 26 : 20) ? 2 : 1;
        for (let v = o.y0; v <= o.y1 + 1e-9; v += o.dy) if (Math.round((v - o.y0) / o.dy) % salto_ === 0) T(L - 7, Y(v) + (G ? 5 : 4), f1(+v.toFixed(3), Math.abs(v - Math.round(v)) < 1e-9 ? 0 : 1), { fs: fsE, a: 'end', c: THEME.paperInk, sys: true });
        T(Rr + 4, B + (G ? 21 : 17), o.ux || 't (s)', { fs: fsE, w: 700, a: 'end', c: THEME.paperInk, sys: true });
        T(L + 2, Tp - (G ? 10 : 8), o.ud, { fs: fsE, w: 600, c: THEME.paperInk, sys: true });
        let lx = Rr - (G ? 50 : mv ? 0 : 34); const yl = Tp - (G ? 14 : mv ? 32 : 12);
        o.series.slice().reverse().forEach(se => {
            const ww = anchoT(se.lab, { fs: fsL, w: 700, sys: true }) + 28; lx -= ww;
            forma(`M${lx} ${yl}h18`, { s: se.c, sw: se.disc ? 2.4 : 4, dash: se.disc ? [5, 4] : null });
            T(lx + 22, yl + fsL * 0.36, se.lab, { fs: fsL, w: 700, c: se.c, sys: true });
        });
            });
    recortar(R(L, Tp - 2, Rr - L, B - Tp + 4, 0), () => {
        (o.tramos || []).forEach(([a, b, col, lab]) => {
            forma(R(X(a), Tp, Math.max(2, X(b) - X(a)), B - Tp, 0), { f: col, op: 0.22 });
            if (lab && X(b) - X(a) > anchoT(lab, { fs: 15, w: 700, sys: true }) + 12) T((X(a) + X(b)) / 2, B - 8, lab, { fs: 15, w: 700, a: 'middle', c: THEME.paperInk, sys: true });
        });
    });
    recortar(R(L - 6, Tp - 8, Rr - L + 12, B - Tp + 16, 0), () => {
        o.series.forEach(se => {
            const p = se.pts; if (!p.length) return;
            const paso = Math.max(1, Math.floor(p.length / 500));
            let d = '';
            for (let i = 0; i < p.length; i += paso) d += (d ? 'L' : 'M') + X(p[i][0]).toFixed(1) + ' ' + Y(p[i][1]).toFixed(1);
            const u = p[p.length - 1]; d += 'L' + X(u[0]).toFixed(1) + ' ' + Y(u[1]).toFixed(1);
            if (!se.disc) forma(d, { s: INK, sw: 7, lj: 'round', op: 0.22 });
            forma(d, { s: se.c, sw: se.w || 3.6, lj: 'round', lc: 'round', dash: se.disc ? [7, 5] : null });
            if (!se.sinPunto) circ_(X(u[0]), Y(u[1]), G ? 7 : 5, { f: se.c, s: INK, sw: 2 });
            if (G && se.etq) etiquetaPapel(Math.min(Rr - 70, Math.max(L + 70, X(u[0]) - 70)), Y(u[1]) - 18, se.etq, se.c, 15);
        });
        (o.puntos || []).forEach(([t, v]) => circ_(X(t), Y(v), G ? 8 : 6.5, { f: THEME.gPunto, s: INK, sw: 2.2 }));
    });
    if (o.cursor != null) forma(`M${X(o.cursor)} ${Tp - 4}V${B}`, { s: THEME.cursor, sw: 2.6 });
}
function etiquetaPapel(x, y, lab, col, fs) {
    const w = anchoT(lab, { fs, w: 700, sys: true }) + 18, h = letraLegible(fs) + 10;
    forma(R(x - w / 2, y - h / 2, w, h, h / 2), { f: THEME.paper, s: col, sw: 2 });
    T(x, y + letraLegible(fs) * 0.36, lab, { fs, w: 700, a: 'middle', c: col, sys: true });
}
// Las dos gráficas propias se dibujan en un marco de 434 × 181 (el del boceto) y se escalan a su hueco
function enMarco(x, y, w, h, pinta) {
    papel(x, y, w, h);
    const s = Math.min(w / 434, h / 181);
    grupo({ x: x + (w - 434 * s) / 2, y: y + (h - 181 * s) / 2, s }, pinta);
}
// Energía que entra y que sale, con su balanza
function balance(x, y, w, h, o) {
    enMarco(x, y, w, h, () => {
        const L = 92, Rr = 374, max = o.sale > 262 ? 420 : 260, bh = 28, X = (v) => L + Math.min(v, max) / max * (Rr - L), fija = { fija: true };
        T(16, 24, i18n.t('Energía que entra y que sale (W/m²)'), { fs: 15, w: 700, c: THEME.paperInk, ...fija });
        [[i18n.t('Entra'), o.entra, CO.VIS, CO.VISp, i18n.t('luz del Sol absorbida'), 46, '#6b5208', 0], [i18n.t('Sale'), o.sale, CO.IR, CO.IRp, i18n.t('infrarrojo al espacio'), 46 + bh + 16, '#5a1a12', o.dec]].forEach(([lab, v, col, tc, sub_, yy, cs, dec]) => {
            T(16, yy + 20, lab, { fs: 16, w: 700, c: THEME.paperInk, ...fija });
            rect_(L + 3, yy + 4, X(v) - L, bh, 7, { f: INK, op: 0.18 });
            rect_(L, yy, X(v) - L, bh, 7, { f: col, s: tc, sw: 2 });
            T(X(v) + 8, yy + 20, f1(v, dec), { fs: 17, w: 700, c: THEME.paperInk, ...fija });
            if (X(v) - L > 190) T(L + 10, yy + 20, sub_, { fs: 15, w: 600, c: cs, sys: true, ...fija });
        });
        forma(`M${X(o.entra)} 40V${46 + 2 * bh + 22}`, { s: THEME.paperInk, sw: 1.6, dash: [4, 4] });
        T(16, 167, o.nota, { fs: 15, w: 700, c: o.col, sys: true, ...fija });
        // si las dos notas se pisan (idiomas largos), la segunda sube una línea
        const pisa = 16 + anchoT(o.nota, { fs: 15, w: 700, sys: true, ...fija }) + 10 > 334 - anchoT(o.nota2, { fs: 15, w: 600, sys: true, ...fija });
        T(334, pisa ? 146 : 167, o.nota2, { fs: 15, w: 600, a: 'end', c: THEME.paperInk, sys: true, ...fija });
        balancita(382, 149, S.bal);
    });
}
// Porcentaje que atraviesa el tubo con cada gas (los que faltan por probar, con «?»)
function barrasPct(x, y, w, h, o) {
    enMarco(x, y, w, h, () => {
        const L = 40, Rr = 420, B = 151, Tp = 44, bw = (Rr - L) / o.items.length, fija = { fija: true };
        T(16, 24, o.tit, { fs: 15, w: 700, c: THEME.paperInk, ...fija });
        for (let v = 0; v <= 100; v += 50) { const yy = B - v / 100 * (B - Tp); forma(`M${L} ${yy}H${Rr}`, { s: v ? THEME.paperGrid : THEME.ejePapel, sw: v ? 1 : 1.8 }); T(L - 6, yy + 5, String(v), { fs: 15, a: 'end', c: THEME.paperInk, sys: true, ...fija }); }
        o.items.forEach(([lab, n, col, act], i) => {
            const bx = L + i * bw + bw * 0.16, ww = bw * 0.68;
            if (n == null) { forma(R(bx, B - 14, ww, 14, 4), { s: '#8aa3b8', sw: 1.5, dash: [4, 3] }); T(bx + ww / 2, B - 20, '?', { fs: 16, w: 700, a: 'middle', c: '#6f8aa1', ...fija }); }
            else {
                const hh = Math.max(n > 0 ? 3 : 0, n / 100 * (B - Tp));
                if (hh > 0) { forma(R(bx + 3, B - hh + 3, ww, hh, 5), { f: INK, op: 0.18 }); forma(R(bx, B - hh, ww, hh, 5), { f: col, s: act ? THEME.paperInk : '#6f8aa1', sw: act ? 3 : 1.5 }); }
                T(bx + ww / 2, B - hh - 5, String(n), { fs: 15, w: 700, a: 'middle', c: THEME.paperInk, ...fija });
            }
            T(bx + ww / 2, B + 19, lab, { fs: 15, w: act ? 700 : 600, a: 'middle', c: THEME.paperInk, sys: true, ...fija });
        });
    });
}
function seriesGraficas() {
    if (S.modo === 'tierra') {
        const N = queda(), teq = tEquilibrio(S.ppm, S.sin), eq = Math.abs(N) < EQ_UMBRAL;
        const t1 = Math.max(100, Math.ceil(S.anio / 20) * 20), t0 = t1 - 100;
        const pts = S.hist.filter(q => q[0] >= t0 - 1); pts.push([S.anio, S.temp]);
        let lo = Math.min(teq, ...pts.map(q => q[1])), hi = Math.max(teq, ...pts.map(q => q[1])), ej;
        if (lo >= 13 && hi <= 18) ej = { y0: 13, y1: 18, dy: 1 };
        else if (lo >= 10 && hi <= 20) ej = { y0: 10, y1: 20, dy: 2 };
        else ej = rango(Math.floor(lo - 0.5), Math.ceil(hi + 0.5), 5);
        const dec = Math.abs(N) < 9.95 ? 1 : 0, fuera = f1(Math.abs(N), Math.abs(N) < 9.95 ? 1 : 0);
        return {
            g1: { tipo: 'balance', tit: i18n.t('Energía que entra y que sale (W/m²)'), entra: DATOS.absorbida, sale: eq ? DATOS.absorbida : DATOS.absorbida - N, dec: eq ? 0 : dec,
                nota: eq ? i18n.t('Entra = sale: equilibrio') : N > 0 ? i18n.t('Sale menos: se calienta') : i18n.t('Sale más: se enfría'),
                col: eq ? '#1b6e3c' : N > 0 ? '#a5281b' : '#1a5f99',
                nota2: eq ? i18n.t('a {t} °C', { t: f1(S.temp, 1) }) : N > 0 ? i18n.t('se queda {n} W/m²', { n: fuera }) : i18n.t('pierde {n} W/m²', { n: fuera }) },
            g2: { tipo: 'l', tit: i18n.t('Temperatura media de la superficie'), ud: 'T (°C)', ux: i18n.t('años'), t0, t1, dt: 20, ...ej, cursor: S.anio,
                tramos: eq && S.anio - S.eqDesde > 0.5 ? [[Math.max(t0, S.eqDesde), S.anio, '#ffd84a', i18n.t('estable')]] : [],
                series: [{ pts: [[t0, teq], [t1, teq]], c: THEME.gEq, lab: i18n.t('equilibrio (aprox.)'), disc: true, w: 2.4, sinPunto: true }, { pts, c: THEME.gT, lab: i18n.t('medida'), etq: 'T = ' + f1(S.temp, 1) + ' °C' }] },
        };
    }
    const G_ = GASES[S.gas], clave = S.gas + S.luz, pmax = S.gasVisto === S.gas ? (S.pmax[clave] || 0) : 0, pts = [];
    for (let p = 0; p <= pmax + 1e-9; p += 0.01) pts.push([p, pasaTubo(S.gas, S.luz, p)]);
    if (!pts.length) pts.push([0, 100]);
    const min = Math.min(...pts.map(q => q[1])), ej = min >= 91 ? { y0: 90, y1: 100, dy: 2 } : min >= 72 ? { y0: 70, y1: 100, dy: 10 } : { y0: 0, y1: 100, dy: 25 };
    const quien = S.gas === 'vapor' ? i18n.t('aire húmedo') : S.gas === 'aire' ? i18n.t('aire') : S.gas === 'ozono' ? i18n.t('oxígeno con ozono') : S.gas === 'metano' ? i18n.t('metano') : G_.f;
    return {
        g1: { tipo: 'pct', tit: i18n.t({ ir: 'Infrarrojo que atraviesa el tubo (%)', vis: 'Luz visible que atraviesa el tubo (%)', uv: 'Ultravioleta que atraviesa el tubo (%)' }[S.luz]),
            items: ORDEN_GASES.map(k => [i18n.t(GASES[k].f), S.medido[S.luz][k], GASES[k].col, k === S.gas]) },
        g2: { tipo: 'l', tit: i18n.t('Con más {g} en el tubo', { g: quien }), ud: i18n.t('pasa (%)'), ux: i18n.t('gas (atm)'), t1: 1, dt: 0.5,   // marcas cada 0,5: con la letra a 15 px reales «0,75» chocaba con «gas (atm)»
            ...ej, cursor: S.gasVisto === S.gas ? S.p : 0,
            series: [{ pts, c: THEME.gT, lab: i18n.t('medida'), etq: Math.round(pasaAhora()) + ' %' }] },
    };
}
function pintarGrafica(z, o, G) { if (o.tipo === 'balance') balance(z.x, z.y, z.w, z.h, o); else if (o.tipo === 'pct') barrasPct(z.x, z.y, z.w, z.h, o); else grafica(z.x, z.y, z.w, z.h, o, G); }
function zonasGraficas() {
    const G = LAY.graf, gap = 12, h = (G.h - gap) / 2;
    return { g1: { x: G.x, y: G.y, w: G.w, h }, g2: { x: G.x, y: G.y + h + gap, w: G.w, h } };
}
function dibujarGraficas() {
    const g = seriesGraficas(), Z = zonasGraficas(), m = LAY.movil;
    if (m && S.zoom) { pintarGrafica(LAY.graf, g[S.zoom], true); return; }
    pintarGrafica(Z.g1, g.g1); pintarGrafica(Z.g2, g.g2);
    if (S.zoom && !m) {
        forma(`M0 ${SH}V24Q0 0 24 0H${SW - 24}Q${SW} 0 ${SW} 24V${SH}Z`, { f: THEME.panelBg });
        pintarGrafica({ x: 18, y: 18, w: SW - 36, h: SH - 36 }, g[S.zoom], true);
    }
}
function colocarZoom() {
    if (!LAY) return;
    const Z = zonasGraficas(), m = LAY.movil;
    ['g1', 'g2'].forEach(k => {
        const b = $('zoom-' + k); if (!b) return;
        const z = m && S.zoom === k ? Z.g1 : Z[k];
        colocarSobreLienzo(b, { x: z.x + z.w - 40, y: z.y + 8, w: 28 }, CV_W, CV_H);
        b.hidden = !!(m && S.zoom && S.zoom !== k);
        b.setAttribute('aria-pressed', String(S.zoom === k));
        b.textContent = S.zoom === k && m ? '✕' : '⤢';
    });
    const c = $('zoom-cerrar');
    colocarSobreLienzo(c, { x: SW - 18 - 40, y: 26, w: 32 }, CV_W, CV_H);
    c.hidden = m || !S.zoom;
}
function ampliar(k) {
    S.zoom = S.zoom === k ? null : k;
    colocarZoom();
    const g = seriesGraficas();
    anunciar({ tag: 'zoom-' + S.zoom + '-' + Date.now(), txt: S.zoom ? i18n.t('{g}, ampliada. Esc para volver.', { g: g[k].tit }) : i18n.t('Gráfica de nuevo en su sitio.') });
}


// ═════════ BUCLE ═════════
function setup() {
    if (document.fonts) { document.fonts.load('600 16px Fredoka'); document.fonts.load('700 16px Fredoka'); }
    calcularEscena();
    pixelDensity(1);
    const cv = createCanvas(CV_W, CV_H);
    cv.parent('canvas-container');
    cv.elt.setAttribute('role', 'img');
    cv.elt.setAttribute('aria-label', i18n.t('Escena: el borde de la Tierra visto desde la órbita, con el Sol arriba a la izquierda. La luz visible del Sol llega al suelo; el suelo emite infrarrojo y las moléculas de CO₂ y de vapor de agua lo absorben y lo vuelven a emitir. En el otro modo, un foco, un tubo con un gas y un detector que mide cuánta luz llega. A la derecha, el panel de estado y dos gráficas. Los cambios importantes se leen en voz alta.'));
    frameRate(60);
    iniciarSelectorTema();
    nuevaTierra(); nuevoTubo();
    iniciarEventos();
    cambiarModo('tierra', true);
    fitCanvas();
    aplicarUrl();
    document.addEventListener('visibilitychange', () => { if (document.hidden) noLoop(); else loop(); });
    if (window.ResizeObserver) new ResizeObserver(colocarSello).observe($('escena'));
    window.addEventListener('resize', colocarSello);
    setTimeout(colocarSello, 50);
}
function draw() {
    actualizarTema(TEMA_PROPIO);
    vigilarRendimiento();
    clear();
    avanzar();
    const m = LAY.movil, E1 = LAY.esc, tierra_ = S.modo === 'tierra';
    tarjetaE(E1.x, E1.y, E1.w, E1.h, m ? 22 : 24);
    if (!m) {
        if (!S.zoom) {
            recortar(`M0 24A24 24 0 0 1 24 0H${SW - 24}A24 24 0 0 1 ${SW} 24V${SH}H0Z`, () => {
                KT = 1;
                if (tierra_) { dibujarMundoTierra(false); hudTierra(false); } else { dibujarMundoTubo(false); hudTubo(false); }
            });
        }
        forma(`M0 ${SH}H${SW}`, { s: THEME.cardEdge, sw: 1.5 });
    } else {
        recortar(R(0, 0, LAY.mundo.w, LAY.mundo.h, 22), () => {
            grupo({ s: MOV.s }, () => { KT = 1; if (tierra_) dibujarMundoTierra(true); else dibujarMundoTubo(true); });
            if (tierra_) hudTierra(true); else hudTubo(true);
        });
        tarjetaE(LAY.mandos.x, LAY.mandos.y, LAY.mandos.w, LAY.mandos.h, 22);
    }
    dibujarPanel();
    dibujarGraficas();
    refrescarBotones();
}

// ═════════ INTERFAZ ═════════
function marcar(sel, activo, attr = 'aria-checked') { document.querySelectorAll(sel).forEach(b => b.setAttribute(attr, String(activo(b)))); }
function refrescarBotones() {                              // lo que depende de cómo va la simulación
    const eq = $('btn-equilibrio'), dis = S.eq;
    if (eq.disabled !== dis) eq.disabled = dis;
    if (eq.classList.contains('activo') !== S.rapido) eq.classList.toggle('activo', S.rapido);
}
function actualizarUI() {
    const b = document.body.classList;
    ['tierra', 'tubo'].forEach(k => b.toggle('modo-' + k, k === S.modo));
    marcar('[data-modo]', x => x.dataset.modo === S.modo, 'aria-selected');
    marcar('[data-gas]', x => x.dataset.gas === S.gas);
    marcar('[data-luz]', x => x.dataset.luz === S.luz);
    $('sw-modelo').setAttribute('aria-checked', String(S.modelo));
    $('sw-uv').setAttribute('aria-checked', String(S.uv));
    const sl = $('sl-co2');
    sl.value = String(S.sin ? PPM_MIN : S.ppm); sl.classList.toggle('sin-gases', S.sin);
    $('val-co2').textContent = S.sin ? i18n.t('sin gases') : S.ppm + ' ppm';
    sl.setAttribute('aria-valuetext', S.sin ? i18n.t('sin gases de efecto invernadero') : S.ppm + ' ppm');
    marcar('[data-ej]', x => x.dataset.ej === (S.sin ? 'sin' : String(S.ppm)), 'aria-pressed');
    const bf = $('btn-foton'); bf.setAttribute('aria-pressed', String(!!S.sigue)); bf.textContent = i18n.t(S.sigue ? 'Siguiendo un fotón' : 'Seguir un fotón');
    $('sl-cant').value = String(Math.round(S.cant * 100));
    $('val-cant').textContent = f1(S.cant, S.cant * 20 % 2 ? 2 : 1) + ' atm';
    $('sl-cant').setAttribute('aria-valuetext', S.cant <= 0 ? i18n.t('vacío') : f1(S.cant, 2) + ' atm');
    $('btn-vaciar').textContent = i18n.t(S.cant <= 0 ? 'Llenar el tubo' : 'Vaciar el tubo');
    $('nota-luz').textContent = i18n.t({ ir: 'la que emite cualquier cosa caliente', vis: 'la que ven nuestros ojos', uv: 'la que quema la piel: una lámpara UV-C' }[S.luz]);
    ['sl-co2', 'sl-cant'].forEach(id => pintarRelleno($(id)));
    escribirFrase();
}
function escribirFrase() {
    let a, c;
    if (S.modo === 'tierra') {
        a = S.sin ? 'Sin gases de efecto invernadero.' : S.ppm === DATOS.ppm1750 ? 'Como en 1750, antes de la industria: 280 ppm.' : S.ppm === 2 * DATOS.ppm1750 ? 'El doble de CO₂ que en 1750: 560 ppm.' : 'Sube o baja el CO₂ y mira qué le pasa al infrarrojo.';
        c = S.sigue ? i18n.t('pulsa ⏭ para avanzar un paso') : S.sin ? i18n.t('ni CO₂, ni vapor de agua, ni metano') : S.ppm === DATOS.ppmHoy ? i18n.t('hoy, 1 de cada {n} moléculas del aire es CO₂', { n: Math.round(1e6 / S.ppm / 100) * 100 }) : i18n.t('1 de cada {n} moléculas del aire es CO₂', { n: Math.round(1e6 / S.ppm / 10) * 10 });
        a = i18n.t(a);
    } else {
        const t = { n2: ['nitrógeno puro en un tubo de 1 m', 'el 78 % del aire'], o2: ['oxígeno puro en un tubo de 1 m', 'el 21 % del aire'], aire: ['aire seco en un tubo de 1 m', '99 % N₂ y O₂, y una pizca de CO₂'],
            co2: ['CO₂ puro en un tubo de 1 m', 'en el aire solo hay 430 ppm'], vapor: ['aire húmedo en un tubo de 1 m', 'con un 3 % de vapor de agua'], metano: ['metano puro en un tubo de 1 m', 'en el aire hay menos de 2 ppm'],
            ozono: ['oxígeno con una pizca de ozono', 'un 0,05 %, en un tubo de 1 m'] }[S.gas];
        a = i18n.t(t[0]); c = i18n.t(t[1]);
    }
    $('frase').innerHTML = `<strong>${a}</strong><br><em>${c}</em>`;
}
function cambiarModo(m, forzar) {
    if (m === S.modo && !forzar) return;
    if (S.sigue) { S.sigue = null; }
    if (TIEMPO.pausa && TIEMPO.ui) TIEMPO.ui.pausar(false);
    S.modo = m; S.zoom = null; S.selloK = ''; S.rapido = false;
    actualizarUI();
    rehacerComposicion();
    colocarSello();
}
function rehacerComposicion() {
    calcularEscena();
    if (typeof resizeCanvas === 'function' && document.querySelector('#canvas-container canvas')) resizeCanvas(CV_W, CV_H);
    fitCanvas();
}
function interruptor(id, fn) { $(id).addEventListener('click', () => { fn(); actualizarUI(); }); }
function iniciarEventos() {
    document.querySelectorAll('[data-modo]').forEach(b => b.addEventListener('click', () => cambiarModo(b.dataset.modo)));
    document.querySelectorAll('[data-gas]').forEach(b => b.addEventListener('click', () => fijarGas(b.dataset.gas)));
    document.querySelectorAll('[data-luz]').forEach(b => b.addEventListener('click', () => fijarLuz(b.dataset.luz)));
    document.querySelectorAll('[data-ej]').forEach(b => b.addEventListener('click', () => { if (b.dataset.ej === 'sin') fijarCO2(S.ppm, true, true); else fijarCO2(+b.dataset.ej, false, true); }));
    $('sl-co2').addEventListener('input', (e) => fijarCO2(+e.target.value, false, true));
    $('sl-cant').addEventListener('input', (e) => fijarCantidad(+e.target.value / 100));
    $('btn-vaciar').addEventListener('click', () => fijarCantidad(S.cant <= 0 ? 1 : 0));
    $('btn-foton').addEventListener('click', () => alternarFoton());
    $('btn-equilibrio').addEventListener('click', irAlEquilibrio);
    interruptor('sw-modelo', () => { S.modelo = !S.modelo; });
    interruptor('sw-uv', () => { S.uv = !S.uv; S.uvT = S.treal; anunciar({ tag: 'uv-' + Date.now(), txt: i18n.t(S.uv ? 'Luz ultravioleta y capa de ozono, a la vista. El ozono absorbe el ultravioleta.' : 'Luz ultravioleta y ozono, ocultos.') }); });
    $('btn-reiniciar').addEventListener('click', reiniciar);
    $('check-pantalla').addEventListener('change', (e) => {
        try {
            if (e.target.checked && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
            else if (!e.target.checked && document.fullscreenElement) document.exitFullscreen();
        } catch (err) { /* nada */ }
    });
    ['g1', 'g2'].forEach(k => $('zoom-' + k).addEventListener('click', () => ampliar(k)));
    $('zoom-cerrar').addEventListener('click', () => { if (S.zoom) ampliar(S.zoom); });
    iniciarPopover('btn-ayuda', 'panel-ayuda');
    document.querySelectorAll('[data-reenvia]').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); $(b.dataset.reenvia).click(); }));
    iniciarTransporte({ hueco: '#transporte', ritmos: [1, 0.5, 0.25], alCambiar: () => { if (!TIEMPO.pausa && S.sigue && S.sigue.u >= 1) S.sigue.espera = 0.5; } });
    iniciarEnlaceClase({ ruta: 'efecto-invernadero', parametros: parametrosClase, nota: notaClase });
    ayudaTeclado('panel-ayuda', [i18n.t('← →: subir o bajar el CO₂ (o la cantidad de gas, en el tubo)'), i18n.t('F: seguir un fotón · E: ir al equilibrio'), i18n.t('V: vaciar o llenar el tubo')]);
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || focoEscribe(e)) return;
        if (e.key === 'Escape' && S.zoom && !document.querySelector('.panel-flotante:not([hidden]), .panel-retos:not([hidden])')) { ampliar(S.zoom); return; }
        if (!e.target.closest || e.target.closest('input, select, textarea, [role="radiogroup"], [role="tablist"]')) return;
        const k = e.key.toLowerCase(), flecha_ = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (flecha_ && !e.target.closest('button')) {
            e.preventDefault();
            if (S.modo === 'tierra') fijarCO2((S.sin ? PPM_MIN : S.ppm) + flecha_ * 10, false, true); else fijarCantidad(S.cant + flecha_ * 0.05);
        }
        else if (k === 'f' && S.modo === 'tierra') alternarFoton();
        else if (k === 'e' && S.modo === 'tierra') irAlEquilibrio();
        else if (k === 'v' && S.modo === 'tubo') fijarCantidad(S.cant <= 0 ? 1 : 0);
        else if (k === 'r') reiniciar();
    });
    document.querySelectorAll('.carril[role="radiogroup"], .carril[role="tablist"]').forEach(grupo_ => {
        if (grupo_.closest('.transporte')) return;
        grupo_.addEventListener('keydown', (e) => {
            const paso = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
            if (!paso) return;
            const bs = [...grupo_.querySelectorAll('.carril-btn')].filter(x => x.offsetParent), i = bs.indexOf(document.activeElement);
            if (i < 0) return;
            e.preventDefault(); const b = bs[(i + paso + bs.length) % bs.length]; b.focus(); b.click();
        });
    });
    if (window.ResizeObserver) { const ro = new ResizeObserver(() => { fitCanvas(); colocarSello(); }); document.querySelectorAll('.barra-sup, .barra-sus').forEach(n => ro.observe(n)); }
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) $('check-pantalla').checked = false; setTimeout(() => { fitCanvas(); colocarSello(); }, 100); });
    document.querySelectorAll('.theme-opt').forEach(b => b.addEventListener('click', () => { try { localStorage.setItem('sim-efecto-invernadero-tema', b.dataset.theme); } catch (e) { /* nada */ } }));
    const t = temaActual(), clave = { pizarra: 'dark', dia: 'light', marca: 'marca', contraste: 'contrast' }[t];
    document.querySelectorAll('.theme-opt').forEach(b => b.classList.toggle('active', b.dataset.theme === clave));
}

// ═════════ ENLACE PARA CLASE Y DIRECCIÓN CON AJUSTES ═════════
function parametrosClase(p) {
    if (S.modo === 'tubo') {
        p.set('modo', 'tubo');
        if (S.gas !== 'co2') p.set('gas', S.gas);
        if (S.luz !== 'ir') p.set('luz', { vis: 'visible', uv: 'uv' }[S.luz]);
        if (S.cant < 1) p.set('cantidad', String(S.cant).replace('.', ','));
    } else {
        if (S.sin) p.set('co2', 'sin'); else if (S.ppm !== DATOS.ppmHoy) p.set('co2', String(S.ppm));
        if (S.uv) p.set('uv', '1');
        if (!S.modelo) p.set('modelo', '0');
    }
}
function notaClase(partes) {
    if (S.modo === 'tubo') partes.push(i18n.t('«El experimento del tubo» con {g} y luz {l}', { g: i18n.t(GASES[S.gas].nombre), l: i18n.t({ ir: 'infrarroja', vis: 'visible', uv: 'ultravioleta' }[S.luz]) }));
    else partes.push(S.sin ? i18n.t('«La Tierra y el Sol» sin gases de efecto invernadero') : i18n.t('«La Tierra y el Sol» con {c} ppm de CO₂', { c: S.ppm }));
}
function aplicarUrl() {
    const si = (v) => ['1', 'si', 'sí', 'true'].includes(v);
    const sw = (id, campo) => (v) => { if (si(v) !== S[campo]) $(id).click(); };
    aplicarParametrosUrl({
        tema:     (v) => { const k = { simulaciencia: 'marca', marca: 'marca', claro: 'light', oscuro: 'dark', contraste: 'contrast' }[v]; const b = k && document.querySelector(`.theme-opt[data-theme="${k}"]`); if (b) b.click(); },
        modo:     (v) => { const k = { tierra: 'tierra', sol: 'tierra', tubo: 'tubo', experimento: 'tubo', tyndall: 'tubo' }[v]; if (k) cambiarModo(k); },
        co2:      (v) => { if (['sin', '0', 'no'].includes(v)) fijarCO2(S.ppm, true); else { const n = parseFloat(v.replace(',', '.')); if (isFinite(n)) fijarCO2(n, false); } },
        uv:       sw('sw-uv', 'uv'),
        modelo:   sw('sw-modelo', 'modelo'),
        gas:      (v) => { const k = { n2: 'n2', nitrogeno: 'n2', o2: 'o2', oxigeno: 'o2', aire: 'aire', co2: 'co2', vapor: 'vapor', agua: 'vapor', metano: 'metano', ch4: 'metano', ozono: 'ozono', o3: 'ozono' }[v]; if (k) { S.gas = k; S.gasVisto = k; crearGasTubo(); actualizarUI(); } },
        luz:      (v) => { const k = { ir: 'ir', infrarroja: 'ir', infrarrojo: 'ir', visible: 'vis', vis: 'vis', uv: 'uv', ultravioleta: 'uv' }[v]; if (k) fijarLuz(k); },
        cantidad: (v) => { const n = parseFloat(v.replace(',', '.')); if (isFinite(n)) { fijarCantidad(n); S.p = Math.min(S.p, S.cant); } },
        foton:    (v) => { if (si(v)) alternarFoton(true); },
        pausa:    TIEMPO.ui.urlParam.pausa,
        retos:    (v) => { if (si(v)) abrirRetos(); },
    });
}

// ═════════ SELLO simulaciencia.es ═════════
function colocarSello() {
    const a = document.querySelector('.sc-sello'), esc = $('escena');
    if (!a || !esc) return;
    const panel = a.offsetParent || esc.parentElement;
    const re = esc.getBoundingClientRect(), rp = panel.getBoundingClientRect();
    const libre = rp.right - re.right, alto = a.offsetHeight || 22, largo = a.offsetWidth || 130;
    if (!esMovil() && libre >= alto + 12) {
        a.classList.add('sc-vertical');
        const cx = re.right - rp.left + Math.min(libre / 2, 8 + alto / 2);
        const cy = re.top - rp.top + re.height * 0.62;
        Object.assign(a.style, { left: (cx - largo / 2) + 'px', top: (cy - alto / 2) + 'px', right: 'auto', bottom: 'auto', transform: 'rotate(-90deg)' });
    } else {
        a.classList.remove('sc-vertical');
        ['left', 'top', 'right', 'bottom', 'transform'].forEach(k => { a.style[k] = ''; });
    }
}

// ── Móvil girado (escena-comun v1.6) ─────────────────────────────
// Lo principal, entero y grande; lo demás, en pestañas (rectángulos en unidades del lienzo de escritorio)
window.LETRA_APAISADO = true;
const MANDOS_LADO = ['mandos-tierra', 'mandos-tubo'];   // en el móvil girado, los mandos de debajo de la escena van a la columna izquierda
window.VISTAS_APAISADO = [
    { nombre: 'Experimento', x: 0, y: 0, w: 884, h: 540, mandos: MANDOS_LADO },
    { nombre: 'Explicación', x: 888, y: 0, w: 442, h: 298, mandos: MANDOS_LADO },
    { nombre: 'Gráficas', x: 888, y: 298, w: 442, h: 382, mandos: MANDOS_LADO },
];
