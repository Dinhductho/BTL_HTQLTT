"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { getFavoriteProperties } from "@/actions/favorites";
import Link from "next/link";
import { Heart, MapPin, Bed, Bathtub, ArrowsOut } from "@phosphor-icons/react";

export default function FavoritesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/login");
    } else if (status === "authenticated" && session?.user?.email) {
      getFavoriteProperties(session.user.email).then((data) => {
        setProperties(data);
        setLoading(false);
      });
    }
  }, [status, session, router]);

  if (loading) return <div className="text-white/50">Đang tải danh sách yêu thích...</div>;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-medium">Bất động sản Yêu thích</h2>
        <span className="px-3 py-1 bg-white/10 rounded-full text-sm">{properties.length} mục</span>
      </div>

      {properties.length === 0 ? (
        <div className="p-12 border border-white/10 border-dashed rounded-3xl flex flex-col items-center justify-center text-center bg-[#111]">
          <Heart size={48} className="text-white/20 mb-4" />
          <h3 className="text-lg font-medium mb-2">Chưa có Bất động sản nào</h3>
          <p className="text-white/50 mb-6">Bạn chưa lưu bất kỳ bất động sản nào vào danh sách yêu thích.</p>
          <Link href="/search" className="px-6 py-3 bg-white text-black rounded-full font-medium hover:opacity-90">
            Khám phá ngay
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {properties.map((property) => (
            <Link key={property.id} href={`/property/${property.id}`} className="group block">
              <div className="bg-[#111] border border-white/10 rounded-2xl overflow-hidden hover:border-white/30 transition-colors h-full flex flex-col">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img 
                    src={property.images?.[0]?.url || "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80"} 
                    alt={property.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 right-4 w-10 h-10 bg-black/50 backdrop-blur-md rounded-full flex items-center justify-center text-red-500">
                    <Heart size={20} weight="fill" />
                  </div>
                  <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-medium border border-white/10">
                    {property.status === "PENDING" ? "Đang mở bán" : property.status}
                  </div>
                </div>
                <div className="p-5 flex flex-col flex-1 gap-4">
                  <div>
                    <h3 className="font-semibold text-lg line-clamp-1 mb-1">{property.title}</h3>
                    <div className="flex items-center gap-1 text-sm text-white/60">
                      <MapPin size={16} />
                      <span className="line-clamp-1">{property.location}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm text-white/70 py-4 border-y border-white/5">
                    <div className="flex items-center gap-1"><Bed size={18} /> {property.beds}</div>
                    <div className="flex items-center gap-1"><Bathtub size={18} /> {property.baths}</div>
                    <div className="flex items-center gap-1"><ArrowsOut size={18} /> {property.area}m²</div>
                  </div>

                  <div className="mt-auto pt-2 flex items-center justify-between">
                    <span className="text-xl font-bold text-white">{(property.price / 1000000000).toFixed(1)} Tỷ</span>
                    <button className="text-sm font-medium hover:underline text-white/80">Xem chi tiết</button>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
