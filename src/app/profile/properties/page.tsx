"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { getAgentProperties, deleteProperty, upProperty } from "@/actions/properties";
import Link from "next/link";
import { Plus, Eye, PencilSimple, Trash, ChartLineUp, CaretUp } from "@phosphor-icons/react";

export default function MyPropertiesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/login");
    } else if (status === "authenticated" && session?.user?.email) {
      loadProperties();
    }
  }, [status, session, router]);

  const loadProperties = () => {
    if (session?.user?.email) {
      getAgentProperties(session.user.email).then((data) => {
        setProperties(data);
        setLoading(false);
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Bạn có chắc chắn muốn xóa BĐS này không?")) {
      const res = await deleteProperty(id);
      if (res.success) {
        loadProperties();
      } else {
        alert("Xóa thất bại");
      }
    }
  };

  const handleUpProperty = async (id: string) => {
    if (confirm("Bạn có muốn dùng 50.000 VNĐ trong Ví để Đẩy tin lên top?")) {
      const res = await upProperty(id, session!.user!.email!);
      if (res.success) {
        alert("Đẩy tin thành công!");
        loadProperties();
      } else {
        if (res.error?.includes("Số dư ví")) {
          if (confirm(res.error + " Đi đến trang Nạp tiền?")) {
            router.push("/profile/wallet");
          }
        } else {
          alert(res.error || "Có lỗi xảy ra");
        }
      }
    }
  };

  if (loading) return <div className="text-white/50">Đang tải danh sách...</div>;

  const statusColors: any = {
    PENDING: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
    APPROVED: "bg-green-500/10 text-green-500 border-green-500/20",
    REJECTED: "bg-red-500/10 text-red-500 border-red-500/20",
    SOLD: "bg-white/10 text-white/50 border-white/20",
  };

  const statusLabels: any = {
    PENDING: "Chờ duyệt",
    APPROVED: "Đang hiển thị",
    REJECTED: "Bị từ chối",
    SOLD: "Đã bán",
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-medium mb-1">Bất động sản của tôi</h2>
          <p className="text-sm text-white/50">Quản lý các tin đăng bán và cho thuê của bạn.</p>
        </div>
        <Link 
          href="/profile/properties/new"
          className="px-5 py-2.5 bg-white text-black font-medium rounded-xl flex items-center gap-2 hover:scale-[0.98] transition-transform"
        >
          <Plus size={18} weight="bold" />
          Đăng tin mới
        </Link>
      </div>

      <div className="bg-[#111] border border-white/10 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-white/5">
                <th className="p-4 text-sm font-medium text-white/60">Bất động sản</th>
                <th className="p-4 text-sm font-medium text-white/60">Trạng thái</th>
                <th className="p-4 text-sm font-medium text-white/60">Hiệu suất</th>
                <th className="p-4 text-sm font-medium text-white/60 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {properties.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-white/50">Bạn chưa đăng tin nào.</td>
                </tr>
              ) : (
                properties.map((property) => (
                  <tr key={property.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-12 rounded-lg bg-white/10 overflow-hidden shrink-0">
                          <img 
                            src={property.images?.[0]?.url || "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=100"} 
                            alt={property.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex flex-col">
                          <span className="font-medium line-clamp-1">{property.title}</span>
                          <span className="text-sm text-primary font-semibold">
                            {(property.price / 1000000000).toFixed(1)} Tỷ
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${statusColors[property.status]}`}>
                        {statusLabels[property.status]}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col gap-1 text-sm">
                        <div className="flex items-center gap-2 text-white/80">
                          <Eye size={16} /> {property.views || 0} lượt xem
                        </div>
                        <div className="flex items-center gap-2 text-white/50 text-xs">
                          <ChartLineUp size={16} /> {property.impressions || 0} hiển thị
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {property.status === "APPROVED" && (
                          <button onClick={() => handleUpProperty(property.id)} title="Đẩy tin (Up top) - Phí 50K" className="p-2 bg-primary/10 text-primary hover:bg-primary/20 rounded-lg transition-colors">
                            <CaretUp size={18} weight="bold" />
                          </button>
                        )}
                        <Link href={`/property/${property.id}`} title="Xem" className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                          <Eye size={18} />
                        </Link>
                        <button title="Sửa" className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                          <PencilSimple size={18} />
                        </button>
                        <button onClick={() => handleDelete(property.id)} title="Xóa" className="p-2 text-red-500/60 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors">
                          <Trash size={18} />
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
