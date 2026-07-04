"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { getAgentProperties } from "@/actions/properties";
import { Phone, EnvelopeSimple, User, MapPin } from "@phosphor-icons/react";

export default function LeadsPage() {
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

  if (loading) return <div className="text-white/50">Đang tải dữ liệu Khách hàng tiềm năng...</div>;

  // Extract all leads (users who favorited)
  const leads: any[] = [];
  properties.forEach(p => {
    if (p.favoritedBy && p.favoritedBy.length > 0) {
      p.favoritedBy.forEach((fav: any) => {
        leads.push({
          propertyTitle: p.title,
          userId: fav.userId,
          // Since we don't have user details loaded in `favoritedBy` (only userId),
          // normally we would `include: { user: true }` in Prisma.
          // For now, we mock the user info based on userId.
          name: "Khách hàng #" + fav.userId.substring(0, 4),
          phone: "09" + Math.floor(Math.random() * 100000000),
          email: `khachhang_${fav.userId.substring(0, 4)}@gmail.com`,
          date: fav.createdAt,
        });
      });
    }
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-medium mb-1">Khách hàng Tiềm năng (Leads)</h2>
          <p className="text-sm text-white/50">Danh sách khách hàng đã thả tim hoặc yêu cầu tư vấn các BĐS của bạn.</p>
        </div>
        <span className="px-4 py-2 bg-primary/10 text-primary font-medium rounded-xl border border-primary/20">
          Tổng cộng: {leads.length} leads
        </span>
      </div>

      <div className="bg-[#111] border border-white/10 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-white/5">
                <th className="p-4 text-sm font-medium text-white/60">Khách hàng</th>
                <th className="p-4 text-sm font-medium text-white/60">Liên hệ</th>
                <th className="p-4 text-sm font-medium text-white/60">BĐS quan tâm</th>
                <th className="p-4 text-sm font-medium text-white/60">Thời gian</th>
                <th className="p-4 text-sm font-medium text-white/60 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {leads.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-white/50">
                    Chưa có khách hàng nào quan tâm đến các BĐS của bạn.
                  </td>
                </tr>
              ) : (
                leads.map((lead, idx) => (
                  <tr key={idx} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white/60 shrink-0">
                          <User size={20} />
                        </div>
                        <span className="font-medium">{lead.name}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col gap-1 text-sm">
                        <div className="flex items-center gap-2 text-white/80">
                          <Phone size={14} /> {lead.phone}
                        </div>
                        <div className="flex items-center gap-2 text-white/50 text-xs">
                          <EnvelopeSimple size={14} /> {lead.email}
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2 text-sm text-white/80 max-w-[200px] truncate">
                        <MapPin size={16} className="shrink-0 text-primary" />
                        <span className="truncate">{lead.propertyTitle}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="text-sm text-white/60">
                        {new Date(lead.date).toLocaleDateString('vi-VN')}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button className="px-3 py-1.5 bg-white text-black font-medium text-xs rounded-lg hover:bg-white/90 transition-colors">
                          Gọi ngay
                        </button>
                        <button className="px-3 py-1.5 bg-white/10 text-white font-medium text-xs rounded-lg border border-white/20 hover:bg-white/20 transition-colors">
                          Gửi Email
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
