"use client";

import { useEffect, useState } from "react";
import { CurrencyCircleDollar, TrendUp, Wallet, Receipt, ArrowUpRight, Trash } from "@phosphor-icons/react";
import { getFinancialStats } from "@/actions/checkout";
import RevenueChart from "@/components/RevenueChart";

export default function AdminFinancialsPage() {
  const [stats, setStats] = useState<any>(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    getFinancialStats(showAll ? -1 : 10).then(setStats);
  }, [showAll]);

  if (!stats) return <div className="p-8 text-white/50">Đang tải dữ liệu...</div>;

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h2 className="text-3xl font-medium tracking-tight">Quản lý Tài chính</h2>
        <p className="text-white/50 mt-1">Theo dõi dòng tiền, cọc mua nhà và doanh thu dịch vụ hệ thống.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#111] border border-white/10 rounded-2xl p-6 flex flex-col gap-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-5">
            <CurrencyCircleDollar size={100} />
          </div>
          <span className="text-sm font-medium text-white/50">Tổng doanh thu hệ thống</span>
          <span className="text-4xl font-semibold text-white">
            {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(stats.totalRevenue)}
          </span>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-green-500 bg-green-500/10 px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1">
              <TrendUp size={12} weight="bold" /> +0.0%
            </span>
            <span className="text-xs text-white/40">So với tháng trước</span>
          </div>
        </div>

        <div className="bg-[#111] border border-white/10 rounded-2xl p-6 flex flex-col gap-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-5">
            <Wallet size={100} />
          </div>
          <span className="text-sm font-medium text-white/50">Cọc mua nhà đang giữ</span>
          <span className="text-4xl font-semibold text-white">
            {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(stats.downPayments)}
          </span>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-blue-500 bg-blue-500/10 px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1">
              <TrendUp size={12} weight="bold" /> +0.0%
            </span>
            <span className="text-xs text-white/40">So với tháng trước</span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-primary to-primary/50 text-primary-foreground border border-white/10 rounded-2xl p-6 flex flex-col gap-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-10">
            <Receipt size={100} />
          </div>
          <span className="text-sm font-medium text-primary-foreground/80">Lợi nhuận ròng (Giao dịch)</span>
          <span className="text-4xl font-semibold">
            {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(stats.netProfit)}
          </span>
          <div className="flex items-center gap-2 mt-2">
            <button className="bg-white text-black px-4 py-2 rounded-lg text-xs font-bold hover:scale-105 transition-transform flex items-center gap-2">
              Rút tiền về tài khoản
              <ArrowUpRight size={14} weight="bold" />
            </button>
          </div>
        </div>
      </div>

      <div className="bg-[#111] border border-white/10 rounded-xl overflow-hidden mt-2 p-6 flex flex-col gap-6">
        <div>
          <h3 className="text-lg font-medium">Tăng trưởng Doanh thu (7 ngày qua)</h3>
          <p className="text-sm text-white/50">Dữ liệu cọc và thanh toán VIP</p>
        </div>
        <div className="h-[300px] w-full">
          <RevenueChart data={stats.chartData} />
        </div>
      </div>

      <div className="bg-[#111] border border-white/10 rounded-xl overflow-hidden mt-2">
        <div className="p-6 border-b border-white/10">
          <h3 className="text-lg font-medium">Lịch sử Giao dịch gần đây</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-white/50 bg-[#151515]">
                <th className="p-4 font-medium">Mã giao dịch</th>
                <th className="p-4 font-medium">Khách hàng</th>
                <th className="p-4 font-medium">Loại</th>
                <th className="p-4 font-medium text-right">Số tiền</th>
                <th className="p-4 font-medium">Trạng thái</th>
                <th className="p-4 font-medium text-right">Thời gian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {stats.recentTransactions.map((txn: any) => (
                <tr key={txn.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-4 text-sm font-mono text-white/70">{txn.id.slice(-6).toUpperCase()}</td>
                  <td className="p-4 text-sm font-medium">{txn.user}</td>
                  <td className="p-4 text-sm text-white/70">{txn.type}</td>
                  <td className={`p-4 text-sm font-medium text-right ${txn.type === 'Rút tiền về NH' ? 'text-red-400' : 'text-green-400'}`}>
                    {txn.type === 'Rút tiền về NH' ? '-' : '+'}{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(txn.amount)}
                  </td>
                  <td className="p-4">
                    {(txn.status === "SUCCESS" || txn.status === "REFUND_REQUESTED") && (
                      <div className="flex items-center justify-end gap-2">
                        {txn.status === "SUCCESS" ? (
                          <span className="inline-flex items-center px-2 py-1 rounded-full bg-green-500/10 text-green-500 text-xs font-medium">Thành công</span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-1 rounded-full bg-orange-500/10 text-orange-400 text-xs font-medium animate-pulse">Yêu cầu hoàn tiền</span>
                        )}
                        {txn.type === "Đặt cọc nhà" && (
                          <button 
                            onClick={async () => {
                              if (confirm("Xác nhận hoàn lại tiền cho khách? Tiền sẽ được cộng vào ví của họ.")) {
                                const { refundPayment } = await import("@/actions/checkout");
                                await refundPayment(txn.id);
                                getFinancialStats(showAll ? -1 : 10).then(setStats);
                              }
                            }}
                            className="px-2 py-1 bg-white/10 text-white rounded text-xs font-semibold hover:bg-white/20 transition-colors"
                          >
                            Hoàn tiền
                          </button>
                        )}
                        <button onClick={async () => {
                          if (confirm("Xóa giao dịch này khỏi lịch sử?")) {
                            const { deletePayment } = await import("@/actions/checkout");
                            await deletePayment(txn.id);
                            getFinancialStats(showAll ? -1 : 10).then(setStats);
                          }
                        }} className="p-1 hover:bg-white/10 rounded text-white/50 hover:text-red-500 transition-colors" title="Xóa giao dịch">
                          <Trash size={16} />
                        </button>
                      </div>
                    )}
                    {txn.status === "PENDING" && (
                      <div className="flex items-center justify-end gap-2">
                        <span className="inline-flex items-center px-2 py-1 rounded-full bg-yellow-500/10 text-yellow-500 text-xs font-medium">Chờ duyệt</span>
                        <button 
                          onClick={async () => {
                            if (confirm("Xác nhận duyệt giao dịch này?")) {
                              const { approvePayment } = await import("@/actions/checkout");
                              await approvePayment(txn.id);
                              getFinancialStats(showAll ? -1 : 10).then(setStats);
                            }
                          }}
                          className="px-2 py-1 bg-white text-black rounded text-xs font-semibold hover:opacity-90"
                        >
                          Duyệt
                        </button>
                        <button 
                          onClick={async () => {
                            if (confirm("Bạn có chắc chắn muốn từ chối giao dịch này?")) {
                              const { rejectPayment } = await import("@/actions/checkout");
                              await rejectPayment(txn.id);
                              getFinancialStats(showAll ? -1 : 10).then(setStats);
                            }
                          }}
                          className="px-2 py-1 bg-red-500/10 text-red-500 rounded text-xs font-semibold hover:bg-red-500/20"
                        >
                          Từ chối
                        </button>
                        <button onClick={async () => {
                          if (confirm("Xóa giao dịch này khỏi lịch sử? (Sẽ không hoàn tiền)")) {
                            const { deletePayment } = await import("@/actions/checkout");
                            await deletePayment(txn.id);
                            getFinancialStats(showAll ? -1 : 10).then(setStats);
                          }
                        }} className="p-1 hover:bg-white/10 rounded text-white/50 hover:text-red-500 transition-colors ml-1" title="Xóa giao dịch">
                          <Trash size={16} />
                        </button>
                      </div>
                    )}
                    {txn.status === "FAILED" && (
                      <div className="flex items-center justify-end gap-2">
                        <span className="inline-flex items-center px-2 py-1 rounded-full bg-red-500/10 text-red-500 text-xs font-medium">Thất bại</span>
                        <button onClick={async () => {
                          if (confirm("Xóa giao dịch này khỏi lịch sử?")) {
                            const { deletePayment } = await import("@/actions/checkout");
                            await deletePayment(txn.id);
                            getFinancialStats(showAll ? -1 : 10).then(setStats);
                          }
                        }} className="p-1 hover:bg-white/10 rounded text-white/50 hover:text-red-500 transition-colors" title="Xóa giao dịch">
                          <Trash size={16} />
                        </button>
                      </div>
                    )}
                    {txn.status === "REFUNDED" && (
                      <div className="flex items-center justify-end gap-2">
                        <span className="inline-flex items-center px-2 py-1 rounded-full bg-gray-500/10 text-gray-400 text-xs font-medium border border-gray-500/20">Đã hoàn tiền</span>
                        <button onClick={async () => {
                          if (confirm("Xóa giao dịch này khỏi lịch sử?")) {
                            const { deletePayment } = await import("@/actions/checkout");
                            await deletePayment(txn.id);
                            getFinancialStats(showAll ? -1 : 10).then(setStats);
                          }
                        }} className="p-1 hover:bg-white/10 rounded text-white/50 hover:text-red-500 transition-colors" title="Xóa giao dịch">
                          <Trash size={16} />
                        </button>
                      </div>
                    )}
                  </td>
                  <td className="p-4 text-sm text-white/50 text-right">{txn.time}</td>
                </tr>
              ))}
              {stats.recentTransactions.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-white/50 text-sm">Chưa có giao dịch nào</td>
                </tr>
              )}
            </tbody>
          </table>
          {!showAll && stats.recentTransactions.length >= 10 && (
            <div className="p-4 flex justify-center border-t border-white/10">
              <button 
                onClick={() => setShowAll(true)}
                className="text-sm font-medium text-white/50 hover:text-white transition-colors px-4 py-2"
              >
                Xem thêm toàn bộ giao dịch
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
