// ═══════════════════════════════════════════════════════════════════
//  FÍSICA DE «EFECTO INVERNADERO»
//  Todos los datos del mundo real están aquí, en DATOS, con su fuente.
//  Dos modelos sencillos y honrados:
//   1. La Tierra: balance de energía de una sola capa (entra − sale) con
//      la sensibilidad climática del IPCC.
//   2. El tubo: cuánta luz atraviesa 1 m de gas, con un modelo de bandas
//      anchas (Edwards) para el infrarrojo y la ley de Beer-Lambert para
//      el visible y el ultravioleta.
// ═══════════════════════════════════════════════════════════════════
const DATOS = {
    ppmHoy: 430,          // CO₂ en el aire, media anual de 2026 redondeada (NOAA GML, Mauna Loa: ≈ 429 ppm)
    ppm1750: 280,         // antes de la industria (IPCC AR6: 278 ppm)
    T1750: 14.0,          // °C, temperatura media de la superficie con 280 ppm (aprox.)
    sensibilidad: 3.0,    // °C por cada vez que se dobla el CO₂ (IPCC AR6: mejor estimación 3; probable 2,5-4)
    forzamiento2x: 3.7,   // W/m² al doblar el CO₂ (IPCC: 3,7-3,9)
    desequilibrio: 1.0,   // W/m² que hoy se quedan en la Tierra (CERES e IPCC AR6: entre 0,8 y 1,3)
    constanteSolar: 1361, // W/m² (NASA)
    albedo: 0.30,         // parte de la luz del Sol que la Tierra refleja
    absorbida: 240,       // W/m² = 1361 / 4 · (1 − 0,30), redondeado
    sigma: 5.670e-8,      // W/(m²·K⁴), constante de Stefan-Boltzmann
    tau: 20,              // años: lo que tarda en responder el océano superficial en este modelo
    fuente: 'IPCC AR6 (2021), NOAA GML (Mauna Loa) y NASA CERES',
};
const PPM_MIN = 150, PPM_MAX = 1000;
const LAMBDA = DATOS.forzamiento2x / DATOS.sensibilidad;        // W/(m²·°C): lo que sale de más por cada grado
const T_SIN_GASES = Math.pow(DATOS.absorbida / DATOS.sigma, 0.25) - 273.15;   // −18 °C

// Temperatura de equilibrio (°C) con c ppm de CO₂ (sin = sin ningún gas de efecto invernadero)
function tEquilibrio(c, sin) { return sin ? T_SIN_GASES : DATOS.T1750 + DATOS.sensibilidad * Math.log2(c / DATOS.ppm1750); }
// Lo que se queda (W/m²): entra − sale. Positivo: la Tierra se calienta.
function seQueda(T, c, sin) {
    if (sin) return DATOS.absorbida - DATOS.sigma * Math.pow(T + 273.15, 4);     // sin gases: el suelo emite directo al espacio
    return LAMBDA * (tEquilibrio(c) - T);
}
// Un paso de tiempo de dt años
function pasoClima(T, c, sin, dt) {
    const C = LAMBDA * DATOS.tau;                                   // capacidad térmica (W·año/(m²·°C))
    let n = Math.max(1, Math.ceil(dt / 0.25)); const h = dt / n;
    while (n--) T += seQueda(T, c, sin) / C * h;
    return T;
}
const T_HOY = tEquilibrio(DATOS.ppmHoy) - DATOS.desequilibrio / LAMBDA;      // hoy: 430 ppm y 1 W/m² de desequilibrio

// Probabilidad de que una molécula absorba un paquete de infrarrojo en una subida (solo para el dibujo)
function pAbsorbe(c, sin) { return sin ? 0 : Math.max(0.3, Math.min(0.78, 0.45 + 0.13 * Math.log2(c / DATOS.ppm1750))); }
const nCO2Dibujo = (c, sin) => sin ? 0 : Math.round(c / 16.5);

