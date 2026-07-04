"use client";

import { useEffect, useState } from "react";
import { getPropertiesForApproval, updatePropertyStatus } from "@/actions/admin";
import { CheckCircle, XCircle, Eye, MagnifyingGlass } from "@phosphor-icons/react";
import Link from "next/link";

export default function AdminPropertiesPage() {
  const [properties, setProperties] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    const data = await getPropertiesForApproval();
    setProperties(data);
    setIsLoading(false);
  };

  const handleStatusChange = async (id: string, status: string) => {
    await updatePropertyStatus(id, status);
    fetchData();
  };

  if (isLoading) return <div className="p-8 text-white/50">Đang tải dữ liệu...</div>;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-medium tracking-tight">Kiểm duyệt Tin đăng</h2>
          <p className="text-white/50 mt-1">Quản lý và phê duyệt các bất động sản do môi giới đăng tải.</p>
        </div>
        <div className="flex bg-[#111] border border-white/10 rounded-lg p-1">
          <button className="px-4 py-2 bg-white/10 text-white rounded-md text-sm font-medium">Tất cả</button>
          <button className="px-4 py-2 text-white/50 hover:text-white rounded-md text-sm font-medium">Chờ duyệt (PENDING)</button>
        </div>
      </div>

      <div className="bg-[#111] border border-white/10 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-white/10 flex items-center gap-4">
          <div className="flex-1 flex items-center gap-3 bg-[#1a1a1a] border border-white/10 rounded-lg px-4 py-2 focus-within:border-white/30 transition-colors">
            <MagnifyingGlass size={20} className="text-white/50" />
            <input type="text" placeholder="Tìm kiếm theo tên, môi giới, hoặc vị trí..." className="bg-transparent border-none outline-none text-sm w-full text-white placeholder:text-white/30" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-white/50 bg-[#151515]">
                <th className="p-4 font-medium">Bất động sản</th>
                <th className="p-4 font-medium">Môi giới</th>
                <th className="p-4 font-medium">Giá / Diện tích</th>
                <th className="p-4 font-medium">Trạng thái</th>
                <th className="p-4 font-medium text-right">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {properties.map((prop) => (
                <tr key={prop.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-12 rounded-lg bg-white/10 overflow-hidden flex-shrink-0">
                        {prop.images?.[0] ? (
                          <img src={prop.images[0].url} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-white/5 text-white/30"><Eye size={20} /></div>
                        )}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-medium text-sm line-clamp-1">{prop.title}</span>
                        <span className="text-xs text-white/50 line-clamp-1 mt-1">{prop.location}</span>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-sm">{prop.agent?.name || "N/A"}</td>
                  <td className="p-4">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(prop.price)}</span>
                      <span className="text-xs text-white/50">{prop.area} m²</span>
                    </div>
                  </td>
                  <td className="p-4">
                    {prop.status === "PENDING" && <span className="inline-flex items-center px-2 py-1 rounded-full bg-yellow-500/10 text-yellow-500 text-xs font-medium border border-yellow-500/20">Chờ duyệt</span>}
                    {prop.status === "APPROVED" && <span className="inline-flex items-center px-2 py-1 rounded-full bg-green-500/10 text-green-500 text-xs font-medium border border-green-500/20">Đã duyệt</span>}
                    {prop.status === "REJECTED" && <span className="inline-flex items-center px-2 py-1 rounded-full bg-red-500/10 text-red-500 text-xs font-medium border border-red-500/20">Bị từ chối</span>}
                    {prop.status === "SOLD" && <span className="inline-flex items-center px-2 py-1 rounded-full bg-blue-500/10 text-blue-500 text-xs font-medium border border-blue-500/20">Đã bán</span>}
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link href={`/property/${prop.id}`} className="flex items-center justify-center w-9 h-9 rounded-lg hover:bg-white/10 text-white/70 transition-colors" title="Xem chi tiết">
                        <Eye size={20} />
                      </Link>
                      {prop.status !== "APPROVED" && (
                        <button onClick={() => handleStatusChange(prop.id, "APPROVED")} className="p-2 rounded-lg hover:bg-green-500/20 text-green-500 transition-colors" title="Phê duyệt">
                          <CheckCircle size={20} />
                        </button>
                      )}
                      {prop.status !== "REJECTED" && (
                        <button onClick={() => handleStatusChange(prop.id, "REJECTED")} className="p-2 rounded-lg hover:bg-red-500/20 text-red-500 transition-colors" title="Từ chối">
                          <XCircle size={20} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {properties.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-white/50 text-sm">Không có dữ liệu</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
