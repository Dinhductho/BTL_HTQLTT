"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ShieldCheck, UploadSimple, Image as ImageIcon } from "@phosphor-icons/react";
import { getUserProfile, updateUserProfile } from "@/actions/profile"; // Let's create an updateKYC action or use updateProfile

import { submitKYC } from "@/actions/kyc";

export default function KYCPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  const [profile, setProfile] = useState<any>(null);
  const [frontImage, setFrontImage] = useState<string | null>(null);
  const [backImage, setBackImage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/login");
    } else if (status === "authenticated" && session?.user?.email) {
      getUserProfile(session.user.email).then((data) => {
        if (data) {
          setProfile(data);
          if (data.kycImages) {
            try {
              const imgs = JSON.parse(data.kycImages);
              setFrontImage(imgs[0]);
              setBackImage(imgs[1]);
            } catch (e) {}
          }
        }
      });
    }
  }, [status, session, router]);

  if (!profile) return <div className="text-white/50">Đang tải...</div>;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, side: 'front' | 'back') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (side === 'front') setFrontImage(reader.result as string);
        else setBackImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    if (!frontImage || !backImage) {
      alert("Vui lòng tải lên đầy đủ ảnh mặt trước và mặt sau CCCD.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await submitKYC(profile.email, JSON.stringify([frontImage, backImage]));
      if (res.success) {
        setProfile({ ...profile, kycStatus: "PENDING" });
        alert("Đã gửi yêu cầu xác minh. Vui lòng chờ Admin phê duyệt.");
      } else {
        alert(res.error || "Có lỗi xảy ra");
      }
    } catch (e) {
      alert("Có lỗi xảy ra khi gửi yêu cầu.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const statusColors = {
    UNVERIFIED: "text-white/60 bg-white/10 border-white/20",
    PENDING: "text-yellow-500 bg-yellow-500/10 border-yellow-500/20",
    VERIFIED: "text-green-500 bg-green-500/10 border-green-500/20",
    REJECTED: "text-red-500 bg-red-500/10 border-red-500/20"
  };

  const statusLabels = {
    UNVERIFIED: "Chưa xác minh",
    PENDING: "Đang chờ duyệt",
    VERIFIED: "Đã xác minh",
    REJECTED: "Bị từ chối"
  };

  const currentStatus = profile.kycStatus as keyof typeof statusLabels;

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <div className="bg-[#111] border border-white/10 rounded-2xl p-6 md:p-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-xl font-medium mb-1">Xác minh danh tính (KYC)</h2>
            <p className="text-sm text-white/50">Cung cấp hình ảnh CCCD/CMND để nhận huy hiệu "Đã xác thực" trên hệ thống.</p>
          </div>
          <span className={`px-3 py-1 text-xs font-medium border rounded-full ${statusColors[currentStatus] || statusColors.UNVERIFIED}`}>
            {statusLabels[currentStatus] || statusLabels.UNVERIFIED}
          </span>
        </div>

        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Front ID */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-white/80">Mặt trước CCCD</label>
              <div className="relative aspect-[1.6/1] border-2 border-dashed border-white/20 rounded-xl overflow-hidden hover:border-primary/50 transition-colors bg-black/20 flex flex-col items-center justify-center cursor-pointer group">
                {frontImage ? (
                  <img src={frontImage} alt="Mặt trước" className="w-full h-full object-cover" />
                ) : (
                  <>
                    <ImageIcon size={32} className="text-white/40 mb-2 group-hover:text-primary transition-colors" />
                    <span className="text-xs text-white/50">Nhấn để tải ảnh lên</span>
                  </>
                )}
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={(e) => handleImageUpload(e, 'front')} 
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  disabled={currentStatus === "PENDING" || currentStatus === "VERIFIED"}
                />
              </div>
            </div>

            {/* Back ID */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-white/80">Mặt sau CCCD</label>
              <div className="relative aspect-[1.6/1] border-2 border-dashed border-white/20 rounded-xl overflow-hidden hover:border-primary/50 transition-colors bg-black/20 flex flex-col items-center justify-center cursor-pointer group">
                {backImage ? (
                  <img src={backImage} alt="Mặt sau" className="w-full h-full object-cover" />
                ) : (
                  <>
                    <ImageIcon size={32} className="text-white/40 mb-2 group-hover:text-primary transition-colors" />
                    <span className="text-xs text-white/50">Nhấn để tải ảnh lên</span>
                  </>
                )}
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={(e) => handleImageUpload(e, 'back')} 
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  disabled={currentStatus === "PENDING" || currentStatus === "VERIFIED"}
                />
              </div>
            </div>
          </div>

          <div className="p-4 bg-white/5 border border-white/10 rounded-xl flex gap-4 items-start">
            <ShieldCheck size={24} className="text-primary shrink-0" />
            <p className="text-sm text-white/60 leading-relaxed">
              Vanguard Real Estate cam kết bảo mật tuyệt đối thông tin cá nhân của bạn. Hình ảnh CCCD chỉ được sử dụng cho mục đích xác minh danh tính và ngăn chặn gian lận.
            </p>
          </div>

          {(currentStatus === "UNVERIFIED" || currentStatus === "REJECTED") && (
            <button 
              onClick={handleSubmit}
              disabled={isSubmitting || !frontImage || !backImage}
              className="mt-2 py-3 bg-primary text-primary-foreground font-semibold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <UploadSimple size={20} />
              {isSubmitting ? "Đang gửi yêu cầu..." : "Gửi yêu cầu xác minh"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
