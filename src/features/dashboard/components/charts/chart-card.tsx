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
                "rounded-[28px] border-0 bg-card p-6 gap-5 shadow-sm ring-1 ring-foreground/10",
                className,
            )}
        >
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase text-primary">{eyebrow}</p>
                    <h3 className="mt-1 text-lg font-bold font-mono tracking-tight text-foreground">{title}</h3>
                </div>
                {action}
            </div>
            {children}
        </Card>
    );
}
