"use client";

import { SquaresFour, Users, FileText, CheckCircle, CurrencyCircleDollar, Gear } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  
  const navItems = [
    { name: "Tổng quan", href: "/admin/dashboard", icon: SquaresFour },
    { name: "Người dùng & Đại lý", href: "/admin/users", icon: Users },
    { name: "Kiểm duyệt Tin đăng", href: "/admin/properties", icon: CheckCircle },
    { name: "Quản lý Tài chính", href: "/admin/financials", icon: CurrencyCircleDollar },
  ];

  return (
    <div className="flex h-screen bg-[#0a0a0a] text-white">
      {/* Admin Sidebar - Dark theme enforced */}
      <aside className="w-64 border-r border-white/10 bg-[#111] flex flex-col">
        <div className="p-6 border-b border-white/10">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative w-10 h-10 flex items-center justify-center rounded-2xl bg-gradient-to-br from-red-500 to-orange-600 text-white shadow-[0_8px_16px_-6px_rgba(239,68,68,0.5)] overflow-hidden">
              <div className="absolute inset-0 bg-white/20 translate-y-[100%] group-hover:translate-y-[0%] transition-transform duration-500 ease-out blur-sm"></div>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="relative z-10">
                <path d="M3 21h18"></path><path d="M9 8h1"></path><path d="M9 12h1"></path><path d="M9 16h1"></path><path d="M14 8h1"></path><path d="M14 12h1"></path><path d="M14 16h1"></path><path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16"></path>
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="font-bold tracking-tight text-lg leading-tight uppercase tracking-wider">Land<span className="text-white/50">Admin</span></span>
              <span className="text-[10px] uppercase tracking-widest text-red-500 font-bold">Portal</span>
            </div>
          </Link>
        </div>

        <div className="px-4 py-6 flex flex-col gap-2 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link key={item.name} href={item.href} className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive ? "bg-white/10 text-white font-medium" : "hover:bg-white/5 text-white/60"}`}>
                <Icon size={20} weight={isActive ? "fill" : "regular"} />
                <span className="text-sm">{item.name}</span>
              </Link>
            );
          })}
        </div>

        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="w-10 h-10 rounded-full bg-white/20 overflow-hidden flex items-center justify-center shrink-0">
               {session?.user?.image ? (
                 <img src={session.user.image} alt={session.user.name || "Admin"} className="w-full h-full object-cover" />
               ) : (
                 <span className="font-bold text-white/50 text-xl">{session?.user?.name?.[0] || 'A'}</span>
               )}
            </div>
            <div className="flex flex-col truncate">
              <span className="text-sm font-medium truncate">{session?.user?.name || "System Admin"}</span>
              <span className="text-xs text-white/50">Superuser</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-[#0a0a0a]">
        <header className="sticky top-0 z-10 bg-[#0a0a0a]/80 backdrop-blur-xl border-b border-white/10 px-8 py-4 flex justify-between items-center">
          <h1 className="text-xl font-medium tracking-tight">Hệ thống Quản trị Trung tâm</h1>
          <div className="flex items-center gap-4 text-sm font-medium">
            <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-green-500"></div> System Online</span>
          </div>
        </header>
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
