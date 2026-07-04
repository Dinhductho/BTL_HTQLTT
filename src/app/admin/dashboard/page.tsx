import { CurrencyCircleDollar, Users, HouseLine, ChartLineUp } from "@phosphor-icons/react/dist/ssr";
import { getAdminStats } from "@/actions/admin";
import RevenueChart from "@/components/RevenueChart";

export default async function AdminDashboard() {
  const stats = await getAdminStats();

  const kpis = [
    { title: "Tổng Doanh thu", value: `${(stats.totalRevenue / 1000000000).toFixed(1)}B ₫`, trend: "Tổng", positive: true, icon: CurrencyCircleDollar },
    { title: "Doanh thu Tháng", value: `${(stats.monthlyRevenue / 1000000000).toFixed(1)}B ₫`, trend: "30 Ngày", positive: true, icon: ChartLineUp },
    { title: "Tổng Thành viên", value: stats.totalUsers, trend: "+Thêm", positive: true, icon: Users },
    { title: "Môi giới", value: stats.totalAgents, trend: "Active", positive: true, icon: HouseLine },
  ];

  return (
    <div className="flex flex-col gap-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight mb-2">Tổng quan hệ thống</h2>
          <p className="text-white/60">Dữ liệu thời gian thực toàn hệ thống.</p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 transition-colors text-sm font-medium">Xuất báo cáo</button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.title} className="p-6 rounded-2xl bg-white/5 border border-white/10 flex flex-col gap-4">
              <div className="flex justify-between items-start">
                <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center text-white/80">
                  <Icon size={20} weight="fill" />
                </div>
                <span className={`text-xs font-bold px-2 py-1 rounded-md ${kpi.positive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                  {kpi.trend}
                </span>
              </div>
              <div>
                <h3 className="text-3xl font-bold tracking-tight">{kpi.value}</h3>
                <p className="text-sm text-white/60 mt-1">{kpi.title}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart Placeholder */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white/5 border border-white/10 flex flex-col gap-6">
          <div className="flex justify-between items-center">
             <h3 className="text-xl font-semibold">Tăng trưởng Doanh thu</h3>
             <div className="flex gap-2 text-sm text-white/50">
               <span className="px-2 py-1 bg-white/10 text-white rounded">Ngày: {(stats.dailyRevenue/1000000000).toFixed(1)}B</span>
               <span className="px-2 py-1 bg-white/10 text-white rounded">Tuần: {(stats.weeklyRevenue/1000000000).toFixed(1)}B</span>
             </div>
          </div>
          <div className="flex-1 w-full h-[300px]">
            <RevenueChart data={stats.chartData} />
          </div>
        </div>

        {/* System Info */}
        <div className="lg:col-span-1 p-6 rounded-2xl bg-white/5 border border-white/10 flex flex-col gap-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Trạng thái hệ thống</h3>
          </div>
          <div className="flex flex-col gap-4">
            <div className="flex justify-between p-4 bg-black/50 border border-white/5 rounded-xl">
               <span className="text-white/60">Tổng Bất động sản</span>
               <span className="font-bold">{stats.totalProperties}</span>
            </div>
            <div className="flex justify-between p-4 bg-black/50 border border-white/5 rounded-xl">
               <span className="text-white/60">Máy chủ Database</span>
               <span className="font-bold text-green-400">Online</span>
            </div>
            <div className="flex justify-between p-4 bg-black/50 border border-white/5 rounded-xl">
               <span className="text-white/60">Hệ thống Thanh toán</span>
               <span className="font-bold text-green-400">Online</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
