"use client";

import { useAppStore } from "@/store/use-app-store";
import { useState, useMemo } from "react";
import {
    FolderKanban, Plus, ChevronRight,
    Search, LayoutGrid, List, CheckCircle2, AlertTriangle, TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

type ViewMode = "grid" | "list";
type StatusFilter = "all" | "active" | "closed";
type HealthFilter = "all" | "on-time" | "ahead" | "delayed";

const healthConfig = {
    "on-time": { label: "No prazo", color: "text-emerald-700 dark:text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20", icon: CheckCircle2 },
    "ahead":   { label: "Adiantado", color: "text-primary",    bg: "bg-primary/10 border-primary/20",    icon: TrendingUp },
    "delayed": { label: "Atrasado",  color: "text-red-700 dark:text-red-400",     bg: "bg-red-500/10 border-red-500/20",      icon: AlertTriangle },
};

interface SegmentedOption<T extends string> { value: T; label: string; count?: number }

function Segmented<T extends string>({ label, options, value, onChange }: { label: string; options: SegmentedOption<T>[]; value: T; onChange: (v: T) => void }) {
    return (
        <div role="group" aria-label={label} className="flex max-w-full items-center gap-1 overflow-x-auto scrollbar-hide rounded-full bg-muted p-1">
            {options.map(o => (
                <button
                    key={o.value}
                    onClick={() => onChange(o.value)}
                    aria-pressed={value === o.value}
                    className={cn(
                        "flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[13px] font-medium transition-all outline-none focus-visible:ring-2 focus-visible:ring-primary",
                        value === o.value ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                    )}
                >
                    {o.label}
                    {o.count !== undefined && <span className="text-xs text-muted-foreground tabular-nums">{o.count}</span>}
                </button>
            ))}
        </div>
    );
}

const methodLabel = (m?: string) => (m ? m.charAt(0) + m.slice(1).toLowerCase() : "—");

export default function ProjectsPage() {
    const { projects, currentUser } = useAppStore();
    const isAdmin = currentUser.role === "ADMIN";

    const [view, setView] = useState<ViewMode>("grid");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState<StatusFilter>("active");
    const [healthFilter, setHealthFilter] = useState<HealthFilter>("all");
    const [methodFilter, setMethodFilter] = useState("all");

    const baseProjects = isAdmin
        ? projects
        : projects.filter(p => p.involvedMembers.includes(currentUser.email));

    const filtered = useMemo(() => {
        return baseProjects.filter(p => {
            const isClosed = p.completionRate >= 100;
            if (statusFilter === "active" && isClosed) return false;
            if (statusFilter === "closed" && !isClosed) return false;
            if (healthFilter !== "all" && p.health !== healthFilter) return false;
            if (methodFilter !== "all" && p.methodology?.toUpperCase() !== methodFilter) return false;
            if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
            return true;
        });
    }, [baseProjects, statusFilter, healthFilter, methodFilter, search]);

    const counts = useMemo(() => ({
        all: baseProjects.length,
        active: baseProjects.filter(p => p.completionRate < 100).length,
        closed: baseProjects.filter(p => p.completionRate >= 100).length,
    }), [baseProjects]);

    const methodologies = useMemo(() => {
        const methods = [...new Set(baseProjects.map(p => p.methodology).filter(Boolean))] as string[];
        return methods;
    }, [baseProjects]);

    return (
        <div className="h-full overflow-y-auto">
            <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 py-6 space-y-6">
                {/* Cabeçalho */}
                <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                        <h1 className="text-[34px] font-bold leading-tight tracking-tight text-foreground">Projetos</h1>
                        <p className="text-[15px] text-muted-foreground">{counts.active} ativos · {counts.closed} encerrados</p>
                    </div>
                    <Button className="shrink-0 px-5">
                        <Plus className="size-4" />
                        Novo projeto
                    </Button>
                </div>

                {/* Busca e visualização */}
                <div className="flex items-center gap-3">
                    <div className="relative flex-1 sm:max-w-md">
                        <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                        <input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            aria-label="Buscar projeto"
                            placeholder="Buscar projeto"
                            className="h-10 w-full rounded-xl bg-muted pl-10 pr-3.5 text-sm placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        />
                    </div>
                    <div role="group" aria-label="Modo de visualização" className="ml-auto flex items-center gap-1 rounded-full bg-muted p-1">
                        {([["grid", "Visualizar em grade", LayoutGrid], ["list", "Visualizar em lista", List]] as const).map(([mode, label, Icon]) => (
                            <button
                                key={mode}
                                onClick={() => setView(mode)}
                                aria-label={label}
                                aria-pressed={view === mode}
                                className={cn("flex size-8 items-center justify-center rounded-full transition-all outline-none focus-visible:ring-2 focus-visible:ring-primary", view === mode ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}
                            >
                                <Icon className="size-4" />
                            </button>
                        ))}
                    </div>
                </div>

                {/* Filtros */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                    <Segmented
                        label="Status"
                        value={statusFilter}
                        onChange={setStatusFilter}
                        options={[{ value: "all", label: "Todos", count: counts.all }, { value: "active", label: "Ativos", count: counts.active }, { value: "closed", label: "Encerrados", count: counts.closed }]}
                    />
                    <Segmented
                        label="Saúde"
                        value={healthFilter}
                        onChange={setHealthFilter}
                        options={[{ value: "all", label: "Toda saúde" }, { value: "on-time", label: "No prazo" }, { value: "ahead", label: "Adiantado" }, { value: "delayed", label: "Atrasado" }]}
                    />
                    {isAdmin && methodologies.length > 0 && (
                        <Segmented
                            label="Método"
                            value={methodFilter}
                            onChange={setMethodFilter}
                            options={[{ value: "all", label: "Todo método" }, ...methodologies.map(m => ({ value: m.toUpperCase(), label: methodLabel(m) }))]}
                        />
                    )}
                    <p className="ml-auto text-[13px] text-muted-foreground" aria-live="polite">
                        {filtered.length} {filtered.length === 1 ? "projeto" : "projetos"}
                        {search && <> para “{search}”</>}
                    </p>
                </div>

                {/* Conteúdo */}
                {filtered.length === 0 ? (
                    <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
                        <FolderKanban className="size-10 text-muted-foreground" />
                        <p className="text-[17px] font-semibold">Nenhum projeto encontrado</p>
                        <p className="text-sm text-muted-foreground">Ajuste a busca ou os filtros para ver mais resultados</p>
                    </div>
                ) : view === "grid" ? (
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                        {filtered.map((project) => {
                            const health = healthConfig[project.health] ?? healthConfig["on-time"];
                            const isClosed = project.completionRate >= 100;
                            return (
                                <Link key={project.id} href={`/projects/${project.id}`} className="group block rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-primary">
                                    <Card className="h-full gap-5 px-6 py-6 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-[0_16px_48px_-20px_rgba(0,0,0,0.35)]">
                                        <div className="flex items-center gap-3.5">
                                            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                                                <FolderKanban className="size-5" />
                                            </span>
                                            <div className="min-w-0 flex-1">
                                                <h3 className="truncate text-[17px] font-semibold leading-tight tracking-tight">{project.name}</h3>
                                                <p className="mt-1 flex items-center gap-1.5 text-[13px] text-muted-foreground">
                                                    {isClosed ? (
                                                        <span className="font-medium">Encerrado</span>
                                                    ) : (
                                                        <span className={cn("flex items-center gap-1 font-medium", health.color)}>
                                                            <health.icon className="size-3.5" />
                                                            {health.label}
                                                        </span>
                                                    )}
                                                    <span aria-hidden>·</span>
                                                    {methodLabel(project.methodology)}
                                                </p>
                                            </div>
                                            <ChevronRight className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden />
                                        </div>

                                        <div className="space-y-2">
                                            <div className="flex items-baseline justify-between">
                                                <span className="text-[13px] text-muted-foreground">Progresso</span>
                                                <span className="text-[15px] font-semibold tabular-nums">{project.completionRate}%</span>
                                            </div>
                                            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                                                <div
                                                    className={cn("h-full rounded-full", isClosed ? "bg-muted-foreground" : project.health === "delayed" ? "bg-red-600 dark:bg-red-400" : "bg-primary")}
                                                    style={{ width: `${project.completionRate}%` }}
                                                />
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between border-t border-border/60 pt-4">
                                            <div className="flex -space-x-2">
                                                {project.involvedMembers.slice(0, 3).map((_, i) => (
                                                    <Avatar key={i} className="size-7 border-2 border-card">
                                                        <AvatarImage src={`https://avatar.vercel.sh/${project.id}_${i}`} />
                                                        <AvatarFallback>U</AvatarFallback>
                                                    </Avatar>
                                                ))}
                                            </div>
                                            <span className="text-[13px] text-muted-foreground">
                                                {project.involvedMembers.length} {project.involvedMembers.length === 1 ? "pessoa" : "pessoas"}
                                            </span>
                                        </div>
                                    </Card>
                                </Link>
                            );
                        })}
                    </div>
                ) : (
                    <Card className="gap-0 py-2">
                        <div className="grid grid-cols-[minmax(0,1fr)_auto_96px] gap-3 px-6 pb-2 pt-2 sm:grid-cols-[minmax(0,2fr)_1fr_1fr_minmax(120px,1fr)_24px] sm:gap-4 border-b border-border/60">
                            {["Projeto", "Saúde", "Método", "Progresso", ""].map((h, i) => (
                                <span key={i} className={cn("text-xs font-medium text-muted-foreground", (i === 2 || i === 4) && "hidden sm:block")}>{h}</span>
                            ))}
                        </div>
                        {filtered.map((project) => {
                            const health = healthConfig[project.health] ?? healthConfig["on-time"];
                            const isClosed = project.completionRate >= 100;
                            return (
                                <Link
                                    key={project.id}
                                    href={`/projects/${project.id}`}
                                    className="group grid h-16 grid-cols-[minmax(0,1fr)_auto_96px] items-center gap-3 px-6 outline-none transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 sm:grid-cols-[minmax(0,2fr)_1fr_1fr_minmax(120px,1fr)_24px] sm:gap-4 border-b border-border/40 last:border-0"
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                                        <span className="hidden size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary sm:flex">
                                            <FolderKanban className="size-4" />
                                        </span>
                                        <span className="truncate text-sm font-medium group-hover:text-primary">{project.name}</span>
                                    </div>
                                    {isClosed ? (
                                        <span className="whitespace-nowrap text-[13px] font-medium text-muted-foreground">Encerrado</span>
                                    ) : (
                                        <span className={cn("flex items-center gap-1.5 whitespace-nowrap text-[13px] font-medium", health.color)}>
                                            <health.icon className="size-3.5 shrink-0" />
                                            {health.label}
                                        </span>
                                    )}
                                    <span className="hidden text-[13px] text-muted-foreground sm:block">{methodLabel(project.methodology)}</span>
                                    <div className="flex items-center gap-2.5">
                                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                                            <div
                                                className={cn("h-full rounded-full", isClosed ? "bg-muted-foreground" : project.health === "delayed" ? "bg-red-600 dark:bg-red-400" : "bg-primary")}
                                                style={{ width: `${project.completionRate}%` }}
                                            />
                                        </div>
                                        <span className="w-9 shrink-0 text-right text-[13px] font-medium tabular-nums">{project.completionRate}%</span>
                                    </div>
                                    <ChevronRight className="hidden size-4 text-muted-foreground sm:block" aria-hidden />
                                </Link>
                            );
                        })}
                    </Card>
                )}
            </div>
        </div>
    );
}
