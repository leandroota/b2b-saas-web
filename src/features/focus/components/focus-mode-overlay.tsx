"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/store/use-app-store";
import { cn } from "@/lib/utils";
import {
    Zap, X, Play, Pause, RotateCcw, CheckCircle2, Circle,
    Coffee, ListTodo, SkipForward, Flame, Calendar,
    FolderKanban, AlignLeft, StickyNote, Paperclip, MessageSquare,
    AlertTriangle, ArrowUp, Clock, ChevronDown, Send, FileText,
    Image as ImageIcon, Link2, ChevronRight, Layers,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

// ─── Constantes ───────────────────────────────────────────────────────────────
type Phase = "work" | "break";

const DURATIONS: Record<Phase, number> = { work: 25 * 60, break: 5 * 60 };
const PRIORITY_ORDER = { URGENT: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };

const priorityConfig = {
    URGENT: { label: "Urgente", color: "text-red-500",    dot: "bg-red-500",    badge: "bg-red-500/15 text-red-500 border-red-500/30",       icon: AlertTriangle },
    HIGH:   { label: "Alta",    color: "text-orange-500", dot: "bg-orange-500", badge: "bg-orange-500/15 text-orange-500 border-orange-500/30", icon: ArrowUp },
    MEDIUM: { label: "Média",   color: "text-yellow-500", dot: "bg-yellow-500", badge: "bg-yellow-500/15 text-yellow-500 border-yellow-500/30", icon: Clock },
    LOW:    { label: "Baixa",   color: "text-slate-400",  dot: "bg-slate-400",  badge: "bg-muted text-muted-foreground border-border",          icon: ChevronDown },
};

const statusConfig = {
    TODO:        { label: "A Fazer",      color: "text-muted-foreground", bg: "bg-muted/40 border-border/40" },
    IN_PROGRESS: { label: "Em Andamento", color: "text-primary",          bg: "bg-primary/10 border-primary/30" },
    REVIEW:      { label: "Em Revisão",   color: "text-blue-500",         bg: "bg-blue-500/10 border-blue-500/30" },
    DONE:        { label: "Concluído",    color: "text-emerald-500",       bg: "bg-emerald-500/10 border-emerald-500/30" },
} as const;
type TaskStatus = keyof typeof statusConfig;
const STATUS_FLOW: TaskStatus[] = ["TODO", "IN_PROGRESS", "REVIEW", "DONE"];

// Mock de arquivos e comentários
const MOCK_FILES = [
    { id: "f1", name: "Wireframes_v3.fig", type: "design", size: "4.2 MB" },
    { id: "f2", name: "Requisitos_UX.pdf", type: "pdf",    size: "1.1 MB" },
    { id: "f3", name: "ref_dribbble.png",  type: "image",  size: "820 KB" },
];
const MOCK_COMMENTS = [
    { id: "c1", author: "Ana Lima",    avatar: "https://avatar.vercel.sh/ana",    time: "há 2h",  text: "Lembrar de alinhar a paleta com o novo brand guide antes de finalizar." },
    { id: "c2", author: "Carlos Mena", avatar: "https://avatar.vercel.sh/carlos", time: "há 45m", text: "Já revisei a parte de acessibilidade. Só falta validar o contraste no light mode." },
];
const MOCK_CHECKLIST = [
    { id: "k1", text: "Revisar requisitos e briefing",      done: false },
    { id: "k2", text: "Implementar solução principal",      done: false },
    { id: "k3", text: "Testar edge cases",                  done: false },
    { id: "k4", text: "Solicitar revisão com o time",       done: false },
];

// ─── Widget wrapper (igual ao da home) ───────────────────────────────────────
function Widget({ title, icon: Icon, children, className, delay = 0 }: {
    title: string;
    icon?: React.ElementType;
    children: React.ReactNode;
    className?: string;
    delay?: number;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: "easeOut", delay }}
        >
            <Card className={cn("border-border/50 bg-card shadow-sm rounded-2xl overflow-hidden", className)}>
                <CardHeader className="px-4 pt-4 pb-3 flex flex-row items-center gap-2 space-y-0">
                    {Icon && <Icon className="size-3.5 text-primary shrink-0" />}
                    <span className="text-xs font-black uppercase tracking-[0.18em] text-foreground/80">{title}</span>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                    {children}
                </CardContent>
            </Card>
        </motion.div>
    );
}

