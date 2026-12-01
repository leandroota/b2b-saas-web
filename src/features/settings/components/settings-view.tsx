"use client";

import { useState } from "react";
import {
    User,
    Building2,
    Users,
    Plus,
    MoreHorizontal,
    Upload,
    Zap,
    Workflow,
    Palette
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useAppStore } from "@/store/use-app-store";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { InviteMemberModal } from "./invite-member-modal";
import { IntegrationsGallery } from "./integrations-gallery";
import { AutomationRules } from "./automation-rules";
import { BrandingSettings } from "./branding-settings";

const ROLE_LABEL: Record<string, string> = { ADMIN: "Administrador", MEMBER: "Membro" };

const TRIGGER = "h-full shrink-0 gap-2 rounded-full px-4 text-[13px] font-medium text-muted-foreground transition-all hover:text-foreground data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm";

const MEMBERS = [
    { id: "marcus", name: "Marcus K.", email: "marcus@acme.com", role: "ADMIN" },
];

export function SettingsView() {
    const { currentUser, updateCurrentUser } = useAppStore();
    const [isSaving, setIsSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
    const [name, setName] = useState(currentUser.name);
    const nameChanged = name.trim() !== currentUser.name && name.trim().length > 0;

    const saveProfile = () => {
        setIsSaving(true);
        updateCurrentUser({ name: name.trim() });
        setTimeout(() => { setIsSaving(false); setSaved(true); setTimeout(() => setSaved(false), 2500); }, 600);
    };

    const handleSave = () => {
        setIsSaving(true);
        setTimeout(() => setIsSaving(false), 1000);
    };

    return (
        <div className="h-full overflow-y-auto">
            <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-6 sm:px-8">
                <div className="space-y-1">
                    <h1 className="text-[34px] font-bold leading-tight tracking-tight text-foreground">Configurações</h1>
                    <p className="text-[15px] text-muted-foreground">Seu perfil, o workspace e a equipe</p>
                </div>

                <Tabs defaultValue="profile" className="space-y-6">
                    <TabsList className="h-11 w-fit max-w-full justify-start overflow-x-auto scrollbar-hide rounded-full bg-muted p-1 gap-1">
                        <TabsTrigger value="profile" className={TRIGGER}><User className="size-4" />Perfil</TabsTrigger>
                        <PermissionGuard role="ADMIN">
                            <TabsTrigger value="workspace" className={TRIGGER}><Building2 className="size-4" />Workspace</TabsTrigger>
                        </PermissionGuard>
                        <TabsTrigger value="team" className={TRIGGER}><Users className="size-4" />Equipe</TabsTrigger>
                        <TabsTrigger value="integrations" className={TRIGGER}><Zap className="size-4" />Integrações</TabsTrigger>
                        <PermissionGuard role="ADMIN">
                            <TabsTrigger value="automation" className={TRIGGER}><Workflow className="size-4" />Automação</TabsTrigger>
                            <TabsTrigger value="branding" className={TRIGGER}><Palette className="size-4" />Personalização</TabsTrigger>
                        </PermissionGuard>
                    </TabsList>

                    {/* Perfil */}
                    <TabsContent value="profile" className="space-y-6">
                        <Card className="gap-0 py-0">
                            <CardHeader className="px-6 pt-6 pb-4 space-y-1">
                                <CardTitle className="text-[17px] font-semibold tracking-tight">Informações pessoais</CardTitle>
                                <CardDescription>Atualize seus dados básicos e como outras pessoas te veem.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6 px-6 pb-6">
                                <div className="flex items-center gap-5">
                                    <div className="group relative">
                                        <Avatar className="size-20 rounded-full">
                                            <AvatarImage src={`https://i.pravatar.cc/200?u=${currentUser.id}`} alt="" />
                                            <AvatarFallback>{currentUser.name?.[0] ?? "U"}</AvatarFallback>
                                        </Avatar>
                                        <button
                                            type="button"
                                            aria-label="Alterar foto do perfil"
                                            className="absolute inset-0 flex items-center justify-center rounded-full bg-background/70 opacity-0 outline-none transition-opacity group-hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-primary pointer-coarse:opacity-100"
                                        >
                                            <Upload className="size-5 text-primary" />
                                        </button>
                                    </div>
                                    <div className="space-y-1">
                                        <h3 className="text-[17px] font-semibold">{currentUser.name}</h3>
                                        <p className="text-sm text-muted-foreground">{currentUser.email}</p>
                                        <Badge variant="secondary" className="mt-1">{ROLE_LABEL[currentUser.role] ?? currentUser.role}</Badge>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="s-name" className="text-[13px] font-medium text-muted-foreground">Nome completo</Label>
                                        <Input id="s-name" value={name} onChange={(e) => setName(e.target.value)} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="s-email" className="text-[13px] font-medium text-muted-foreground">E-mail</Label>
                                        <Input id="s-email" defaultValue={currentUser.email} disabled />
                                        <p className="text-xs text-muted-foreground">O e-mail só pode ser alterado por um administrador.</p>
                                    </div>
                                </div>
                            </CardContent>
                            <CardFooter className="justify-end gap-3 border-t border-border/60 px-6 py-4">
                                {saved && <span role="status" className="text-[13px] font-medium text-emerald-800 dark:text-emerald-400">Alterações salvas</span>}
                                <Button onClick={saveProfile} disabled={isSaving || !nameChanged} className="px-6">
                                    {isSaving ? "Salvando…" : "Salvar alterações"}
                                </Button>
                            </CardFooter>
                        </Card>
                    </TabsContent>

                    {/* Workspace (somente administradores) */}
                    <TabsContent value="workspace" className="space-y-6">
                        <PermissionGuard role="ADMIN" fallback={<p className="py-8 text-center text-sm text-muted-foreground">Somente administradores podem alterar o workspace.</p>}>
                            <Card className="gap-0 py-0">
                                <CardHeader className="px-6 pt-6 pb-4 space-y-1">
                                    <CardTitle className="text-[17px] font-semibold tracking-tight">Identidade do workspace</CardTitle>
                                    <CardDescription>Personalize como sua organização é identificada.</CardDescription>
                                </CardHeader>
                                <CardContent className="px-6 pb-6">
                                    <div className="grid grid-cols-1 gap-6 md:grid-cols-[1fr_200px]">
                                        <div className="space-y-5">
                                            <div className="space-y-2">
                                                <Label htmlFor="w-name" className="text-[13px] font-medium text-muted-foreground">Nome da organização</Label>
                                                <Input id="w-name" defaultValue="Flyproj Acme" />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="w-slug" className="text-[13px] font-medium text-muted-foreground">Endereço do workspace</Label>
                                                <div className="flex items-center rounded-xl bg-muted pl-3.5">
                                                    <span className="text-sm text-muted-foreground">flyproj.io/</span>
                                                    <Input id="w-slug" defaultValue="acme-corp" className="rounded-l-none bg-transparent pl-1" />
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-muted/60 p-6">
                                            <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10">
                                                <Building2 className="size-8 text-primary" aria-hidden />
                                            </div>
                                            <Button variant="outline" size="sm">Alterar logo</Button>
                                        </div>
                                    </div>
                                </CardContent>
                                <CardFooter className="justify-end border-t border-border/60 px-6 py-4">
                                    <Button onClick={handleSave} disabled={isSaving} className="px-6">Salvar configurações</Button>
                                </CardFooter>
                            </Card>
                        </PermissionGuard>
                    </TabsContent>

                    {/* Equipe */}
                    <TabsContent value="team" className="space-y-6">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="space-y-1">
                                <h2 className="text-[22px] font-semibold leading-tight tracking-tight">Membros da equipe</h2>
                                <p className="text-[15px] text-muted-foreground">Gerencie quem tem acesso a este workspace</p>
                            </div>
                            <PermissionGuard role="ADMIN">
                                <Button className="px-5" onClick={() => setIsInviteModalOpen(true)}>
                                    <Plus className="size-4" />
                                    Convidar membro
                                </Button>
                            </PermissionGuard>
                        </div>

                        <InviteMemberModal open={isInviteModalOpen} onOpenChange={setIsInviteModalOpen} />

                        <Card className="gap-0 py-2">
                            <div className="hidden grid-cols-[minmax(0,1fr)_140px_100px_40px] gap-4 border-b border-border/60 px-6 pb-2 pt-2 text-xs font-medium text-muted-foreground sm:grid">
                                <span>Membro</span><span>Papel</span><span>Status</span><span className="sr-only">Ações</span>
                            </div>
                            <ul>
                                {[{ id: currentUser.id, name: `${currentUser.name} (você)`, email: currentUser.email, role: currentUser.role, you: true }, ...MEMBERS.map(m => ({ ...m, you: false }))].map((m) => (
                                    <li key={m.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 border-b border-border/40 px-6 py-3.5 last:border-0 sm:grid-cols-[minmax(0,1fr)_140px_100px_40px]">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <Avatar className="size-9">
                                                <AvatarImage src={`https://i.pravatar.cc/100?u=${m.id}`} alt="" />
                                                <AvatarFallback className="text-xs">{m.name[0]}</AvatarFallback>
                                            </Avatar>
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-medium">{m.name}</p>
                                                <p className="truncate text-xs text-muted-foreground">{m.email}</p>
                                            </div>
                                        </div>
                                        <div><Badge variant="secondary">{ROLE_LABEL[m.role] ?? m.role}</Badge></div>
                                        <div className="flex items-center gap-2 text-[13px] text-emerald-800 dark:text-emerald-400">
                                            <span className="size-2 rounded-full bg-emerald-600 dark:bg-emerald-400" aria-hidden />
                                            Ativo
                                        </div>
                                        <div className="flex justify-end">
                                            <Button variant="ghost" size="icon" aria-label={`Mais ações para ${m.name}`}>
                                                <MoreHorizontal className="size-4" />
                                            </Button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </Card>
                    </TabsContent>

                    {/* Integrações */}
                    <TabsContent value="integrations" className="space-y-6">
                        <div className="space-y-1">
                            <h2 className="text-[22px] font-semibold leading-tight tracking-tight">Integrações</h2>
                            <p className="text-[15px] text-muted-foreground">Conecte ferramentas externas ao seu fluxo de trabalho</p>
                        </div>
                        <IntegrationsGallery />
                    </TabsContent>

                    <TabsContent value="automation" className="space-y-6">
                        <AutomationRules />
                    </TabsContent>

                    <TabsContent value="branding" className="space-y-6">
                        <BrandingSettings />
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}
