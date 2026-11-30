import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface ChartCardProps {
    eyebrow: string;
    title: string;
    children: ReactNode;
    className?: string;
    action?: ReactNode;
}

/** Cartão de vidro leve, cantos bem arredondados, usado por todos os gráficos. */
export function ChartCard({ eyebrow, title, children, className, action }: ChartCardProps) {
    return (
        <Card
            className={cn(
                "rounded-[28px] border-0 bg-gradient-to-br from-foreground/[0.07] via-card/60 to-card/40 p-6 gap-5 shadow-[0_1px_0_0_rgba(255,255,255,0.06)_inset,0_12px_40px_-16px_rgba(0,0,0,0.25)] backdrop-blur-xl ring-1 ring-foreground/10",
                className,
            )}
        >
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">{eyebrow}</p>
                    <h2 className="mt-1 text-lg font-bold font-mono tracking-tight text-foreground">{title}</h2>
                </div>
                {action}
            </div>
            {children}
        </Card>
    );
}