// ─── Conteúdo central: detalhe da task ───────────────────────────────────────
function TaskDetailContent({ taskId, onConfirmStart, timerStarted, onComplete, isCompleted }: {
    taskId: string;
    onConfirmStart: () => void;
    timerStarted: boolean;
    onComplete: () => void;
    isCompleted: boolean;
}) {
    const { tasks, projects } = useAppStore();
    const task = tasks.find(t => t.id === taskId);
    const project = projects.find(p => p.id === task?.projectId);

    const [localStatus, setLocalStatus] = useState<TaskStatus>((task?.status as TaskStatus) ?? "TODO");
    const [checklist, setChecklist] = useState(MOCK_CHECKLIST);
    const [comment, setComment] = useState("");
    const [comments, setComments] = useState(MOCK_COMMENTS);

    if (!task) return (
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
            <ListTodo className="size-8 text-muted-foreground/20" />
            <p className="text-xs font-black uppercase tracking-[0.18em] text-muted-foreground/30">Selecione uma task ao lado</p>
        </div>
    );

    const pCfg = priorityConfig[task.priority as keyof typeof priorityConfig] ?? priorityConfig.MEDIUM;
    const doneCk = checklist.filter(c => c.done).length;

    const toggleCk = (id: string) => setChecklist(prev => prev.map(c => c.id === id ? { ...c, done: !c.done } : c));

    const sendComment = () => {
        if (!comment.trim()) return;
        setComments(prev => [{ id: `cm_${Date.now()}`, author: "Você", avatar: "https://avatar.vercel.sh/me", time: "agora", text: comment.trim() }, ...prev]);
        setComment("");
    };

    const fileIcon = (type: string) => {
        if (type === "image")  return <ImageIcon className="size-3.5 text-blue-400" />;
        if (type === "pdf")    return <FileText className="size-3.5 text-red-400" />;
        return <Link2 className="size-3.5 text-violet-400" />;
    };

    return (
        <div className="space-y-4">
            {/* Header da task */}
            <div className="space-y-3">
                <div className="flex items-start gap-2.5">
                    <button onClick={onComplete} className="mt-0.5 shrink-0">
                        {isCompleted
                            ? <CheckCircle2 className="size-4 text-emerald-500" />
                            : <Circle className="size-4 text-muted-foreground/30 hover:text-primary transition-colors" />
                        }
                    </button>
                    <h3 className={cn("text-xs font-bold uppercase tracking-tight leading-snug flex-1", isCompleted && "line-through text-muted-foreground/40")}>
                        {task.title}
                    </h3>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                    <Badge variant="outline" className={cn("text-[10px] font-black uppercase tracking-widest h-5 px-2 shrink-0", pCfg.badge)}>
                        {pCfg.label}
                    </Badge>
                    {project && (
                        <Badge variant="outline" className="gap-1 text-[10px] h-5 px-2 border-border/40 text-muted-foreground/60 font-black uppercase tracking-widest">
                            <FolderKanban className="size-2.5" />
                            {project.name}
                        </Badge>
                    )}
                    {task.dueDate && (
                        <Badge variant="outline" className="gap-1 text-[10px] h-5 px-2 border-border/40 text-muted-foreground/60 font-black uppercase tracking-widest">
                            <Calendar className="size-2.5" />
                            {task.dueDate}
                        </Badge>
                    )}
                </div>

                {/* Status flow */}
                <div className="flex items-center gap-0.5 p-0.5 rounded-xl bg-muted/40 border border-border/30 w-fit">
                    {STATUS_FLOW.map(s => {
                        const cfg = statusConfig[s];
                        return (
                            <button key={s} onClick={() => setLocalStatus(s)}
                                className={cn(
                                    "px-2.5 h-5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all",
                                    localStatus === s ? cn(cfg.bg, cfg.color, "border shadow-sm") : "text-muted-foreground/40 hover:text-muted-foreground"
                                )}>
                                {cfg.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Descrição */}
            <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 mb-1.5 flex items-center gap-1.5">
                    <AlignLeft className="size-3" /> Descrição
                </p>
                {task.story
                    ? <p className="text-xs font-medium leading-relaxed text-muted-foreground bg-muted/30 rounded-xl p-3 border border-border/30">{task.story}</p>
                    : <p className="text-xs italic text-muted-foreground/30">Sem descrição.</p>
                }
            </div>

            {/* Checklist */}
            <div>
                <div className="flex items-center justify-between mb-1.5">
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 flex items-center gap-1.5">
                        <CheckCircle2 className="size-3" /> Checklist
                    </p>
                    <span className="text-[10px] font-black text-muted-foreground/30 uppercase">{doneCk}/{checklist.length}</span>
                </div>
                <div className="h-1 w-full bg-muted/40 rounded-full mb-2 overflow-hidden">
                    <motion.div className="h-full bg-emerald-500 rounded-full"
                        animate={{ width: `${checklist.length > 0 ? (doneCk / checklist.length) * 100 : 0}%` }}
                        transition={{ type: "spring", damping: 20 }} />
                </div>
                <div className="space-y-1">
                    {checklist.map(item => (
                        <button key={item.id} onClick={() => toggleCk(item.id)}
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl border border-border/30 bg-muted/10 hover:bg-muted/20 transition-all group text-left">
                            {item.done
                                ? <CheckCircle2 className="size-3.5 text-emerald-500 shrink-0" />
                                : <Circle className="size-3.5 text-muted-foreground/30 group-hover:text-muted-foreground/60 shrink-0 transition-colors" />
                            }
                            <span className={cn("text-xs font-bold", item.done ? "line-through text-muted-foreground/30" : "text-foreground")}>
                                {item.text}
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Arquivos */}
            <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 mb-1.5 flex items-center gap-1.5">
                    <Paperclip className="size-3" /> Arquivos Vinculados
                </p>
                <div className="space-y-1">
                    {MOCK_FILES.map(file => (
                        <div key={file.id} className="flex items-center gap-2.5 px-3 py-2 rounded-xl border border-border/30 bg-muted/10 hover:bg-muted/20 transition-all cursor-pointer group">
                            <div className="size-6 rounded-lg bg-card/60 border border-border/40 flex items-center justify-center shrink-0">
                                {fileIcon(file.type)}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-bold truncate group-hover:text-primary transition-colors">{file.name}</p>
                                <p className="text-[10px] text-muted-foreground/40 font-bold uppercase tracking-widest">{file.size}</p>
                            </div>
                            <ChevronRight className="size-3.5 text-muted-foreground/20 group-hover:text-primary transition-colors" />
                        </div>
                    ))}
                </div>
            </div>

            {/* Notas */}
            <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 mb-1.5 flex items-center gap-1.5">
                    <StickyNote className="size-3" /> Notas da Sessão
                </p>
                <textarea placeholder="Anote pensamentos, bloqueios ou próximos passos..." rows={3}
                    className="w-full resize-none rounded-xl border border-border/40 bg-muted/10 px-3 py-2.5 text-xs text-foreground placeholder:text-muted-foreground/30 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all leading-relaxed font-medium" />
            </div>

            {/* Comentários */}
            <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 mb-2 flex items-center gap-1.5">
                    <MessageSquare className="size-3" /> Comentários ({comments.length})
                </p>
                {/* Input */}
                <div className="flex items-start gap-2 mb-3">
                    <Avatar className="size-6 shrink-0 border border-border/40">
                        <AvatarImage src="https://avatar.vercel.sh/me" />
                        <AvatarFallback className="text-[8px] font-black">Eu</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 relative">
                        <textarea value={comment} onChange={e => setComment(e.target.value)}
                            onKeyDown={e => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) sendComment(); }}
                            placeholder="Comentar... (⌘+Enter)" rows={2}
                            className="w-full resize-none rounded-xl border border-border/40 bg-muted/10 px-3 py-2 pr-8 text-xs text-foreground placeholder:text-muted-foreground/30 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all leading-relaxed font-medium" />
                        <button onClick={sendComment} disabled={!comment.trim()}
                            className="absolute right-2 bottom-2 size-5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 flex items-center justify-center transition-all disabled:opacity-30 disabled:pointer-events-none">
                            <Send className="size-2.5" />
                        </button>
                    </div>
                </div>
                {/* Lista */}
                <div className="space-y-2.5">
                    {comments.map(cm => (
                        <div key={cm.id} className="flex items-start gap-2">
                            <Avatar className="size-6 shrink-0 border border-border/40">
                                <AvatarImage src={cm.avatar} />
                                <AvatarFallback className="text-[8px] font-black">{cm.author[0]}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-0.5">
                                    <span className="text-[11px] font-black text-foreground">{cm.author}</span>
                                    <span className="text-[10px] font-bold text-muted-foreground/40 uppercase tracking-widest">{cm.time}</span>
                                </div>
                                <p className="text-xs font-medium text-muted-foreground leading-relaxed bg-muted/20 rounded-xl px-3 py-2 border border-border/20">
                                    {cm.text}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

        </div>
    );
}

// ─── Overlay principal ────────────────────────────────────────────────────────
export function FocusModeOverlay() {
    const { focusMode, toggleFocusMode, currentUser, tasks, projects } = useAppStore();

    // Timer
    const [phase, setPhase] = useState<Phase>("work");
    const [remaining, setRemaining] = useState(DURATIONS.work);
    const [running, setRunning] = useState(false);
    const [pomodoroCount, setPomodoroCount] = useState(0);
    const [timerStarted, setTimerStarted] = useState(false);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // Tasks
    const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
    const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
    const [projectFilter, setProjectFilter] = useState<string>("all");

    const projectMap = Object.fromEntries(projects.map(p => [p.id, p]));

    const allMyTasks = tasks
        .filter(t => t.assigneeId === currentUser.id && t.status !== "DONE")
        .sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);

    const myProjectIds = [...new Set(allMyTasks.map(t => t.projectId))];
    const myProjects = myProjectIds.map(id => projectMap[id]).filter(Boolean);

    const myTasks = projectFilter === "all"
        ? allMyTasks
        : allMyTasks.filter(t => t.projectId === projectFilter);

    // Timer logic
    const tick = useCallback(() => {
        setRemaining(prev => {
            if (prev <= 1) {
                setRunning(false);
                if (phase === "work") { setPomodoroCount(c => c + 1); setPhase("break"); return DURATIONS.break; }
                else { setPhase("work"); return DURATIONS.work; }
            }
            return prev - 1;
        });
    }, [phase]);

    useEffect(() => {
        if (running) { intervalRef.current = setInterval(tick, 1000); }
        else { if (intervalRef.current) clearInterval(intervalRef.current); }
        return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
    }, [running, tick]);

    useEffect(() => {
        if (!focusMode) {
            setRunning(false); setPhase("work"); setRemaining(DURATIONS.work);
            setPomodoroCount(0); setCompletedIds(new Set()); setActiveTaskId(null);
            setTimerStarted(false); setProjectFilter("all");
        }
    }, [focusMode]);

    const handleSelectTask = (id: string) => {
        if (activeTaskId === id) return;
        setActiveTaskId(id); setRunning(false); setTimerStarted(false);
        setPhase("work"); setRemaining(DURATIONS.work);
    };

    const handleConfirmStart = () => { setTimerStarted(true); setRunning(true); };
    const handleReset = () => { setRunning(false); setRemaining(DURATIONS[phase]); };
    const handleSkip = () => {
        setRunning(false);
        const next: Phase = phase === "work" ? "break" : "work";
        if (phase === "work") setPomodoroCount(c => c + 1);
        setPhase(next); setRemaining(DURATIONS[next]);
    };
    const toggleComplete = (id: string) => setCompletedIds(prev => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id); else next.add(id);
        return next;
    });

    const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
    const ss = String(remaining % 60).padStart(2, "0");
    const progress = 1 - remaining / DURATIONS[phase];
    const circumference = 2 * Math.PI * 54;

    return (
        <AnimatePresence>
            {focusMode && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="fixed inset-0 z-[100] bg-muted/30 backdrop-blur-xl flex flex-col overflow-hidden"
                >
                    {/* Top bar — mesmo estilo do header da app */}
                    <header className="shrink-0 h-14 flex items-center justify-between px-6 border-b border-border/50 bg-background/80 backdrop-blur-xl">
                        <div className="flex items-center gap-2.5">
                            <div className={cn(
                                "size-7 rounded-xl flex items-center justify-center transition-colors",
                                timerStarted && phase === "break" ? "bg-emerald-500/20" : "bg-primary/20"
                            )}>
                                {timerStarted && phase === "break"
                                    ? <Coffee className="size-3.5 text-emerald-500" />
                                    : <Zap className="size-3.5 text-primary fill-primary" />
                                }
                            </div>
                            <div>
                                <span className="text-[9px] font-black uppercase tracking-[0.25em] text-muted-foreground">Flyproj · </span>
                                <span className="text-xs font-black uppercase tracking-[0.18em] text-foreground">
                                    {!timerStarted ? "Modo Foco" : phase === "work" ? "Sessão de Foco" : "Pausa"}
                                </span>
                            </div>
                            {pomodoroCount > 0 && (
                                <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 ml-2">
                                    <Flame className="size-3 text-orange-500" />
                                    <span className="text-[10px] font-black text-orange-500 uppercase tracking-widest">
                                        {pomodoroCount}×
                                    </span>
                                </div>
                            )}
                        </div>
                        <Button variant="ghost" size="sm" onClick={toggleFocusMode}
                            className="h-8 gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground">
                            <X className="size-3.5" />
                            Sair do Foco
                        </Button>
                    </header>

                    {/* Body — sem scroll global; cada coluna controla o próprio */}
                    <div className="flex-1 overflow-hidden">
                        <div className="max-w-[1440px] h-full mx-auto px-6 sm:px-8">
                            <div className="flex gap-5 h-full">

                                {/* ── Col 1: Lista de Tasks (320px, scroll próprio) ── */}
                                <aside className="w-[320px] shrink-0 overflow-y-auto py-5">
                                    <div className="flex flex-col gap-3">

                                        {/* Widget: Minhas Tasks */}
                                        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: 0 }}>
                                            <Card className="border-border/50 bg-card shadow-sm rounded-2xl overflow-hidden">
                                                <CardHeader className="px-4 pt-4 pb-3 space-y-0">
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-2">
                                                            <ListTodo className="size-3.5 text-primary" />
                                                            <span className="text-xs font-black uppercase tracking-[0.18em] text-foreground/80">Minhas Tasks</span>
                                                        </div>
                                                        <span className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-widest">
                                                            {completedIds.size}/{myTasks.length}
                                                        </span>
                                                    </div>

                                                    {/* Filtro por projeto */}
                                                    {myProjects.length > 1 && (
                                                        <div className="relative mt-2">
                                                            <Layers className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3 text-muted-foreground/40 pointer-events-none" />
                                                            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 size-3 text-muted-foreground/40 pointer-events-none" />
                                                            <select
                                                                value={projectFilter}
                                                                onChange={e => { setProjectFilter(e.target.value); setActiveTaskId(null); }}
                                                                className="w-full h-8 pl-7 pr-7 rounded-xl border border-border/40 bg-muted/30 text-[10px] font-black uppercase tracking-wide text-foreground appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                                                            >
                                                                <option value="all">Todos os projetos ({allMyTasks.length})</option>
                                                                {myProjects.map(proj => (
                                                                    <option key={proj.id} value={proj.id}>
                                                                        {proj.name} ({allMyTasks.filter(t => t.projectId === proj.id).length})
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </div>
                                                    )}
                                                </CardHeader>
                                                <CardContent className="px-4 pb-4">
                                                    <div className="space-y-1.5">
                                                        {myTasks.length === 0 && (
                                                            <div className="flex items-center gap-2 py-4 text-muted-foreground/40">
                                                                <CheckCircle2 className="size-4 shrink-0" />
                                                                <p className="text-xs font-bold uppercase tracking-wide">Nenhuma task pendente</p>
                                                            </div>
                                                        )}
                                                        {myTasks.map((task, i) => {
                                                            const done = completedIds.has(task.id);
                                                            const isActive = activeTaskId === task.id;
                                                            const pCfg = priorityConfig[task.priority];
                                                            const proj = projectMap[task.projectId];
                                                            return (
                                                                <motion.div
                                                                    key={task.id}
                                                                    initial={{ opacity: 0, y: 6 }}
                                                                    animate={{ opacity: 1, y: 0 }}
                                                                    transition={{ delay: i * 0.04, duration: 0.2 }}
                                                                    onClick={() => !done && handleSelectTask(task.id)}
                                                                    className={cn(
                                                                        "p-3 rounded-xl border transition-all group",
                                                                        done
                                                                            ? "bg-muted/20 border-border/20 opacity-40 cursor-not-allowed"
                                                                            : isActive
                                                                                ? "bg-primary/5 border-primary/30 cursor-default"
                                                                                : "bg-muted/30 border-border/40 hover:border-primary/30 hover:bg-primary/5 cursor-pointer"
                                                                    )}
                                                                >
                                                                    <div className="flex items-start gap-2">
                                                                        <button
                                                                            onClick={e => { e.stopPropagation(); if (!done) toggleComplete(task.id); }}
                                                                            className="mt-0.5 shrink-0"
                                                                        >
                                                                            {done
                                                                                ? <CheckCircle2 className="size-3.5 text-emerald-500" />
                                                                                : <div className={cn("size-3.5 rounded-full border-2 transition-colors", isActive ? "border-primary" : "border-muted-foreground/30 group-hover:border-primary/50")} />
                                                                            }
                                                                        </button>
                                                                        <div className="flex-1 min-w-0">
                                                                            <p className={cn(
                                                                                "text-xs font-bold uppercase tracking-tight leading-snug",
                                                                                done ? "line-through text-muted-foreground/30" : "group-hover:text-primary transition-colors"
                                                                            )}>
                                                                                {task.title}
                                                                            </p>
                                                                            <div className="flex items-center gap-1.5 mt-1">
                                                                                <span className={cn("flex items-center gap-1 text-[10px] font-black uppercase tracking-widest", pCfg.color)}>
                                                                                    <span className={cn("size-1.5 rounded-full", pCfg.dot)} />
                                                                                    {pCfg.label}
                                                                                </span>
                                                                                {proj && (
                                                                                    <span className="text-[11px] font-bold text-muted-foreground/50 uppercase truncate">{proj.name}</span>
                                                                                )}
                                                                            </div>
                                                                        </div>
                                                                        {isActive && <ChevronRight className="size-3.5 text-primary shrink-0 mt-0.5" />}
                                                                    </div>
                                                                </motion.div>
                                                            );
                                                        })}
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        </motion.div>
                                    </div>
                                </aside>

                                {/* ── Col 2: Detalhe da Task (flex-1, scroll próprio) ── */}
                                <main className="flex-1 min-w-0 py-5 flex flex-col overflow-hidden">
                                    <AnimatePresence mode="wait">
                                        <motion.div
                                            key={activeTaskId ?? "empty"}
                                            initial={{ opacity: 0, y: 8 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0 }}
                                            transition={{ duration: 0.2 }}
                                            className="flex flex-col flex-1 min-h-0"
                                        >
                                            {/* Card sem overflow-hidden para sticky funcionar */}
                                            <div className="flex flex-col flex-1 min-h-0 rounded-2xl border border-border/50 bg-card shadow-sm">

                                                {/* Header sticky — conteúdo passa por baixo */}
                                                <div className="sticky top-0 z-10 bg-card rounded-t-2xl shrink-0 flex items-center justify-between gap-3 px-4 pt-4 pb-3 border-b border-border/30">
                                                    <div className="flex items-center gap-2">
                                                        <FolderKanban className="size-3.5 text-primary shrink-0" />
                                                        <span className="text-xs font-black uppercase tracking-[0.18em] text-foreground/80">
                                                            {activeTaskId ? "Detalhes da Task" : "Selecione uma Task"}
                                                        </span>
                                                    </div>

                                                    {/* CTA no header */}
                                                    {activeTaskId && (
                                                        !timerStarted ? (
                                                            <Button
                                                                onClick={handleConfirmStart}
                                                                size="sm"
                                                                className="h-7 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest gap-1.5 shadow-md shadow-primary/20"
                                                            >
                                                                <Zap className="size-3 fill-white" />
                                                                Iniciar Sessão
                                                            </Button>
                                                        ) : (
                                                            <Button
                                                                onClick={() => toggleComplete(activeTaskId)}
                                                                size="sm"
                                                                className={cn(
                                                                    "h-7 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest gap-1.5",
                                                                    completedIds.has(activeTaskId)
                                                                        ? "bg-muted hover:bg-muted/80 text-muted-foreground shadow-none"
                                                                        : "bg-emerald-500 hover:bg-emerald-600 text-white shadow-md shadow-emerald-500/20"
                                                                )}
                                                            >
                                                                <CheckCircle2 className="size-3" />
                                                                {completedIds.has(activeTaskId) ? "Desmarcar" : "Finalizar Task"}
                                                            </Button>
                                                        )
                                                    )}
                                                </div>

                                                {/* Conteúdo com scroll — passa por baixo do header fixo */}
                                                <div className="flex-1 overflow-y-auto px-4 pb-6 pt-4">
                                                    {activeTaskId ? (
                                                        <TaskDetailContent
                                                            taskId={activeTaskId}
                                                            onConfirmStart={handleConfirmStart}
                                                            timerStarted={timerStarted}
                                                            onComplete={() => toggleComplete(activeTaskId)}
                                                            isCompleted={completedIds.has(activeTaskId)}
                                                        />
                                                    ) : (
                                                        <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
                                                            <ListTodo className="size-8 text-muted-foreground/20" />
                                                            <p className="text-xs font-black uppercase tracking-[0.18em] text-muted-foreground/30">Selecione uma task na lista ao lado</p>
                                                            <p className="text-[11px] font-bold text-muted-foreground/20 uppercase tracking-widest">O timer só inicia após confirmar o início</p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </motion.div>
                                    </AnimatePresence>
                                </main>

                                {/* ── Col 3: Timer Pomodoro (320px, scroll próprio) ── */}
                                <aside className="w-[320px] shrink-0 overflow-y-auto py-5">
                                    <div className="flex flex-col gap-3">

                                        {/* Widget: Timer */}
                                        <Widget
                                            title={!timerStarted ? "Pomodoro" : phase === "work" ? "Tempo de Foco" : "Pausa Curta"}
                                            icon={!timerStarted || phase === "work" ? Zap : Coffee}
                                            delay={0.1}
                                        >
                                            <div className="flex flex-col items-center gap-5 pt-2">
                                                {/* Phase badge */}
                                                <div className={cn(
                                                    "flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[10px] font-black uppercase tracking-widest transition-all",
                                                    !timerStarted
                                                        ? "bg-muted/40 border-border/30 text-muted-foreground/40"
                                                        : phase === "work"
                                                            ? "bg-primary/10 border-primary/20 text-primary"
                                                            : "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
                                                )}>
                                                    {!timerStarted ? "Aguardando início"
                                                        : phase === "work" ? "Foco ativo"
                                                            : "Descanse um pouco"}
                                                </div>

                                                {/* SVG ring */}
                                                <div className="relative flex items-center justify-center">
                                                    <svg width="148" height="148" viewBox="0 0 120 120" className="-rotate-90">
                                                        <circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" strokeWidth="5" className="text-border/30" />
                                                        <motion.circle
                                                            cx="60" cy="60" r="54" fill="none"
                                                            stroke={!timerStarted ? "hsl(var(--border))" : phase === "work" ? "hsl(var(--primary))" : "hsl(142 71% 45%)"}
                                                            strokeWidth="5" strokeLinecap="round"
                                                            strokeDasharray={circumference}
                                                            strokeDashoffset={circumference * (1 - progress)}
                                                            style={{ transition: "stroke-dashoffset 1s linear, stroke 0.5s ease" }}
                                                        />
                                                    </svg>
                                                    <div className="absolute flex flex-col items-center">
                                                        <span className={cn(
                                                            "text-4xl font-black font-mono tracking-tighter tabular-nums transition-colors",
                                                            !timerStarted ? "text-muted-foreground/25" : "text-foreground"
                                                        )}>
                                                            {mm}:{ss}
                                                        </span>
                                                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 mt-1">
                                                            {!timerStarted ? "–" : phase === "work" ? "foco" : "pausa"}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Controls */}
                                                <AnimatePresence>
                                                    {timerStarted ? (
                                                        <motion.div
                                                            initial={{ opacity: 0, y: 6 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            exit={{ opacity: 0 }}
                                                            className="flex items-center gap-2"
                                                        >
                                                            <Button variant="outline" size="icon" onClick={handleReset}
                                                                className="size-9 rounded-xl border-border/50 text-muted-foreground hover:text-foreground">
                                                                <RotateCcw className="size-3.5" />
                                                            </Button>
                                                            <Button
                                                                onClick={() => setRunning(r => !r)}
                                                                className={cn(
                                                                    "h-10 px-6 rounded-xl font-black uppercase tracking-widest text-[10px] gap-1.5 shadow-md transition-all",
                                                                    phase === "work"
                                                                        ? "bg-primary hover:bg-primary/90 shadow-primary/25"
                                                                        : "bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/25 text-white"
                                                                )}
                                                            >
                                                                {running ? <><Pause className="size-3.5" /> Pausar</> : <><Play className="size-3.5" /> Continuar</>}
                                                            </Button>
                                                            <Button variant="outline" size="icon" onClick={handleSkip}
                                                                className="size-9 rounded-xl border-border/50 text-muted-foreground hover:text-foreground" title="Pular fase">
                                                                <SkipForward className="size-3.5" />
                                                            </Button>
                                                        </motion.div>
                                                    ) : (
                                                        <motion.p
                                                            initial={{ opacity: 0 }}
                                                            animate={{ opacity: 1 }}
                                                            className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground/25 text-center max-w-[180px] leading-relaxed"
                                                        >
                                                            Selecione uma task e confirme o início
                                                        </motion.p>
                                                    )}
                                                </AnimatePresence>
                                            </div>
                                        </Widget>

                                        {/* Widget: Contador de pomodoros */}
                                        {pomodoroCount > 0 && (
                                            <Widget title="Esta Sessão" icon={Flame} delay={0.15}>
                                                <div className="flex items-center justify-between">
                                                    <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Pomodoros completos</span>
                                                    <span className="text-2xl font-black font-mono text-orange-500">{pomodoroCount}</span>
                                                </div>
                                                <div className="flex gap-1 mt-2">
                                                    {Array.from({ length: Math.min(pomodoroCount, 8) }).map((_, i) => (
                                                        <div key={i} className="size-5 rounded-lg bg-orange-500/20 border border-orange-500/30 flex items-center justify-center">
                                                            <Flame className="size-3 text-orange-500" />
                                                        </div>
                                                    ))}
                                                    {pomodoroCount > 8 && (
                                                        <div className="size-5 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
                                                            <span className="text-[8px] font-black text-orange-500">+{pomodoroCount - 8}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </Widget>
                                        )}

                                    </div>
                                </aside>

                            </div>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
