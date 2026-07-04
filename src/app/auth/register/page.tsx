"use client";

import Link from "next/link";
import { useState } from "react";
import { EnvelopeSimple, LockKey, User } from "@phosphor-icons/react";

import { addUser } from "@/actions/admin";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("CUSTOMER");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    
    const formData = new FormData();
    formData.append("name", name);
    formData.append("email", email);
    formData.append("password", password);
    formData.append("role", role);

    const res = await addUser(formData);
    
    setLoading(false);
    
    if (res.error) {
      setError(res.error);
    } else {
      alert("Đăng ký thành công! Vui lòng đăng nhập.");
      router.push("/auth/login");
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 py-12">
      <Link href="/" className="flex items-center gap-2 mb-8">
        <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-xl">V</div>
        <span className="font-bold tracking-tight text-2xl">Vanguard</span>
      </Link>

      <div className="w-full max-w-md double-bezel-outer bg-white dark:bg-black/20">
        <div className="double-bezel-inner p-8 bg-white dark:bg-[#111] flex flex-col gap-6">
          <div className="flex flex-col gap-2 text-center">
            <h1 className="text-2xl font-semibold tracking-tight">Tạo tài khoản</h1>
            <p className="text-sm text-muted-foreground">Bắt đầu hành trình bất động sản cao cấp</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {error && (
              <div className="p-3 rounded-lg bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 text-sm font-medium">
                {error}
              </div>
            )}
            
            <div className="flex gap-4 mb-2">
              <button
                type="button"
                onClick={() => setRole("CUSTOMER")}
                className={`flex-1 py-2 text-sm font-medium rounded-lg border transition-colors ${role === 'CUSTOMER' ? 'bg-primary text-primary-foreground border-primary' : 'bg-transparent border-black/10 dark:border-white/10 text-muted-foreground hover:bg-black/5 dark:hover:bg-white/5'}`}
              >
                Khách hàng
              </button>
              <button
                type="button"
                onClick={() => setRole("AGENT")}
                className={`flex-1 py-2 text-sm font-medium rounded-lg border transition-colors ${role === 'AGENT' ? 'bg-primary text-primary-foreground border-primary' : 'bg-transparent border-black/10 dark:border-white/10 text-muted-foreground hover:bg-black/5 dark:hover:bg-white/5'}`}
              >
                Môi giới
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-foreground">Họ và tên</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground">
                  <User size={20} />
                </div>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 p-3 rounded-xl bg-black/5 dark:bg-white/5 font-medium outline-none border border-transparent focus:border-primary/50 transition-colors"
                  placeholder="Nguyễn Văn A"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-foreground">Email</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground">
                  <EnvelopeSimple size={20} />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 p-3 rounded-xl bg-black/5 dark:bg-white/5 font-medium outline-none border border-transparent focus:border-primary/50 transition-colors"
                  placeholder="nguyenvana@gmail.com"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-foreground">Mật khẩu</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground">
                  <LockKey size={20} />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 p-3 rounded-xl bg-black/5 dark:bg-white/5 font-medium outline-none border border-transparent focus:border-primary/50 transition-colors"
                  placeholder="••••••••"
                  required
                  minLength={6}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-4 w-full py-3 rounded-full bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {loading ? "Đang xử lý..." : "Đăng ký ngay"}
            </button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-4">
            Đã có tài khoản?{" "}
            <Link href="/auth/login" className="font-medium text-foreground hover:underline">
              Đăng nhập
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
