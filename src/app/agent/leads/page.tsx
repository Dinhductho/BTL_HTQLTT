"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { getAgentLeads, updateLeadStatus } from "@/actions/agent";
import { UserCircle, Calendar, CaretDown, CheckCircle, EnvelopeSimple } from "@phosphor-icons/react";
import { motion, AnimatePresence } from "framer-motion";

export default function AgentLeadsPage() {
  const { data: session } = useSession();
  const [leads, setLeads] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);

  useEffect(() => {
    if (session?.user?.email) {
      getAgentLeads(session.user.email).then((res) => {
        if (res.success) {
          setLeads(res.leads);
        }
        setIsLoading(false);
      });
    }
  }, [session]);

  const handleStatusChange = async (leadId: string, newStatus: string) => {
    // Optimistic update
    const previousLeads = [...leads];
    setLeads(leads.map(l => l.id === leadId ? { ...l, status: newStatus } : l));
    setOpenDropdownId(null);
    
    const res = await updateLeadStatus(leadId, newStatus);
    if (!res.success) {
      alert("Cập nhật thất bại!");
      setLeads(previousLeads);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING": return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400";
      case "CONFIRMED": return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400";
      case "COMPLETED": return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
      case "CANCELLED": return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
      default: return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400";
    }
  };
  
  const getStatusLabel = (status: string) => {
    switch (status) {
      case "PENDING": return "Mới";
      case "CONFIRMED": return "Đang tư vấn";
      case "COMPLETED": return "Đã chốt";
      case "CANCELLED": return "Đã hủy";
      default: return status;
    }
  };

  const STATUS_OPTIONS = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"];

  if (isLoading) {
    return (
      <div className="flex flex-col gap-8 max-w-6xl mx-auto h-[60vh] items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="text-muted-foreground">Đang tải danh sách khách hàng...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 max-w-6xl mx-auto">
      <div>
        <h2 className="text-3xl font-light tracking-tight mb-2">Khách hàng (Leads)</h2>
        <p className="text-muted-foreground">Quản lý và cập nhật tiến độ tư vấn cho các khách hàng đặt hẹn xem nhà.</p>
      </div>

      <div className="double-bezel-outer bg-white dark:bg-black/20">
        <div className="double-bezel-inner bg-white dark:bg-[#111] overflow-hidden rounded-2xl">
          <div className="overflow-x-auto min-h-[400px]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-black/5 dark:border-white/5">
                  <th className="py-4 px-6 font-medium text-sm text-muted-foreground">Khách hàng</th>
                  <th className="py-4 px-6 font-medium text-sm text-muted-foreground">Bất động sản quan tâm</th>
                  <th className="py-4 px-6 font-medium text-sm text-muted-foreground">Ngày đặt lịch</th>
                  <th className="py-4 px-6 font-medium text-sm text-muted-foreground">Trạng thái xử lý</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5 dark:divide-white/5">
                {leads.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-muted-foreground">
                      Chưa có dữ liệu khách hàng nào.
                    </td>
                  </tr>
                ) : (
                  leads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-black/10 dark:bg-white/10 flex items-center justify-center text-muted-foreground shrink-0">
                            <UserCircle size={24} />
                          </div>
                          <div className="flex flex-col">
                            <span className="font-semibold">{lead.userName}</span>
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <EnvelopeSimple size={12} /> {lead.userEmail}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className="font-medium max-w-[250px] truncate block" title={lead.propertyTitle}>{lead.propertyTitle}</span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex flex-col">
                          <span className="font-medium flex items-center gap-1.5"><Calendar size={16} className="text-muted-foreground"/> {new Date(lead.createdAt).toLocaleDateString('vi-VN')}</span>
                          <span className="text-xs text-muted-foreground">{lead.time}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 relative">
                        <button 
                          onClick={() => setOpenDropdownId(openDropdownId === lead.id ? null : lead.id)}
                          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border border-transparent hover:border-black/10 dark:hover:border-white/10 transition-colors ${getStatusColor(lead.status)}`}
                        >
                          {getStatusLabel(lead.status)}
                          <CaretDown size={12} weight="bold" />
                        </button>

                        <AnimatePresence>
                          {openDropdownId === lead.id && (
                            <>
                              <div className="fixed inset-0 z-40" onClick={() => setOpenDropdownId(null)}></div>
                              <motion.div 
                                initial={{ opacity: 0, y: 5, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 5, scale: 0.95 }}
                                transition={{ duration: 0.15 }}
                                className="absolute top-full right-6 mt-1 w-40 z-50 bg-white dark:bg-[#1a1a1a] border border-black/10 dark:border-white/10 rounded-xl shadow-xl overflow-hidden p-1 flex flex-col gap-0.5"
                              >
                                {STATUS_OPTIONS.map((status) => (
                                  <button
                                    key={status}
                                    onClick={() => handleStatusChange(lead.id, status)}
                                    className={`flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg transition-colors text-left ${lead.status === status ? 'bg-primary/10 dark:bg-primary/20 text-primary' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}
                                  >
                                    {getStatusLabel(status)}
                                    {lead.status === status && <CheckCircle weight="fill" size={14} />}
                                  </button>
                                ))}
                              </motion.div>
                            </>
                          )}
                        </AnimatePresence>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
