"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CreateProjectForm } from "./create-project-form";

export function CreateProjectModal() {
    const [open, setOpen] = useState(false);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button className="shrink-0 gap-2 px-5" />}>
                <Plus className="size-4" />
                Novo projeto
            </DialogTrigger>
            <DialogContent className="rounded-3xl p-6 sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-[22px] font-bold tracking-tight">Novo projeto</DialogTitle>
                    <DialogDescription>
                        Escolha o nome e a metodologia que combinam com o seu time.
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4">
                    <CreateProjectForm onSuccess={() => setOpen(false)} />
                </div>
            </DialogContent>
        </Dialog>
    );
}
