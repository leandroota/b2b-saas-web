"use client";

import { useState } from "react";
import { useAppStore } from "@/store/use-app-store";
import { CommunityCard } from "./community-card";
import { CreateCommunityModal } from "./create-community-modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search } from "lucide-react";
import { COMMUNITY_CATEGORIES } from "../lib/community-schema";
import { cn } from "@/lib/utils";

export function CommunitiesList() {
    const { communities, joinedCommunityIds, joinCommunity, leaveCommunity } = useAppStore();
    const [search, setSearch] = useState("");
    const [activeCategory, setActiveCategory] = useState<string>("Todas");
    const [showCreateModal, setShowCreateModal] = useState(false);

    const categories = ["Todas", ...COMMUNITY_CATEGORIES];

    const filtered = communities.filter((c) => {
        const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
            c.description.toLowerCase().includes(search.toLowerCase()) ||
            c.tags.some(t => t.toLowerCase().includes(search.toLowerCase()));
        const matchesCategory = activeCategory === "Todas" || c.category === activeCategory;
        return matchesSearch && matchesCategory;
    });

    const joined = filtered.filter(c => joinedCommunityIds.includes(c.id));
    const discover = filtered.filter(c => !joinedCommunityIds.includes(c.id));

    const totalMembers = communities.reduce((sum, c) => sum + c.memberCount, 0);

    const section = (title: string, list: typeof filtered, isJoined: boolean) => (
        <section className="space-y-4" aria-label={title}>
            <h2 className="text-[22px] font-semibold leading-tight tracking-tight">
                {title} <span className="text-[15px] font-medium text-muted-foreground">{list.length}</span>
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                {list.map((community) => (
                    <CommunityCard
                        key={community.id}
                        community={community}
                        isJoined={isJoined}
                        onJoin={joinCommunity}
                        onLeave={leaveCommunity}
                    />
                ))}
            </div>
        </section>
    );

    return (
        <div className="space-y-8">
            <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                    <h1 className="text-[34px] font-bold leading-tight tracking-tight">Grupos</h1>
                    <p className="text-[15px] text-muted-foreground">
                        {communities.length} grupos · {joinedCommunityIds.length} participando · {totalMembers} membros
                    </p>
                </div>
                <Button onClick={() => setShowCreateModal(true)} className="shrink-0 px-5">
                    <Plus className="size-4" />
                    Novo grupo
                </Button>
            </div>

            <div className="space-y-4">
                <div className="relative sm:max-w-md">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <Input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        aria-label="Buscar grupos"
                        placeholder="Buscar por nome, descrição ou tag"
                        className="pl-10"
                    />
                </div>

                <div role="group" aria-label="Categoria" className="flex max-w-full items-center gap-1 overflow-x-auto scrollbar-hide rounded-full bg-muted p-1 w-fit">
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setActiveCategory(cat)}
                            aria-pressed={activeCategory === cat}
                            className={cn(
                                "h-8 shrink-0 whitespace-nowrap rounded-full px-3.5 text-[13px] font-medium transition-all outline-none focus-visible:ring-2 focus-visible:ring-primary",
                                activeCategory === cat ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {joined.length > 0 && section("Seus grupos", joined, true)}
            {discover.length > 0 && section("Descobrir", discover, false)}

            {filtered.length === 0 && (
                <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
                    <div className="text-4xl" aria-hidden>🔍</div>
                    <p className="text-[17px] font-semibold">Nenhum grupo encontrado</p>
                    <p className="text-sm text-muted-foreground">Tente outros termos ou crie um novo grupo</p>
                </div>
            )}

            <CreateCommunityModal open={showCreateModal} onOpenChange={setShowCreateModal} />
        </div>
    );
}
