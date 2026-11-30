"use client";

import { useRef } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { CHART_DURATION, CHART_EASE } from "./chart-utils";

/**
 * Dispara a animação de entrada uma única vez, quando o gráfico aparece na tela.
 * Com `prefers-reduced-motion`, ativa de imediato e sem duração (estado final).
 */
export function useChartReveal<T extends HTMLElement = HTMLDivElement>() {
    const ref = useRef<T>(null);
    const inView = useInView(ref, { once: true, margin: "0px 0px -8% 0px" });
    const reduced = !!useReducedMotion();
    const active = inView || reduced;

    const transition = (delay = 0) =>
        reduced ? { duration: 0 } : { duration: CHART_DURATION, ease: CHART_EASE, delay };

    return { ref, active, reduced, transition };
}
