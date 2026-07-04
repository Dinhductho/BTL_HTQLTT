"use client";

import { ChartLineUp, House, Users, Gear, SignOut, Plus } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useSession } from "next-auth/react";

export default function AgentLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  
  const navItems = [
    { name: "Tổng quan", href: "/agent/dashboard", icon: ChartLineUp },
    { name: "Quản lý Tin đăng", href: "/agent/properties", icon: House },
    { name: "Khách hàng (Leads)", href: "/agent/leads", icon: Users },
  ];

  return (
    <div className="flex h-screen bg-background text-foreground">
      {/* Sidebar */}
      <aside className="w-64 border-r border-black/5 dark:border-white/5 bg-white/50 dark:bg-black/50 backdrop-blur-xl flex flex-col">
        <div className="p-6">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative w-10 h-10 flex items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-blue-600 text-white shadow-[0_8px_16px_-6px_rgba(var(--primary),0.5)] overflow-hidden">
              <div className="absolute inset-0 bg-white/20 translate-y-[100%] group-hover:translate-y-[0%] transition-transform duration-500 ease-out blur-sm"></div>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="relative z-10">
                <path d="M3 21h18"></path><path d="M9 8h1"></path><path d="M9 12h1"></path><path d="M9 16h1"></path><path d="M14 8h1"></path><path d="M14 12h1"></path><path d="M14 16h1"></path><path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16"></path>
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="font-bold tracking-tight text-lg leading-tight">Vanguard</span>
              <span className="text-[10px] uppercase tracking-widest text-primary font-bold">Agent Portal</span>
            </div>
          </Link>
        </div>

        <div className="px-4 py-6 flex flex-col gap-2 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link key={item.name} href={item.href} className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-colors ${isActive ? "bg-primary text-primary-foreground font-medium" : "hover:bg-black/5 dark:hover:bg-white/5 text-muted-foreground"}`}>
                <Icon size={20} weight={isActive ? "fill" : "regular"} />
                {item.name}
              </Link>
            );
          })}
        </div>

        <div className="p-4 border-t border-black/5 dark:border-white/5">
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="w-10 h-10 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden flex items-center justify-center shrink-0">
               {session?.user?.image ? (
                 <img src={session.user.image} alt={session.user.name || "Agent"} className="w-full h-full object-cover" />
               ) : (
                 <span className="font-bold text-muted-foreground text-xl">{session?.user?.name?.[0] || 'A'}</span>
               )}
            </div>
            <div className="flex flex-col truncate">
              <span className="text-sm font-medium truncate">{session?.user?.name || "Đang tải..."}</span>
              <span className="text-xs text-muted-foreground">Môi giới viên</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-xl border-b border-black/5 dark:border-white/5 px-8 py-4 flex justify-between items-center">
          <h1 className="text-xl font-medium tracking-tight">Trang quản trị Môi giới</h1>
          <Link href="/agent/properties/new" className="bg-primary text-primary-foreground px-4 py-2 rounded-full font-medium flex items-center gap-2 hover:scale-[0.98] transition-transform">
            <Plus size={16} weight="bold" /> Đăng tin mới
          </Link>
        </header>
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
