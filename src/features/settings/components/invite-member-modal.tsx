"use client";

import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import { Mail, Shield, Check } from "lucide-react";

interface InviteMemberModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function InviteMemberModal({ open, onOpenChange }: InviteMemberModalProps) {
    const [email, setEmail] = useState("");
    const [role, setRole] = useState("MEMBER");
    const [isSending, setIsSending] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const handleInvite = () => {
        setIsSending(true);
        // Simulate API call
        setTimeout(() => {
            setIsSending(false);
            setIsSuccess(true);
            setTimeout(() => {
                setIsSuccess(false);
                setEmail("");
                onOpenChange(false);
            }, 1500);
        }, 1200);
    };

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="gap-0 overflow-hidden rounded-3xl border-border bg-card p-0 sm:max-w-[460px]">
                <DialogHeader className="px-6 pb-4 pt-6">
                    <DialogTitle className="text-[22px] font-bold tracking-tight">Convidar membro</DialogTitle>
                    <DialogDescription className="text-[15px]">
                        Envie um convite por e-mail para colaborar no workspace.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-5 px-6 pb-6">
                    {isSuccess ? (
                        <div role="status" className="flex flex-col items-center justify-center space-y-3 py-8 text-center">
                            <div className="flex size-14 items-center justify-center rounded-full bg-emerald-500/15">
                                <Check className="size-7 text-emerald-800 dark:text-emerald-400" aria-hidden />
                            </div>
                            <h3 className="text-[17px] font-semibold">Convite enviado</h3>
                            <p className="text-sm text-muted-foreground">Enviamos um e-mail para <strong className="font-medium text-foreground">{email}</strong>.</p>
                        </div>
                    ) : (
                        <>
                            <div className="space-y-2">
                                <Label htmlFor="inv-email" className="text-[15px] font-semibold">E-mail</Label>
                                <div className="relative">
                                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                                    <Input
                                        id="inv-email"
                                        type="email"
                                        autoFocus
                                        placeholder="nome@empresa.com"
                                        className="pl-10"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                </div>
                                {email && !emailValid && <p role="alert" className="text-[13px] font-medium text-red-700 dark:text-red-400">Digite um e-mail válido</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="inv-role" className="text-[15px] font-semibold">Papel inicial</Label>
                                <Select value={role} onValueChange={(val) => val && setRole(val)}>
                                    <SelectTrigger id="inv-role" className="h-10 w-full rounded-xl border-transparent bg-muted">
                                        <SelectValue placeholder="Selecione um papel">{role === "ADMIN" ? "Administrador" : "Membro"}</SelectValue>
                                    </SelectTrigger>
                                    <SelectContent className="rounded-2xl">
                                        <SelectItem value="MEMBER">Membro</SelectItem>
                                        <SelectItem value="ADMIN">Administrador</SelectItem>
                                    </SelectContent>
                                </Select>
                                {role === "ADMIN" && (
                                    <p className="flex gap-2 text-[13px] text-muted-foreground">
                                        <Shield className="mt-0.5 size-4 shrink-0" aria-hidden />
                                        Administradores têm acesso total às configurações e ao faturamento do workspace.
                                    </p>
                                )}
                            </div>
                        </>
                    )}
                </div>

                {!isSuccess && (
                    <DialogFooter className="border-t border-border/60 bg-transparent px-6 py-4">
                        <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
                        <Button disabled={!emailValid || isSending} onClick={handleInvite} className="px-6">
                            {isSending ? "Enviando…" : "Enviar convite"}
                        </Button>
                    </DialogFooter>
                )}
            </DialogContent>
        </Dialog>
    );
}
