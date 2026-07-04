"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { getUserProfile, updateUserProfile } from "@/actions/profile";
import { User, EnvelopeSimple, LockKey, Phone, MapPin } from "@phosphor-icons/react";

export default function ProfileSettingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  const [profile, setProfile] = useState<any>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error", text: string } | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/login");
    } else if (status === "authenticated" && session?.user?.email) {
      getUserProfile(session.user.email).then((data) => {
        if (data) {
          setProfile(data);
          setName(data.name || "");
          setPhone(data.phone || "");
          setAddress(data.address || "");
        }
      });
    }
  }, [status, session, router]);

  if (!profile) return <div className="text-white/50">Đang tải...</div>;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (password && password !== confirmPassword) {
      setMessage({ type: "error", text: "Mật khẩu xác nhận không khớp!" });
      return;
    }

    setIsSaving(true);
    const res = await updateUserProfile(profile.email, {
      name,
      phone,
      address,
      ...(password ? { password } : {})
    });
    setIsSaving(false);

    if (res.success) {
      setMessage({ type: "success", text: "Đã cập nhật thông tin thành công!" });
      setPassword("");
      setConfirmPassword("");
    } else {
      setMessage({ type: "error", text: res.error || "Có lỗi xảy ra" });
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <div className="bg-[#111] border border-white/10 rounded-2xl p-6 md:p-8">
        <h2 className="text-xl font-medium mb-6">Thông tin Tài khoản</h2>
        
        {message && (
          <div className={`p-4 rounded-xl mb-6 text-sm font-medium ${message.type === 'success' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSave} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label className="text-sm text-white/60 font-medium">Địa chỉ Email</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/40">
                <EnvelopeSimple size={20} />
              </div>
              <input 
                type="email" 
                value={profile.email} 
                disabled 
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-white/50 cursor-not-allowed focus:outline-none"
              />
            </div>
            <p className="text-xs text-white/40">Email là định danh duy nhất và không thể thay đổi.</p>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm text-white/80 font-medium">Họ và tên</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/40">
                <User size={20} />
              </div>
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nhập họ và tên của bạn"
                className="w-full bg-transparent border border-white/20 rounded-xl py-3 pl-11 pr-4 text-white placeholder:text-white/30 focus:outline-none focus:border-white/40 transition-colors"
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm text-white/80 font-medium">Số điện thoại</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/40">
                <Phone size={20} />
              </div>
              <input 
                type="tel" 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Nhập số điện thoại liên hệ"
                className="w-full bg-transparent border border-white/20 rounded-xl py-3 pl-11 pr-4 text-white placeholder:text-white/30 focus:outline-none focus:border-white/40 transition-colors"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm text-white/80 font-medium">Địa chỉ hiện tại</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/40">
                <MapPin size={20} />
              </div>
              <input 
                type="text" 
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Ví dụ: Quận 1, TP.HCM"
                className="w-full bg-transparent border border-white/20 rounded-xl py-3 pl-11 pr-4 text-white placeholder:text-white/30 focus:outline-none focus:border-white/40 transition-colors"
              />
            </div>
          </div>

          <div className="border-t border-white/10 my-4 pt-4">
            <h3 className="text-base font-medium mb-4">Đổi mật khẩu</h3>
            <p className="text-sm text-white/50 mb-4">Để trống nếu bạn không muốn thay đổi mật khẩu.</p>
            
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/40">
                    <LockKey size={20} />
                  </div>
                  <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mật khẩu mới"
                    className="w-full bg-transparent border border-white/20 rounded-xl py-3 pl-11 pr-4 text-white placeholder:text-white/30 focus:outline-none focus:border-white/40 transition-colors"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/40">
                    <LockKey size={20} />
                  </div>
                  <input 
                    type="password" 
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Xác nhận mật khẩu mới"
                    className="w-full bg-transparent border border-white/20 rounded-xl py-3 pl-11 pr-4 text-white placeholder:text-white/30 focus:outline-none focus:border-white/40 transition-colors"
                  />
                </div>
              </div>
            </div>
          </div>

          <button 
            type="submit"
            disabled={isSaving}
            className="mt-4 w-full md:w-auto self-start px-8 py-3 bg-white text-black font-semibold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {isSaving ? "Đang lưu..." : "Lưu thay đổi"}
          </button>
        </form>
      </div>
    </div>
  );
}
