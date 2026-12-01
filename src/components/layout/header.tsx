"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAppStore, UserRole } from "@/store/use-app-store";
import { ModeToggle } from "@/components/mode-toggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/components/auth/permission-guard";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Home,
    FolderKanban,
    LayoutDashboard,
    ListTodo,
    Users,
    Settings,
    Search,
    Bell,
    LogOut,
    UserCircle,
    ChevronRight,
    Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { NotificationPanel } from "@/features/notifications/components/notification-panel";

const navItems: Array<{ icon: React.ElementType; label: string; href: string; role?: UserRole }> = [
    { icon: Home, label: "Home", href: "/" },
    { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard", role: "ADMIN" },
    { icon: FolderKanban, label: "Projetos", href: "/projects" },
    { icon: ListTodo, label: "Tarefas", href: "/tasks?tab=tasks" },
    { icon: Users, label: "Grupos", href: "/communities" },
];

export function Header() {
    const pathname = usePathname();
    const router = useRouter();
    const { currentUser, setUserRole, focusMode, toggleFocusMode } = useAppStore();

    const NavItem = ({ item }: { item: typeof navItems[number] }) => {
        const itemPath = item.href.split("?")[0];
        const isActive = pathname === itemPath || (itemPath !== "/" && pathname.startsWith(itemPath));
        return (
            <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                    "flex h-8 items-center gap-2 rounded-full px-2.5 lg:px-4 text-[13px] font-medium transition-all outline-none focus-visible:ring-2 focus-visible:ring-primary",
                    isActive
                        ? "bg-card text-foreground shadow-sm ring-1 ring-foreground/5"
                        : "text-muted-foreground hover:text-foreground"
                )}
            >
                <item.icon className={cn("size-[18px] shrink-0", isActive && "text-primary")} />
                <span className="hidden lg:inline">{item.label}</span>
                <span className="sr-only lg:hidden">{item.label}</span>
            </Link>
        );
    };

    return (
        <header className="h-14 shrink-0 border-b border-border/50 bg-background/70 backdrop-blur-2xl sticky top-0 z-40 flex items-center px-3 sm:px-6 gap-1.5 sm:gap-4">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 shrink-0 mr-2">
                <div className="size-8 rounded-[10px] bg-primary flex items-center justify-center text-primary-foreground text-xs font-semibold">
                    Fl
                </div>
                <span className="font-mono font-semibold text-sm tracking-tighter hidden sm:block">Flyproj</span>
            </Link>

            {/* Center Nav */}
            <nav className="flex flex-1 items-center justify-center lg:pointer-events-none lg:absolute lg:inset-x-0"><div className="flex items-center gap-0.5 rounded-full bg-muted/80 p-1 lg:pointer-events-auto">
                {navItems.map((item) =>
                    item.role ? (
                        <PermissionGuard key={item.href} role={item.role}>
                            <NavItem item={item} />
                        </PermissionGuard>
                    ) : (
                        <NavItem key={item.href} item={item} />
                    )
                )}
            </div></nav>

            {/* Right Actions */}
            <div className="relative z-10 ml-auto flex shrink-0 items-center gap-0.5 sm:gap-1">
                {/* Focus Mode Toggle */}
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={toggleFocusMode}
                    className={cn(
                        "hidden sm:flex items-center gap-1.5 h-8 px-3 rounded-xl text-xs font-semibold transition-all",
                        focusMode
                            ? "bg-primary/10 text-primary hover:bg-primary/15"
                            : "text-muted-foreground hover:text-foreground"
                    )}
                    title="Modo foco"
                    aria-label="Modo foco"
                >
                    <Zap className={cn("size-3.5", focusMode && "fill-primary")} />
                    <span className="hidden xl:inline">Foco</span>
                </Button>

                <Button variant="ghost" size="icon" aria-label="Buscar" className="hidden sm:inline-flex size-9 rounded-xl text-muted-foreground hover:text-foreground">
                    <Search className="size-4" />
                </Button>

                <DropdownMenu>
                    <DropdownMenuTrigger aria-label="Notificações" className="relative size-9 rounded-xl flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                        <Bell className="size-4" />
                        <span className="absolute top-1.5 right-1.5 size-2 bg-primary rounded-full animate-pulse" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        side="bottom"
                        align="end"
                        sideOffset={8}
                        alignOffset={-8}
                        className="p-0 rounded-2xl border-border/50 bg-card/95 backdrop-blur-xl shadow-2xl w-[380px]"
                    >
                        <NotificationPanel />
                    </DropdownMenuContent>
                </DropdownMenu>

                <ModeToggle />

                {/* Profile dropdown */}
                <div className="ml-0 sm:ml-2 pl-1 sm:pl-3 sm:border-l border-border/50 flex items-center">
                <DropdownMenu>
                    <DropdownMenuTrigger aria-label="Menu do usuário" className="relative rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-primary group block">
                        <Avatar className="size-8 rounded-full border border-border/50 group-hover:ring-2 group-hover:ring-primary/20 transition-all">
                            <AvatarImage src={`https://i.pravatar.cc/100?u=${currentUser.id}`} />
                            <AvatarFallback className="text-xs font-semibold">{currentUser.name?.[0] ?? "U"}</AvatarFallback>
                        </Avatar>
                        <span className="absolute bottom-0 right-0 size-2.5 rounded-full bg-emerald-500 border-2 border-background pointer-events-none" />
                    </DropdownMenuTrigger>

                    <DropdownMenuContent
                        side="bottom"
                        align="end"
                        sideOffset={8}
                        className="w-64 rounded-2xl border-border/50 bg-card/95 backdrop-blur-xl shadow-2xl p-2"
                    >
                        <div className="flex items-center gap-3 px-3 py-3 mb-1">
                            <Avatar className="size-12 border-2 border-border/50 shrink-0">
                                <AvatarImage src={`https://i.pravatar.cc/100?u=${currentUser.id}`} />
                                <AvatarFallback className="text-sm font-semibold">{currentUser.name?.[0] ?? "U"}</AvatarFallback>
                            </Avatar>
                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-semibold tracking-tight truncate">{currentUser.name}</p>
                                <p className="text-[11px] font-bold text-muted-foreground truncate">{currentUser.jobTitle}</p>
                                <p className="text-[11px] text-muted-foreground truncate">{currentUser.email}</p>
                            </div>
                        </div>

                        <DropdownMenuSeparator className="bg-border/50 my-1" />

                        <DropdownMenuItem
                            className="rounded-xl py-2.5 gap-3 cursor-pointer font-bold text-xs"
                            onClick={() => router.push('/tasks')}
                        >
                            <UserCircle className="size-4 text-primary" />
                            Ver Perfil Completo
                            <ChevronRight className="size-3.5 ml-auto text-muted-foreground" />
                        </DropdownMenuItem>

                        <DropdownMenuItem
                            className="rounded-xl py-2.5 gap-3 cursor-pointer font-bold text-xs"
                            onClick={() => router.push('/settings')}
                        >
                            <Settings className="size-4 text-muted-foreground" />
                            Configurações
                            <ChevronRight className="size-3.5 ml-auto text-muted-foreground" />
                        </DropdownMenuItem>

                        <DropdownMenuSeparator className="bg-border/50 my-1" />

                        <DropdownMenuGroup>
                            <DropdownMenuLabel className="px-3 py-1 text-[11px] font-semibold text-muted-foreground">
                                Papel: {currentUser.role}
                            </DropdownMenuLabel>
                            <DropdownMenuItem
                                onClick={() => setUserRole(currentUser.role === 'ADMIN' ? 'MEMBER' : 'ADMIN')}
                                className="rounded-xl py-2 gap-3 cursor-pointer font-bold text-[11px] text-muted-foreground"
                            >
                                <Users className="size-4" />
                                Trocar para {currentUser.role === 'ADMIN' ? 'Member' : 'Admin'}
                            </DropdownMenuItem>
                        </DropdownMenuGroup>

                        <DropdownMenuSeparator className="bg-border/50 my-1" />

                        <DropdownMenuItem
                            variant="destructive"
                            className="rounded-xl py-2.5 gap-3 cursor-pointer font-bold text-xs"
                        >
                            <LogOut className="size-4" />
                            Sair
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
                </div>
            </div>
        </header>
    );
}
