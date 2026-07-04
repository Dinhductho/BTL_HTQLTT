"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { getUserProfile } from "@/actions/profile";
import { topupWallet } from "@/actions/checkout";
import { Wallet, ArrowUpRight, ClockClockwise, CreditCard, ShieldCheck } from "@phosphor-icons/react";

export default function WalletPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState<number>(100000);
  const [showQR, setShowQR] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<"TOPUP" | "WITHDRAW">("TOPUP");
  const [withdrawBank, setWithdrawBank] = useState<string>("");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/login");
    } else if (status === "authenticated" && session?.user?.email) {
      getUserProfile(session.user.email).then((data) => {
        if (data.success) {
          setProfile(data.user);
        }
        setLoading(false);
      });
    }
  }, [status, session, router]);

  if (loading) return <div className="text-white/50">Đang tải thông tin ví...</div>;

  const handleTopup = async () => {
    setIsSubmitting(true);
    const res = await topupWallet(session!.user!.email!, amount);
    setIsSubmitting(false);

    if (res.success) {
      alert("Đã gửi yêu cầu nạp tiền! Vui lòng chờ Admin xác nhận giao dịch.");
      setShowQR(false);
      router.push("/profile/transactions");
    } else {
      alert("Có lỗi xảy ra khi nạp tiền.");
    }
  };

  const handleWithdraw = async () => {
    setIsSubmitting(true);
    const { withdrawWallet } = await import("@/actions/checkout");
    const res = await withdrawWallet(session!.user!.email!, amount, withdrawBank);
    setIsSubmitting(false);

    if (res.success) {
      alert("Yêu cầu rút tiền đã được gửi cho Admin xử lý.");
      // Refresh profile to show new balance
      getUserProfile(session!.user!.email!).then(data => {
        if (data.success) setProfile(data.user);
      });
      setAmount(0);
      setWithdrawBank("");
    } else {
      alert(res.error || "Có lỗi xảy ra khi rút tiền.");
    }
  };

  const predefinedAmounts = [50000, 100000, 200000, 500000, 1000000, 5000000];

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-medium mb-1">Ví Điện Tử</h2>
          <p className="text-sm text-white/50">Quản lý số dư và nạp tiền để sử dụng các dịch vụ cao cấp.</p>
        </div>
        <button 
          onClick={() => router.push("/profile/transactions")}
          className="px-4 py-2 bg-white/10 text-white font-medium rounded-xl flex items-center gap-2 hover:bg-white/20 transition-colors"
        >
          <ClockClockwise size={18} />
          Lịch sử giao dịch
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Wallet Balance Card */}
        <div className="bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 rounded-3xl p-8 flex flex-col relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Wallet size={120} weight="duotone" />
          </div>
          
          <div className="flex items-center gap-2 text-primary font-medium mb-4 relative z-10">
            <Wallet size={24} />
            <span>Vanguard Pay</span>
          </div>
          
          <div className="flex flex-col gap-1 relative z-10 mb-8">
            <span className="text-sm text-white/60">Số dư khả dụng</span>
            <span className="text-5xl font-bold tracking-tight">
              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(profile.walletBalance || 0)}
            </span>
          </div>

          <div className="flex items-center gap-4 mt-auto relative z-10">
            <div className="flex flex-col">
              <span className="text-xs text-white/50 uppercase tracking-wider">Chủ tài khoản</span>
              <span className="font-medium text-white/90">{profile.name}</span>
            </div>
            <div className="flex flex-col ml-8">
              <span className="text-xs text-white/50 uppercase tracking-wider">Trạng thái</span>
              <span className="font-medium text-green-400">Đang hoạt động</span>
            </div>
          </div>
        </div>

        {/* Action Section */}
        <div className="bg-[#111] border border-white/10 rounded-3xl p-8 flex flex-col gap-6">
          <div className="flex border-b border-white/10">
            <button 
              onClick={() => { setActiveTab("TOPUP"); setShowQR(false); }}
              className={`flex-1 pb-4 text-center font-medium transition-colors border-b-2 ${activeTab === "TOPUP" ? "border-primary text-primary" : "border-transparent text-white/50 hover:text-white"}`}
            >
              Nạp tiền
            </button>
            <button 
              onClick={() => { setActiveTab("WITHDRAW"); setShowQR(false); }}
              className={`flex-1 pb-4 text-center font-medium transition-colors border-b-2 ${activeTab === "WITHDRAW" ? "border-primary text-primary" : "border-transparent text-white/50 hover:text-white"}`}
            >
              Rút tiền
            </button>
          </div>

          {activeTab === "TOPUP" ? (
            <>
              {!showQR ? (
                <div className="flex flex-col gap-6">
                  <div className="grid grid-cols-3 gap-3">
                    {predefinedAmounts.map((amt) => (
                      <button
                        key={amt}
                        onClick={() => setAmount(amt)}
                        className={`py-3 rounded-xl border text-sm font-medium transition-colors ${
                          amount === amt 
                            ? "bg-primary text-primary-foreground border-primary" 
                            : "bg-white/5 text-white/70 border-white/10 hover:border-white/30"
                        }`}
                      >
                        {(amt / 1000).toLocaleString('vi-VN')}k
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-sm text-white/60">Số tiền nạp</label>
                    <div className="relative">
                      <input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(Number(e.target.value))}
                        className="w-full bg-black/50 border border-white/20 rounded-xl py-4 pl-6 pr-12 text-white text-lg font-medium focus:outline-none focus:border-primary transition-colors"
                      />
                      <span className="absolute right-6 top-1/2 -translate-y-1/2 text-white/40 font-medium">VNĐ</span>
                    </div>
                  </div>

                  <button
                    onClick={() => setShowQR(true)}
                    className="w-full py-4 mt-2 bg-white text-black font-semibold rounded-xl hover:scale-[0.98] transition-transform flex items-center justify-center gap-2"
                  >
                    <CreditCard size={20} />
                    Tạo mã thanh toán
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="bg-white p-4 rounded-2xl w-48 h-48 flex items-center justify-center">
                    <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=Topup_${amount}_${session?.user?.email}`} alt="QR Code" />
                  </div>
                  
                  <div className="text-center flex flex-col gap-2">
                    <span className="text-white/60 text-sm">Quét mã QR bằng ứng dụng ngân hàng</span>
                    <span className="text-2xl font-semibold text-primary">
                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount)}
                    </span>
                    <span className="text-sm text-white/60">Nội dung: <b className="text-white">NAP {(profile?.id || session?.user?.email || "USER").substring(0, 6).toUpperCase()}</b></span>
                  </div>

                  <div className="flex gap-3 w-full">
                    <button
                      onClick={() => setShowQR(false)}
                      className="flex-1 py-3 bg-white/10 text-white font-medium rounded-xl hover:bg-white/20 transition-colors"
                    >
                      Quay lại
                    </button>
                    <button
                      onClick={handleTopup}
                      disabled={isSubmitting}
                      className="flex-1 py-3 bg-primary text-primary-foreground font-semibold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50"
                    >
                      {isSubmitting ? "Đang gửi..." : "Đã chuyển khoản"}
                    </button>
                  </div>
                </div>
              )}
              
              <div className="mt-auto pt-6 border-t border-white/10 flex gap-4 items-start">
                <ShieldCheck size={24} className="text-primary shrink-0" />
                <p className="text-xs text-white/50 leading-relaxed">
                  Giao dịch được mã hóa và bảo mật 100%. Tiền sẽ được cộng vào ví ngay sau khi Admin xác nhận (thường trong vòng 5-10 phút).
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <label className="text-sm text-white/60">Ngân hàng & Số tài khoản nhận</label>
                  <input
                    type="text"
                    placeholder="VD: Vietcombank - 0123456789 - NGUYEN VAN A"
                    value={withdrawBank}
                    onChange={(e) => setWithdrawBank(e.target.value)}
                    className="w-full bg-black/50 border border-white/20 rounded-xl py-4 px-6 text-white text-sm focus:outline-none focus:border-primary transition-colors"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-sm text-white/60">Số tiền muốn rút</label>
                  <div className="relative">
                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(Number(e.target.value))}
                      className="w-full bg-black/50 border border-white/20 rounded-xl py-4 pl-6 pr-12 text-white text-lg font-medium focus:outline-none focus:border-primary transition-colors"
                    />
                    <span className="absolute right-6 top-1/2 -translate-y-1/2 text-white/40 font-medium">VNĐ</span>
                  </div>
                  <div className="flex justify-between items-center mt-1">
                    <span className="text-xs text-white/40">Phí giao dịch: Miễn phí</span>
                    <button 
                      onClick={() => setAmount(profile?.walletBalance || 0)} 
                      className="text-xs text-primary font-medium hover:underline"
                    >
                      Rút toàn bộ
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleWithdraw}
                  disabled={isSubmitting || amount <= 0 || !withdrawBank}
                  className="w-full py-4 mt-2 bg-white text-black font-semibold rounded-xl hover:scale-[0.98] transition-transform flex items-center justify-center gap-2 disabled:opacity-50 disabled:scale-100"
                >
                  <ArrowUpRight size={20} />
                  {isSubmitting ? "Đang xử lý..." : "Xác nhận Rút tiền"}
                </button>
              </div>
              
              <div className="mt-auto pt-6 border-t border-white/10 flex gap-4 items-start">
                <ShieldCheck size={24} className="text-primary shrink-0" />
                <p className="text-xs text-white/50 leading-relaxed">
                  Lệnh rút tiền sẽ trừ thẳng vào số dư khả dụng và được Admin duyệt chuyển khoản thủ công. Thời gian nhận tiền từ 2-4 tiếng giờ hành chính.
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
