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
}

/** Select nativo estilizado: acessível por padrão e com bom comportamento no celular. */
export function FieldSelect({ id, label, value, onChange, options, className }: FieldSelectProps) {
    return (
        <div className={cn("space-y-1.5", className)}>
            <label htmlFor={id} className="text-[11px] font-bold uppercase tracking-[0.04em] text-muted-foreground">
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
