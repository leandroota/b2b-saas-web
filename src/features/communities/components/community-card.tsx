"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Check, Lock, MessageSquare } from "lucide-react";
import { Community } from "../lib/community-schema";
import Link from "next/link";

interface CommunityCardProps {
    community: Community;
    isJoined: boolean;
    onJoin: (id: string) => void;
    onLeave: (id: string) => void;
}

export function CommunityCard({ community, isJoined, onJoin, onLeave }: CommunityCardProps) {
    return (
        <Link href={`/communities/${community.id}`} className="group block h-full rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-primary">
            <Card className="h-full gap-4 px-6 py-6 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-[0_16px_48px_-20px_rgba(0,0,0,0.35)]">
                <div className="flex items-center gap-3.5">
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-muted text-2xl" aria-hidden>
                        {community.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                        <h3 className="flex items-center gap-1.5 text-[17px] font-semibold leading-tight tracking-tight">
                            <span className="truncate group-hover:text-primary transition-colors">{community.name}</span>
                            {community.isPrivate && <Lock className="size-3.5 shrink-0 text-muted-foreground" aria-label="Grupo privado" />}
                        </h3>
                        <p className="mt-1 text-[13px] text-muted-foreground">
                            {community.category} · {community.memberCount} membros
                        </p>
                    </div>
                </div>

                <p className="line-clamp-2 flex-1 text-[13px] leading-relaxed text-muted-foreground">{community.description}</p>

                <div className="flex items-center justify-between border-t border-border/60 pt-4">
                    <span className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
                        {isJoined
                            ? <><Check className="size-4 text-emerald-700 dark:text-emerald-400" aria-hidden /> Participando</>
                            : <><MessageSquare className="size-4" aria-hidden /> {community.postCount} posts</>}
                    </span>
                    {isJoined ? (
                        <Button
                            variant="ghost"
                            onClick={e => { e.preventDefault(); onLeave(community.id); }}
                            className="text-muted-foreground hover:text-red-700 dark:hover:text-red-400"
                        >
                            Sair
                        </Button>
                    ) : (
                        <Button onClick={e => { e.preventDefault(); onJoin(community.id); }} className="px-5">
                            Participar
                        </Button>
                    )}
                </div>
            </Card>
        </Link>
    );
}
