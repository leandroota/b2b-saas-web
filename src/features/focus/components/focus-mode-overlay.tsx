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
    Image as ImageIcon, Link2, ChevronRight, Layers, Timer, Waves,
    StopCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

// ─── Tipos e Constantes ───────────────────────────────────────────────────────
type Phase = "work" | "break";
type FocusMethod = "pomodoro" | "flowmodoro";

const POMODORO_WORK  = 25 * 60;
const POMODORO_BREAK =  5 * 60;
const PRIORITY_ORDER = { URGENT: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };

const priorityConfig = {
    URGENT: { label: "Urgente", color: "text-red-700 dark:text-red-400",       dot: "bg-red-600 dark:bg-red-400",       badge: "bg-red-500/15 text-red-700 dark:text-red-400 border-transparent",       icon: AlertTriangle },
    HIGH:   { label: "Alta",    color: "text-amber-800 dark:text-amber-400",   dot: "bg-amber-600 dark:bg-amber-400",   badge: "bg-amber-500/15 text-amber-800 dark:text-amber-400 border-transparent", icon: ArrowUp },
    MEDIUM: { label: "Média",   color: "text-primary",                         dot: "bg-primary",                       badge: "bg-primary/10 text-primary border-transparent",                          icon: Clock },
    LOW:    { label: "Baixa",   color: "text-muted-foreground",                dot: "bg-muted-foreground",              badge: "bg-muted text-muted-foreground border-transparent",                      icon: ChevronDown },
};

const statusConfig = {
    TODO:        { label: "A fazer",      color: "text-muted-foreground", bg: "bg-muted/40 border-border/40" },
    IN_PROGRESS: { label: "Em andamento", color: "text-primary",          bg: "bg-primary/10 border-primary/30" },
    REVIEW:      { label: "Em revisão",   color: "text-primary",         bg: "bg-primary/10 border-primary/30" },
    DONE:        { label: "Concluído",    color: "text-emerald-700 dark:text-emerald-400",       bg: "bg-emerald-500/10 border-emerald-500/30" },
} as const;
type TaskStatus = keyof typeof statusConfig;
const STATUS_FLOW: TaskStatus[] = ["TODO", "IN_PROGRESS", "REVIEW", "DONE"];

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

// ─── Widget wrapper ───────────────────────────────────────────────────────────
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
                    <span className="text-xs font-semibold text-foreground/80">{title}</span>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                    {children}
                </CardContent>
            </Card>
        </motion.div>
    );
}

// ─── Modal de seleção de método ───────────────────────────────────────────────
function MethodSelectModal({ onSelect, onCancel }: {
    onSelect: (m: FocusMethod) => void;
    onCancel: () => void;
}) {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-0 z-20 flex items-center justify-center bg-background/70 backdrop-blur-sm"
            onClick={onCancel}
        >
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 6 }}
                transition={{ type: "spring", damping: 26, stiffness: 320 }}
                className="w-full max-w-[420px] mx-6 space-y-3"
                onClick={e => e.stopPropagation()}
            >
                {/* Título */}
                <div className="text-center pb-1">
                    <p className="text-xs font-semibold text-foreground/80">Como prefere trabalhar?</p>
                    <p className="mt-1 text-[13px] text-muted-foreground">Escolha o método desta sessão</p>
                </div>

                {/* Pomodoro */}
                <button
                    onClick={() => onSelect("pomodoro")}
                    className="w-full text-left p-4 rounded-2xl border-2 border-border/50 bg-card hover:border-primary/50 hover:bg-primary/[0.03] transition-all group"
                >
                    <div className="flex items-start gap-3.5">
                        <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-primary/15 transition-colors">
                            <Timer className="size-5 text-primary" />
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-0.5">
                                <p className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors">Pomodoro</p>
                                <span className="text-[11px] font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full">25 min · 5 min</span>
                            </div>
                            <p className="text-[11px] font-medium text-muted-foreground leading-relaxed">
                                Ciclos fixos com contagem regressiva. Ideal para quem precisa de <strong className="text-foreground/75">estrutura e ritmo</strong> — você sabe exatamente quanto tempo falta.
                            </p>
                        </div>
                    </div>
                </button>

                {/* Flowmodoro */}
                <button
                    onClick={() => onSelect("flowmodoro")}
                    className="w-full text-left p-4 rounded-2xl border-2 border-border/50 bg-card hover:border-primary/50 hover:bg-primary/[0.03] transition-all group"
                >
                    <div className="flex items-start gap-3.5">
                        <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-primary/15 transition-colors">
                            <Waves className="size-5 text-primary" />
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-0.5">
                                <p className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors">Flowmodoro</p>
                                <span className="text-[11px] font-semibold text-primary/60 bg-primary/10 px-2 py-0.5 rounded-full">Pausa = foco ÷ 5</span>
                            </div>
                            <p className="text-[11px] font-medium text-muted-foreground leading-relaxed">
                                Trabalhe enquanto estiver em flow, <strong className="text-foreground/75">sem interrupções</strong>. Quando parar, você descansa 1/5 do tempo que ficou focado. Ex.: 50 min de foco → 10 min de pausa.
                            </p>
                        </div>
                    </div>
                </button>

                <button
                    onClick={onCancel}
                    className="w-full text-center text-[11px] font-semibold text-muted-foreground hover:text-muted-foreground transition-colors py-1"
                >
                    Cancelar
                </button>
            </motion.div>
        </motion.div>
    );
}

