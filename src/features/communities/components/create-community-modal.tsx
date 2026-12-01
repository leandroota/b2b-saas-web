"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createCommunitySchema, CreateCommunity, COMMUNITY_CATEGORIES } from "../lib/community-schema";
import { useAppStore } from "@/store/use-app-store";

const EMOJI_OPTIONS = ["🧠", "🎲", "📚", "💪", "🎵", "⚡", "🚀", "🎨", "🌱", "☕", "🎯", "🔬", "🎭", "🏆", "💡", "🌍"];

interface CreateCommunityModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function CreateCommunityModal({ open, onOpenChange }: CreateCommunityModalProps) {
    const { createCommunity, currentUser } = useAppStore();
    const [selectedEmoji, setSelectedEmoji] = useState("🧠");

    const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm({
        resolver: zodResolver(createCommunitySchema),
        defaultValues: { emoji: "🧠", isPrivate: false, tags: [] as string[], name: "", description: "", category: "" },
    });

    const onSubmit = (data: Record<string, unknown>) => {
        createCommunity({
            name: data.name as string,
            description: data.description as string,
            category: data.category as string,
            tags: (data.tags as string[]) ?? [],
            emoji: selectedEmoji,
            createdBy: currentUser.id,
            isPrivate: (data.isPrivate as boolean) ?? false,
        });
        reset();
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-lg gap-0 overflow-hidden rounded-3xl border-border bg-card p-0">
                <div className="px-6 pb-4 pt-6">
                    <h2 className="text-[22px] font-bold leading-tight tracking-tight">Novo grupo</h2>
                    <p className="mt-1 text-[15px] text-muted-foreground">Crie um espaço para um interesse compartilhado</p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 px-6 pb-6" noValidate>
                    <div className="space-y-2">
                        <Label id="cc-icon" className="text-[15px] font-semibold">Ícone</Label>
                        <div role="radiogroup" aria-labelledby="cc-icon" className="flex flex-wrap gap-2">
                            {EMOJI_OPTIONS.map((emoji) => (
                                <button
                                    key={emoji}
                                    type="button"
                                    role="radio"
                                    aria-checked={selectedEmoji === emoji}
                                    aria-label={`Ícone ${emoji}`}
                                    onClick={() => { setSelectedEmoji(emoji); setValue("emoji", emoji); }}
                                    className={`flex size-11 items-center justify-center rounded-2xl text-xl outline-none transition-all focus-visible:ring-2 focus-visible:ring-primary ${
                                        selectedEmoji === emoji ? "bg-primary/15 ring-2 ring-primary" : "bg-muted hover:bg-muted/70"
                                    }`}
                                >
                                    {emoji}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="cc-name" className="text-[15px] font-semibold">Nome do grupo</Label>
                        <Input id="cc-name" {...register("name")} placeholder="Ex.: Psicologia & UX" aria-invalid={!!errors.name} />
                        {errors.name && <p role="alert" className="text-[13px] font-medium text-red-700 dark:text-red-400">{errors.name.message}</p>}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="cc-category" className="text-[15px] font-semibold">Categoria</Label>
                        <Select onValueChange={(v: string | null) => { if (v) setValue("category", v); }}>
                            <SelectTrigger id="cc-category" className="h-10 w-full rounded-xl border-transparent bg-muted">
                                <SelectValue placeholder="Selecione uma categoria" />
                            </SelectTrigger>
                            <SelectContent className="rounded-2xl border-border bg-card">
                                {COMMUNITY_CATEGORIES.map((cat) => (
                                    <SelectItem key={cat} value={cat} className="rounded-lg text-sm">{cat}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {errors.category && <p role="alert" className="text-[13px] font-medium text-red-700 dark:text-red-400">{errors.category.message}</p>}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="cc-desc" className="text-[15px] font-semibold">Descrição</Label>
                        <Textarea
                            id="cc-desc"
                            {...register("description")}
                            placeholder="Descreva o propósito do grupo"
                            className="min-h-[88px] resize-none rounded-2xl border-transparent bg-muted px-4 py-3 text-sm"
                        />
                        {errors.description && <p role="alert" className="text-[13px] font-medium text-red-700 dark:text-red-400">{errors.description.message}</p>}
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-1">
                        <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
                        <Button type="submit" className="px-6">Criar grupo</Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
