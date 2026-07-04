"use client";

import { useEffect, useState, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { getUserTransactions, signContract } from "@/actions/checkout";
import { X, PenNib, CheckCircle, DownloadSimple } from "@phosphor-icons/react";
import SignatureCanvas from "react-signature-canvas";
import ContractTerms from "@/components/ContractTerms";

export default function TransactionsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  
  const [signContractId, setSignContractId] = useState<string | null>(null);
  const [viewContractId, setViewContractId] = useState<string | null>(null);
  const [signStep, setSignStep] = useState<1 | 2>(1); // 1: sign, 2: success
  const [isProcessing, setIsProcessing] = useState(false);
  const signatureRef = useRef<SignatureCanvas | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/login");
    } else if (status === "authenticated" && session?.user?.email) {
      getUserTransactions(session.user.email).then(setData);
    }
  }, [status, session, router]);

  if (!data) return <div className="text-white/50">Đang tải...</div>;

  const handleClearSignature = () => {
    signatureRef.current?.clear();
  };

  const handleSignConfirm = async () => {
    if (signatureRef.current?.isEmpty()) {
      alert("Vui lòng ký tên trước khi hoàn tất.");
      return;
    }
    
    setIsProcessing(true);
    const signatureBase64 = signatureRef.current.toDataURL("image/png");
    const res = await signContract(signContractId!, signatureBase64);
    setIsProcessing(false);

    if (res?.success) {
      setSignStep(2);
      // Reload data
      getUserTransactions(session!.user!.email!).then(setData);
    } else {
      alert("Lỗi khi ký hợp đồng");
    }
  };

  const signableContract = data.contracts.find((contract: any) => {
    const relatedPayment = data.payments.find((p: any) => Math.abs(new Date(p.createdAt).getTime() - new Date(contract.createdAt).getTime()) < 5000);
    const isPaymentPending = relatedPayment?.status === "PENDING";
    const isPaymentFailed = relatedPayment?.status === "FAILED";
    return contract.status === "DRAFT" && !isPaymentPending && !isPaymentFailed;
  });

  return (
    <div className="flex flex-col gap-6">
      {signableContract && (
        <div 
          onClick={() => { setSignContractId(signableContract.id); setSignStep(1); }}
          className="bg-green-500/10 border border-green-500/20 text-green-400 p-4 rounded-2xl flex items-center justify-between cursor-pointer hover:bg-green-500/20 transition-colors"
        >
          <div className="flex flex-col gap-1">
            <h3 className="font-semibold text-green-300">🎉 Giao dịch đã được xác nhận!</h3>
            <p className="text-sm">Admin đã duyệt thanh toán cho <strong>{signableContract.property?.title || "Bất động sản"}</strong>. Nhấn vào đây để Ký hợp đồng điện tử ngay.</p>
          </div>
          <div className="hidden md:flex bg-green-500 text-black px-4 py-2 rounded-lg font-medium text-sm">
            Ký Hợp đồng
          </div>
        </div>
      )}

      <div className="bg-[#111] text-white border border-white/10 rounded-2xl p-6">
        <h2 className="text-xl font-medium mb-6">Lịch sử Dòng tiền</h2>
        <div className="flex flex-col gap-4">
          {(() => {
            const historyItems = [
              ...data.payments.filter((p: any) => p.type !== "DEPOSIT").map((p: any) => ({ ...p, _kind: "payment" })),
              ...data.contracts.map((c: any) => ({ ...c, _kind: "contract" }))
            ].sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

            if (historyItems.length === 0) {
              return <p className="text-white/50 text-sm">Bạn chưa có giao dịch nào.</p>;
            }

            return historyItems.map((item: any) => {
              if (item._kind === "payment") {
                const payment = item;
                return (
                  <div key={`p_${payment.id}`} className="p-4 rounded-xl border border-white/10 bg-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="flex flex-col gap-1">
                      <h3 className="font-semibold text-lg flex items-center gap-2">
                        {payment.type === "TOPUP" ? "Nạp tiền vào Ví" : payment.type === "WITHDRAW" ? "Rút tiền về Ngân hàng" : payment.type === "REFUND" ? "Hoàn tiền cọc" : "Thanh toán dịch vụ"}
                      </h3>
                      <span className={`text-sm ${payment.type === "WITHDRAW" ? "text-red-400" : "text-green-400"}`}>
                        {payment.type === "WITHDRAW" ? "-" : "+"} {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(payment.amount)}
                      </span>
                      <span className="text-xs text-white/40">Ngày: {new Date(payment.createdAt).toLocaleString('vi-VN')}</span>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      {payment.status === "PENDING" && (
                        <span className="px-3 py-1 rounded-full bg-yellow-500/10 text-yellow-500 text-xs font-medium border border-yellow-500/20">
                          Chờ xử lý
                        </span>
                      )}
                      {payment.status === "SUCCESS" && (
                        <span className="px-3 py-1 rounded-full bg-green-500/10 text-green-500 text-xs font-medium border border-green-500/20 flex items-center gap-1">
                          <CheckCircle weight="fill" /> Thành công
                        </span>
                      )}
                    </div>
                  </div>
                );
              } else {
                const contract = item;
                const relatedPayment = data.payments.find((p: any) => Math.abs(new Date(p.createdAt).getTime() - new Date(contract.createdAt).getTime()) < 5000);
                
                const isPaymentPending = relatedPayment?.status === "PENDING";
                const isPaymentFailed = relatedPayment?.status === "FAILED";
                
                return (
                  <div key={`c_${contract.id}`} className="p-4 rounded-xl border border-white/10 bg-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="flex flex-col gap-1">
                      <h3 className="font-semibold text-lg">Đặt cọc: {contract.property?.title || "Bất động sản không còn tồn tại"}</h3>
                      <span className="text-sm text-white/60">Tiền cọc: {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(contract.depositAmt)}</span>
                      <span className="text-xs text-white/40">Ngày: {new Date(contract.createdAt).toLocaleString('vi-VN')}</span>
                    </div>
                    
                    <div className="flex flex-col items-end gap-2">
                      {isPaymentPending && (
                        <span className="px-3 py-1 rounded-full bg-yellow-500/10 text-yellow-500 text-xs font-medium border border-yellow-500/20">
                          Chờ Admin duyệt tiền
                        </span>
                      )}
                      {isPaymentFailed && (
                        <span className="px-3 py-1 rounded-full bg-red-500/10 text-red-500 text-xs font-medium border border-red-500/20">
                          Thanh toán thất bại
                        </span>
                      )}
                      {(!isPaymentPending && !isPaymentFailed) && contract.status === "DRAFT" && (
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => { setSignContractId(contract.id); setSignStep(1); }}
                            className="px-4 py-1.5 bg-primary text-primary-foreground font-medium rounded-lg hover:scale-105 transition-transform flex items-center gap-1 text-sm shadow-[0_0_15px_rgba(var(--primary),0.3)]"
                          >
                            <PenNib size={16} />
                            Ký hợp đồng điện tử
                          </button>
                          <button 
                            onClick={async () => {
                              if (confirm("Bạn có chắc chắn muốn hủy hợp đồng và yêu cầu hoàn lại tiền cọc?")) {
                                const { requestRefundAndCancel } = await import("@/actions/checkout");
                                await requestRefundAndCancel(contract.id);
                                window.location.reload();
                              }
                            }}
                            className="px-4 py-1.5 bg-red-500/10 text-red-400 font-medium rounded-lg hover:bg-red-500/20 text-sm transition-colors border border-red-500/20"
                          >
                            Yêu cầu hoàn tiền
                          </button>
                        </div>
                      )}
                      {contract.status === "SIGNED" && (
                        <div className="flex items-center gap-3">
                          <span className="px-3 py-1 rounded-full bg-green-500/10 text-green-500 text-xs font-medium border border-green-500/20 flex items-center gap-1">
                            <CheckCircle weight="fill" /> Đã ký hợp đồng
                          </span>
                          <button 
                            onClick={() => setViewContractId(contract.id)}
                            className="px-4 py-1.5 bg-white/10 text-white font-medium rounded-lg hover:bg-white/20 text-sm transition-colors flex items-center gap-1"
                          >
                            <DownloadSimple size={16} />
                            Xem hợp đồng
                          </button>
                          <button 
                            onClick={async () => {
                              if (confirm("Bạn có chắc chắn muốn hủy hợp đồng và yêu cầu hoàn lại tiền cọc?")) {
                                const { requestRefundAndCancel } = await import("@/actions/checkout");
                                await requestRefundAndCancel(contract.id);
                                window.location.reload();
                              }
                            }}
                            className="px-4 py-1.5 bg-red-500/10 text-red-400 font-medium rounded-lg hover:bg-red-500/20 text-sm transition-colors border border-red-500/20"
                          >
                            Yêu cầu hoàn tiền
                          </button>
                        </div>
                      )}
                      {contract.status === "REFUND_REQUESTED" && (
                        <span className="px-3 py-1 rounded-full bg-orange-500/10 text-orange-400 text-xs font-medium border border-orange-500/20 animate-pulse">
                          Đang chờ duyệt hoàn tiền...
                        </span>
                      )}
                      {contract.status === "CANCELED" && (
                        <span className="px-3 py-1 rounded-full bg-gray-500/10 text-gray-400 text-xs font-medium border border-gray-500/20">
                          Đã hủy (Hoàn tiền)
                        </span>
                      )}
                    </div>
                  </div>
                );
              }
            });
          })()}
        </div>
      </div>

      {/* Sign Contract Modal */}
      {signContractId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-2xl bg-background rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 flex items-center justify-between border-b border-white/5">
              <h2 className="text-xl font-semibold">
                {signStep === 1 ? "Ký Hợp đồng Điện tử" : "Hoàn tất"}
              </h2>
              <button onClick={() => { setSignContractId(null); setSignStep(1); }} className="p-2 rounded-full hover:bg-white/5 transition-colors">
                <X size={24} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto">
              {signStep === 1 && (
                <div className="flex flex-col gap-6">
                  <div className="p-6 bg-black/5 dark:bg-white/5 rounded-2xl border border-black/10 dark:border-white/10 text-sm leading-relaxed max-h-96 overflow-y-auto font-serif">
                    <ContractTerms 
                      contractId={signableContract?.id}
                      date={signableContract ? new Date(signableContract.createdAt).toLocaleString('vi-VN') : undefined}
                      propertyTitle={signableContract?.property?.title}
                      depositAmt={signableContract?.depositAmt}
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-end mb-2">
                      <label className="font-semibold flex items-center gap-2"><PenNib size={20} /> Chữ ký của bạn (Bên B)</label>
                      <button onClick={handleClearSignature} className="text-sm text-primary hover:underline">Ký lại</button>
                    </div>
                    <div className="border-2 border-dashed border-white/20 rounded-xl overflow-hidden bg-white">
                      <SignatureCanvas 
                        ref={signatureRef} 
                        canvasProps={{ className: 'w-full h-48 cursor-crosshair' }} 
                        penColor="black"
                      />
                    </div>
                    <p className="text-xs text-white/50 mt-1 text-center">Dùng chuột hoặc ngón tay để ký trực tiếp vào khung trên</p>
                  </div>

                  <button 
                    onClick={handleSignConfirm}
                    disabled={isProcessing}
                    className="mt-4 w-full py-4 rounded-full bg-white text-black font-medium hover:scale-[0.98] transition-transform disabled:opacity-50"
                  >
                    {isProcessing ? "Đang xử lý..." : "Xác nhận Ký tên"}
                  </button>
                </div>
              )}

              {signStep === 2 && (
                <div className="flex flex-col items-center justify-center text-center py-12 gap-6">
                  <div className="w-24 h-24 rounded-full bg-green-500/20 text-green-500 flex items-center justify-center mb-4">
                    <CheckCircle size={64} weight="fill" />
                  </div>
                  <h3 className="text-3xl font-semibold">Hợp đồng đã được ký!</h3>
                  <p className="text-white/60 max-w-md">
                    Chữ ký điện tử của bạn đã được lưu trữ an toàn trên hệ thống. 
                  </p>
                  <button onClick={() => setSignContractId(null)} className="mt-4 px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium">
                    Đóng
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* View Contract Modal */}
      {viewContractId && (() => {
        const contract = data.contracts.find((c: any) => c.id === viewContractId);
        if (!contract) return null;
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="w-full max-w-2xl bg-background rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
              <div className="px-6 py-4 flex items-center justify-between border-b border-white/5">
                <h2 className="text-xl font-semibold">Chi tiết Hợp đồng</h2>
                <button onClick={() => setViewContractId(null)} className="p-2 rounded-full hover:bg-white/5 transition-colors">
                  <X size={24} />
                </button>
              </div>
              <div className="p-6 overflow-y-auto">
                <div className="p-6 bg-black/5 dark:bg-white/5 rounded-2xl border border-black/10 dark:border-white/10 text-sm leading-relaxed font-serif relative">
                  <div className="absolute top-4 right-4 opacity-10">
                    <CheckCircle size={100} weight="fill" />
                  </div>
                  <ContractTerms 
                    contractId={contract.id}
                    date={new Date(contract.createdAt).toLocaleString('vi-VN')}
                    propertyTitle={contract.property?.title}
                    depositAmt={contract.depositAmt}
                  />
                  <div className="my-6 border-t border-white/10"></div>
                  <div className="flex justify-between items-end">
                    <div className="text-center">
                      <p className="font-bold mb-16">Đại diện hệ thống</p>
                      <p className="text-red-500 font-bold uppercase">Vanguard Real Estate</p>
                    </div>
                    <div className="text-center">
                      <p className="font-bold mb-4">Chữ ký Khách hàng</p>
                      {contract.signature ? (
                        <img src={contract.signature} alt="Chữ ký" className="h-16 mx-auto invert opacity-80" />
                      ) : (
                        <p className="h-16 flex items-center justify-center text-white/30 italic">Chưa có chữ ký</p>
                      )}
                      <p className="font-bold mt-2">{session?.user?.name || "Khách hàng"}</p>
                    </div>
                  </div>
                </div>
                <div className="flex justify-end mt-6">
                  <button onClick={() => window.print()} className="px-6 py-2 bg-primary text-primary-foreground font-medium rounded-lg hover:opacity-90 transition-opacity">
                    In / Tải PDF
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
}
