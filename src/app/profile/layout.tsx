"use client";

import { ReactNode } from "react";
import Navbar from "@/components/Navbar";
import { usePathname } from "next/navigation";
import Link from "next/link";

export default function ProfileLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  const navSections = [
    {
      title: "Thông tin & Cài đặt",
      items: [
        { name: "Hồ sơ cá nhân", href: "/profile/settings" },
        { name: "Xác minh danh tính (KYC)", href: "/profile/kyc" },
        { name: "Bảo mật tài khoản", href: "/profile/security" },
      ]
    },
    {
      title: "Tương tác & Hành vi",
      items: [
        { name: "BĐS Yêu thích", href: "/profile/favorites" },
        { name: "Lịch sử xem nhà", href: "/profile/history" },
        { name: "Lịch hẹn (Appointments)", href: "/profile/appointments" },
      ]
    },
    {
      title: "Quản lý Bất động sản",
      items: [
        { name: "Danh sách BĐS của tôi", href: "/profile/properties" },
        { name: "Đăng tin mới", href: "/profile/properties/new" },
        { name: "Thống kê hiệu suất", href: "/profile/analytics" },
        { name: "Khách hàng tiềm năng", href: "/profile/leads" },
      ]
    },
    {
      title: "Giao dịch & Tài chính",
      items: [
        { name: "Ví điện tử", href: "/profile/wallet" },
        { name: "Lịch sử Giao dịch", href: "/profile/transactions" },
      ]
    }
  ];

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-24 pb-32 bg-background">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <h1 className="text-3xl font-semibold mb-8">Quản lý Cá nhân (CRM)</h1>
          <div className="flex flex-col md:flex-row gap-8">
            <aside className="w-full md:w-64 shrink-0">
              <nav className="flex md:flex-col gap-6 overflow-x-auto pb-2 md:pb-0">
                {navSections.map((section) => (
                  <div key={section.title} className="flex flex-col gap-2 min-w-[200px] md:min-w-0">
                    <h3 className="text-xs font-bold text-white/40 uppercase tracking-wider pl-4 mb-1">{section.title}</h3>
                    {section.items.map((item) => {
                      const isActive = pathname === item.href;
                      return (
                        <Link 
                          key={item.href}
                          href={item.href} 
                          className={`whitespace-nowrap px-4 py-2 rounded-xl font-medium text-sm transition-colors ${
                            isActive 
                              ? "bg-white/10 text-white border border-white/10 shadow-sm" 
                              : "text-white/60 hover:bg-white/5 hover:text-white"
                          }`}
                        >
                          {item.name}
                        </Link>
                      );
                    })}
                  </div>
                ))}
              </nav>
            </aside>
            <div className="flex-1">
              {children}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
