"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { List, X, MagnifyingGlass, UserCircle } from "@phosphor-icons/react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { data: session } = useSession();

  return (
    <>
      <nav className="fixed top-6 left-1/2 -translate-x-1/2 w-[90%] max-w-5xl z-50 double-bezel-outer bg-white/60 dark:bg-black/60 backdrop-blur-2xl">
        <div className="double-bezel-inner px-6 py-3 flex items-center justify-between bg-white/40 dark:bg-black/40">
          <Link href="/" className="flex items-center gap-1 group">
            <span className="text-xl transition-transform group-hover:scale-110">✨</span>
            <span className="font-bold tracking-tight text-xl hidden sm:block">
              Land
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium">
            <Link href="/" className="hover:text-muted-foreground transition-colors duration-500">Trang chủ</Link>
            <Link href="/search" className="hover:text-muted-foreground transition-colors duration-500">Mua/Thuê nhà</Link>
            
            {session?.user?.role === 'AGENT' && (
              <Link href="/agent/dashboard" className="text-blue-500 font-bold hover:text-blue-400 transition-colors duration-500">Trang Môi giới</Link>
            )}
            
            {session?.user?.role === 'ADMIN' && (
              <Link href="/admin/dashboard" className="text-red-500 font-bold hover:text-red-400 transition-colors duration-500">Trang Quản trị</Link>
            )}
          </div>

          <div className="flex items-center gap-4">
            {session ? (
              <div className="relative group">
                <button className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                  <span className="text-sm font-medium hidden sm:block">{session.user?.name}</span>
                  <div className="w-10 h-10 rounded-full bg-black/5 dark:bg-white/5 flex items-center justify-center hover:scale-105 transition-transform duration-500 overflow-hidden shrink-0">
                    {session.user?.image ? (
                      <img src={session.user.image} alt={session.user.name || "User"} className="w-full h-full object-cover" />
                    ) : (
                      <UserCircle size={24} weight="light" />
                    )}
                  </div>
                </button>
                
                <div className="absolute right-0 mt-2 w-64 py-2 bg-white dark:bg-[#111] border border-black/10 dark:border-white/10 rounded-2xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 translate-y-2 group-hover:translate-y-0 overflow-hidden">
                  <div className="px-5 py-3 border-b border-black/5 dark:border-white/5 mb-1 bg-black/5 dark:bg-white/5">
                    <p className="text-sm font-semibold">{session.user?.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{session.user?.email}</p>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase bg-primary/10 text-primary">
                      {session.user?.role || "USER"}
                    </span>
                  </div>

                  {session.user?.role === 'ADMIN' && (
                    <>
                      <Link href="/admin/dashboard" className="block px-5 py-2.5 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                        Dashboard Quản trị
                      </Link>
                      <Link href="/admin/properties" className="block px-5 py-2.5 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                        Duyệt Bất động sản
                      </Link>
                      <Link href="/admin/financials" className="block px-5 py-2.5 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                        Quản lý Dòng tiền
                      </Link>
                    </>
                  )}

                  {session.user?.role === 'AGENT' && (
                    <>
                      <Link href="/profile/properties" className="block px-5 py-2.5 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                        Quản lý Tin đăng (BĐS)
                      </Link>
                      <Link href="/profile/analytics" className="block px-5 py-2.5 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                        Thống kê & Leads
                      </Link>
                    </>
                  )}

                  {(!session.user?.role || session.user?.role === 'USER') && (
                    <Link href="/profile/favorites" className="block px-5 py-2.5 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                      BĐS Yêu thích
                    </Link>
                  )}

                  <div className="h-px bg-black/10 dark:bg-white/10 my-1"></div>

                  <Link href="/profile" className="block px-5 py-2.5 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                    Hồ sơ cá nhân & Cài đặt
                  </Link>
                  <Link href="/profile/wallet" className="block px-5 py-2.5 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                    Ví điện tử Vanguard Pay
                  </Link>
                  <Link href="/profile/transactions" className="block px-5 py-2.5 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                    Lịch sử Giao dịch
                  </Link>

                  <div className="h-px bg-black/10 dark:bg-white/10 my-1"></div>
                  <button onClick={() => signOut()} className="w-full text-left px-5 py-2.5 text-sm font-medium text-red-500 hover:bg-red-500/10 transition-colors">
                    Đăng xuất tài khoản
                  </button>
                </div>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-3">
                <Link href="/auth/login" className="text-sm font-medium hover:text-muted-foreground transition-colors">Đăng nhập</Link>
                <Link href="/auth/register" className="text-sm font-medium px-4 py-2 bg-primary text-primary-foreground rounded-full hover:scale-105 transition-transform duration-300">Đăng ký</Link>
              </div>
            )}
            <button 
              onClick={() => setIsOpen(true)}
              className="md:hidden w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:scale-105 transition-transform duration-500"
            >
              <List size={20} weight="light" />
            </button>
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.32, 0.72, 0, 1] }}
            className="fixed inset-0 z-[60] bg-background/95 backdrop-blur-3xl flex flex-col items-center justify-center"
          >
            <button 
              onClick={() => setIsOpen(false)}
              className="absolute top-8 right-8 w-12 h-12 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center hover:scale-95 transition-transform duration-500"
            >
              <X size={24} weight="light" />
            </button>
            
            <div className="flex flex-col items-center gap-8 text-4xl font-light tracking-tight">
              {[
                { label: 'Trang chủ', href: '/' },
                { label: 'Mua/Thuê nhà', href: '/search' },
                ...(session?.user?.role === 'AGENT' ? [{ label: 'Trang Môi giới', href: '/agent/dashboard' }] : []),
                ...(session?.user?.role === 'ADMIN' ? [{ label: 'Trang Quản trị', href: '/admin/dashboard' }] : []),
                ...(session ? [] : [{ label: 'Đăng nhập', href: '/auth/login' }])
              ].map((item, i) => (
                <motion.div
                  key={item.label}
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 20, opacity: 0 }}
                  transition={{ delay: i * 0.1, duration: 0.8, ease: [0.32, 0.72, 0, 1] }}
                >
                  <Link href={item.href} onClick={() => setIsOpen(false)} className="hover:text-muted-foreground transition-colors">
                    {item.label}
                  </Link>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
