"use client";

import { useEffect, useRef, useState } from "react";
import { animate } from "framer-motion";
import { CHART_DURATION, CHART_EASE } from "./chart-utils";

interface CountUpProps {
    value: number;
    /** Só começa a contar quando true (gráfico visível) */
    active: boolean;
    reduced?: boolean;
    delay?: number;
    className?: string;
    suffix?: string;
    /** Classe do sufixo (ex.: "%" menor e mais leve que o número) */
    suffixClassName?: string;
}

/** Número que conta de 0 até o valor, uma vez, com ease-out. Acompanha mudanças do valor. */
export function CountUp({ value, active, reduced = false, delay = 0, className, suffix = "", suffixClassName }: CountUpProps) {
    const [shown, setShown] = useState(0);
    const current = useRef(0);

    useEffect(() => {
        if (!active || reduced) return;
        const controls = animate(current.current, value, {
            duration: CHART_DURATION,
            ease: CHART_EASE,
            delay,
            onUpdate: (v) => { current.current = v; setShown(v); },
        });
        return () => controls.stop();
    }, [value, active, reduced, delay]);

    const display = reduced ? value : shown;
    return (
        <span className={className}>
            {Math.round(display)}
            {suffix && <span className={suffixClassName}>{suffix}</span>}
        </span>
    );
}
