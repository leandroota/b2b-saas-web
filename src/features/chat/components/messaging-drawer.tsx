"use client";

import { useState, useRef, useEffect } from "react";
import {
    Send,
    X,
    Smile,
    Paperclip,
    ChevronLeft,
    Search,
    MessageSquare,
    User,
    Users,
    Circle,
    CheckCheck,
    Phone,
    Video,
    MoreVertical,
    GripHorizontal
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAppStore } from "@/store/use-app-store";
import { cn } from "@/lib/utils";

// Mock data for Inbox
const MOCK_DM_CONVS = [
    { id: "dm1", type: "person", name: "Sarah Jordão", role: "UI Designer", context: "Flyproj Dashboard", avatar: "https://avatar.vercel.sh/sarah", status: "online", lastMsg: "Obrigada pelo feedback!", time: "10:45", unread: 2 },
    { id: "dm2", type: "person", name: "Felipe Rodrigues", role: "Product Manager", context: "Marketing Q3", avatar: "", status: "away", lastMsg: "Podemos revisar o backlog amanhã?", time: "Ontem", unread: 0 },
    { id: "dm3", type: "person", name: "Ana Clara", role: "Backend Lead", context: "Integração SSO", avatar: "https://avatar.vercel.sh/ana", status: "offline", lastMsg: "As APIs estão prontas.", time: "Segunda", unread: 0 },
];

const MOCK_PROJECT_CONVS = [
    { id: "p1", type: "project", name: "Projeto Alpha", context: "Grupo de Trabalho", participants: 12, lastMsg: "John: Layout validado para mobile.", time: "14:20", unread: 1 },
    { id: "p2", type: "project", name: "Integração SSO", context: "Core Infra", participants: 4, lastMsg: "Ana: Token de teste expirou.", time: "10:00", unread: 0 },
];

const MOCK_GROUP_CONVS = [
    { id: "g1", type: "group", name: "Frontend Wizards", emoji: "⚡", context: "Tecnologia", participants: 34, lastMsg: "Luiz: Alguém testou o Bun 1.2?", time: "09:30", unread: 5 },
    { id: "g2", type: "group", name: "Psicologia & UX", emoji: "🧠", context: "Design", participants: 21, lastMsg: "Carla: O artigo sobre viés cognitivo é incrível!", time: "Ontem", unread: 0 },
    { id: "g3", type: "group", name: "RPG & Fantasia", emoji: "🎲", context: "Hobbies", participants: 18, lastMsg: "Luiz: Quem topa a campanha de sábado?", time: "Segunda", unread: 0 },
];

