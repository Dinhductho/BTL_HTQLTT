"use client";

import { useState, useEffect } from "react";
import { X, QrCode, CheckCircle } from "@phosphor-icons/react";

import { useRouter } from "next/navigation";
import { processCheckout, processWalletCheckout } from "@/actions/checkout";
import { getUserProfile } from "@/actions/profile";

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  property: {
    id: string;
    title: string;
    priceNum: number;
  };
  userEmail?: string | null;
}

export default function CheckoutModal({ isOpen, onClose, property, userEmail }: CheckoutModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"wallet" | "qr" | "momo">("wallet");
  const [profile, setProfile] = useState<any>(null);
  const router = useRouter();
  
  const depositAmount = property.priceNum * 0.1; // 10%
  
  useEffect(() => {
    if (isOpen && userEmail) {
      getUserProfile(userEmail).then(setProfile);
    }
  }, [isOpen, userEmail]);

  // VietQR generation
  const bankBin = "970436"; // VCB
  const accountNo = "0123456789";
  const accountName = "VANGUARD REAL ESTATE";
  const addInfo = `COC ${property.title.substring(0, 10).toUpperCase()}`;
  const qrUrl = `https://img.vietqr.io/image/${bankBin}-${accountNo}-compact2.png?amount=${depositAmount}&addInfo=${encodeURIComponent(addInfo)}&accountName=${encodeURIComponent(accountName)}`;

  if (!isOpen) return null;

  const handleTransferDone = async () => {
    if (!userEmail) {
      alert("Vui lòng đăng nhập.");
      return;
    }

    setIsProcessing(true);
    const res = await processCheckout(property.id, userEmail, depositAmount);
    setIsProcessing(false);
    
    if (res?.success) {
      setStep(2);
    } else {
      alert("Đã xảy ra lỗi khi tạo giao dịch. Vui lòng thử lại.");
    }
  };

  const handleWalletPay = async () => {
    if (!userEmail) {
      alert("Vui lòng đăng nhập.");
      return;
    }

    if (profile?.walletBalance < depositAmount) {
      alert("Số dư không đủ, vui lòng nạp thêm!");
      return;
    }

    setIsProcessing(true);
    const res = await processWalletCheckout(property.id, userEmail, depositAmount);
    setIsProcessing(false);
    
    if (res?.success) {
      setStep(2);
    } else {
      alert(res?.error || "Đã xảy ra lỗi khi thanh toán.");
    }
  };

  const goToTransactions = () => {
    onClose();
    router.push("/profile/transactions");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-4xl bg-background rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-6 py-4 flex items-center justify-between border-b border-black/5 dark:border-white/5">
          <div className="flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-bold text-sm">
              {step}
            </span>
            <h2 className="text-xl font-semibold">
              {step === 1 ? "Thanh toán Cọc (10%)" : "Chờ xác nhận"}
            </h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {step === 1 && (
            <div className="flex flex-col md:flex-row gap-8">
              <div className="flex-1 flex flex-col gap-4">
                <div className="p-4 rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10">
                  <p className="text-sm text-muted-foreground mb-1">Bất động sản</p>
                  <p className="font-semibold text-lg">{property.title}</p>
                </div>
                
                <div className="flex justify-between items-center p-4 rounded-xl border border-primary/20 bg-primary/5">
                  <span className="font-medium text-foreground">Số tiền cọc (10%)</span>
                  <span className="text-2xl font-bold text-primary">{depositAmount.toLocaleString('vi-VN')} ₫</span>
                </div>

                <div className="mt-4">
                  <h4 className="font-medium mb-3">Chọn phương thức thanh toán</h4>
                  <div className="flex flex-col gap-3">
                    <label className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${paymentMethod === 'wallet' ? 'border-primary bg-primary/5' : 'border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5'}`}>
                      <input type="radio" name="paymentMethod" value="wallet" checked={paymentMethod === 'wallet'} onChange={() => setPaymentMethod('wallet')} className="hidden" />
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${paymentMethod === 'wallet' ? 'border-primary' : 'border-black/20 dark:border-white/20'}`}>
                        {paymentMethod === 'wallet' && <div className="w-3 h-3 rounded-full bg-primary" />}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">Vanguard Pay (Ví nội bộ)</p>
                        <p className="text-sm text-muted-foreground">Số dư: {profile ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(profile.walletBalance) : 'Đang tải...'}</p>
                      </div>
                    </label>

                    <label className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${paymentMethod === 'qr' ? 'border-primary bg-primary/5' : 'border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5'}`}>
                      <input type="radio" name="paymentMethod" value="qr" checked={paymentMethod === 'qr'} onChange={() => setPaymentMethod('qr')} className="hidden" />
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${paymentMethod === 'qr' ? 'border-primary' : 'border-black/20 dark:border-white/20'}`}>
                        {paymentMethod === 'qr' && <div className="w-3 h-3 rounded-full bg-primary" />}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">VietQR / Chuyển khoản ngân hàng</p>
                      </div>
                    </label>

                    <label className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${paymentMethod === 'momo' ? 'border-primary bg-primary/5' : 'border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5'}`}>
                      <input type="radio" name="paymentMethod" value="momo" checked={paymentMethod === 'momo'} onChange={() => setPaymentMethod('momo')} className="hidden" />
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${paymentMethod === 'momo' ? 'border-primary' : 'border-black/20 dark:border-white/20'}`}>
                        {paymentMethod === 'momo' && <div className="w-3 h-3 rounded-full bg-primary" />}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">Ví điện tử MoMo</p>
                      </div>
                    </label>
                  </div>
                </div>
              </div>

              <div className="w-full md:w-[350px] flex flex-col justify-between border-l border-black/10 dark:border-white/10 pl-0 md:pl-8 mt-6 md:mt-0">
                {paymentMethod === 'wallet' ? (
                  <div className="flex-1 flex flex-col justify-center items-center gap-4">
                    <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mb-2">
                      <span className="text-3xl font-bold text-primary">V</span>
                    </div>
                    <p className="text-center text-muted-foreground px-4">
                      Thanh toán an toàn, nhanh chóng qua ví Vanguard Pay. Giao dịch sẽ được chuyển đến Admin để xét duyệt.
                    </p>
                    <button 
                      onClick={handleWalletPay}
                      disabled={isProcessing || !profile || profile.walletBalance < depositAmount}
                      className="mt-6 w-full py-4 rounded-full bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity disabled:opacity-50 shadow-xl shadow-primary/20"
                    >
                      {isProcessing ? "Đang xử lý..." : profile && profile.walletBalance < depositAmount ? "Số dư không đủ - Vui lòng nạp thêm" : "Xác nhận Thanh toán"}
                    </button>
                    {profile && profile.walletBalance < depositAmount && (
                      <button onClick={() => { onClose(); router.push('/profile/wallet'); }} className="text-sm text-primary font-medium hover:underline">
                        Đi đến trang nạp tiền
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col justify-between">
                    <div className="flex flex-col items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-black/5">
                      {paymentMethod === 'qr' ? (
                        <>
                          <img src={qrUrl} alt="QR Code" className="w-48 h-48 object-contain" />
                          <div className="flex items-center gap-2 text-black font-medium">
                            <QrCode size={20} /> VietQR - Napas
                          </div>
                        </>
                      ) : (
                        <>
                          <img src="https://upload.wikimedia.org/wikipedia/vi/f/fe/MoMo_Logo.png" alt="MoMo Code" className="w-40 h-40 object-contain p-2" />
                          <div className="flex items-center gap-2 text-black font-medium mt-2">
                            Quét mã MoMo
                          </div>
                          <p className="text-xs text-black/60 text-center">Sử dụng ứng dụng MoMo hoặc ứng dụng camera hỗ trợ QR để quét mã</p>
                        </>
                      )}
                    </div>
                    <div className="mt-6">
                      <button 
                        onClick={handleTransferDone}
                        disabled={isProcessing}
                        className="w-full py-4 rounded-full bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
                      >
                        {isProcessing ? "Đang xử lý..." : "Tôi đã chuyển khoản"}
                      </button>
                      <p className="text-xs text-center text-muted-foreground mt-3">Giao dịch cần chờ Admin duyệt (1-5 phút)</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="flex flex-col items-center justify-center text-center py-12 gap-6">
              <div className="w-24 h-24 rounded-full bg-yellow-500/10 text-yellow-500 flex items-center justify-center mb-4">
                <CheckCircle size={64} weight="fill" />
              </div>
              <h3 className="text-3xl font-semibold">Giao dịch đang chờ duyệt!</h3>
              <p className="text-muted-foreground max-w-md">
                Hệ thống đã ghi nhận thông báo chuyển khoản của bạn. 
                Vui lòng đợi Quản trị viên kiểm tra và xác nhận. Sau khi được duyệt, bạn sẽ có thể Ký Hợp đồng điện tử.
              </p>
              
              <div className="flex gap-4 mt-6">
                <button onClick={goToTransactions} className="px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity">
                  Đến Lịch sử Giao dịch
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
