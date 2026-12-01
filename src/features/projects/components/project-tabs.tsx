"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    LayoutDashboard,
    ListTodo,
    Columns3,
    BookText,
    MessageSquare,
    Target,
    Layers,
    FileCode,
    Sparkles,
    Activity
} from "lucide-react";
import { ProjectMethodology } from "../lib/project-schema";

interface ProjectTabsProps {
    methodology: ProjectMethodology;
    activeTab: string;
    onTabChange: (value: string) => void;
}

export function ProjectTabs({ methodology, activeTab, onTabChange }: ProjectTabsProps) {
    // Define tabs based on methodology
    const getTabsForMethodology = (method: ProjectMethodology) => {
        const baseTabs = [
            { id: "feed", label: "Atividades", icon: Activity },
            { id: "wiki", label: "Wiki", icon: BookText },
            { id: "files", label: "Arquivos", icon: FileCode },
            { id: "ai-agents", label: "Agentes IA", icon: Sparkles },
        ];

        switch (method) {
            case "AGILE":
                return [
                    { id: "feed", label: "Atividades", icon: Activity },
                    { id: "backlog", label: "Backlog", icon: Layers },
                    { id: "kanban", label: "Kanban", icon: Columns3 },
                    { id: "overview", label: "Visão Geral", icon: LayoutDashboard },
                    ...baseTabs.filter(t => t.id !== "feed"),
                ];
            case "LIST":
                return [
                    { id: "feed", label: "Atividades", icon: Activity },
                    { id: "list", label: "Lista", icon: ListTodo },
                    { id: "overview", label: "Visão Geral", icon: LayoutDashboard },
                    ...baseTabs.filter(t => t.id !== "feed"),
                ];
            case "PLANNING":
                return [
                    { id: "feed", label: "Atividades", icon: Activity },
                    { id: "wiki", label: "Planejamento (Wiki)", icon: BookText },
                    { id: "goals", label: "Objetivos", icon: Target },
                    { id: "overview", label: "Visão Geral", icon: LayoutDashboard },
                    { id: "chat", label: "Chat", icon: MessageSquare },
                ];
            case "KANBAN":
            default:
                return [
                    { id: "feed", label: "Atividades", icon: Activity },
                    { id: "kanban", label: "Kanban", icon: Columns3 },
                    { id: "overview", label: "Visão Geral", icon: LayoutDashboard },
                    ...baseTabs.filter(t => t.id !== "feed"),
                ];
        }
    };

    const tabs = getTabsForMethodology(methodology);

    return (
        <Tabs value={activeTab} onValueChange={onTabChange} className="w-full">
            <TabsList className="h-11 w-full max-w-full justify-start overflow-x-auto scrollbar-hide rounded-full border-0 bg-muted p-1 gap-1">
                {tabs.map((tab) => (
                    <TabsTrigger
                        key={tab.id}
                        value={tab.id}
                        className="relative h-full flex-1 shrink-0 gap-2 rounded-full px-4 text-[13px] font-medium transition-all hover:text-foreground data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm"
                    >
                        <tab.icon className="size-4" />
                        {tab.label}
                    </TabsTrigger>
                ))}
            </TabsList>
        </Tabs>
    );
}
