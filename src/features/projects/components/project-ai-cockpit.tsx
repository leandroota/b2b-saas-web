"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { CheckCircle2, FileText, Layout, MessageSquare, Plus, Sparkles, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/use-app-store";

const AGENTS = [
    { id: "prd", name: "Arquiteto de PRD", status: "Pronto", icon: Layout, desc: "Cria especificações completas a partir de notas." },
    { id: "story", name: "Mestre de histórias", status: "Pronto", icon: MessageSquare, desc: "Quebra requisitos em histórias de usuário e tarefas." },
    { id: "risk", name: "Analista de risco", status: "Beta", icon: Zap, desc: "Identifica gargalos e riscos técnicos." },
] as const;

const STORIES = [
    "Como admin, quero visualizar o log de acessos",
    "Como admin, quero restringir edições por geolocalização",
];

export function ProjectAICockpit() {
    const params = useParams();
    const projectId = params.id as string;
    const addBoardTask = useAppStore((s) => s.addBoardTask);
    const [agentId, setAgentId] = useState<(typeof AGENTS)[number]["id"]>("prd");
    const [notes, setNotes] = useState("");
    const [generating, setGenerating] = useState(false);
    const [done, setDone] = useState(false);
    const [created, setCreated] = useState<string | null>(null);

    const agent = AGENTS.find((a) => a.id === agentId)!;

    const generate = () => {
        setGenerating(true);
        setCreated(null);
        setTimeout(() => { setGenerating(false); setDone(true); }, 1800);
    };

    const createCards = (status: "BACKLOG" | "TODO") => {
        STORIES.forEach((title) => addBoardTask({ projectId, title, status, priority: "MEDIUM", labels: ["IA"] }));
        setCreated(status === "BACKLOG" ? `${STORIES.length} tarefas adicionadas ao Backlog` : `${STORIES.length} cards criados em A fazer`);
    };

    return (
        <div className="h-full overflow-y-auto">
            <div className="mx-auto grid w-full max-w-4xl gap-6 px-4 pb-10 pt-2 sm:px-8 md:grid-cols-[280px_minmax(0,1fr)]">
                <div className="space-y-4">
                    <div className="space-y-1">
                        <h2 className="flex items-center gap-2 text-[22px] font-semibold leading-tight tracking-tight">
                            <Sparkles className="size-5 text-primary" aria-hidden />
                            Agentes de IA
                        </h2>
                        <p className="text-[15px] text-muted-foreground">Transforme notas em especificações e tarefas</p>
                    </div>

                    <div role="radiogroup" aria-label="Agente" className="space-y-2">
                        {AGENTS.map((a) => (
                            <button
                                key={a.id}
                                role="radio"
                                aria-checked={agentId === a.id}
                                onClick={() => setAgentId(a.id)}
                                className={cn(
                                    "w-full rounded-2xl p-4 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary",
                                    agentId === a.id ? "bg-primary/10 ring-1 ring-primary/40" : "bg-muted/60 hover:bg-muted"
                                )}
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <a.icon className="size-5 text-primary" aria-hidden />
                                    <Badge variant="secondary">{a.status}</Badge>
                                </div>
                                <p className="mt-2 text-sm font-semibold">{a.name}</p>
                                <p className="mt-0.5 text-[13px] leading-snug text-muted-foreground">{a.desc}</p>
                            </button>
                        ))}
                    </div>
                </div>

                <Card className="min-h-[420px] gap-5 px-6 py-6">
                    {!done && !generating && (
                        <div className="flex flex-1 flex-col gap-5">
                            <div className="space-y-1">
                                <h3 className="text-[17px] font-semibold tracking-tight">{agent.name}</h3>
                                <p className="text-[13px] text-muted-foreground">Cole a transcrição de uma reunião ou suas anotações. O agente organiza o conteúdo em um rascunho.</p>
                            </div>
                            <textarea
                                aria-label="Anotações ou transcrição"
                                placeholder="Cole aqui as anotações da reunião"
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                className="min-h-[160px] flex-1 resize-none rounded-2xl bg-muted px-4 py-3 text-sm placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary"
                            />
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <p className="text-xs text-muted-foreground">Prévia de demonstração: o rascunho gerado é um exemplo.</p>
                                <Button onClick={generate} disabled={!notes.trim()} className="px-5 disabled:opacity-40">
                                    <Zap className="size-4" />
                                    Gerar rascunho
                                </Button>
                            </div>
                        </div>
                    )}

                    {generating && (
                        <div role="status" aria-live="polite" className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
                            <Sparkles className="size-8 text-primary motion-safe:animate-pulse" aria-hidden />
                            <div className="space-y-1">
                                <h3 className="text-[17px] font-semibold tracking-tight">Gerando o rascunho…</h3>
                                <p className="text-[13px] text-muted-foreground">Extraindo histórias, regras e tarefas das suas notas</p>
                            </div>
                        </div>
                    )}

                    {done && (
                        <div className="flex flex-1 flex-col gap-5">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <span className="flex items-center gap-2 text-[13px] font-medium text-emerald-800 dark:text-emerald-400">
                                    <CheckCircle2 className="size-4" aria-hidden /> Rascunho pronto
                                </span>
                                <Button variant="ghost" onClick={() => { setDone(false); setCreated(null); }}>Novo rascunho</Button>
                            </div>
                            <div className="flex-1 space-y-4 rounded-2xl bg-muted/60 p-5">
                                <div className="flex items-center gap-2.5">
                                    <FileText className="size-5 text-primary" aria-hidden />
                                    <h3 className="text-[15px] font-semibold">Especificação para o dashboard administrativo</h3>
                                </div>
                                <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
                                    <p className="font-semibold text-foreground">Resumo executivo</p>
                                    <p>O sistema permitirá que administradores gerenciem papéis e permissões de forma visual.</p>
                                    <p className="font-semibold text-foreground">Histórias identificadas</p>
                                    <ul className="list-disc space-y-1.5 pl-5">
                                        {STORIES.map((s) => <li key={s}>{s}</li>)}
                                    </ul>
                                </div>
                            </div>
                            {created && (
                                <p role="status" className="flex flex-wrap items-center gap-2 text-[13px] font-medium text-emerald-800 dark:text-emerald-400">
                                    <CheckCircle2 className="size-4" aria-hidden /> {created}
                                </p>
                            )}
                            <div className="flex flex-wrap gap-3">
                                <Button variant="secondary" className="flex-1 px-5" onClick={() => createCards("BACKLOG")}>Adicionar ao Backlog</Button>
                                <Button className="flex-1 px-5" onClick={() => createCards("TODO")}>
                                    <Plus className="size-4" />
                                    Criar cards no Kanban
                                </Button>
                            </div>
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
}