// ─── Conteúdo central: detalhe da task ───────────────────────────────────────
function TaskDetailContent({ taskId, timerStarted, onComplete, isCompleted }: {
    taskId: string;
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
            <p className="text-xs font-semibold text-muted-foreground">Escolha uma tarefa na lista</p>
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
        if (type === "image")  return <ImageIcon className="size-3.5 text-primary" />;
        if (type === "pdf")    return <FileText className="size-3.5 text-red-400" />;
        return <Link2 className="size-3.5 text-primary" />;
    };

    return (
        <div className="space-y-4">
            {/* Header da task */}
            <div className="space-y-3">
                <div className="flex items-start gap-2.5">
                    <button onClick={onComplete} aria-label={isCompleted ? "Reabrir tarefa" : "Concluir tarefa"} aria-pressed={isCompleted} className="relative mt-0.5 shrink-0 rounded-full outline-none before:absolute before:-inset-2 focus-visible:ring-2 focus-visible:ring-primary">
                        {isCompleted
                            ? <CheckCircle2 className="size-4 text-emerald-700 dark:text-emerald-400" />
                            : <Circle className="size-4 text-muted-foreground hover:text-primary transition-colors" />
                        }
                    </button>
                    <h3 className={cn("text-xs font-bold tracking-tight leading-snug flex-1", isCompleted && "line-through text-muted-foreground")}>
                        {task.title}
                    </h3>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                    <Badge variant="outline" className={cn("text-[11px] font-semibold h-5 px-2 shrink-0", pCfg.badge)}>
                        {pCfg.label}
                    </Badge>
                    {project && (
                        <Badge variant="outline" className="gap-1 text-[11px] h-5 px-2 border-border/40 text-muted-foreground font-semibold">
                            <FolderKanban className="size-2.5" />
                            {project.name}
                        </Badge>
                    )}
                    {task.dueDate && (
                        <Badge variant="outline" className="gap-1 text-[11px] h-5 px-2 border-border/40 text-muted-foreground font-semibold">
                            <Calendar className="size-2.5" />
                            {task.dueDate}
                        </Badge>
                    )}
                </div>

                {/* Status flow */}
                <div role="group" aria-label="Status da tarefa" className="flex max-w-full flex-wrap items-center gap-1 rounded-2xl bg-muted p-1">
                    {STATUS_FLOW.map(s => {
                        const cfg = statusConfig[s];
                        return (
                            <button key={s} aria-pressed={localStatus === s} onClick={() => setLocalStatus(s)}
                                className={cn(
                                    "h-8 rounded-full px-3 text-[13px] font-medium whitespace-nowrap transition-all outline-none focus-visible:ring-2 focus-visible:ring-primary",
                                    localStatus === s ? cn(cfg.bg, cfg.color, "shadow-sm") : "text-muted-foreground hover:text-foreground"
                                )}>
                                {cfg.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Descrição */}
            <div>
                <p className="text-[13px] font-medium text-muted-foreground mb-1.5 flex items-center gap-1.5">
                    <AlignLeft className="size-3" /> Descrição
                </p>
                {task.story
                    ? <p className="text-xs font-medium leading-relaxed text-muted-foreground bg-muted/30 rounded-xl p-3 border border-border/30">{task.story}</p>
                    : <p className="text-xs italic text-muted-foreground">Sem descrição.</p>
                }
            </div>

            {/* Checklist */}
            <div>
                <div className="flex items-center justify-between mb-1.5">
                    <p className="text-[13px] font-medium text-muted-foreground flex items-center gap-1.5">
                        <CheckCircle2 className="size-3" /> Checklist
                    </p>
                    <span className="text-[11px] font-semibold text-muted-foreground">{doneCk}/{checklist.length}</span>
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
                                ? <CheckCircle2 className="size-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                                : <Circle className="size-3.5 text-muted-foreground group-hover:text-muted-foreground shrink-0 transition-colors" />
                            }
                            <span className={cn("text-xs font-bold", item.done ? "line-through text-muted-foreground" : "text-foreground")}>
                                {item.text}
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Arquivos */}
            <div>
                <p className="text-[13px] font-medium text-muted-foreground mb-1.5 flex items-center gap-1.5">
                    <Paperclip className="size-3" /> Arquivos vinculados
                </p>
                <div className="space-y-1">
                    {MOCK_FILES.map(file => (
                        <div key={file.id} className="flex items-center gap-2.5 px-3 py-2 rounded-xl border border-border/30 bg-muted/10 hover:bg-muted/20 transition-all cursor-pointer group">
                            <div className="size-6 rounded-lg bg-card/60 border border-border/40 flex items-center justify-center shrink-0">
                                {fileIcon(file.type)}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-bold truncate group-hover:text-primary transition-colors">{file.name}</p>
                                <p className="text-[11px] text-muted-foreground font-bold">{file.size}</p>
                            </div>
                            <ChevronRight className="size-3.5 text-muted-foreground/20 group-hover:text-primary transition-colors" />
                        </div>
                    ))}
                </div>
            </div>

            {/* Notas */}
            <div>
                <p className="text-[13px] font-medium text-muted-foreground mb-1.5 flex items-center gap-1.5">
                    <StickyNote className="size-3" /> Notas da Sessão
                </p>
                <textarea placeholder="Anote pensamentos, bloqueios ou próximos passos..." rows={3}
                    className="w-full resize-none rounded-xl border border-border/40 bg-muted/10 px-3 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all leading-relaxed font-medium" />
            </div>

            {/* Comentários */}
            <div>
                <p className="text-[13px] font-medium text-muted-foreground mb-2 flex items-center gap-1.5">
                    <MessageSquare className="size-3" /> Comentários ({comments.length})
                </p>
                <div className="flex items-start gap-2 mb-3">
                    <Avatar className="size-6 shrink-0 border border-border/40">
                        <AvatarImage src="https://avatar.vercel.sh/me" />
                        <AvatarFallback className="text-[11px] font-semibold">Eu</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 relative">
                        <textarea value={comment} onChange={e => setComment(e.target.value)}
                            onKeyDown={e => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) sendComment(); }}
                            placeholder="Comentar... (⌘+Enter)" rows={2}
                            className="w-full resize-none rounded-xl border border-border/40 bg-muted/10 px-3 py-2 pr-8 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all leading-relaxed font-medium" />
                        <button onClick={sendComment} disabled={!comment.trim()}
                            className="absolute right-2 bottom-2 size-5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 flex items-center justify-center transition-all disabled:opacity-30 disabled:pointer-events-none">
                            <Send className="size-2.5" />
                        </button>
                    </div>
                </div>
                <div className="space-y-2.5">
                    {comments.map(cm => (
                        <div key={cm.id} className="flex items-start gap-2">
                            <Avatar className="size-6 shrink-0 border border-border/40">
                                <AvatarImage src={cm.avatar} />
                                <AvatarFallback className="text-[11px] font-semibold">{cm.author[0]}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-0.5">
                                    <span className="text-[11px] font-semibold text-foreground">{cm.author}</span>
                                    <span className="text-[11px] font-bold text-muted-foreground">{cm.time}</span>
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

    // Método
    const [method, setMethod]                 = useState<FocusMethod | null>(null);
    const [showMethodSelect, setShowMethodSelect] = useState(false);

    // Timer
    const [phase, setPhase]             = useState<Phase>("work");
    const [remaining, setRemaining]     = useState(POMODORO_WORK);
    const [running, setRunning]         = useState(false);
    const [cycleCount, setCycleCount]   = useState(0);
    const [timerStarted, setTimerStarted] = useState(false);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // Flowmodoro específico
    const [flowElapsed, setFlowElapsed]           = useState(0); // conta pra cima durante trabalho
    const [flowBreakDuration, setFlowBreakDuration] = useState(0); // duração calculada do descanso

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

    // ── Timer tick ────────────────────────────────────────────────────────────
    const tick = useCallback(() => {
        // Flowmodoro em trabalho: conta pra cima
        if (method === "flowmodoro" && phase === "work") {
            setFlowElapsed(prev => prev + 1);
            return;
        }
        // Todos os outros casos: contagem regressiva
        setRemaining(prev => {
            if (prev <= 1) {
                setRunning(false);
                if (phase === "work") {
                    setCycleCount(c => c + 1);
                    setPhase("break");
                    return POMODORO_BREAK;
                } else {
                    setPhase("work");
                    if (method === "flowmodoro") setFlowElapsed(0);
                    return POMODORO_WORK;
                }
            }
            return prev - 1;
        });
    }, [phase, method]);

    useEffect(() => {
        if (running) { intervalRef.current = setInterval(tick, 1000); }
        else { if (intervalRef.current) clearInterval(intervalRef.current); }
        return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
    }, [running, tick]);

    // Reset ao fechar o modo foco
    useEffect(() => {
        if (!focusMode) {
            setRunning(false); setPhase("work"); setRemaining(POMODORO_WORK);
            setCycleCount(0); setCompletedIds(new Set()); setActiveTaskId(null);
            setTimerStarted(false); setProjectFilter("all");
            setMethod(null); setShowMethodSelect(false);
            setFlowElapsed(0); setFlowBreakDuration(0);
        }
    }, [focusMode]);

    // ── Handlers ──────────────────────────────────────────────────────────────
    const handleSelectTask = (id: string) => {
        if (activeTaskId === id) return;
        setActiveTaskId(id);
        setRunning(false); setTimerStarted(false);
        setPhase("work"); setRemaining(POMODORO_WORK);
        setMethod(null); setShowMethodSelect(false);
        setFlowElapsed(0); setFlowBreakDuration(0);
    };

    // Clicou em "Iniciar sessão" → abre seleção de método
    const handleConfirmStart = () => setShowMethodSelect(true);

    // Escolheu o método → inicia o timer
    const handleStartWithMethod = (m: FocusMethod) => {
        setMethod(m);
        setShowMethodSelect(false);
        setTimerStarted(true);
        setPhase("work");
        setFlowElapsed(0);
        setRemaining(POMODORO_WORK);
        setRunning(true);
    };

    // Flowmodoro: parar fase de trabalho e iniciar descanso proporcional
    const handleStopFlow = () => {
        const breakDuration = Math.max(Math.ceil(flowElapsed / 5), 60); // mínimo 1 min
        setFlowBreakDuration(breakDuration);
        setRunning(false);
        setCycleCount(c => c + 1);
        setPhase("break");
        setRemaining(breakDuration);
        setFlowElapsed(0);
        setTimeout(() => setRunning(true), 100); // auto-inicia o descanso
    };

    const handleReset = () => {
        setRunning(false);
        if (method === "flowmodoro" && phase === "work") {
            setFlowElapsed(0);
        } else if (method === "flowmodoro" && phase === "break") {
            setRemaining(flowBreakDuration);
        } else {
            setRemaining(phase === "work" ? POMODORO_WORK : POMODORO_BREAK);
        }
    };

    const handleSkip = () => {
        if (method === "flowmodoro" && phase === "work") {
            handleStopFlow();
            return;
        }
        setRunning(false);
        const next: Phase = phase === "work" ? "break" : "work";
        if (phase === "work") setCycleCount(c => c + 1);
        setPhase(next);
        if (method === "flowmodoro" && next === "work") {
            setFlowElapsed(0);
        }
        setRemaining(next === "work" ? POMODORO_WORK : POMODORO_BREAK);
    };

    const toggleComplete = (id: string) => setCompletedIds(prev => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id); else next.add(id);
        return next;
    });

    // ── Display ───────────────────────────────────────────────────────────────
    const isFlowWork = method === "flowmodoro" && phase === "work";
    const displaySeconds = isFlowWork ? flowElapsed : remaining;
    const mm = String(Math.floor(displaySeconds / 60)).padStart(2, "0");
    const ss = String(displaySeconds % 60).padStart(2, "0");

    const phaseDuration = method === "flowmodoro"
        ? (phase === "break" ? (flowBreakDuration || POMODORO_BREAK) : POMODORO_WORK)
        : (phase === "work" ? POMODORO_WORK : POMODORO_BREAK);
    const progress = isFlowWork ? 0 : (1 - remaining / phaseDuration);
    const circumference = 2 * Math.PI * 54;

    // Labels adaptativos
    const methodLabel = method === "flowmodoro" ? "Flowmodoro" : "Pomodoro";
    const phaseLabel = !timerStarted
        ? "Modo foco"
        : method === "flowmodoro"
            ? phase === "work" ? "Em flow" : "Pausa do Flowmodoro"
            : phase === "work" ? "Sessão Pomodoro" : "Pausa";

    const timerWidgetTitle = !timerStarted
        ? "Método"
        : method === "flowmodoro"
            ? phase === "work" ? "Em flow" : "Pausa Proporcional"
            : phase === "work" ? "Tempo de foco" : "Pausa curta";

    const timerWidgetIcon = !timerStarted
        ? Zap
        : method === "flowmodoro"
            ? phase === "work" ? Waves : Coffee
            : phase === "work" ? Zap : Coffee;

    const isFlowColor = method === "flowmodoro";
    const ringColor = !timerStarted
        ? "hsl(var(--border))"
        : isFlowWork
            ? "hsl(263 70% 60%)"   // violeta para flowmodoro work
            : phase === "work"
                ? "hsl(var(--primary))"
                : "hsl(142 71% 45%)";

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
                    {/* Top bar */}
                    <header className="shrink-0 h-14 flex items-center justify-between px-6 border-b border-border/50 bg-background/80 backdrop-blur-xl">
                        <div className="flex items-center gap-2.5">
                            <div className={cn(
                                "size-7 rounded-xl flex items-center justify-center transition-colors",
                                timerStarted && phase === "break" ? "bg-emerald-500/20"
                                    : timerStarted && isFlowWork ? "bg-primary/20"
                                    : "bg-primary/20"
                            )}>
                                {timerStarted && phase === "break" ? <Coffee className="size-3.5 text-emerald-700 dark:text-emerald-400" />
                                    : timerStarted && isFlowWork ? <Waves className="size-3.5 text-primary" />
                                    : <Zap className="size-3.5 text-primary fill-primary" />
                                }
                            </div>
                            <div>
                                <span className="text-[11px] font-semibold text-muted-foreground">Flyproj · </span>
                                <span className="text-xs font-semibold text-foreground">{phaseLabel}</span>
                            </div>
                            {cycleCount > 0 && (
                                <div className={cn(
                                    "flex items-center gap-1 px-2.5 py-1 rounded-full border ml-2",
                                    method === "flowmodoro"
                                        ? "bg-primary/10 border-primary/20"
                                        : "bg-amber-500/10 border-amber-500/20"
                                )}>
                                    {method === "flowmodoro"
                                        ? <Waves className="size-3 text-primary" />
                                        : <Flame className="size-3 text-amber-800 dark:text-amber-400" />
                                    }
                                    <span className={cn(
                                        "text-[11px] font-semibold",
                                        method === "flowmodoro" ? "text-primary" : "text-amber-800 dark:text-amber-400"
                                    )}>
                                        {cycleCount}×
                                    </span>
                                </div>
                            )}
                        </div>
                        <Button variant="ghost" size="sm" onClick={toggleFocusMode}
                            className="h-8 gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground">
                            <X className="size-3.5" />
                            Sair do foco
                        </Button>
                    </header>

                    {/* Body */}
                    <div className="flex-1 overflow-hidden relative">
                        <div className="max-w-[1440px] h-full mx-auto px-6 sm:px-8">
                            <div className="flex gap-5 h-full">

                                {/* ── Col 1: Lista de Tasks ── */}
                                <aside className="w-[320px] shrink-0 overflow-y-auto py-5">
                                    <div className="flex flex-col gap-3">
                                        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: 0 }}>
                                            <Card className="border-border/50 bg-card shadow-sm rounded-2xl overflow-hidden">
                                                <CardHeader className="px-4 pt-4 pb-3 space-y-0">
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-2">
                                                            <ListTodo className="size-3.5 text-primary" />
                                                            <span className="text-xs font-semibold text-foreground/80">Minhas tarefas</span>
                                                        </div>
                                                        <span className="text-[11px] font-semibold text-muted-foreground">
                                                            {completedIds.size}/{myTasks.length}
                                                        </span>
                                                    </div>
                                                    {myProjects.length > 1 && (
                                                        <div className="relative mt-2">
                                                            <Layers className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3 text-muted-foreground pointer-events-none" />
                                                            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 size-3 text-muted-foreground pointer-events-none" />
                                                            <select
                                                                value={projectFilter}
                                                                onChange={e => { setProjectFilter(e.target.value); setActiveTaskId(null); }}
                                                                className="w-full h-8 pl-7 pr-7 rounded-xl border border-border/40 bg-muted/30 text-[11px] font-semibold text-foreground appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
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
                                                            <div className="flex items-center gap-2 py-4 text-muted-foreground">
                                                                <CheckCircle2 className="size-4 shrink-0" />
                                                                <p className="text-xs font-bold">Nenhuma tarefa pendente</p>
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
                                                                            aria-label={done ? `${task.title}, concluída` : `Concluir ${task.title}`}
                                                                            className="relative mt-0.5 shrink-0 rounded-full outline-none before:absolute before:-inset-2.5 focus-visible:ring-2 focus-visible:ring-primary"
                                                                        >
                                                                            {done
                                                                                ? <CheckCircle2 className="size-3.5 text-emerald-700 dark:text-emerald-400" />
                                                                                : <div className={cn("size-3.5 rounded-full border-2 transition-colors", isActive ? "border-primary" : "border-muted-foreground/30 group-hover:border-primary/50")} />
                                                                            }
                                                                        </button>
                                                                        <div className="flex-1 min-w-0">
                                                                            <p className={cn(
                                                                                "text-xs font-bold tracking-tight leading-snug",
                                                                                done ? "line-through text-muted-foreground" : "group-hover:text-primary transition-colors"
                                                                            )}>
                                                                                {task.title}
                                                                            </p>
                                                                            <div className="flex items-center gap-1.5 mt-1">
                                                                                <span className={cn("flex items-center gap-1 text-[11px] font-semibold", pCfg.color)}>
                                                                                    <span className={cn("size-1.5 rounded-full", pCfg.dot)} />
                                                                                    {pCfg.label}
                                                                                </span>
                                                                                {proj && (
                                                                                    <span className="text-[11px] font-bold text-muted-foreground truncate">{proj.name}</span>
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

                                {/* ── Col 2: Detalhe da Task ── */}
                                <main className="flex-1 min-w-0 py-5 flex flex-col overflow-hidden">
                                    <AnimatePresence mode="wait">
                                        <motion.div
                                            key={activeTaskId ?? "empty"}
                                            initial={{ opacity: 0, y: 8 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0 }}
                                            transition={{ duration: 0.2 }}
                                            className="flex flex-col flex-1 min-h-0 relative"
                                        >
                                            <div className="flex flex-col flex-1 min-h-0 rounded-2xl border border-border/50 bg-card shadow-sm">

                                                {/* Header sticky */}
                                                <div className="sticky top-0 z-10 bg-card rounded-t-2xl shrink-0 flex items-center justify-between gap-3 px-4 pt-4 pb-3 border-b border-border/30">
                                                    <div className="flex items-center gap-2">
                                                        <FolderKanban className="size-3.5 text-primary shrink-0" />
                                                        <span className="text-xs font-semibold text-foreground/80">
                                                            {activeTaskId ? "Detalhes" : "Selecione uma tarefa"}
                                                        </span>
                                                    </div>

                                                    {activeTaskId && (
                                                        !timerStarted ? (
                                                            <Button
                                                                onClick={handleConfirmStart}
                                                                size="sm"
                                                                className="h-7 px-4 rounded-xl text-[11px] font-semibold gap-1.5 shadow-sm"
                                                            >
                                                                <Zap className="size-3 fill-white" />
                                                                Iniciar sessão
                                                            </Button>
                                                        ) : (
                                                            <Button
                                                                onClick={() => toggleComplete(activeTaskId)}
                                                                size="sm"
                                                                className={cn(
                                                                    "h-7 px-4 rounded-xl text-[11px] font-semibold gap-1.5",
                                                                    completedIds.has(activeTaskId)
                                                                        ? "bg-muted hover:bg-muted/80 text-muted-foreground shadow-none"
                                                                        : "bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-400 dark:text-emerald-950 dark:hover:bg-emerald-300"
                                                                )}
                                                            >
                                                                <CheckCircle2 className="size-3" />
                                                                {completedIds.has(activeTaskId) ? "Desmarcar" : "Concluir tarefa"}
                                                            </Button>
                                                        )
                                                    )}
                                                </div>

                                                {/* Conteúdo scrollável */}
                                                <div className="flex-1 overflow-y-auto px-4 pb-6 pt-4">
                                                    {activeTaskId ? (
                                                        <TaskDetailContent
                                                            taskId={activeTaskId}
                                                            timerStarted={timerStarted}
                                                            onComplete={() => toggleComplete(activeTaskId)}
                                                            isCompleted={completedIds.has(activeTaskId)}
                                                        />
                                                    ) : (
                                                        <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
                                                            <ListTodo className="size-8 text-muted-foreground/20" />
                                                            <p className="text-xs font-semibold text-muted-foreground">Escolha uma tarefa na lista</p>
                                                            <p className="text-[11px] font-bold text-muted-foreground/20">O cronômetro só começa depois que você confirmar</p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Modal de seleção de método — sobrepõe o card do centro */}
                                            <AnimatePresence>
                                                {showMethodSelect && (
                                                    <MethodSelectModal
                                                        onSelect={handleStartWithMethod}
                                                        onCancel={() => setShowMethodSelect(false)}
                                                    />
                                                )}
                                            </AnimatePresence>
                                        </motion.div>
                                    </AnimatePresence>
                                </main>

                                {/* ── Col 3: Timer ── */}
                                <aside className="w-[320px] shrink-0 overflow-y-auto py-5">
                                    <div className="flex flex-col gap-3">

                                        <Widget title={timerWidgetTitle} icon={timerWidgetIcon} delay={0.1}>
                                            <div className="flex flex-col items-center gap-5 pt-2">

                                                {/* Phase badge */}
                                                <div className={cn(
                                                    "flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-semibold transition-all",
                                                    !timerStarted
                                                        ? "bg-muted/40 border-border/30 text-muted-foreground"
                                                        : isFlowWork
                                                            ? "bg-primary/10 border-primary/20 text-primary"
                                                            : phase === "work"
                                                                ? "bg-primary/10 border-primary/20 text-primary"
                                                                : "bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400"
                                                )}>
                                                    {!timerStarted
                                                        ? "Aguardando início"
                                                        : isFlowWork
                                                            ? "Flow ativo — sem limite"
                                                            : phase === "work" ? "Foco ativo"
                                                            : "Descanse um pouco"}
                                                </div>

                                                {/* SVG ring */}
                                                <div className="relative flex items-center justify-center">
                                                    <svg
                                                        width="148" height="148" viewBox="0 0 120 120"
                                                        className={cn("-rotate-90", isFlowWork && running && "animate-spin [animation-duration:8s]")}
                                                    >
                                                        <circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" strokeWidth="5" className="text-border/30" />
                                                        <motion.circle
                                                            cx="60" cy="60" r="54" fill="none"
                                                            stroke={ringColor}
                                                            strokeWidth="5" strokeLinecap="round"
                                                            strokeDasharray={circumference}
                                                            strokeDashoffset={isFlowWork
                                                                ? circumference * 0.85   // arco parcial fixo durante flow
                                                                : circumference * (1 - progress)
                                                            }
                                                            style={{ transition: "stroke-dashoffset 1s linear, stroke 0.5s ease" }}
                                                        />
                                                    </svg>
                                                    <div className="absolute flex flex-col items-center">
                                                        <span className={cn(
                                                            "text-4xl font-bold font-mono tracking-tighter tabular-nums transition-colors",
                                                            !timerStarted ? "text-muted-foreground/25"
                                                                : isFlowWork ? "text-primary"
                                                                : "text-foreground"
                                                        )}>
                                                            {mm}:{ss}
                                                        </span>
                                                        <span className={cn(
                                                            "text-[11px] font-semibold mt-1 transition-colors",
                                                            !timerStarted ? "text-muted-foreground"
                                                                : isFlowWork ? "text-primary"
                                                                : "text-muted-foreground"
                                                        )}>
                                                            {!timerStarted ? "–"
                                                                : isFlowWork ? "em flow"
                                                                : phase === "work" ? "foco"
                                                                : "pausa"}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Método selecionado (badge) */}
                                                {timerStarted && method && (
                                                    <div className={cn(
                                                        "flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-semibold",
                                                        method === "flowmodoro"
                                                            ? "bg-primary/10 border-primary/20 text-primary/70"
                                                            : "bg-primary/10 border-primary/20 text-primary"
                                                    )}>
                                                        {method === "flowmodoro"
                                                            ? <><Waves className="size-3" /> Flowmodoro</>
                                                            : <><Timer className="size-3" /> Pomodoro</>
                                                        }
                                                    </div>
                                                )}

                                                {/* Controles */}
                                                <AnimatePresence>
                                                    {timerStarted ? (
                                                        <motion.div
                                                            initial={{ opacity: 0, y: 6 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            exit={{ opacity: 0 }}
                                                            className="flex items-center gap-2"
                                                        >
                                                            <Button variant="outline" size="icon" aria-label="Reiniciar fase" onClick={handleReset}
                                                                className="size-9 rounded-xl border-border/50 text-muted-foreground hover:text-foreground"
                                                                title="Reiniciar fase">
                                                                <RotateCcw className="size-3.5" />
                                                            </Button>

                                                            <Button
                                                                onClick={() => setRunning(r => !r)}
                                                                className={cn(
                                                                    "h-10 px-6 rounded-xl font-semibold text-[11px] gap-1.5 shadow-md transition-all",
                                                                    isFlowWork
                                                                        ? "bg-primary hover:bg-primary text-white"
                                                                        : phase === "work"
                                                                            ? "bg-primary hover:bg-primary/90"
                                                                            : "bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-500/25"
                                                                )}
                                                            >
                                                                {running ? <><Pause className="size-3.5" /> Pausar</> : <><Play className="size-3.5" /> Continuar</>}
                                                            </Button>

                                                            {/* Flowmodoro: "Parar Flow" | Pomodoro: "Pular" */}
                                                            {isFlowWork ? (
                                                                <Button
                                                                    variant="outline" size="icon"
                                                                    onClick={handleStopFlow}
                                                                    className="size-9 rounded-xl border-primary/30 text-primary hover:bg-primary/10"
                                                                    title="Parar flow e iniciar descanso proporcional"
                                                                >
                                                                    <StopCircle className="size-3.5" />
                                                                </Button>
                                                            ) : (
                                                                <Button variant="outline" size="icon" aria-label="Pular fase" onClick={handleSkip}
                                                                    className="size-9 rounded-xl border-border/50 text-muted-foreground hover:text-foreground"
                                                                    title="Pular fase">
                                                                    <SkipForward className="size-3.5" />
                                                                </Button>
                                                            )}
                                                        </motion.div>
                                                    ) : (
                                                        <motion.p
                                                            initial={{ opacity: 0 }}
                                                            animate={{ opacity: 1 }}
                                                            className="text-[11px] font-bold text-muted-foreground/25 text-center max-w-[180px] leading-relaxed"
                                                        >
                                                            Escolha uma tarefa e confirme o início
                                                        </motion.p>
                                                    )}
                                                </AnimatePresence>

                                                {/* Flowmodoro: mostra quanto tempo de descanso vai ganhar */}
                                                {isFlowWork && running && flowElapsed >= 60 && (
                                                    <motion.div
                                                        initial={{ opacity: 0, y: 4 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20"
                                                    >
                                                        <Coffee className="size-3 text-emerald-700 dark:text-emerald-400" />
                                                        <span className="text-[11px] font-semibold text-emerald-600">
                                                            Pausa ganha: {String(Math.floor(Math.ceil(flowElapsed / 5) / 60)).padStart(2, "0")}:{String(Math.ceil(flowElapsed / 5) % 60).padStart(2, "0")}
                                                        </span>
                                                    </motion.div>
                                                )}
                                            </div>
                                        </Widget>

                                        {/* Contador de ciclos */}
                                        {cycleCount > 0 && (
                                            <Widget
                                                title="Esta Sessão"
                                                icon={method === "flowmodoro" ? Waves : Flame}
                                                delay={0.15}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <span className="text-[11px] font-bold text-muted-foreground">
                                                        {method === "flowmodoro" ? "Sessões de flow" : "Pomodoros completos"}
                                                    </span>
                                                    <span className={cn(
                                                        "text-2xl font-semibold font-mono",
                                                        method === "flowmodoro" ? "text-primary" : "text-amber-800 dark:text-amber-400"
                                                    )}>
                                                        {cycleCount}
                                                    </span>
                                                </div>
                                                <div className="flex gap-1 mt-2">
                                                    {Array.from({ length: Math.min(cycleCount, 8) }).map((_, i) => (
                                                        <div key={i} className={cn(
                                                            "size-5 rounded-lg flex items-center justify-center",
                                                            method === "flowmodoro"
                                                                ? "bg-primary/20 border border-primary/30"
                                                                : "bg-amber-500/20 border border-amber-500/30"
                                                        )}>
                                                            {method === "flowmodoro"
                                                                ? <Waves className="size-3 text-primary" />
                                                                : <Flame className="size-3 text-amber-800 dark:text-amber-400" />
                                                            }
                                                        </div>
                                                    ))}
                                                    {cycleCount > 8 && (
                                                        <div className={cn(
                                                            "size-5 rounded-lg flex items-center justify-center",
                                                            method === "flowmodoro"
                                                                ? "bg-primary/10 border border-primary/20"
                                                                : "bg-amber-500/10 border border-amber-500/20"
                                                        )}>
                                                            <span className={cn(
                                                                "text-[11px] font-semibold",
                                                                method === "flowmodoro" ? "text-primary" : "text-amber-800 dark:text-amber-400"
                                                            )}>
                                                                +{cycleCount - 8}
                                                            </span>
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
