"use client";

import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function RevenueChart({ data }: { data: any[] }) {
  if (!data || data.length === 0) {
    return <div className="h-full w-full flex items-center justify-center text-white/50 text-sm">Chưa có dữ liệu</div>;
  }

  // Format Y-axis to display in Billions (Tỷ VNĐ)
  const formatYAxis = (tickItem: number) => {
    if (tickItem === 0) return "0";
    return (tickItem / 1000000000).toFixed(1) + " Tỷ";
  };

  // Custom Tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const val = payload[0].value;
      const formatted = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
      return (
        <div className="bg-[#111] border border-white/20 p-3 rounded-xl shadow-xl">
          <p className="text-white/60 text-xs mb-1">{label}</p>
          <p className="text-white font-semibold">{formatted}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
        <defs>
          <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
            <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <XAxis 
          dataKey="name" 
          stroke="#ffffff33" 
          tick={{ fill: '#ffffff66', fontSize: 12 }} 
          tickLine={false} 
          axisLine={false} 
          dy={10}
        />
        <YAxis 
          stroke="#ffffff33" 
          tick={{ fill: '#ffffff66', fontSize: 12 }} 
          tickLine={false} 
          axisLine={false} 
          tickFormatter={formatYAxis}
          width={60}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#ffffff33', strokeWidth: 1, strokeDasharray: '3 3' }} />
        <Area 
          type="monotone" 
          dataKey="revenue" 
          stroke="#22c55e" 
          strokeWidth={3}
          fillOpacity={1} 
          fill="url(#colorRevenue)" 
          activeDot={{ r: 6, fill: '#22c55e', stroke: '#111', strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
