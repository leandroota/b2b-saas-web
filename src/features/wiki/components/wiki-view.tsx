"use client";

import { useState } from "react";
import {
    Search,
    ChevronRight,
    FileText,
    Clock,
    Plus,
    Filter,
    Edit3,
    Check,
    X,
    History,
    MoreVertical,
    ArrowLeft,
    Book,
    Layers,
    Save,
    Star
} from "lucide-react";
import { useAppStore } from "@/store/use-app-store";
import { useEffect } from "react";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { WikiPage } from "../lib/wiki-schema";
import { MarkdownContent } from "./markdown-content";
import { cn } from "@/lib/utils";

const MOCK_PAGES: WikiPage[] = [
    {
        id: "p1",
        title: "Diretrizes de Design",
        slug: "design-guidelines",
        category: "Design",
        content: "# Diretrizes de Design\n\nEste documento detalha o sistema visual do projeto, incluindo paleta de cores, tipografia e componentes base. Utilizamos o Radix UI como fundação para acessibilidade e Tailwind CSS para estilização utilitária.\n\n## Cores Primárias\n- **Deep Navy**: #0F172A\n- **Electric Indigo**: #6366F1\n- **Cyber Mint**: #10B981",
        authorId: "u1",
        authorName: "Sarah J.",
        lastUpdatedAt: new Date(Date.now() - 86400000).toISOString(),
        tags: ["UI", "Branding"],
    },
    {
        id: "p2",
        title: "Configuração de Ambiente",
        slug: "env-setup",
        category: "Engenharia",
        content: "## Como configurar o projeto localmente\n\n1. Clone o repositório\n2. Instale as dependências: `pnpm install`\n3. Configure as variáveis de ambiente em `.env.local`\n4. Execute o servidor de desenvolvimento: `pnpm dev`",
        authorId: "u2",
        authorName: "Mike T.",
        lastUpdatedAt: new Date(Date.now() - 172800000).toISOString(),
        tags: ["Dev", "Setup"],
    },
    {
        id: "p3",
        title: "Arquitetura FSD",
        slug: "fsd-architecture",
        category: "Engenharia",
        content: "Nossa estrutura segue o Feature-Sliced Design (FSD). Esta metodologia nos ajuda a manter o código modular e escalável.\n\n### Camadas:\n- **App**: Configuração global, roteamento.\n- **Pages**: Views completas.\n- **Features**: Funcionalidades de negócio reutilizáveis.\n- **Entities**: Lógica de domínio.\n- **Shared**: Componentes e utilitários comuns.",
        authorId: "u2",
        authorName: "Mike T.",
        lastUpdatedAt: new Date(Date.now() - 3600000).toISOString(),
        tags: ["Docs", "Architecture"],
    },
    {
        id: "p4",
        title: "Roadmap de Produto",
        slug: "product-roadmap",
        category: "Produto",
        content: "Visão estratégica para Q3 e Q4. Foco total em IA Generativa e Colaboração em tempo real.\n\n- [ ] Lançamento Fly AI Beta\n- [ ] Dashboards Executivos\n- [ ] Integração com Slack/Discord",
        authorId: "u3",
        authorName: "Ana L.",
        lastUpdatedAt: new Date(Date.now() - 600000).toISOString(),
        tags: ["Strategy", "Q3"],
    }
];

