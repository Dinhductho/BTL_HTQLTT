"use client";

import Navbar from "@/components/Navbar";
import { Bed, Bathtub, ArrowsOut, Heart, ShareNetwork, ChartLineUp, MapPin, Calculator, Calendar, CaretDown, CheckCircle } from "@phosphor-icons/react";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import CheckoutModal from "@/components/CheckoutModal";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { toggleFavorite, isFavorited } from "@/actions/favorites";

export default function PropertyClient({ property, agents = [] }: { property: any, agents?: any[] }) {
  const [selectedAgent, setSelectedAgent] = useState(property.agent || agents[0] || null);
  const [isAgentDropdownOpen, setIsAgentDropdownOpen] = useState(false);
  const [downPaymentPercent, setDownPaymentPercent] = useState(30);
  const [interestRate, setInterestRate] = useState(7.5);
  const [loanTermYears, setLoanTermYears] = useState(20);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isBooking, setIsBooking] = useState(false);
  const { data: session } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session?.user?.email) {
      isFavorited(property.id, session.user.email).then(setIsSaved);
    }
  }, [session, property.id]);

  const handleToggleFavorite = async () => {
    if (!session?.user?.email) {
      alert("Vui lòng đăng nhập để lưu bất động sản.");
      router.push("/auth/login");
      return;
    }
    
    // Optimistic update
    setIsSaved(!isSaved);
    const res = await toggleFavorite(property.id, session.user.email);
    if (res.error) {
      setIsSaved(isSaved); // revert on error
    }
  };

  const handleCheckoutClick = () => {
    if (!session) {
      alert("Vui lòng đăng nhập để tiến hành đặt cọc.");
      router.push("/auth/login");
      return;
    }
    setIsCheckoutOpen(true);
  };

  const handleBookAppointmentClick = async () => {
    if (!session) {
      alert("Vui lòng đăng nhập để đặt lịch xem nhà.");
      router.push("/auth/login");
      return;
    }
    setIsBooking(true);
    try {
      const { bookAppointment } = await import("@/actions/property");
      const res = await bookAppointment(property.id, session.user?.email as string);
      if (res.success) {
        alert("Đã gửi yêu cầu đặt lịch xem nhà!");
      } else {
        alert(res.error || "Có lỗi xảy ra");
      }
    } catch (e) {
      alert("Lỗi kết nối");
    } finally {
      setIsBooking(false);
    }
  };

  const images = property.images && property.images.length > 0 
    ? property.images.map((i: any) => i.url) 
    : ["/images/bento_2.png", "/images/bento_1.png", "/images/bento_3.png", "/images/hero.png"];
    
  // Format price
  const formattedPrice = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(property.price);

  // Mortgage logic
  const loanAmount = property.price * (1 - downPaymentPercent / 100);
  const downPayment = property.price * (downPaymentPercent / 100);
  const formattedDownPayment = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(downPayment);
  
  const r = (interestRate / 100) / 12;
  const n = loanTermYears * 12;
  const monthlyPayment = (r > 0 && n > 0) ? loanAmount * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : (n > 0 ? loanAmount / n : 0);
  const formattedMonthlyPayment = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(monthlyPayment);

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-24 bg-background pb-32">
        {/* Gallery Grid */}
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 mb-12">
          <div className="grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-4 h-[50vh] md:h-[70vh] rounded-[2rem] overflow-hidden">
            <div className="md:col-span-2 md:row-span-2 relative group cursor-pointer">
              <img src={images[0]} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="Main" />
            </div>
            <div className="hidden md:block relative group cursor-pointer">
              <img src={images[1] || images[0]} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="Img 1" />
            </div>
            <div className="hidden md:block relative group cursor-pointer">
              <img src={images[2] || images[0]} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="Img 2" />
            </div>
            <div className="hidden md:block relative group cursor-pointer md:col-span-2">
              <img src={images[3] || images[0]} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="Img 3" />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <span className="text-white font-medium text-lg">Xem tất cả ảnh</span>
              </div>
            </div>
          </div>
        </div>

        {/* Content Layout */}
        <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Left Column (Main Content) */}
          <div className="lg:col-span-8 flex flex-col gap-12">
            {/* Header Info */}
            <div className="flex flex-col gap-6">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">{property.title}</h1>
                  <p className="text-lg text-muted-foreground mt-2 flex items-center gap-2">
                    <MapPin size={20} /> {property.location}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button className="w-12 h-12 rounded-full border border-black/10 dark:border-white/10 flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                    <ShareNetwork size={24} weight="light" />
                  </button>
                  <button 
                    onClick={handleToggleFavorite}
                    className={`w-12 h-12 rounded-full border border-black/10 dark:border-white/10 flex items-center justify-center transition-colors ${
                      isSaved ? 'bg-red-500/10 border-red-500/20 text-red-500' : 'hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    <Heart size={24} weight={isSaved ? "fill" : "light"} className={isSaved ? "scale-110 transition-transform" : "transition-transform"} />
                  </button>
                </div>
              </div>
              
              <div className="flex flex-wrap items-center gap-6 py-6 border-y border-black/10 dark:border-white/10">
                <div className="flex flex-col gap-1">
                  <span className="text-sm text-muted-foreground font-medium uppercase tracking-wider">Mức giá</span>
                  <span className="text-3xl font-semibold text-primary">{formattedPrice}</span>
                </div>
                <div className="w-px h-10 bg-black/10 dark:bg-white/10 hidden sm:block"></div>
                <div className="flex items-center gap-6 text-xl font-medium">
                  <div className="flex items-center gap-2"><Bed size={24} className="text-muted-foreground" /> {property.beds} Phòng ngủ</div>
                  <div className="flex items-center gap-2"><Bathtub size={24} className="text-muted-foreground" /> {property.baths} Phòng tắm</div>
                  <div className="flex items-center gap-2"><ArrowsOut size={24} className="text-muted-foreground" /> {property.area}m²</div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="flex flex-col gap-4">
              <h2 className="text-2xl font-semibold">Về bất động sản này</h2>
              <p className="text-lg text-muted-foreground leading-relaxed whitespace-pre-wrap">{property.description}</p>
            </div>

            {/* Neighborhood Insights */}
            <div className="double-bezel-outer bg-white dark:bg-black">
              <div className="double-bezel-inner p-8 bg-white dark:bg-[#111] flex flex-col gap-6">
                <h2 className="text-2xl font-semibold flex items-center gap-3">
                  <ChartLineUp size={28} className="text-primary" />
                  Tổng quan khu vực
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div className="flex flex-col gap-2 p-4 rounded-2xl bg-black/5 dark:bg-white/5">
                    <span className="text-sm text-muted-foreground font-medium">Điểm đi bộ (Walk Score)</span>
                    <span className="text-3xl font-semibold text-green-600 dark:text-green-400">{property.walkScore || 92}/100</span>
                    <span className="text-sm">Rất tiện lợi</span>
                  </div>
                  <div className="flex flex-col gap-2 p-4 rounded-2xl bg-black/5 dark:bg-white/5">
                    <span className="text-sm text-muted-foreground font-medium">Trung tâm hành chính</span>
                    <span className="text-3xl font-semibold">{property.adminDist || "10 phút"}</span>
                    <span className="text-sm">Đi xe máy</span>
                  </div>
                  <div className="flex flex-col gap-2 p-4 rounded-2xl bg-black/5 dark:bg-white/5">
                    <span className="text-sm text-muted-foreground font-medium">Biến động giá (1 năm)</span>
                    <span className="text-3xl font-semibold text-green-600 dark:text-green-400">{property.priceGrowth || "+12%"}</span>
                    <span className="text-sm">Khu vực đang hot</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Mortgage Calculator */}
            <div className="double-bezel-outer bg-white dark:bg-black">
              <div className="double-bezel-inner p-8 bg-white dark:bg-[#111] flex flex-col gap-6">
                <h2 className="text-2xl font-semibold flex items-center gap-3">
                  <Calculator size={28} className="text-primary" />
                  Ước tính khoản vay
                </h2>
                <div className="flex flex-col md:flex-row gap-8">
                  <div className="flex-1 flex flex-col gap-4">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Giá trị BĐS</label>
                      <input type="text" disabled value={formattedPrice} className="w-full mt-1 p-3 rounded-xl bg-black/5 dark:bg-white/5 font-medium outline-none cursor-not-allowed" />
                    </div>
                    <div>
                      <div className="flex justify-between">
                        <label className="text-sm font-medium text-muted-foreground">Trả trước ({downPaymentPercent}%)</label>
                        <span className="text-sm font-medium">{formattedDownPayment}</span>
                      </div>
                      <input 
                        type="range" 
                        min="0" max="100" step="5"
                        value={downPaymentPercent} 
                        onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
                        className="w-full mt-2 accent-primary" 
                      />
                    </div>
                    <div className="flex gap-4 mt-2">
                      <div className="flex-1">
                        <label className="text-sm font-medium text-muted-foreground">Lãi suất (%)</label>
                        <input 
                          type="number" 
                          step="0.1"
                          value={interestRate} 
                          onChange={(e) => setInterestRate(Number(e.target.value))}
                          className="w-full mt-1 p-3 rounded-xl bg-black/5 dark:bg-white/5 font-medium outline-none focus:ring-2 focus:ring-primary/50 transition-all" 
                        />
                      </div>
                      <div className="flex-1">
                        <label className="text-sm font-medium text-muted-foreground">Kỳ hạn (Năm)</label>
                        <input 
                          type="number" 
                          value={loanTermYears} 
                          onChange={(e) => setLoanTermYears(Number(e.target.value))}
                          className="w-full mt-1 p-3 rounded-xl bg-black/5 dark:bg-white/5 font-medium outline-none focus:ring-2 focus:ring-primary/50 transition-all" 
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex-1 bg-black text-white dark:bg-white dark:text-black rounded-2xl p-6 flex flex-col justify-center items-center text-center gap-2">
                    <span className="text-white/70 dark:text-black/70 font-medium">Thanh toán dự kiến</span>
                    <span className="text-4xl font-semibold">{formattedMonthlyPayment}</span>
                    <span className="text-sm text-white/70 dark:text-black/70">/ tháng</span>
                    <button className="mt-4 px-6 py-3 bg-white text-black dark:bg-black dark:text-white rounded-full font-medium text-sm hover:scale-105 transition-transform duration-300">
                      Tư vấn khoản vay
                    </button>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column (Sticky Sidebar) */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 double-bezel-outer bg-white dark:bg-black">
              <div className="double-bezel-inner p-6 bg-white dark:bg-[#111] flex flex-col gap-6">
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden shrink-0 flex items-center justify-center">
                      {selectedAgent?.avatar ? (
                        <img src={selectedAgent.avatar} alt="Agent" className="w-full h-full object-cover" />
                      ) : (
                        <span className="font-bold text-muted-foreground text-3xl">{selectedAgent?.name?.[0] || 'A'}</span>
                      )}
                    </div>
                    <div className="flex flex-col flex-1">
                      {agents && agents.length > 0 ? (
                        <div className="relative">
                          <button 
                            onClick={() => setIsAgentDropdownOpen(!isAgentDropdownOpen)}
                            className="flex items-center gap-2 font-semibold text-lg bg-transparent outline-none cursor-pointer hover:opacity-80 transition-opacity"
                          >
                            <span className="truncate max-w-[150px]">{selectedAgent?.name || selectedAgent?.email || "Chọn Môi giới"}</span>
                            <CaretDown size={16} weight="bold" className={`transition-transform duration-300 ${isAgentDropdownOpen ? 'rotate-180' : ''}`} />
                          </button>
                          
                          <AnimatePresence>
                            {isAgentDropdownOpen && (
                              <motion.div 
                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                transition={{ duration: 0.2 }}
                                className="absolute top-full left-0 mt-4 w-[280px] z-50 bg-white dark:bg-[#1a1a1a] border border-black/10 dark:border-white/10 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.1)] overflow-hidden"
                              >
                                <div className="p-2 flex flex-col gap-1 max-h-[300px] overflow-y-auto custom-scrollbar">
                                  {agents.map((agent: any) => (
                                    <button
                                      key={agent.id}
                                      onClick={() => {
                                        setSelectedAgent(agent);
                                        setIsAgentDropdownOpen(false);
                                      }}
                                      className={`flex items-center gap-3 p-3 rounded-xl transition-colors text-left w-full ${selectedAgent?.id === agent.id ? 'bg-primary/10 dark:bg-primary/20' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}
                                    >
                                      <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 border border-black/5 dark:border-white/5">
                                        <img src={agent.avatar || "https://i.pravatar.cc/150?img=68"} alt={agent.name} className="w-full h-full object-cover" />
                                      </div>
                                      <div className="flex flex-col overflow-hidden">
                                        <span className={`font-medium text-sm truncate ${selectedAgent?.id === agent.id ? 'text-primary' : ''}`}>
                                          {agent.name || agent.email}
                                        </span>
                                        <span className="text-xs text-muted-foreground truncate">Chuyên viên tư vấn</span>
                                      </div>
                                      {selectedAgent?.id === agent.id && (
                                        <CheckCircle size={18} weight="fill" className="text-primary ml-auto shrink-0" />
                                      )}
                                    </button>
                                  ))}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      ) : (
                        <span className="font-semibold text-lg">{selectedAgent?.name || "Môi giới Vanguard"}</span>
                      )}
                      <span className="text-sm text-muted-foreground mt-1">Chuyên gia BĐS Cao cấp</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-col gap-3">
                  <button 
                    onClick={handleCheckoutClick}
                    className="w-full py-4 rounded-full bg-primary text-primary-foreground font-medium hover:scale-[0.98] transition-transform duration-300"
                  >
                    Tiến hành Đặt cọc
                  </button>
                  <button 
                    onClick={handleBookAppointmentClick}
                    disabled={isBooking}
                    className="w-full py-4 rounded-full border border-black/10 dark:border-white/10 font-medium hover:bg-black/5 dark:hover:bg-white/5 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <Calendar size={20} />
                    {isBooking ? "Đang xử lý..." : "Đặt lịch xem nhà"}
                  </button>
                </div>
                
                <p className="text-xs text-center text-muted-foreground mt-2">
                  Giao dịch an toàn, bảo mật thông tin.
                </p>
              </div>
            </div>
          </div>

        </div>
      </main>

      <CheckoutModal 
        isOpen={isCheckoutOpen} 
        onClose={() => setIsCheckoutOpen(false)} 
        property={{ id: property.id, title: property.title, priceNum: property.price }}
        userEmail={session?.user?.email}
      />
    </>
  );
}
