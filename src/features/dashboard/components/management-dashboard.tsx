"use client";

import { useState, useMemo } from "react";
import {
    FolderKanban, AlertTriangle, CheckCircle2, TrendingUp, Zap,
    Users, MessageSquare, ArrowRight, Clock, Play, Filter,
    Send, ChevronDown, ExternalLink, MessagesSquare, Radio, ChevronRight,
} from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/use-app-store";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { motion, AnimatePresence } from "framer-motion";
import { ExecutiveCharts } from "./executive-charts";
import { HERO_NUMBER } from "./charts/chart-utils";

const healthConfig = {
    "on-time": { label: "No Prazo",   color: "text-emerald-700 dark:text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20" },
    "ahead":   { label: "Adiantado",  color: "text-primary",    bg: "bg-primary/10 border-primary/20" },
    "delayed": { label: "Atrasado",   color: "text-red-700 dark:text-red-400",     bg: "bg-red-500/10 border-red-500/20" },
};

const priorityConfig = {
    URGENT: { label: "Urgente", color: "text-red-700 dark:text-red-400",    bg: "bg-red-500/10 border-red-500/20" },
    HIGH:   { label: "Alta",    color: "text-amber-800 dark:text-amber-400", bg: "bg-amber-500/10 border-amber-500/20" },
    MEDIUM: { label: "Média",   color: "text-primary",   bg: "bg-primary/10 border-primary/20" },
    LOW:    { label: "Baixa",   color: "text-muted-foreground", bg: "bg-muted/30 border-border/40" },
};

const PROJECT_PREVIEW = 6;

function SectionTitle({ title, subtitle }: { title: string; subtitle: string }) {
    return (
        <div className="space-y-1">
            <h2 className="text-[22px] font-semibold leading-tight tracking-tight text-foreground">{title}</h2>
            <p className="text-[15px] text-muted-foreground">{subtitle}</p>
        </div>
    );
}

type ProjectFilter = "all" | "delayed" | "ahead" | "on-time";

