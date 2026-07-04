"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { getUserProfile, updateProfile, changePassword } from "@/actions/profile";
import { UserCircle, MapPin, Phone, LockKey, CheckCircle, Warning, FloppyDisk } from "@phosphor-icons/react";
import Navbar from "@/components/Navbar";

export default function ProfilePage() {
  const { data: session, update: updateSession } = useSession();
  
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isChangingPwd, setIsChangingPwd] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    avatar: "",
    email: "", // read-only
    role: "", // read-only
  });

  const [pwdData, setPwdData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  useEffect(() => {
    if (session?.user?.email) {
      getUserProfile(session.user.email).then((res) => {
        if (res.success && res.user) {
          setFormData({
            name: res.user.name || "",
            phone: res.user.phone || "",
            address: res.user.address || "",
            avatar: res.user.avatar || "",
            email: res.user.email || "",
            role: res.user.role || "USER",
          });
        }
        setIsLoading(false);
      });
    }
  }, [session]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session?.user?.email) return;

    setIsSaving(true);
    setStatusMsg(null);
    const res = await updateProfile(session.user.email, {
      name: formData.name,
      phone: formData.phone,
      address: formData.address,
      avatar: formData.avatar,
    });

    if (res.success) {
      setStatusMsg({ type: 'success', text: 'Cập nhật thông tin cá nhân thành công!' });
      // Force NextAuth session to update if possible
      updateSession({ name: formData.name, image: formData.avatar });
    } else {
      setStatusMsg({ type: 'error', text: res.error || 'Cập nhật thất bại' });
    }
    setIsSaving(false);
    
    setTimeout(() => setStatusMsg(null), 3000);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session?.user?.email) return;

    if (pwdData.newPassword !== pwdData.confirmPassword) {
      setStatusMsg({ type: 'error', text: 'Mật khẩu xác nhận không khớp!' });
      return;
    }
    
    if (pwdData.newPassword.length < 6) {
      setStatusMsg({ type: 'error', text: 'Mật khẩu mới phải có ít nhất 6 ký tự!' });
      return;
    }

    setIsChangingPwd(true);
    setStatusMsg(null);
    
    const res = await changePassword(session.user.email, pwdData.oldPassword, pwdData.newPassword);
    
    if (res.success) {
      setStatusMsg({ type: 'success', text: 'Đổi mật khẩu thành công!' });
      setPwdData({ oldPassword: "", newPassword: "", confirmPassword: "" });
    } else {
      setStatusMsg({ type: 'error', text: res.error || 'Đổi mật khẩu thất bại' });
    }
    
    setIsChangingPwd(false);
    setTimeout(() => setStatusMsg(null), 3000);
  };

  if (isLoading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen pt-32 pb-12 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-32 pb-12 bg-background relative overflow-hidden">
        {/* Abstract background shapes */}
        <div className="absolute top-20 left-[10%] w-[40rem] h-[40rem] bg-primary/5 rounded-full blur-3xl -z-10 animate-pulse"></div>
        <div className="absolute bottom-20 right-[10%] w-[30rem] h-[30rem] bg-blue-500/5 rounded-full blur-3xl -z-10"></div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="mb-10">
            <h1 className="text-4xl font-light tracking-tight mb-3">Hồ sơ cá nhân & Cài đặt</h1>
            <p className="text-muted-foreground text-lg">Quản lý thông tin định danh và bảo mật tài khoản của bạn.</p>
          </div>

          {/* Floating Status Notification */}
          {statusMsg && (
            <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 animate-in fade-in slide-in-from-top-4 duration-300">
              <div className={`flex items-center gap-2 px-6 py-3 rounded-full shadow-lg text-sm font-medium ${statusMsg.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                {statusMsg.type === 'success' ? <CheckCircle size={20} weight="fill" /> : <Warning size={20} weight="fill" />}
                {statusMsg.text}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Column: Avatar & Summary */}
            <div className="lg:col-span-4 flex flex-col gap-8">
              <div className="double-bezel-outer bg-white dark:bg-black/20">
                <div className="double-bezel-inner p-8 bg-white dark:bg-[#111] flex flex-col items-center text-center gap-4">
                  <div className="relative group">
                    <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-background shadow-xl">
                      <img src={formData.avatar || "https://i.pravatar.cc/150?img=68"} alt={formData.name} className="w-full h-full object-cover" />
                    </div>
                  </div>
                  <div>
                    <h2 className="text-2xl font-semibold">{formData.name || "Chưa cập nhật tên"}</h2>
                    <p className="text-muted-foreground mt-1">{formData.email}</p>
                    <span className="inline-block mt-3 px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase bg-primary/10 text-primary">
                      {formData.role}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Forms */}
            <div className="lg:col-span-8 flex flex-col gap-8">
              
              {/* Personal Info Form */}
              <div className="double-bezel-outer bg-white dark:bg-black/20">
                <div className="double-bezel-inner p-8 bg-white dark:bg-[#111] flex flex-col gap-8">
                  <div className="flex items-center gap-3 border-b border-black/5 dark:border-white/5 pb-4">
                    <UserCircle size={24} className="text-primary" />
                    <h3 className="text-xl font-medium">Thông tin cá nhân</h3>
                  </div>

                  <form onSubmit={handleSaveProfile} className="flex flex-col gap-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-muted-foreground">Họ và Tên</label>
                        <input 
                          type="text" 
                          value={formData.name}
                          onChange={(e) => setFormData({...formData, name: e.target.value})}
                          placeholder="Nguyễn Văn A"
                          className="w-full p-4 rounded-xl bg-black/5 dark:bg-white/5 font-medium outline-none focus:ring-2 focus:ring-primary/50 transition-all border border-transparent focus:border-primary/20"
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-muted-foreground">Số điện thoại</label>
                        <input 
                          type="tel" 
                          value={formData.phone}
                          onChange={(e) => setFormData({...formData, phone: e.target.value})}
                          placeholder="0901234567"
                          className="w-full p-4 rounded-xl bg-black/5 dark:bg-white/5 font-medium outline-none focus:ring-2 focus:ring-primary/50 transition-all border border-transparent focus:border-primary/20"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <label className="text-sm font-medium text-muted-foreground">Địa chỉ liên hệ</label>
                      <input 
                        type="text" 
                        value={formData.address}
                        onChange={(e) => setFormData({...formData, address: e.target.value})}
                        placeholder="Số nhà, Đường, Quận, Thành phố"
                        className="w-full p-4 rounded-xl bg-black/5 dark:bg-white/5 font-medium outline-none focus:ring-2 focus:ring-primary/50 transition-all border border-transparent focus:border-primary/20"
                      />
                    </div>

                    <div className="flex flex-col gap-2">
                      <label className="text-sm font-medium text-muted-foreground">Đường dẫn ảnh đại diện (Avatar URL)</label>
                      <input 
                        type="url" 
                        value={formData.avatar}
                        onChange={(e) => setFormData({...formData, avatar: e.target.value})}
                        placeholder="https://example.com/avatar.jpg"
                        className="w-full p-4 rounded-xl bg-black/5 dark:bg-white/5 font-medium outline-none focus:ring-2 focus:ring-primary/50 transition-all border border-transparent focus:border-primary/20"
                      />
                      <p className="text-xs text-muted-foreground mt-1">* Hệ thống hiện đang dùng URL ảnh trực tiếp thay vì tải lên cục bộ.</p>
                    </div>

                    <div className="pt-4 flex justify-end">
                      <button 
                        type="submit"
                        disabled={isSaving}
                        className="flex items-center gap-2 px-8 py-4 rounded-full bg-primary text-primary-foreground font-medium hover:scale-[0.98] transition-transform disabled:opacity-50 disabled:hover:scale-100"
                      >
                        {isSaving ? (
                          <div className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <FloppyDisk size={20} weight="bold" />
                        )}
                        Lưu thông tin
                      </button>
                    </div>
                  </form>
                </div>
              </div>

              {/* Password Form */}
              <div className="double-bezel-outer bg-white dark:bg-black/20">
                <div className="double-bezel-inner p-8 bg-white dark:bg-[#111] flex flex-col gap-8">
                  <div className="flex items-center gap-3 border-b border-black/5 dark:border-white/5 pb-4">
                    <LockKey size={24} className="text-primary" />
                    <h3 className="text-xl font-medium">Bảo mật & Đổi mật khẩu</h3>
                  </div>

                  <form onSubmit={handleChangePassword} className="flex flex-col gap-6">
                    <div className="flex flex-col gap-2">
                      <label className="text-sm font-medium text-muted-foreground">Mật khẩu hiện tại</label>
                      <input 
                        type="password" 
                        required
                        value={pwdData.oldPassword}
                        onChange={(e) => setPwdData({...pwdData, oldPassword: e.target.value})}
                        className="w-full p-4 rounded-xl bg-black/5 dark:bg-white/5 font-medium outline-none focus:ring-2 focus:ring-primary/50 transition-all border border-transparent focus:border-primary/20"
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-muted-foreground">Mật khẩu mới</label>
                        <input 
                          type="password" 
                          required
                          value={pwdData.newPassword}
                          onChange={(e) => setPwdData({...pwdData, newPassword: e.target.value})}
                          className="w-full p-4 rounded-xl bg-black/5 dark:bg-white/5 font-medium outline-none focus:ring-2 focus:ring-primary/50 transition-all border border-transparent focus:border-primary/20"
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-muted-foreground">Xác nhận mật khẩu mới</label>
                        <input 
                          type="password" 
                          required
                          value={pwdData.confirmPassword}
                          onChange={(e) => setPwdData({...pwdData, confirmPassword: e.target.value})}
                          className="w-full p-4 rounded-xl bg-black/5 dark:bg-white/5 font-medium outline-none focus:ring-2 focus:ring-primary/50 transition-all border border-transparent focus:border-primary/20"
                        />
                      </div>
                    </div>

                    <div className="pt-4 flex justify-end">
                      <button 
                        type="submit"
                        disabled={isChangingPwd}
                        className="flex items-center gap-2 px-8 py-4 rounded-full bg-black text-white dark:bg-white dark:text-black font-medium hover:scale-[0.98] transition-transform disabled:opacity-50 disabled:hover:scale-100"
                      >
                        {isChangingPwd ? (
                          <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <LockKey size={20} weight="bold" />
                        )}
                        Đổi mật khẩu
                      </button>
                    </div>
                  </form>
                </div>
              </div>

            </div>
          </div>
        </div>
      </main>
    </>
  );
}
