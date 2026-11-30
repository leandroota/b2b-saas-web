/** Curva de entrada compartilhada por todos os gráficos (ease-out longo). */
export const CHART_EASE = [0.22, 1, 0.36, 1] as const;
export const CHART_DURATION = 1.2;
export const CHART_STAGGER = 0.12;

export function polar(cx: number, cy: number, r: number, angleDeg: number) {
    const a = ((angleDeg - 90) * Math.PI) / 180; // 0° = topo, sentido horário
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

/** Arco SVG de `from` a `to` (graus, 0 = topo, horário). */
export function arcPath(cx: number, cy: number, r: number, from: number, to: number) {
    const start = polar(cx, cy, r, from);
    const end = polar(cx, cy, r, to);
    const large = Math.abs(to - from) > 180 ? 1 : 0;
    return `M ${start.x.toFixed(3)} ${start.y.toFixed(3)} A ${r} ${r} 0 ${large} 1 ${end.x.toFixed(3)} ${end.y.toFixed(3)}`;
}

export interface Pt { x: number; y: number }

/** Curva suave monotônica (Fritsch–Carlson): sem "overshoot" entre pontos. */
export function smoothPath(pts: Pt[]): string {
    const n = pts.length;
    if (n === 0) return "";
    if (n === 1) return `M ${pts[0].x} ${pts[0].y}`;
    const dx: number[] = [];
    const slope: number[] = [];
    for (let i = 0; i < n - 1; i++) {
        dx.push(pts[i + 1].x - pts[i].x);
        slope.push((pts[i + 1].y - pts[i].y) / dx[i]);
    }
    const m: number[] = [slope[0]];
    for (let i = 1; i < n - 1; i++) {
        m.push(slope[i - 1] * slope[i] <= 0 ? 0 : (slope[i - 1] + slope[i]) / 2);
    }
    m.push(slope[n - 2]);
    for (let i = 0; i < n - 1; i++) {
        if (slope[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
        const a = m[i] / slope[i];
        const b = m[i + 1] / slope[i];
        const s = a * a + b * b;
        if (s > 9) {
            const t = 3 / Math.sqrt(s);
            m[i] = t * a * slope[i];
            m[i + 1] = t * b * slope[i];
        }
    }
    let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
    for (let i = 0; i < n - 1; i++) {
        const h = dx[i] / 3;
        d += ` C ${(pts[i].x + h).toFixed(2)} ${(pts[i].y + m[i] * h).toFixed(2)}, ${(pts[i + 1].x - h).toFixed(2)} ${(pts[i + 1].y - m[i + 1] * h).toFixed(2)}, ${pts[i + 1].x.toFixed(2)} ${pts[i + 1].y.toFixed(2)}`;
    }
    return d;
}

export const pct = (ratio: number) => Math.round(ratio * 100);

/** Número de destaque: gradiente sutil, dígitos tabulares, apertado. */
export const HERO_NUMBER =
    "inline-block py-[0.1em] font-mono font-bold leading-none tracking-[-0.06em] tabular-nums bg-gradient-to-b from-foreground to-foreground/70 bg-clip-text text-transparent";
export const HERO_UNIT = "ml-0.5 align-top text-[0.42em] font-semibold tracking-normal";
