import Link from "next/link";
import { Lock } from "lucide-react";
import { ManagementDashboard } from "@/features/dashboard/components/management-dashboard";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
    return (
        <div className="flex flex-col h-full bg-background/50 overflow-hidden relative">
            <PermissionGuard role="ADMIN" fallback={
                <div role="status" className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
                    <div className="flex size-16 items-center justify-center rounded-full bg-muted">
                        <Lock className="size-7 text-muted-foreground" aria-hidden />
                    </div>
                    <h1 className="mt-2 text-[22px] font-bold leading-tight tracking-tight">Acesso restrito</h1>
                    <p className="max-w-md text-[15px] text-muted-foreground">
                        O Dashboard Executivo é exclusivo para administradores do workspace. Peça acesso a um administrador para ver os indicadores.
                    </p>
                    <Link href="/" className="mt-3">
                        <Button className="px-6">Ir para a Home</Button>
                    </Link>
                    <p className="mt-2 max-w-sm text-xs text-muted-foreground">
                        Nesta demonstração, você pode trocar de papel pelo menu do seu avatar, no canto superior direito.
                    </p>
                </div>
            }>
                <ManagementDashboard />
            </PermissionGuard>
        </div>
    );
}