export function WikiView() {
    const [pages, setPages] = useState<WikiPage[]>(MOCK_PAGES);
    const [selectedPage, setSelectedPage] = useState<WikiPage>(MOCK_PAGES[0]);
    const [searchQuery, setSearchQuery] = useState("");
    const [activeCategory, setActiveCategory] = useState<string | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editedContent, setEditedContent] = useState("");
    const [showHistory, setShowHistory] = useState(false);
    const [mounted, setMounted] = useState(false);
    // No celular a wiki alterna entre a lista de páginas e a página aberta
    const [showList, setShowList] = useState(true);
    const { setWikiContext } = useAppStore();

    useEffect(() => {
        setMounted(true);
    }, []);

    // Broadcast wiki context for AI
    useEffect(() => {
        if (mounted) {
            setWikiContext({
                pageCount: pages.length,
                lastPageTitle: selectedPage.title
            });
        }
    }, [pages, selectedPage, setWikiContext, mounted]);

    const categories = Array.from(new Set(pages.map(p => p.category)));

    const filteredPages = pages.filter((page: WikiPage) => {
        const matchesSearch = page.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            page.content.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = !activeCategory || page.category === activeCategory;
        return matchesSearch && matchesCategory;
    });

    const handleEdit = () => {
        setEditedContent(selectedPage.content);
        setIsEditing(true);
    };

    const handleSave = () => {
        const updatedPages = pages.map((p: WikiPage) =>
            p.id === selectedPage.id ? { ...p, content: editedContent, lastUpdatedAt: new Date().toISOString() } : p
        );
        setPages(updatedPages);
        setSelectedPage({ ...selectedPage, content: editedContent, lastUpdatedAt: new Date().toISOString() });
        setIsEditing(false);
    };

    const relatedPages = pages.filter((p: WikiPage) => p.category === selectedPage.category && p.id !== selectedPage.id);

    if (!mounted) return <div className="h-full bg-background" />;

    return (
        <div className="flex h-full bg-background overflow-hidden relative">
            {/* Global top line across wiki */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-30">
                <div className="h-px w-full bg-gradient-to-r from-transparent via-border to-transparent" />
            </div>
            {/* Wiki Navigation Sidebar */}
            <div className={cn("w-full md:w-72 shrink-0 md:border-r border-border bg-card/30 flex-col", showList ? "flex" : "hidden md:flex")}>
                {/* Premium Standard Header (Internal) */}
                <header className="shrink-0 border-b border-border/50 bg-card/10 backdrop-blur-md p-4">
                    <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                            <Book className="size-4 text-primary" />
                            <span className="text-[15px] font-semibold tracking-tight text-foreground">Wiki do projeto</span>
                        </div>
                        <Button variant="ghost" size="icon-xs" aria-label="Nova página" className="size-9 hover:bg-primary/10 hover:text-primary transition-colors">
                            <Plus className="size-4" />
                        </Button>
                    </div>
                    <div className="mt-4 relative">
                        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            aria-label="Pesquisar na wiki"
                            placeholder="Pesquisar"
                            className="pl-10"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </header>

                <ScrollArea className="flex-1">
                    <div className="px-2 py-2 space-y-6">
                        {/* Categories */}
                        <div>
                            <p className="px-3 mb-2 text-xs font-medium text-muted-foreground">Categorias</p>
                            <div className="space-y-1">
                                {categories.map((cat) => (
                                    <Button
                                        key={cat}
                                        variant="ghost"
                                        onClick={() => setActiveCategory(activeCategory === cat ? null : cat)}
                                        className={cn(
                                            "w-full justify-between px-3 h-9 rounded-xl text-[13px] font-medium transition-all",
                                            activeCategory === cat ? "bg-primary/10 text-primary" : "hover:bg-muted/50"
                                        )}
                                    >
                                        <span className="flex items-center gap-2">
                                            <Layers className={cn("size-3.5", activeCategory === cat ? "text-primary" : "text-muted-foreground")} />
                                            {cat}
                                        </span>
                                        <span className="text-xs tabular-nums text-muted-foreground">
                                            {pages.filter((p: WikiPage) => p.category === cat).length}
                                        </span>
                                    </Button>
                                ))}
                            </div>
                        </div>

                        {/* Pages List */}
                        <div>
                            <p className="px-3 mb-2 text-xs font-medium text-muted-foreground">Páginas</p>
                            <div className="space-y-0.5">
                                {filteredPages.map((page: WikiPage) => (
                                    <button
                                        key={page.id}
                                        onClick={() => {
                                            setSelectedPage(page);
                                            setIsEditing(false);
                                            setShowList(false);
                                        }}
                                        className={cn(
                                            "w-full flex items-center gap-2.5 px-3 py-2.5 text-[13px] font-medium rounded-xl transition-all group",
                                            selectedPage.id === page.id
                                                ? "bg-primary/10 text-primary"
                                                : "text-foreground/70 hover:bg-muted/50 hover:text-foreground"
                                        )}
                                    >
                                        <FileText className={cn(
                                            "size-4 shrink-0",
                                            selectedPage.id === page.id ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                                        )} />
                                        <span className="truncate">{page.title}</span>
                                        {selectedPage.id === page.id && <ChevronRight className="ml-auto size-4" aria-hidden />}
                                    </button>
                                ))}
                                {filteredPages.length === 0 && (
                                    <p className="px-3 py-4 text-[13px] text-muted-foreground text-center">Nenhum resultado</p>
                                )}
                            </div>
                        </div>
                    </div>
                </ScrollArea>
            </div>

            {/* Wiki Content Area */}
            <main className={cn("flex-1 flex-col bg-background/50 overflow-hidden", showList ? "hidden md:flex" : "flex")}>
                {/* Page Header */}
                <div className="h-14 flex items-center justify-between px-4 md:px-8 border-b border-border bg-background sticky top-0 z-10">
                    <div className="flex items-center gap-3 md:gap-4">
                        <Button variant="ghost" size="icon-xs" aria-label="Voltar às páginas" className="size-9 -ml-2 md:hidden" onClick={() => setShowList(true)}>
                            <ArrowLeft className="size-4" />
                        </Button>
                        <Badge variant="secondary" className="bg-primary/10 text-primary border-none">
                            {selectedPage.category}
                        </Badge>
                        <div className="hidden md:flex items-center gap-2 text-muted-foreground">
                            <Clock className="size-3.5" />
                            <span className="text-xs">
                                Atualizado por <strong className="font-medium text-foreground">{selectedPage.authorName}</strong> em {mounted ? new Date(selectedPage.lastUpdatedAt).toLocaleDateString("pt-BR", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {!isEditing ? (
                            <PermissionGuard role="ADMIN">
                                <Button
                                    variant="ghost"
                                    size="icon-xs"
                                    aria-label="Editar página"
                                    className="size-9 text-muted-foreground hover:bg-primary/10 hover:text-primary transition-all"
                                    onClick={handleEdit}
                                >
                                    <Edit3 className="size-3.5" />
                                </Button>
                            </PermissionGuard>
                        ) : (
                            <>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setIsEditing(false)}
                                    className="gap-2"
                                >
                                    <X className="size-4" />
                                    Cancelar
                                </Button>
                                <Button
                                    variant="default"
                                    size="sm"
                                    onClick={handleSave}
                                    className="gap-2 px-4"
                                >
                                    <Save className="size-4" />
                                    Salvar
                                </Button>
                            </>
                        )}
                        <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => setShowHistory(!showHistory)}
                            aria-label="Histórico de versões"
                            aria-pressed={showHistory}
                            className={cn("size-9 transition-colors", showHistory ? "text-primary bg-primary/10" : "text-muted-foreground")}
                        >
                            <History className="size-4" />
                        </Button>
                    </div>
                </div>

                {/* Page Body */}
                <ScrollArea className="flex-1">
                    <div className="max-w-4xl mx-auto px-5 md:px-12 py-8 md:py-16">
                        {isEditing ? (
                            <div className="space-y-6 animate-in fade-in duration-500">
                                <div className="space-y-2">
                                    <h2 className="text-[15px] font-semibold text-foreground">Editor</h2>
                                    <Textarea
                                        value={editedContent}
                                        onChange={(e) => setEditedContent(e.target.value)}
                                        className="min-h-[520px] resize-none rounded-2xl border-transparent bg-muted p-5 font-mono text-sm leading-relaxed"
                                        aria-label="Conteúdo da página em Markdown"
                                        placeholder="Escreva em Markdown"
                                    />
                                </div>
                                <div className="flex items-center gap-2 rounded-2xl bg-primary/10 p-4 text-[13px] text-primary">
                                    <Edit3 className="size-4" aria-hidden />
                                    O conteúdo será salvo como uma nova versão no histórico.
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-500">
                                <div className="space-y-4">
                                    <h1 className="text-[34px] font-bold tracking-tight text-foreground leading-tight">
                                        {selectedPage.title}
                                    </h1>
                                    <div className="flex gap-2">
                                        {selectedPage.tags.map((tag: string) => (
                                            <Badge key={tag} variant="secondary" className="font-medium text-muted-foreground">
                                                #{tag}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>

                                                                <MarkdownContent source={selectedPage.content} skipFirstH1 />

                                {relatedPages.length > 0 && (
                                    <section className="space-y-3 pt-4" aria-label="Mais desta categoria">
                                        <h2 className="text-[17px] font-semibold tracking-tight">Mais em {selectedPage.category}</h2>
                                        <ul className="divide-y divide-border/60 overflow-hidden rounded-2xl bg-muted/60">
                                            {relatedPages.map((p: WikiPage) => (
                                                <li key={p.id}>
                                                    <button
                                                        onClick={() => { setSelectedPage(p); setIsEditing(false); }}
                                                        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-medium outline-none transition-colors hover:bg-foreground/[0.05] focus-visible:bg-foreground/[0.05]"
                                                    >
                                                        <span className="flex items-center gap-2.5"><FileText className="size-4 text-muted-foreground" aria-hidden />{p.title}</span>
                                                        <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    </section>
                                )}
                            </div>
                        )}
                    </div>
                </ScrollArea>

                {/* Version History Sidebar (Overlay) */}
                {showHistory && (
                    <div className="absolute inset-y-0 right-0 w-80 bg-background/95 backdrop-blur-xl border-l border-border z-20 shadow-2xl p-6 flex flex-col animate-in slide-in-from-right duration-300">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="flex items-center gap-2 text-[17px] font-semibold tracking-tight">
                                <History className="size-4 text-primary" />
                                Histórico
                            </h3>
                            <Button variant="ghost" size="icon-xs" aria-label="Fechar histórico" className="size-9" onClick={() => setShowHistory(false)}>
                                <X className="size-4" />
                            </Button>
                        </div>

                        <div className="space-y-6 flex-1 overflow-y-auto pr-2 scrollbar-hide">
                            {[
                                { v: "v2.4", date: "Hoje, 14:20", user: "Sarah J.", note: "Ajuste na tipografia do header" },
                                { v: "v2.3", date: "Ontem, 09:15", user: "Mike T.", note: "Correção de links quebrados" },
                                { v: "v2.2", date: "08 Mar, 16:45", user: "Sarah J.", note: "Inclusão de paleta Dark Mode" },
                                { v: "v1.1", date: "01 Mar, 10:00", user: "Admin", note: "Publicação inicial" },
                            ].map((version, i) => (
                                <div key={i} className="relative pl-6 pb-2 group cursor-pointer">
                                    <div className="absolute left-0 top-1.5 size-2 rounded-full bg-primary/40 group-hover:bg-primary transition-colors" />
                                    {i < 3 && <div className="absolute left-[3.5px] top-4 bottom-0 w-px bg-border" />}
                                    <div className="space-y-1">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-semibold text-primary">{version.v}</span>
                                            <span className="text-xs text-muted-foreground">{version.date}</span>
                                        </div>
                                        <p className="text-[13px] font-medium text-foreground">{version.user}</p>
                                        <p className="text-xs leading-snug text-muted-foreground">{version.note}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <Button variant="outline" className="mt-6 w-full">
                            Ver todas as versões
                        </Button>
                    </div>
                )}
            </main>
        </div>
    );
}