export function MessagingDrawer() {
    const { isMessagingOpen, drawerLevel, activeConversation, closeMessaging, openConversation, backToInbox } = useAppStore();
    const [searchQuery, setSearchQuery] = useState("");
    const [inputValue, setInputValue] = useState("");
    const [messages, setMessages] = useState<any[]>([]);
    const [mounted, setMounted] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (activeConversation) {
            setMessages([
                {
                    id: "m0", content: activeConversation.type === 'person'
                        ? `Olá! Vi que você está trabalhando no contexto do ${activeConversation.context}. Como posso ajudar?`
                        : `Bem-vindo ao chat do ${activeConversation.name}. Aqui discutimos tópicos de ${activeConversation.context}.`,
                    role: "other",
                    timestamp: new Date(Date.now() - 3600000).toISOString()
                },
            ]);
        }
    }, [activeConversation]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages]);

    if (!mounted) return null;

    const handleSendMessage = () => {
        if (!inputValue.trim()) return;
        const newMsg = {
            id: Date.now().toString(),
            content: inputValue,
            role: "me",
            timestamp: new Date().toISOString()
        };
        setMessages([...messages, newMsg]);
        setInputValue("");
    };

    return (
        <div className="flex h-full flex-col bg-background relative overflow-hidden">
            {drawerLevel === 'inbox' ? (
                /* INBOX LEVEL */
                <>
                    {/* Inbox Header */}
                    <div className="flex flex-col border-b border-border/50 bg-card/30 backdrop-blur-md sticky top-0 z-10 p-6 pt-2">
                        {/* Drag Handle Bar */}
                        <div className="flex justify-center py-2 -mt-1 mb-2">
                            <div className="flex items-center justify-center p-1.5 rounded-full hover:bg-primary/5 transition-colors cursor-grab active:cursor-grabbing text-muted-foreground">
                                <GripHorizontal className="size-4" />
                            </div>
                        </div>

                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 text-primary">
                                    <MessageSquare className="size-5" />
                                </div>
                                <div>
                                    <h3 className="text-[17px] font-semibold tracking-tight">Mensagens</h3>
                                    <p className="text-xs text-muted-foreground">Pessoas, projetos e grupos</p>
                                </div>
                            </div>
                            <Button variant="ghost" size="icon-xs" aria-label="Fechar mensagens" onClick={closeMessaging} className="size-9 text-muted-foreground hover:text-foreground">
                                <X className="size-4" />
                            </Button>
                        </div>

                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                            <Input
                                aria-label="Buscar conversa"
                                placeholder="Buscar conversa"
                                className="pl-10"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Inbox Tabs */}
                    <Tabs defaultValue="pessoas" className="flex-1 flex flex-col min-h-0">
                        <div className="px-6 py-3">
                            <TabsList className="grid w-full grid-cols-3 h-10 rounded-full bg-muted p-1">
                                <TabsTrigger value="pessoas" className="rounded-full text-[13px] font-medium text-muted-foreground data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm transition-all">Pessoas</TabsTrigger>
                                <TabsTrigger value="projetos" className="rounded-full text-[13px] font-medium text-muted-foreground data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm transition-all">Projetos</TabsTrigger>
                                <TabsTrigger value="grupos" className="rounded-full text-[13px] font-medium text-muted-foreground data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm transition-all">Grupos</TabsTrigger>
                            </TabsList>
                        </div>

                        <TabsContent value="pessoas" className="flex-1 m-0">
                            <ScrollArea className="h-full">
                                <div className="p-2 space-y-1">
                                    {MOCK_DM_CONVS.map((conv) => (
                                        <button
                                            key={conv.id}
                                            onClick={() => openConversation(conv)}
                                            className="w-full flex items-center gap-4 p-3 rounded-2xl hover:bg-muted/60 focus-visible:bg-muted/60 outline-none transition-colors group text-left"
                                        >
                                            <div className="relative">
                                                <Avatar className="size-11 border border-border/50">
                                                    <AvatarImage src={conv.avatar} />
                                                    <AvatarFallback className="text-xs font-bold bg-primary/10 text-primary">
                                                        {conv.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <Circle className={cn(
                                                    "absolute -bottom-0.5 -right-0.5 size-3.5 fill-current border-2 border-background rounded-full",
                                                    conv.status === "online" ? "text-green-500" : conv.status === "away" ? "text-amber-800 dark:text-amber-400" : "text-muted-foreground"
                                                )} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between mb-0.5">
                                                    <p className="text-[15px] font-semibold truncate">{conv.name}</p>
                                                    <span className="text-xs text-muted-foreground tabular-nums shrink-0">{conv.time}</span>
                                                </div>
                                                <p className="text-[13px] text-muted-foreground truncate">{conv.lastMsg}</p>
                                                <div className="mt-1 flex items-center gap-2">
                                                    <span className="text-xs text-muted-foreground">{conv.role}</span>
                                                    {conv.unread > 0 && <Badge className="h-5 min-w-5 rounded-full px-1.5 text-[11px] font-semibold">{conv.unread}</Badge>}
                                                </div>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </ScrollArea>
                        </TabsContent>

                        <TabsContent value="projetos" className="flex-1 m-0">
                            <ScrollArea className="h-full">
                                <div className="p-2 space-y-1">
                                    {MOCK_PROJECT_CONVS.map((conv) => (
                                        <button
                                            key={conv.id}
                                            onClick={() => openConversation(conv)}
                                            className="w-full flex items-center gap-4 p-3 rounded-2xl hover:bg-muted/60 focus-visible:bg-muted/60 outline-none transition-colors group text-left"
                                        >
                                            <div className="size-11 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary border border-secondary/20">
                                                <Users className="size-6" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between mb-0.5">
                                                    <p className="text-[15px] font-semibold truncate">{conv.name}</p>
                                                    <span className="text-xs text-muted-foreground tabular-nums shrink-0">{conv.time}</span>
                                                </div>
                                                <p className="text-[13px] text-muted-foreground truncate">{conv.lastMsg}</p>
                                                <div className="mt-1 flex items-center gap-2">
                                                    <span className="text-xs text-muted-foreground">{conv.participants} membros</span>
                                                    {conv.unread > 0 && <Badge className="h-5 rounded-full px-2 text-[11px] font-semibold">Novo</Badge>}
                                                </div>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </ScrollArea>
                        </TabsContent>

                        <TabsContent value="grupos" className="flex-1 m-0">
                            <ScrollArea className="h-full">
                                <div className="p-2 space-y-1">
                                    {MOCK_GROUP_CONVS.map((conv) => (
                                        <button
                                            key={conv.id}
                                            onClick={() => openConversation(conv)}
                                            className="w-full flex items-center gap-4 p-3 rounded-2xl hover:bg-muted/60 focus-visible:bg-muted/60 outline-none transition-colors group text-left"
                                        >
                                            <div className="size-11 rounded-xl bg-primary/5 flex items-center justify-center text-2xl border border-primary/10 shrink-0">
                                                {conv.emoji}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between mb-0.5">
                                                    <p className="text-[15px] font-semibold truncate">{conv.name}</p>
                                                    <span className="text-xs text-muted-foreground tabular-nums shrink-0">{conv.time}</span>
                                                </div>
                                                <p className="text-[13px] text-muted-foreground truncate">{conv.lastMsg}</p>
                                                <div className="mt-1 flex items-center gap-2">
                                                    <span className="text-xs text-muted-foreground">{conv.context}</span>
                                                    <span className="text-xs text-muted-foreground">{conv.participants} membros</span>
                                                    {conv.unread > 0 && <Badge className="ml-auto h-5 min-w-5 rounded-full px-1.5 text-[11px] font-semibold">{conv.unread}</Badge>}
                                                </div>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </ScrollArea>
                        </TabsContent>
                    </Tabs>
                </>
            ) : (
                /* CHAT LEVEL */
                <>
                    {/* Chat Header */}
                    <div className="flex flex-col border-b border-border/50 bg-card/30 backdrop-blur-md sticky top-0 z-10">
                        {/* Drag Handle Bar */}
                        <div className="flex justify-center py-1">
                            <div className="flex items-center justify-center p-1.5 rounded-full hover:bg-primary/5 transition-colors cursor-grab active:cursor-grabbing text-muted-foreground">
                                <GripHorizontal className="size-4" />
                            </div>
                        </div>
                        <div className="h-14 flex items-center justify-between px-6">
                            <div className="flex items-center gap-3">
                                <Button variant="ghost" size="icon-xs" aria-label="Voltar às conversas" onClick={backToInbox} className="size-9 -ml-2 text-muted-foreground">
                                    <ChevronLeft className="size-4" />
                                </Button>
                                <div className="relative">
                                    {activeConversation?.type === 'person' ? (
                                        <>
                                            <Avatar className="size-9 border border-border/50">
                                                <AvatarImage src={activeConversation.avatar} />
                                                <AvatarFallback className="text-xs font-bold bg-primary/10 text-primary">
                                                    {activeConversation?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || "CM"}
                                                </AvatarFallback>
                                            </Avatar>
                                            <Circle className={cn(
                                                "absolute -bottom-0.5 -right-0.5 size-3 fill-current border-2 border-background rounded-full",
                                                activeConversation.status === "online" ? "text-green-500" : "text-amber-800 dark:text-amber-400"
                                            )} />
                                        </>
                                    ) : (
                                        <div className="size-9 rounded-lg bg-secondary/10 flex items-center justify-center text-secondary border border-secondary/20">
                                            <Users className="size-5" />
                                        </div>
                                    )}
                                </div>
                                <div>
                                    <h3 className="text-[15px] font-semibold tracking-tight">
                                        {activeConversation?.name || "Conversa"}
                                    </h3>
                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                        {activeConversation?.context || "Carregando"}
                                        {activeConversation?.participants && ` · ${activeConversation.participants} participantes`}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-1">
                                <Button variant="ghost" size="icon-xs" aria-label="Ligar" className="size-9 text-muted-foreground">
                                    <Phone className="size-3.5" />
                                </Button>
                                <Button variant="ghost" size="icon-xs" aria-label="Fechar conversa" onClick={closeMessaging} className="size-9 text-muted-foreground hover:text-foreground">
                                    <X className="size-4" />
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Chat Body */}
                    <ScrollArea className="flex-1 px-4">
                        <div className="flex flex-col gap-6 py-6 pb-24">
                            {messages.map((msg) => {
                                const isMe = msg.role === "me";
                                return (
                                    <div key={msg.id} className={cn(
                                        "flex flex-col gap-1.5 max-w-[85%]",
                                        isMe ? "ml-auto items-end" : "mr-auto items-start"
                                    )}>
                                        {!isMe && activeConversation?.type === 'project' && (
                                            <span className="ml-1 text-xs text-muted-foreground">Membro externo</span>
                                        )}
                                        <div className={cn(
                                            "p-3.5 rounded-2xl text-sm leading-relaxed transition-all shadow-sm",
                                            isMe
                                                ? "bg-primary text-primary-foreground rounded-tr-none"
                                                : "bg-muted/50 border border-border/10 rounded-tl-none hover:bg-muted"
                                        )}>
                                            {msg.content}
                                        </div>
                                        <div className="flex items-center gap-1.5 px-1">
                                            <span className="text-xs text-muted-foreground tabular-nums">
                                                {mounted ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "--:--"}
                                            </span>
                                            {isMe && <CheckCheck className="size-3 text-primary" />}
                                        </div>
                                    </div>
                                );
                            })}
                            <div ref={scrollRef} />
                        </div>
                    </ScrollArea>

                    {/* Footer / Composer */}
                    <div className="p-4 bg-background border-t border-border absolute bottom-0 left-0 right-0">
                        <div className="rounded-3xl bg-muted p-2 focus-within:ring-2 focus-within:ring-primary transition-all group">
                            <Input
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                                aria-label="Mensagem"
                                placeholder={`Mensagem para ${activeConversation?.name?.split(' ')[0] || "o chat"}`}
                                className="border-none bg-transparent shadow-none focus-visible:ring-0 text-sm h-9"
                            />
                            <div className="flex items-center justify-between mt-1 px-1">
                                <div className="flex items-center gap-1">
                                    <Button variant="ghost" size="icon-xs" aria-label="Anexar arquivo" className="size-8 text-muted-foreground">
                                        <Paperclip className="size-4" />
                                    </Button>
                                    <Button aria-label="Inserir emoji" variant="ghost" size="icon-xs" className="size-8 text-muted-foreground">
                                        <Smile className="size-4" />
                                    </Button>
                                    {activeConversation?.type === 'project' && (
                                        <Button variant="ghost" size="icon-xs" aria-label="Iniciar videochamada" className="size-8 text-primary">
                                            <Video className="size-4" />
                                        </Button>
                                    )}
                                </div>
                                <Button
                                    onClick={handleSendMessage}
                                    disabled={!inputValue.trim()}
                                    className="px-4"
                                >
                                    <Send className="size-4" />
                                    Enviar
                                </Button>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
