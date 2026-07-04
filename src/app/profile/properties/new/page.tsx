"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { createProperty } from "@/actions/properties";
import { UploadSimple, HouseLine, MapPin, CurrencyDollar, Image as ImageIcon } from "@phosphor-icons/react";

export default function NewPropertyPage() {
  const { data: session } = useSession();
  const router = useRouter();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    area: "",
    beds: "",
    baths: "",
    location: "",
    walkScore: "90",
    adminDist: "10 phút",
    priceGrowth: "+5%",
  });
  const [images, setImages] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    // Convert up to 4 images to Base64
    const newImages: string[] = [];
    Array.from(files).slice(0, 4).forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        newImages.push(reader.result as string);
        if (newImages.length === Math.min(files.length, 4)) {
          setImages([...images, ...newImages].slice(0, 4));
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session?.user?.email) return;

    if (images.length === 0) {
      alert("Vui lòng tải lên ít nhất 1 hình ảnh.");
      return;
    }

    setIsSubmitting(true);
    const res = await createProperty({ ...formData, images }, session.user.email);
    setIsSubmitting(false);

    if (res.success) {
      alert("Đăng tin thành công! BĐS đang chờ duyệt.");
      router.push("/profile/properties");
    } else {
      alert(res.error || "Có lỗi xảy ra");
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <div className="bg-[#111] border border-white/10 rounded-2xl p-6 md:p-8">
        <h2 className="text-xl font-medium mb-2">Đăng tin Bất động sản mới</h2>
        <p className="text-white/50 text-sm mb-8">Điền thông tin chi tiết để thu hút nhiều khách hàng tiềm năng hơn.</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-8">
          
          {/* Group 1: Basic Info */}
          <div className="flex flex-col gap-4">
            <h3 className="text-lg font-medium border-b border-white/10 pb-2">Thông tin cơ bản</h3>
            
            <div className="flex flex-col gap-2">
              <label className="text-sm text-white/80 font-medium">Tiêu đề tin đăng</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/40">
                  <HouseLine size={20} />
                </div>
                <input 
                  type="text" name="title" required
                  value={formData.title} onChange={handleChange}
                  placeholder="Ví dụ: Căn hộ cao cấp 3PN tại trung tâm Quận 1"
                  className="w-full bg-transparent border border-white/20 rounded-xl py-3 pl-11 pr-4 text-white focus:outline-none focus:border-primary transition-colors"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm text-white/80 font-medium">Mô tả chi tiết</label>
              <textarea 
                name="description" required rows={5}
                value={formData.description} onChange={handleChange}
                placeholder="Nhập mô tả chi tiết về tiện ích, view, nội thất..."
                className="w-full bg-transparent border border-white/20 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-primary transition-colors"
              />
            </div>
          </div>

          {/* Group 2: Specs & Pricing */}
          <div className="flex flex-col gap-4">
            <h3 className="text-lg font-medium border-b border-white/10 pb-2">Thông số & Mức giá</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-sm text-white/80 font-medium">Mức giá (VNĐ)</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/40">
                    <CurrencyDollar size={20} />
                  </div>
                  <input 
                    type="number" name="price" required
                    value={formData.price} onChange={handleChange}
                    placeholder="Ví dụ: 3500000000"
                    className="w-full bg-transparent border border-white/20 rounded-xl py-3 pl-11 pr-4 text-white focus:outline-none focus:border-primary transition-colors"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm text-white/80 font-medium">Diện tích (m²)</label>
                <input 
                  type="number" name="area" required step="0.1"
                  value={formData.area} onChange={handleChange}
                  placeholder="Ví dụ: 75.5"
                  className="w-full bg-transparent border border-white/20 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-primary transition-colors"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm text-white/80 font-medium">Số phòng ngủ</label>
                <input 
                  type="number" name="beds" required
                  value={formData.beds} onChange={handleChange}
                  placeholder="Ví dụ: 3"
                  className="w-full bg-transparent border border-white/20 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-primary transition-colors"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm text-white/80 font-medium">Số phòng tắm</label>
                <input 
                  type="number" name="baths" required
                  value={formData.baths} onChange={handleChange}
                  placeholder="Ví dụ: 2"
                  className="w-full bg-transparent border border-white/20 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-primary transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Group 3: Location */}
          <div className="flex flex-col gap-4">
            <h3 className="text-lg font-medium border-b border-white/10 pb-2">Vị trí & Lợi thế</h3>
            
            <div className="flex flex-col gap-2">
              <label className="text-sm text-white/80 font-medium">Địa chỉ cụ thể</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/40">
                  <MapPin size={20} />
                </div>
                <input 
                  type="text" name="location" required
                  value={formData.location} onChange={handleChange}
                  placeholder="Ví dụ: 123 Nguyễn Huệ, Quận 1, TP.HCM"
                  className="w-full bg-transparent border border-white/20 rounded-xl py-3 pl-11 pr-4 text-white focus:outline-none focus:border-primary transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Group 4: Images */}
          <div className="flex flex-col gap-4">
            <h3 className="text-lg font-medium border-b border-white/10 pb-2">Hình ảnh (Tối đa 4 ảnh)</h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {images.map((img, idx) => (
                <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-white/20">
                  <img src={img} alt={`Preview ${idx}`} className="w-full h-full object-cover" />
                </div>
              ))}
              
              {images.length < 4 && (
                <label className="aspect-square border-2 border-dashed border-white/20 hover:border-primary/50 transition-colors rounded-xl flex flex-col items-center justify-center cursor-pointer bg-white/5">
                  <ImageIcon size={32} className="text-white/40 mb-2" />
                  <span className="text-xs text-white/50">Tải ảnh lên</span>
                  <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              )}
            </div>
          </div>

          <button 
            type="submit" disabled={isSubmitting}
            className="mt-4 w-full md:w-auto self-end px-8 py-4 bg-primary text-primary-foreground font-semibold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-2"
          >
            <UploadSimple size={20} />
            {isSubmitting ? "Đang xử lý..." : "Đăng tin & Chờ duyệt"}
          </button>
        </form>
      </div>
    </div>
  );
}
