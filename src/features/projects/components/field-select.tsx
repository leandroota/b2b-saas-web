"use client";

import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface FieldSelectProps {
    id?: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    options: { value: string; label: string }[];
    className?: string;
    /** "row": rótulo à esquerda e valor à direita, para listas agrupadas */
    variant?: "stacked" | "row";
}

/** Select nativo estilizado: acessível por padrão e com bom comportamento no celular. */
export function FieldSelect({ id, label, value, onChange, options, className, variant = "stacked" }: FieldSelectProps) {
    if (variant === "row") {
        return (
            <div className={cn("grid grid-cols-[110px_minmax(0,1fr)] items-center gap-3 px-4 py-2", className)}>
                <label htmlFor={id} className="text-[13px] text-muted-foreground">{label}</label>
                <div className="relative">
                    <select
                        id={id}
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        className="h-9 w-full appearance-none rounded-lg bg-transparent pl-2 pr-7 text-right text-sm font-medium outline-none transition-colors hover:bg-foreground/[0.05] focus-visible:ring-2 focus-visible:ring-primary"
                    >
                        {options.map((o) => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-2 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                </div>
            </div>
        );
    }
    return (
        <div className={cn("space-y-1.5", className)}>
            <label htmlFor={id} className="text-[13px] font-medium text-muted-foreground">
                {label}
            </label>
            <div className="relative">
                <select
                    id={id}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className="h-9 w-full appearance-none rounded-lg border border-border bg-muted/30 pl-3 pr-8 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                    {options.map((o) => (
                        <option key={o.value} value={o.value}>
                            {o.label}
                        </option>
                    ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            </div>
        </div>
    );
}
