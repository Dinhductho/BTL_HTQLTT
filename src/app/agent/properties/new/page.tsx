"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { createProperty } from "@/actions/agent";
import { Plus, House, FloppyDisk, ImageSquare, MapPin, CheckCircle, Warning, ArrowLeft } from "@phosphor-icons/react";
import Link from "next/link";

export default function CreatePropertyPage() {
  const { data: session } = useSession();
  const router = useRouter();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    area: "",
    beds: "1",
    baths: "1",
    location: "",
    imageLinks: "" // we will split by newline
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session?.user?.email) return;

    // Validate
    const price = parseFloat(formData.price);
    const area = parseFloat(formData.area);
    const beds = parseInt(formData.beds);
    const baths = parseInt(formData.baths);

    if (isNaN(price) || isNaN(area)) {
      setStatusMsg({ type: 'error', text: "Giá bán và diện tích phải là số hợp lệ" });
      return;
    }

    const images = formData.imageLinks
      .split('\n')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    if (images.length === 0) {
      setStatusMsg({ type: 'error', text: "Vui lòng cung cấp ít nhất một đường dẫn hình ảnh" });
      return;
    }

    setIsSubmitting(true);
    setStatusMsg(null);

    const res = await createProperty(session.user.email, {
      title: formData.title,
      description: formData.description,
      price,
      area,
      beds,
      baths,
      location: formData.location,
      images
    });

    if (res.success) {
      setStatusMsg({ type: 'success', text: "Đăng tin thành công! Đang chờ Admin duyệt." });
      setTimeout(() => {
        router.push("/agent/properties");
      }, 2000);
    } else {
      setStatusMsg({ type: 'error', text: res.error || "Có lỗi xảy ra khi tạo tin đăng" });
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <Link href="/agent/properties" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground mb-4 transition-colors">
          <ArrowLeft size={16} /> Quay lại danh sách
        </Link>
        <h2 className="text-3xl font-light tracking-tight mb-2">Đăng Tin Bất Động Sản Mới</h2>
        <p className="text-muted-foreground">Điền đầy đủ thông tin để tạo BĐS mới. Tin đăng sẽ được duyệt bởi Admin trước khi hiển thị cho khách hàng.</p>
      </div>

      {statusMsg && (
        <div className={`p-4 rounded-xl border flex items-center gap-3 font-medium ${
          statusMsg.type === 'success' 
            ? 'bg-green-500/10 border-green-500/20 text-green-600 dark:text-green-400' 
            : 'bg-red-500/10 border-red-500/20 text-red-600 dark:text-red-400'
        }`}>
          {statusMsg.type === 'success' ? <CheckCircle size={20} weight="fill" /> : <Warning size={20} weight="fill" />}
          {statusMsg.text}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-8">
        
        {/* Basic Info */}
        <div className="double-bezel-outer bg-white dark:bg-black/20">
          <div className="double-bezel-inner p-8 bg-white dark:bg-[#111] flex flex-col gap-6">
            <div className="flex items-center gap-3 border-b border-black/5 dark:border-white/5 pb-4">
              <House size={24} className="text-primary" />
              <h3 className="text-xl font-medium">Thông tin Cơ bản</h3>
            </div>
            
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-muted-foreground">Tiêu đề tin đăng <span className="text-red-500">*</span></label>
              <input 
                required
                type="text" 
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                placeholder="VD: Bán biệt thự song lập tại Vinhomes Central Park"
                className="w-full p-4 rounded-xl bg-black/5 dark:bg-white/5 font-medium outline-none focus:ring-2 focus:ring-primary/50 transition-all border border-transparent focus:border-primary/20"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-muted-foreground">Mô tả chi tiết <span className="text-red-500">*</span></label>
              <textarea 
                required
                rows={5}
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Mô tả cụ thể về tiện ích, pháp lý, nội thất..."
                className="w-full p-4 rounded-xl bg-black/5 dark:bg-white/5 font-medium outline-none focus:ring-2 focus:ring-primary/50 transition-all border border-transparent focus:border-primary/20 resize-none"
              />
            </div>
          </div>
        </div>

        {/* Specs */}
        <div className="double-bezel-outer bg-white dark:bg-black/20">
          <div className="double-bezel-inner p-8 bg-white dark:bg-[#111] flex flex-col gap-6">
            <div className="flex items-center gap-3 border-b border-black/5 dark:border-white/5 pb-4">
              <MapPin size={24} className="text-primary" />
              <h3 className="text-xl font-medium">Đặc điểm & Vị trí</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-muted-foreground">Giá bán (VNĐ) <span className="text-red-500">*</span></label>
                <input 
                  required
                  type="number" 
                  min="0"
                  value={formData.price}
                  onChange={(e) => setFormData({...formData, price: e.target.value})}
                  placeholder="VD: 5000000000"
                  className="w-full p-4 rounded-xl bg-black/5 dark:bg-white/5 font-medium outline-none focus:ring-2 focus:ring-primary/50 transition-all border border-transparent focus:border-primary/20"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-muted-foreground">Diện tích (m²) <span className="text-red-500">*</span></label>
                <input 
                  required
                  type="number" 
                  min="0"
                  value={formData.area}
                  onChange={(e) => setFormData({...formData, area: e.target.value})}
                  placeholder="VD: 120"
                  className="w-full p-4 rounded-xl bg-black/5 dark:bg-white/5 font-medium outline-none focus:ring-2 focus:ring-primary/50 transition-all border border-transparent focus:border-primary/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-muted-foreground">Số phòng ngủ</label>
                <input 
                  required
                  type="number" 
                  min="0"
                  value={formData.beds}
                  onChange={(e) => setFormData({...formData, beds: e.target.value})}
                  className="w-full p-4 rounded-xl bg-black/5 dark:bg-white/5 font-medium outline-none focus:ring-2 focus:ring-primary/50 transition-all border border-transparent focus:border-primary/20"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-muted-foreground">Số phòng tắm</label>
                <input 
                  required
                  type="number" 
                  min="0"
                  value={formData.baths}
                  onChange={(e) => setFormData({...formData, baths: e.target.value})}
                  className="w-full p-4 rounded-xl bg-black/5 dark:bg-white/5 font-medium outline-none focus:ring-2 focus:ring-primary/50 transition-all border border-transparent focus:border-primary/20"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-muted-foreground">Địa chỉ Bất động sản <span className="text-red-500">*</span></label>
              <input 
                required
                type="text" 
                value={formData.location}
                onChange={(e) => setFormData({...formData, location: e.target.value})}
                placeholder="VD: 208 Nguyễn Hữu Cảnh, P. 22, Q. Bình Thạnh, TP. HCM"
                className="w-full p-4 rounded-xl bg-black/5 dark:bg-white/5 font-medium outline-none focus:ring-2 focus:ring-primary/50 transition-all border border-transparent focus:border-primary/20"
              />
            </div>
          </div>
        </div>

        {/* Images */}
        <div className="double-bezel-outer bg-white dark:bg-black/20">
          <div className="double-bezel-inner p-8 bg-white dark:bg-[#111] flex flex-col gap-6">
            <div className="flex items-center gap-3 border-b border-black/5 dark:border-white/5 pb-4">
              <ImageSquare size={24} className="text-primary" />
              <h3 className="text-xl font-medium">Hình ảnh Bất động sản</h3>
            </div>
            
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-muted-foreground">Các đường dẫn hình ảnh (URL) <span className="text-red-500">*</span></label>
              <p className="text-xs text-muted-foreground mb-2">Dán link ảnh trực tiếp từ bất kỳ website nào. <strong>Mỗi link một dòng.</strong> Hình ảnh đầu tiên sẽ được chọn làm ảnh đại diện (Thumbnail).</p>
              <textarea 
                required
                rows={6}
                value={formData.imageLinks}
                onChange={(e) => setFormData({...formData, imageLinks: e.target.value})}
                placeholder="https://example.com/image1.jpg&#10;https://example.com/image2.jpg"
                className="w-full p-4 rounded-xl bg-black/5 dark:bg-white/5 font-medium outline-none focus:ring-2 focus:ring-primary/50 transition-all border border-transparent focus:border-primary/20 whitespace-pre-wrap font-mono text-sm"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4 pb-12">
          <button 
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-2 px-8 py-4 rounded-full bg-primary text-primary-foreground font-medium text-lg hover:scale-[0.98] transition-transform shadow-xl shadow-primary/20 disabled:opacity-50 disabled:hover:scale-100"
          >
            {isSubmitting ? (
              <div className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <FloppyDisk size={24} weight="bold" />
            )}
            Lưu và Gửi phê duyệt
          </button>
        </div>
      </form>
    </div>
  );
}
