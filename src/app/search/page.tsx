"use client";

import Navbar from "@/components/Navbar";
import PropertyCard, { Property } from "@/components/PropertyCard";
import { Faders, MagnifyingGlass, MapPinLine } from "@phosphor-icons/react";
import { useState, useEffect } from "react";
import { searchProperties } from "@/actions/property";
import dynamic from 'next/dynamic';

const InteractiveMap = dynamic(() => import('@/components/InteractiveMap'), { 
  ssr: false, 
  loading: () => (
    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
      <div className="bg-black/60 backdrop-blur-md text-white px-6 py-3 rounded-full font-medium tracking-wide">
        Bản đồ đang tải...
      </div>
    </div>
  ) 
});

const FILTERS = ['Tất cả', 'Căn hộ', 'Biệt thự', 'Nhà phố', 'Dưới 10 tỷ', 'Hồ bơi'];

export default function SearchPage() {
  const [keyword, setKeyword] = useState("");
  const [activeFilter, setActiveFilter] = useState("Tất cả");
  const [sortOption, setSortOption] = useState("Mới nhất");
  const [selectedLocation, setSelectedLocation] = useState<{lat: number, lng: number} | null>(null);
  
  const [properties, setProperties] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchProperties = async () => {
      setIsLoading(true);
      const data = await searchProperties({
        keyword,
        typeFilter: activeFilter,
        priceSort: sortOption,
        lat: selectedLocation?.lat,
        lng: selectedLocation?.lng
      });
      setProperties(data as any);
      setIsLoading(false);
    };

    // Debounce the search input
    const timeoutId = setTimeout(() => {
      fetchProperties();
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [keyword, activeFilter, sortOption, selectedLocation]);

  const handleLocationSelect = (lat: number, lng: number) => {
    setSelectedLocation({ lat, lng });
    // Reset keyword since we are searching by location now
    setKeyword("");
  };

  const clearLocation = () => {
    setSelectedLocation(null);
  };

  return (
    <>
      <Navbar />
      <main className="flex min-h-screen pt-24 bg-background">
        {/* Left Side: Search & List */}
        <div className="w-full lg:w-1/2 flex flex-col p-6 lg:p-12 gap-8 overflow-y-auto">
          {/* Header & Filter Bar */}
          <div className="flex flex-col gap-6">
            <h1 className="text-4xl font-light tracking-tight">
              Tìm kiếm <span className="font-medium text-muted-foreground">không gian sống</span>
            </h1>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 double-bezel-outer bg-white dark:bg-black/20">
                <div className="double-bezel-inner flex items-center px-4 py-3 bg-white dark:bg-[#111]">
                  <MagnifyingGlass size={20} className="text-muted-foreground mr-3" />
                  <input 
                    type="text" 
                    placeholder="Quận 1, Thủ Thiêm..." 
                    className="w-full bg-transparent outline-none text-sm font-medium"
                    value={keyword}
                    onChange={(e) => {
                      setKeyword(e.target.value);
                      if (e.target.value && selectedLocation) {
                        setSelectedLocation(null); // Clear location if user types keyword
                      }
                    }}
                  />
                </div>
              </div>
              <button className="double-bezel-outer bg-white dark:bg-black/20 group">
                <div className="double-bezel-inner px-6 py-3 bg-white dark:bg-[#111] flex items-center gap-2 font-medium transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Faders size={20} />
                  <span>Bộ lọc</span>
                </div>
              </button>
            </div>

            {/* Quick Filters */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {FILTERS.map((filter) => (
                <button 
                  key={filter} 
                  onClick={() => setActiveFilter(filter)}
                  className={`whitespace-nowrap px-4 py-2 rounded-full border text-sm font-medium transition-colors ${
                    activeFilter === filter 
                      ? "bg-primary text-primary-foreground border-primary" 
                      : "border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 text-foreground"
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>

            {selectedLocation && (
              <div className="flex items-center justify-between p-3 rounded-xl bg-primary/10 border border-primary/20">
                <div className="flex items-center gap-2 text-primary font-medium text-sm">
                  <MapPinLine size={20} />
                  <span>Đang tìm nhà quanh vị trí bạn chọn trên bản đồ</span>
                </div>
                <button onClick={clearLocation} className="text-xs font-semibold hover:underline">Xoá bộ lọc vị trí</button>
              </div>
            )}
          </div>

          {/* Results Info */}
          <div className="flex items-center justify-between border-b border-black/5 dark:border-white/10 pb-4">
            <span className="text-sm text-muted-foreground font-medium">
              {isLoading ? "Đang tải..." : `${properties.length} bất động sản phù hợp`}
            </span>
            <select 
              className="text-sm font-medium bg-transparent outline-none cursor-pointer"
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
            >
              <option>Mới nhất</option>
              <option>Giá: Thấp đến cao</option>
              <option>Giá: Cao xuống thấp</option>
            </select>
          </div>

          {/* Property Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-20">
            {isLoading ? (
              <div className="col-span-1 md:col-span-2 py-20 text-center text-muted-foreground">Đang tìm kiếm...</div>
            ) : properties.length === 0 ? (
              <div className="col-span-1 md:col-span-2 py-20 text-center text-muted-foreground">Không tìm thấy bất động sản nào phù hợp.</div>
            ) : (
              properties.map((property, idx) => (
                <PropertyCard key={property.id} property={property} index={idx} />
              ))
            )}
          </div>
        </div>

        {/* Right Side: Map View (Sticky) */}
        <div className="hidden lg:block lg:w-1/2 h-[calc(100vh-6rem)] sticky top-24 p-6 pl-0">
          <div className="w-full h-full double-bezel-outer p-2">
            <div className="double-bezel-inner w-full h-full relative rounded-[calc(2rem-0.375rem)] bg-zinc-200 dark:bg-[#111]">
              <InteractiveMap 
                properties={properties as any} 
                onLocationSelect={handleLocationSelect}
                selectedLocation={selectedLocation}
              />
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
