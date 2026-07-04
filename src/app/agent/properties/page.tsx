"use client";

import React, { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { getAgentProperties } from "@/actions/agent";
import { Eye, ArrowsOut, House, CheckCircle, Clock, XCircle, CurrencyCircleDollar, CaretDown, ChartLineUp, Users, Money } from "@phosphor-icons/react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

export default function AgentPropertiesPage() {
  const { data: session } = useSession();
  const [properties, setProperties] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    if (session?.user?.email) {
      getAgentProperties(session.user.email).then((res) => {
        if (res.success) {
          setProperties(res.properties);
        }
        setIsLoading(false);
      });
    }
  }, [session]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "APPROVED":
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 text-xs font-medium"><CheckCircle weight="fill" /> Đã duyệt</span>;
      case "PENDING":
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 text-xs font-medium"><Clock weight="fill" /> Chờ duyệt</span>;
      case "REJECTED":
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 text-xs font-medium"><XCircle weight="fill" /> Bị từ chối</span>;
      case "SOLD":
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 text-xs font-medium"><CurrencyCircleDollar weight="fill" /> Đã bán</span>;
      default:
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400 text-xs font-medium">{status}</span>;
    }
  };

  const formatPrice = (price: number) => {
    if (price >= 1e9) return (price / 1e9).toFixed(1) + " Tỷ";
    if (price >= 1e6) return (price / 1e6).toFixed(1) + " Triệu";
    return price.toLocaleString() + "đ";
  };

  if (isLoading) {
    return (
      <div className="flex flex-col gap-8 max-w-6xl mx-auto h-[60vh] items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="text-muted-foreground">Đang tải danh sách tin đăng...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 max-w-6xl mx-auto">
      <div>
        <h2 className="text-3xl font-light tracking-tight mb-2">Quản lý Tin đăng</h2>
        <p className="text-muted-foreground">Theo dõi và quản lý tất cả các bất động sản bạn đã đăng tải.</p>
      </div>

      <div className="double-bezel-outer bg-white dark:bg-black/20">
        <div className="double-bezel-inner bg-white dark:bg-[#111] overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-black/5 dark:border-white/5">
                  <th className="py-4 px-6 font-medium text-sm text-muted-foreground">Bất động sản</th>
                  <th className="py-4 px-6 font-medium text-sm text-muted-foreground">Giá bán</th>
                  <th className="py-4 px-6 font-medium text-sm text-muted-foreground">Trạng thái</th>
                  <th className="py-4 px-6 font-medium text-sm text-muted-foreground text-center">Lượt xem</th>
                  <th className="py-4 px-6 font-medium text-sm text-muted-foreground text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5 dark:divide-white/5">
                {properties.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-muted-foreground">
                      Bạn chưa đăng tải bất động sản nào.
                    </td>
                  </tr>
                ) : (
                  properties.map((property) => {
                    const isExpanded = expandedId === property.id;
                    const leadsCount = property.appointments?.length || 0;
                    
                    // Determine if the property has a signed contract
                    const hasSignedContract = property.contracts?.some((c: any) => c.status === "SIGNED" || c.status === "COMPLETED");
                    
                    // Calculate 1.2% commission
                    const commission = (property.price * 0.012);

                    return (
                      <React.Fragment key={property.id}>
                        <tr 
                          onClick={() => setExpandedId(isExpanded ? null : property.id)}
                          className={`hover:bg-black/5 dark:hover:bg-white/5 transition-colors group cursor-pointer ${isExpanded ? 'bg-black/5 dark:bg-white/5' : ''}`}
                        >
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-4">
                              <div className="w-16 h-12 rounded-lg bg-black/10 dark:bg-white/10 overflow-hidden shrink-0 flex items-center justify-center">
                                {property.images && property.images.length > 0 ? (
                                  <img src={property.images[0].url} alt={property.title} className="w-full h-full object-cover" />
                                ) : (
                                  <House size={20} className="text-muted-foreground" />
                                )}
                              </div>
                              <div className="flex flex-col max-w-[300px]">
                                <span className="font-semibold truncate" title={property.title}>{property.title}</span>
                                <span className="text-xs text-muted-foreground truncate">{property.address || property.location || "Đang cập nhật địa chỉ"}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <span className="font-medium text-primary">{formatPrice(property.price)}</span>
                          </td>
                          <td className="py-4 px-6">
                            {getStatusBadge(property.status)}
                          </td>
                          <td className="py-4 px-6 text-center">
                            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/5 dark:bg-white/5">
                              <Eye size={14} className="text-muted-foreground" />
                              <span className="text-sm font-medium">{property.views || 0}</span>
                            </div>
                          </td>
                          <td className="py-4 px-6 text-right">
                            <div className="flex items-center justify-end gap-3">
                              <Link 
                                href={`/property/${property.id}`}
                                onClick={(e) => e.stopPropagation()} 
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-black text-white dark:bg-white dark:text-black font-medium text-sm hover:scale-105 transition-transform"
                              >
                                Xem chi tiết <ArrowsOut size={14} />
                              </Link>
                              <div className={`p-2 rounded-full transition-transform ${isExpanded ? 'rotate-180 bg-primary/10 text-primary' : 'bg-black/5 dark:bg-white/5'}`}>
                                <CaretDown size={16} weight="bold" />
                              </div>
                            </div>
                          </td>
                        </tr>
                        
                        <AnimatePresence>
                          {isExpanded && (
                            <tr>
                              <td colSpan={5} className="p-0 border-b-0">
                                <motion.div 
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
                                  className="overflow-hidden bg-black/[0.02] dark:bg-white/[0.02]"
                                >
                                  <div className="p-6 md:p-8 flex flex-col md:flex-row gap-6">
                                    <div className="flex-1 double-bezel-outer bg-white dark:bg-black/40">
                                      <div className="double-bezel-inner p-5 flex flex-col gap-2">
                                        <div className="flex items-center gap-2 text-muted-foreground mb-1">
                                          <Eye size={18} />
                                          <span className="text-sm font-medium uppercase tracking-wider">Lượt xem</span>
                                        </div>
                                        <span className="text-3xl font-light">{property.views || 0}</span>
                                      </div>
                                    </div>
                                    
                                    <div className="flex-1 double-bezel-outer bg-white dark:bg-black/40">
                                      <div className="double-bezel-inner p-5 flex flex-col gap-2">
                                        <div className="flex items-center gap-2 text-blue-500 mb-1">
                                          <Users size={18} />
                                          <span className="text-sm font-medium uppercase tracking-wider">Lượt quan tâm / Đặt cọc</span>
                                        </div>
                                        <span className="text-3xl font-light">{leadsCount}</span>
                                      </div>
                                    </div>

                                    <div className={`flex-1 double-bezel-outer ${hasSignedContract ? 'bg-green-500/10' : 'bg-white dark:bg-black/40'}`}>
                                      <div className="double-bezel-inner p-5 flex flex-col gap-2 relative overflow-hidden">
                                        <div className={`flex items-center gap-2 mb-1 ${hasSignedContract ? 'text-green-600 dark:text-green-400' : 'text-primary'}`}>
                                          <Money size={18} />
                                          <span className="text-sm font-medium uppercase tracking-wider">Hoa hồng (1.2%)</span>
                                        </div>
                                        <div className="flex items-end gap-3">
                                          <span className={`text-3xl font-light ${hasSignedContract ? 'text-green-600 dark:text-green-400 font-medium' : ''}`}>
                                            {formatPrice(commission)}
                                          </span>
                                          <span className="text-xs font-medium text-muted-foreground pb-1 uppercase tracking-widest">
                                            {hasSignedContract ? 'Đã ghi nhận' : 'Dự kiến'}
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </motion.div>
                              </td>
                            </tr>
                          )}
                        </AnimatePresence>
                      </React.Fragment>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