// ═════════ EL TUBO ═════════
// Infrarrojo: foco a 100 °C (cuerpo negro), tubo de 1 m, gas a 22 °C.
// Cada banda: [centro (cm⁻¹), α (cm⁻¹ por g/m²), ω (cm⁻¹), β a 1 atm, n]
// Parámetros de bandas anchas de Edwards (1976) llevados a 295 K. Son valores
// orientativos: un espectrómetro real daría algún punto arriba o abajo.
const T_FOCO = 373.15;
const GASES = {
    n2:     { f: 'N₂', nombre: 'nitrógeno', col: '#4f86e8', X1: 0, b: 1, x: 1, bandas: [] },
    o2:     { f: 'O₂', nombre: 'oxígeno', col: '#e2574c', X1: 0, b: 1, x: 1, bandas: [], uv: 1e-24, N1: 2.48e21 },
    aire:   { f: 'Aire', nombre: 'aire', col: '#9fb3c4', X1: 1818 * DATOS.ppmHoy * 1e-6, b: 1.3, x: DATOS.ppmHoy * 1e-6,
              bandas: [[667, 19, 21.8, 0.075, 0.7], [2349, 110, 19.2, 0.155, 0.8]] },
    co2:    { f: 'CO₂', nombre: 'dióxido de carbono', col: '#5b6670', X1: 1818, b: 1.3, x: 1,
              bandas: [[667, 19, 21.8, 0.075, 0.7], [2349, 110, 19.2, 0.155, 0.8], [960, 0.00135, 21, 0.05, 0.8], [1060, 0.00135, 21, 0.05, 0.8], [3660, 4, 40.3, 0.085, 0.65]] },
    vapor:  { f: 'Vapor', nombre: 'vapor de agua', col: '#7cc4ff', X1: 23, b: 5, x: 0.031,     // aire saturado a 25 °C: 3 % de vapor
              bandas: [[1600, 41.2, 96.8, 0.066, 1], [250, 19, 69, 0.25, 1], [3760, 25, 103, 0.08, 1]] },
    metano: { f: 'Metano', nombre: 'metano', col: '#b6e07a', X1: 663, b: 1.3, x: 1,
              bandas: [[1306, 28, 36.1, 0.05, 0.8], [3020, 46, 96, 0.04, 0.8]] },
    ozono:  { f: 'Ozono', nombre: 'ozono', col: '#c3a3ff', X1: 0.99, b: 1, x: 5e-4,            // oxígeno con un 0,05 % de ozono
              bandas: [[1042, 17.6, 30, 0.1, 1], [701, 0.81, 30, 0.1, 1]], uv: 1.1e-17, vis: 2.5e-21, N1: 1.24e18 },
};
const ORDEN_GASES = ['n2', 'o2', 'aire', 'co2', 'vapor', 'metano', 'ozono'];
// Parte de la emisión de un cuerpo negro a T (K) por cada cm⁻¹ alrededor de nu
function pesoPlanck(nu, T) {
    const k = 1.4388 / T, x = k * nu;
    return 15 / Math.pow(Math.PI, 4) * x * x * x / (Math.exp(x) - 1) * k;
}
// Anchura absorbida de una banda (cm⁻¹): las cuatro regiones del modelo exponencial de Edwards
function anchuraBanda([, alfa, omega, beta1, n], X, Pe) {
    const tau = alfa * X / omega, beta = beta1 * Math.pow(Pe, n);
    let A;
    if (beta > 1) A = tau <= 1 ? tau : Math.log(tau) + 1;
    else if (tau <= beta) A = tau;
    else if (tau <= 1 / beta) A = 2 * Math.sqrt(tau * beta) - beta;
    else A = Math.log(tau * beta) + 2 - beta;
    return omega * A;
}
// Porcentaje de la luz del foco que atraviesa el tubo. p: cantidad de gas (0 a 1 atm)
function pasaTubo(gas, luz, p) {
    const g = GASES[gas];
    if (p <= 0) return 100;
    if (luz !== 'ir') {                                       // Beer-Lambert: e^(−σ·N)
        const s = luz === 'uv' ? g.uv : g.vis;
        return s ? 100 * Math.exp(-s * g.N1 * p) : 100;
    }
    const Pe = p * (1 + (g.b - 1) * g.x);
    let abs = 0;
    g.bandas.forEach(b => { abs += pesoPlanck(b[0], T_FOCO) * anchuraBanda(b, g.X1 * p, Pe); });
    return 100 * Math.max(0, 1 - abs);
}
if (typeof module !== 'undefined') module.exports = { DATOS, GASES, ORDEN_GASES, pasaTubo, tEquilibrio, T_HOY, T_SIN_GASES, LAMBDA, seQueda, pasoClima };
