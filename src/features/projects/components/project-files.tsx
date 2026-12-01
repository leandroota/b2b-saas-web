"use client";

import { useMemo, useState } from "react";
import { FileText, FileType2, Search, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface ProjectFile {
    id: string;
    name: string;
    size: string;
    type: "PDF" | "MD";
    date: string; // ISO
}

const MOCK_FILES: ProjectFile[] = [
    { id: "1", name: "PRD_Sistema_V1.pdf", size: "2,4 MB", type: "PDF", date: "2024-03-10" },
    { id: "2", name: "User_Flow_Dashboard.md", size: "12 KB", type: "MD", date: "2024-03-11" },
    { id: "3", name: "Benchmark_Competidores.pdf", size: "5,1 MB", type: "PDF", date: "2024-03-09" },
];

const formatDate = (iso: string) =>
    new Date(`${iso}T12:00:00`).toLocaleDateString("pt-BR", { day: "numeric", month: "short", year: "numeric" });

export function ProjectFiles() {
    const [query, setQuery] = useState("");
    const files = useMemo(() => MOCK_FILES.filter((f) => f.name.toLowerCase().includes(query.toLowerCase())), [query]);

    return (
        <div className="h-full overflow-y-auto">
            <div className="mx-auto w-full max-w-4xl space-y-6 px-4 pb-10 pt-2 sm:px-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                        <h2 className="text-[22px] font-semibold leading-tight tracking-tight">Arquivos</h2>
                        <p className="text-[15px] text-muted-foreground">Documentos, especificações e mídia do projeto</p>
                    </div>
                    <Button className="px-5">
                        <Upload className="size-4" />
                        Enviar arquivo
                    </Button>
                </div>

                <div className="relative sm:max-w-md">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        aria-label="Buscar arquivos"
                        placeholder="Buscar arquivos"
                        className="pl-10"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                </div>

                {files.length === 0 ? (
                    <div className="py-16 text-center">
                        <p className="text-[17px] font-semibold">Nenhum arquivo encontrado</p>
                        <p className="mt-1 text-sm text-muted-foreground">Tente outro termo de busca</p>
                    </div>
                ) : (
                    <Card className="gap-0 py-2">
                        <ul>
                            {files.map((file) => {
                                const Icon = file.type === "PDF" ? FileType2 : FileText;
                                return (
                                    <li key={file.id} className="flex items-center gap-4 border-b border-border/40 px-6 py-3.5 last:border-0 transition-colors hover:bg-muted/50">
                                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                            <Icon className="size-5" aria-hidden />
                                        </span>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-medium">{file.name}</p>
                                            <p className="mt-0.5 text-xs text-muted-foreground">{file.type} · {file.size}</p>
                                        </div>
                                        <time dateTime={file.date} className="hidden shrink-0 text-[13px] text-muted-foreground sm:block">{formatDate(file.date)}</time>
                                    </li>
                                );
                            })}
                        </ul>
                    </Card>
                )}
            </div>
        </div>
    );
}