export function ManagementDashboard() {
    const { projects, tasks, teamStatus, currentUser, openMessaging, openConversation } = useAppStore();
    const [projectFilter, setProjectFilter] = useState<ProjectFilter>("all");
    const [showAllProjects, setShowAllProjects] = useState(false);
    const [postText, setPostText] = useState("");
    const [postSent, setPostSent] = useState(false);

    /* ─── KPIs ─── */
    const activeProjects = projects.filter(p => p.completionRate < 100);
    const delayedProjects = projects.filter(p => p.health === "delayed");
    const criticalTasks = tasks.filter(t =>
        (t.priority === "URGENT" || t.priority === "HIGH") &&
        t.status !== "DONE"
    );
    const blockedTasks = tasks.filter(t => t.status === "REVIEW");

    /* ─── Filtered projects ─── */
    const filteredProjects = useMemo(() => {
        const base = activeProjects;
        if (projectFilter === "all") return base;
        return base.filter(p => p.health === projectFilter);
    }, [activeProjects, projectFilter]);

    const visibleProjects = showAllProjects ? filteredProjects : filteredProjects.slice(0, PROJECT_PREVIEW);

    /* ─── Top critical tasks (urgent/high, not done) ─── */
    const topCritical = useMemo(() =>
        tasks
            .filter(t => (t.priority === "URGENT" || t.priority === "HIGH") && t.status !== "DONE")
            .sort((a, b) => (a.priority === "URGENT" ? -1 : 1))
            .slice(0, 6),
        [tasks]
    );

    /* ─── Resolve assignee name from id ─── */
    function resolveAssignee(assigneeId: string | undefined): { name: string; id: string } | null {
        if (!assigneeId) return null;
        if (assigneeId === currentUser.id) return { name: currentUser.name, id: currentUser.id };
        const member = teamStatus.find(m => m.userId === assigneeId);
        if (member) return { name: member.userName, id: member.userId };
        return { name: assigneeId, id: assigneeId }; // fallback: show raw id
    }

    function handleSendPost() {
        if (!postText.trim()) return;
        setPostSent(true);
        setPostText("");
        setTimeout(() => setPostSent(false), 3000);
    }

    function handleChatWith(member: typeof teamStatus[number]) {
        openConversation({
            id: member.userId,
            name: member.userName,
            role: member.userRole,
            avatar: `https://i.pravatar.cc/100?u=${member.userId}`,
            lastMsg: "",
            time: "",
            unread: 0,
        });
    }

    return (
        <div className="h-full w-full overflow-y-auto">
        <div className="mx-auto w-full max-w-[1440px] p-4 sm:p-6 xl:p-8 space-y-10">

            {/* ─── Page title ─── */}
            <div className="space-y-1">
                <h1 className="text-[34px] font-bold leading-tight tracking-tight text-foreground">Visão Executiva</h1>
                <p className="text-[15px] text-muted-foreground">O pulso dos projetos, das prioridades e do time</p>
            </div>

            {/* ─── KPI row ─── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {[
                    {
                        label: "Projetos Ativos",
                        value: activeProjects.length,
                        sub: `${delayedProjects.length} em atraso`,
                        icon: FolderKanban,
                        accent: "text-primary",
                        bg: "border-foreground/10 bg-card/60",
                        alert: delayedProjects.length > 0,
                    },
                    {
                        label: "Tarefas Críticas",
                        value: criticalTasks.length,
                        sub: `Urgente + Alta prioridade`,
                        icon: AlertTriangle,
                        accent: "text-primary",
                        bg: "border-foreground/10 bg-card/60",
                        alert: criticalTasks.length > 3,
                    },
                    {
                        label: "Aguardando Review",
                        value: blockedTasks.length,
                        sub: "tarefas em revisão",
                        icon: Clock,
                        accent: "text-primary",
                        bg: "border-foreground/10 bg-card/60",
                        alert: blockedTasks.length > 2,
                    },
                    {
                        label: "Time Ativo Agora",
                        value: teamStatus.length,
                        sub: "membros trabalhando",
                        icon: Radio,
                        accent: "text-primary",
                        bg: "border-foreground/10 bg-card/60",
                        alert: false,
                    },
                ].map((kpi) => (
                    <Card key={kpi.label} className={cn("relative overflow-hidden rounded-[28px] border p-0 shadow-[0_12px_40px_-16px_rgba(0,0,0,0.25)] backdrop-blur-xl", kpi.bg)}>
                        <CardContent className="flex min-h-[170px] items-stretch justify-between gap-4 p-6">
                            <div className="flex min-w-0 flex-col justify-between gap-6">
                                <div className="flex items-center gap-2.5">
                                    <span className={cn("flex size-10 items-center justify-center rounded-2xl bg-current/10", kpi.accent)}>
                                        <kpi.icon className="size-5" />
                                    </span>
                                    {kpi.alert && <span className="size-2.5 rounded-full bg-red-500 animate-pulse" />}
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-foreground">{kpi.label}</p>
                                    <p className="mt-1 text-xs font-medium text-foreground/70">{kpi.sub}</p>
                                </div>
                            </div>
                            <p className={cn(HERO_NUMBER, "self-center text-[4.5rem] xl:text-[5.5rem]")}>{kpi.value}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* ─── Gráficos ─── */}
            <section className="space-y-6">
                <SectionTitle title="Desempenho" subtitle="Entrega, prioridades e carga do time em tempo real" />
                <ExecutiveCharts />
            </section>

            {/* ─── Projetos e prioridades ─── */}
            <section className="space-y-6">
                <SectionTitle title="Projetos e prioridades" subtitle="Onde agir primeiro: projetos em risco e tarefas críticas" />
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

                    {/* ── Saúde dos projetos (2/3) ── */}
                    <Card className="xl:col-span-2">
                        <CardHeader className="px-5 flex flex-row flex-wrap items-center justify-between gap-3 space-y-0">
                            <h3 className="text-[17px] font-semibold tracking-tight">Saúde dos projetos</h3>
                            <div className="flex max-w-full items-center gap-1 overflow-x-auto scrollbar-hide p-1 rounded-full bg-muted">
                                {(["all", "delayed", "on-time", "ahead"] as const).map(f => (
                                    <button
                                        key={f}
                                        onClick={() => setProjectFilter(f)}
                                        aria-pressed={projectFilter === f}
                                        className={cn(
                                            "px-3.5 h-8 shrink-0 whitespace-nowrap rounded-full text-[13px] font-medium transition-all outline-none focus-visible:ring-2 focus-visible:ring-primary",
                                            projectFilter === f ? "bg-card shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
                                        )}
                                    >
                                        {f === "all" ? "Todos" : healthConfig[f as keyof typeof healthConfig]?.label}
                                    </button>
                                ))}
                            </div>
                        </CardHeader>
                        <CardContent className="px-5">
                            <div role="table" aria-label="Saúde dos projetos">
                                <div role="row" className="grid grid-cols-[minmax(0,1fr)_auto_96px] sm:grid-cols-[minmax(0,2fr)_1fr_1fr_minmax(110px,1fr)_40px] gap-3 sm:gap-4 px-3 pb-2 border-b border-border/60">
                                    {["Projeto", "Saúde", "Método", "Progresso", ""].map((h, i) => (
                                        <span key={i} role="columnheader" className={cn("text-xs font-medium text-muted-foreground", (i === 2 || i === 4) && "hidden sm:block")}>{h}</span>
                                    ))}
                                </div>
                                {visibleProjects.length === 0 && (
                                    <p className="text-sm text-muted-foreground text-center py-8">Nenhum projeto neste filtro</p>
                                )}
                                {visibleProjects.map(project => {
                                    const health = healthConfig[project.health];
                                    return (
                                        <div
                                            key={project.id}
                                            role="row"
                                            className="grid grid-cols-[minmax(0,1fr)_auto_96px] sm:grid-cols-[minmax(0,2fr)_1fr_1fr_minmax(110px,1fr)_40px] gap-3 sm:gap-4 px-3 h-14 border-b border-border/40 last:border-0 hover:bg-muted/50 transition-colors group items-center"
                                        >
                                            <div role="cell" className="flex items-center gap-3 min-w-0">
                                                <span className="hidden sm:flex size-8 rounded-[10px] bg-primary/10 text-primary items-center justify-center shrink-0">
                                                    <FolderKanban className="size-4" />
                                                </span>
                                                <Link href={`/projects/${project.id}`} className="inline-flex min-h-8 items-center text-sm font-medium truncate hover:text-primary focus-visible:ring-2 focus-visible:ring-primary outline-none rounded">{project.name}</Link>
                                            </div>
                                            <span role="cell" className={cn("text-[13px] font-medium flex items-center gap-1.5 whitespace-nowrap", health.color)}>
                                                {project.health === "delayed" && <AlertTriangle className="size-3.5 shrink-0" />}
                                                {project.health === "ahead" && <TrendingUp className="size-3.5 shrink-0" />}
                                                {project.health === "on-time" && <CheckCircle2 className="size-3.5 shrink-0" />}
                                                {health.label}
                                            </span>
                                            <span role="cell" className="hidden sm:block text-[13px] text-muted-foreground capitalize">
                                                {(project.methodology ?? "—").toLowerCase()}
                                            </span>
                                            <div role="cell" className="flex items-center gap-2.5">
                                                <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                                                    <div
                                                        className={cn("h-full rounded-full", project.health === "delayed" ? "bg-red-600 dark:bg-red-400" : "bg-primary")}
                                                        style={{ width: `${project.completionRate}%` }}
                                                    />
                                                </div>
                                                <span className="w-9 text-right text-[13px] font-medium tabular-nums">{project.completionRate}%</span>
                                            </div>
                                            <div role="cell" className="hidden sm:flex justify-end">
                                                <Link
                                                    href={`/projects/${project.id}`}
                                                    aria-label={`Abrir ${project.name}`}
                                                    className="size-8 rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-primary transition-colors focus-visible:ring-2 focus-visible:ring-primary outline-none"
                                                >
                                                    <ChevronRight className="size-4" />
                                                </Link>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                            {filteredProjects.length > PROJECT_PREVIEW && (
                                <button
                                    onClick={() => setShowAllProjects(v => !v)}
                                    className="mt-3 w-full h-10 rounded-full text-[13px] font-medium text-primary hover:bg-primary/10 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary"
                                >
                                    {showAllProjects ? "Mostrar menos" : `Ver todos os ${filteredProjects.length} projetos`}
                                </button>
                            )}
                        </CardContent>
                    </Card>

                    {/* ── Tarefas críticas (1/3) ── */}
                    <Card>
                        <CardHeader className="px-5 space-y-1">
                            <h3 className="text-[17px] font-semibold tracking-tight">Tarefas críticas</h3>
                            <p className="text-[13px] text-muted-foreground">{criticalTasks.length} urgentes ou de alta prioridade</p>
                        </CardHeader>
                        <CardContent className="px-5">
                            {topCritical.length === 0 && (
                                <div className="flex flex-col items-center py-8 gap-2">
                                    <CheckCircle2 className="size-8 text-emerald-700 dark:text-emerald-400" />
                                    <p className="text-sm text-muted-foreground">Tudo sob controle</p>
                                </div>
                            )}
                            <ul className="divide-y divide-border/50">
                                {topCritical.slice(0, 5).map(task => {
                                    const proj = projects.find(p => p.id === task.projectId);
                                    const prio = priorityConfig[task.priority];
                                    const assignee = resolveAssignee(task.assigneeId);
                                    return (
                                        <li key={task.id} className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0 group">
                                            <div className="min-w-0 flex-1 space-y-1.5">
                                                <Badge variant="outline" className={cn("h-5 px-2 text-[11px] font-semibold border-transparent", prio.bg, prio.color)}>
                                                    {prio.label}
                                                </Badge>
                                                <p className="text-sm font-medium leading-snug line-clamp-2">{task.title}</p>
                                                <p className="text-xs text-muted-foreground truncate">
                                                    {proj?.name ?? "—"} · {assignee ? assignee.name : "Sem responsável"}
                                                </p>
                                            </div>
                                            <div className="flex shrink-0 items-center gap-0.5 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 pointer-coarse:opacity-100 transition-opacity">
                                                <Link
                                                    href={`/projects/${task.projectId}`}
                                                    aria-label={`Abrir tarefa ${task.title}`}
                                                    className="size-8 rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-primary transition-colors focus-visible:ring-2 focus-visible:ring-primary outline-none"
                                                >
                                                    <ExternalLink className="size-4" />
                                                </Link>
                                                <button
                                                    aria-label="Abrir chat"
                                                    onClick={() => {
                                                        const member = assignee ? teamStatus.find(m => m.userId === assignee.id) : undefined;
                                                        if (member) handleChatWith(member); else openMessaging();
                                                    }}
                                                    className="size-8 rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-primary transition-colors focus-visible:ring-2 focus-visible:ring-primary outline-none"
                                                >
                                                    <MessageSquare className="size-4" />
                                                </button>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        </CardContent>
                    </Card>
                </div>
            </section>

            {/* ─── Time e comunicação ─── */}
            <section className="space-y-6">
                <SectionTitle title="Time" subtitle="Quem está trabalhando agora e um canal rápido para o time" />
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                    <Card>
                        <CardHeader className="px-5 flex flex-row items-center justify-between space-y-0">
                            <h3 className="text-[17px] font-semibold tracking-tight">Time em ação</h3>
                            <span className="flex items-center gap-2 text-[13px] font-medium text-emerald-700 dark:text-emerald-400">
                                <span className="size-2 rounded-full bg-emerald-600 dark:bg-emerald-400" aria-hidden />
                                {teamStatus.length} ativos
                            </span>
                        </CardHeader>
                        <CardContent className="px-5">
                            {teamStatus.length === 0 && (
                                <p className="text-sm text-muted-foreground text-center py-8">Nenhum membro ativo agora</p>
                            )}
                            <ul className="divide-y divide-border/50">
                                {teamStatus.map(member => {
                                    const elapsed = formatDistanceToNow(new Date(member.startedAt), { locale: ptBR, addSuffix: false });
                                    return (
                                        <li key={member.userId} className="flex items-center gap-3.5 py-3.5 first:pt-0 last:pb-0 group">
                                            <div className="relative shrink-0">
                                                <Avatar className="size-10">
                                                    <AvatarImage src={`https://i.pravatar.cc/100?u=${member.userId}`} />
                                                    <AvatarFallback className="text-xs font-semibold">{member.userName[0]}</AvatarFallback>
                                                </Avatar>
                                                <span className="absolute bottom-0 right-0 size-3 rounded-full bg-emerald-600 dark:bg-emerald-400 border-2 border-card" aria-hidden />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-sm font-medium truncate">{member.userName}</p>
                                                <p className="text-[13px] text-muted-foreground truncate">{member.taskTitle}</p>
                                                <p className="text-xs text-muted-foreground truncate">{member.projectName} · há {elapsed}</p>
                                            </div>
                                            <button
                                                onClick={() => handleChatWith(member)}
                                                aria-label={`Abrir chat com ${member.userName}`}
                                                className="size-9 shrink-0 rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-primary transition-colors focus-visible:ring-2 focus-visible:ring-primary outline-none"
                                            >
                                                <MessageSquare className="size-4" />
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        </CardContent>
                    </Card>

                    {/* ── Mural ── */}
                    <Card>
                        <CardHeader className="px-5 space-y-1">
                            <h3 className="text-[17px] font-semibold tracking-tight">Publicar no mural</h3>
                            <p className="text-[13px] text-muted-foreground">Compartilhe uma atualização com o time</p>
                        </CardHeader>
                        <CardContent className="px-5 space-y-4">
                            <textarea
                                value={postText}
                                onChange={e => setPostText(e.target.value)}
                                aria-label="Mensagem para o mural"
                                placeholder="O que o time precisa saber?"
                                className="w-full min-h-[84px] resize-none rounded-2xl bg-muted px-4 py-3 text-sm placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all"
                            />
                            <div className="flex items-center justify-between gap-3">
                                <button className="flex items-center gap-2 h-9 px-4 rounded-full bg-muted text-[13px] font-medium text-foreground hover:bg-muted/70 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary">
                                    <Users className="size-4" />
                                    Todo o time
                                    <ChevronDown className="size-4 text-muted-foreground" />
                                </button>
                                <AnimatePresence mode="wait">
                                    {postSent ? (
                                        <motion.div
                                            key="sent"
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 text-[13px] font-medium"
                                        >
                                            <CheckCircle2 className="size-4" />
                                            Publicado
                                        </motion.div>
                                    ) : (
                                        <motion.div key="btn">
                                            <Button onClick={handleSendPost} disabled={!postText.trim()} className="px-5 disabled:opacity-40">
                                                <Send className="size-4" />
                                                Publicar
                                            </Button>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                            <div className="pt-4 border-t border-border/50 flex items-center gap-2 flex-wrap">
                                <span className="text-xs text-muted-foreground">Atalhos</span>
                                <Button variant="secondary" size="sm" onClick={() => openMessaging()} className="h-8 px-3 text-[13px]">
                                    <MessagesSquare className="size-4" />
                                    Abrir chat
                                </Button>
                                <Link href="/communities">
                                    <Button variant="secondary" size="sm" className="h-8 px-3 text-[13px]">
                                        <Users className="size-4" />
                                        Grupos
                                    </Button>
                                </Link>
                                <Link href="/projects">
                                    <Button variant="secondary" size="sm" className="h-8 px-3 text-[13px]">
                                        <FolderKanban className="size-4" />
                                        Projetos
                                    </Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </section>
        </div>
        </div>
    );
}
