"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { getAgentProperties } from "@/actions/properties";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import { Eye, CursorClick, TrendUp, Users } from "@phosphor-icons/react";

export default function AnalyticsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/login");
    } else if (status === "authenticated" && session?.user?.email) {
      getAgentProperties(session.user.email).then((data) => {
        setProperties(data);
        setLoading(false);
      });
    }
  }, [status, session, router]);

  if (loading) return <div className="text-white/50">Đang phân tích dữ liệu...</div>;

  // Mock data for the chart based on properties
  const totalViews = properties.reduce((acc, p) => acc + (p.views || 0), 0);
  const totalImpressions = properties.reduce((acc, p) => acc + (p.impressions || 0), 0);
  const totalLeads = properties.reduce((acc, p) => acc + (p.favoritedBy?.length || 0), 0);

  // Generate 7 days mock data
  const chartData = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return {
      date: d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }),
      views: Math.floor(totalViews / 7) + Math.floor(Math.random() * 20 - 10),
      impressions: Math.floor(totalImpressions / 7) + Math.floor(Math.random() * 100 - 50)
    };
  });

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h2 className="text-2xl font-medium mb-1">Thống kê Hiệu suất</h2>
        <p className="text-sm text-white/50">Phân tích độ quan tâm của khách hàng đối với các BĐS bạn đang phân phối.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#111] p-6 rounded-2xl border border-white/10 flex flex-col gap-4">
          <div className="flex items-center gap-3 text-white/60">
            <Eye size={24} className="text-blue-400" />
            <span className="font-medium text-sm">Lượt Xem (Views)</span>
          </div>
          <div className="flex items-end gap-3">
            <span className="text-3xl font-bold">{totalViews}</span>
            <span className="text-sm text-green-400 font-medium pb-1 flex items-center gap-1"><TrendUp /> +12%</span>
          </div>
        </div>

        <div className="bg-[#111] p-6 rounded-2xl border border-white/10 flex flex-col gap-4">
          <div className="flex items-center gap-3 text-white/60">
            <CursorClick size={24} className="text-purple-400" />
            <span className="font-medium text-sm">Hiển thị (Impressions)</span>
          </div>
          <div className="flex items-end gap-3">
            <span className="text-3xl font-bold">{totalImpressions}</span>
            <span className="text-sm text-green-400 font-medium pb-1 flex items-center gap-1"><TrendUp /> +8%</span>
          </div>
        </div>

        <div className="bg-[#111] p-6 rounded-2xl border border-white/10 flex flex-col gap-4">
          <div className="flex items-center gap-3 text-white/60">
            <Users size={24} className="text-green-400" />
            <span className="font-medium text-sm">Khách tiềm năng (Leads)</span>
          </div>
          <div className="flex items-end gap-3">
            <span className="text-3xl font-bold">{totalLeads}</span>
            <span className="text-sm text-green-400 font-medium pb-1 flex items-center gap-1"><TrendUp /> +2 mới</span>
          </div>
        </div>

        <div className="bg-[#111] p-6 rounded-2xl border border-white/10 flex flex-col gap-4">
          <div className="flex items-center gap-3 text-white/60">
            <TrendUp size={24} className="text-orange-400" />
            <span className="font-medium text-sm">Tỷ lệ chuyển đổi (CTR)</span>
          </div>
          <div className="flex items-end gap-3">
            <span className="text-3xl font-bold">
              {totalImpressions > 0 ? ((totalViews / totalImpressions) * 100).toFixed(1) : 0}%
            </span>
          </div>
        </div>
      </div>

      <div className="bg-[#111] border border-white/10 rounded-2xl p-6 md:p-8">
        <h3 className="text-lg font-medium mb-6">Biểu đồ Tương tác (7 ngày qua)</h3>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorImpressions" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
              <XAxis dataKey="date" stroke="#666" tick={{fill: '#666', fontSize: 12}} tickLine={false} axisLine={false} />
              <YAxis stroke="#666" tick={{fill: '#666', fontSize: 12}} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#000', borderColor: '#333', borderRadius: '12px' }}
                itemStyle={{ color: '#fff' }}
              />
              <Area type="monotone" dataKey="impressions" name="Hiển thị" stroke="#a855f7" fillOpacity={1} fill="url(#colorImpressions)" />
              <Area type="monotone" dataKey="views" name="Lượt xem" stroke="#3b82f6" fillOpacity={1} fill="url(#colorViews)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
}
