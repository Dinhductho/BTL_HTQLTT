"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Eye, CursorClick, Users, TrendUp, ArrowUpRight } from "@phosphor-icons/react";
import { getAgentDashboardStats } from "@/actions/agent";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function AgentDashboard() {
  const { data: session } = useSession();
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (session?.user?.email) {
      getAgentDashboardStats(session.user.email).then((res) => {
        if (res.success) {
          setData(res);
        }
        setIsLoading(false);
      });
    }
  }, [session]);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-8 max-w-6xl mx-auto h-[60vh] items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="text-muted-foreground">Đang tải dữ liệu tổng quan...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col gap-8 max-w-6xl mx-auto h-[60vh] items-center justify-center">
        <p className="text-red-500">Có lỗi xảy ra khi tải dữ liệu.</p>
      </div>
    );
  }

  const stats = [
    { name: "Lượt xem tin", value: data.stats.views, change: "+12%", icon: Eye, positive: true },
    { name: "Lượt tương tác", value: data.stats.interactions, change: "+5%", icon: CursorClick, positive: true },
    { name: "Khách hàng (Leads)", value: data.stats.leads, change: "+18%", icon: Users, positive: true },
    { name: "Tỉ lệ chuyển đổi", value: data.stats.conversionRate, change: "-1.2%", icon: TrendUp, positive: false },
  ];

  return (
    <div className="flex flex-col gap-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-light tracking-tight mb-2">Tổng quan hiệu suất</h2>
          <p className="text-muted-foreground">Theo dõi các chỉ số quan trọng trong 30 ngày qua.</p>
        </div>
        <select className="px-4 py-2 rounded-xl border border-black/10 dark:border-white/10 bg-transparent outline-none cursor-pointer text-sm font-medium">
          <option>30 ngày qua</option>
          <option>7 ngày qua</option>
          <option>Tháng này</option>
        </select>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="double-bezel-outer bg-white dark:bg-black/20">
              <div className="double-bezel-inner p-6 bg-white dark:bg-[#111] flex flex-col gap-4">
                <div className="flex justify-between items-start">
                  <div className="w-10 h-10 rounded-full bg-black/5 dark:bg-white/5 flex items-center justify-center text-muted-foreground">
                    <Icon size={20} />
                  </div>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${stat.positive ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                    {stat.change}
                  </span>
                </div>
                <div>
                  <h3 className="text-3xl font-semibold">{stat.value}</h3>
                  <p className="text-sm text-muted-foreground">{stat.name}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts & Lists Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Mock Chart Area */}
        <div className="lg:col-span-2 double-bezel-outer bg-white dark:bg-black/20">
          <div className="double-bezel-inner p-6 bg-white dark:bg-[#111] h-full flex flex-col gap-6">
            <h3 className="text-xl font-semibold">Lưu lượng truy cập</h3>
            <div className="flex-1 bg-white dark:bg-[#111] rounded-2xl flex items-center justify-center min-h-[300px]">
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={data.chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128,128,128,0.2)" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'rgba(128,128,128,0.8)' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'rgba(128,128,128,0.8)' }} domain={[0, 'dataMax + 10']} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#222', border: 'none', borderRadius: '8px', color: '#fff' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Area type="monotone" dataKey="views" name="Lượt xem" stroke="var(--primary)" strokeWidth={2} fillOpacity={1} fill="url(#colorViews)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Recent Leads */}
        <div className="lg:col-span-1 double-bezel-outer bg-white dark:bg-black/20">
          <div className="double-bezel-inner p-6 bg-white dark:bg-[#111] h-full flex flex-col gap-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-semibold">Leads mới nhất</h3>
              <button className="text-primary hover:text-muted-foreground transition-colors p-1">
                <ArrowUpRight size={20} />
              </button>
            </div>
            
            <div className="flex flex-col gap-4">
              {data.recentLeads.length === 0 ? (
                 <p className="text-muted-foreground text-sm">Chưa có dữ liệu leads</p>
              ) : (
                data.recentLeads.map((lead: any, i: number) => (
                  <div key={i} className="flex flex-col gap-2 p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 hover:border-primary transition-colors cursor-pointer">
                    <div className="flex justify-between items-start">
                      <span className="font-semibold">{lead.name}</span>
                      <span className="text-xs text-muted-foreground">{lead.time}</span>
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{lead.property}</p>
                    <div className="mt-2 inline-flex">
                      <span className="text-xs font-medium px-2 py-1 rounded-md bg-white dark:bg-black border border-black/10 dark:border-white/10">
                        {lead.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
