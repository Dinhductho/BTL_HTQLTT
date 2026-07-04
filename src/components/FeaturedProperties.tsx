"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Bed, Bathtub, ArrowsOut } from "@phosphor-icons/react";

const properties = [
  {
    id: 1,
    title: "The Vertex Penthouse",
    location: "Quận 1, TP. Hồ Chí Minh",
    price: "45.000.000.000 ₫",
    beds: 4,
    baths: 4,
    area: "350m²",
    image: "/images/bento_2.png",
    span: "md:col-span-8 md:row-span-2",
  },
  {
    id: 2,
    title: "Serenity Sky Villa",
    location: "Quận 3, TP. Hồ Chí Minh",
    price: "28.500.000.000 ₫",
    beds: 3,
    baths: 3,
    area: "185m²",
    image: "/images/bento_1.png",
    span: "md:col-span-4",
  },
  {
    id: 3,
    title: "Empire City Signature",
    location: "Thủ Thiêm, TP. Thủ Đức",
    price: "18.200.000.000 ₫",
    beds: 2,
    baths: 2,
    area: "110m²",
    image: "/images/bento_3.png",
    span: "md:col-span-4",
  }
];

export default function FeaturedProperties() {
  return (
    <section className="w-full max-w-7xl mx-auto px-4 py-24 md:py-40">
      <div className="flex flex-col gap-12">
        <div className="flex flex-col gap-4">
          <div className="inline-flex w-max items-center rounded-full px-3 py-1 text-[10px] uppercase tracking-[0.2em] font-medium bg-black/5 dark:bg-white/10 text-foreground">
            Bộ sưu tập giới hạn
          </div>
          <h2 className="text-4xl md:text-6xl font-light tracking-tight">
            Kiệt tác không gian, <br />
            <span className="font-medium text-muted-foreground">dành riêng cho bạn.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {properties.map((prop, index) => (
            <motion.div
              key={prop.id}
              initial={{ y: 40, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, delay: index * 0.1, ease: [0.32, 0.72, 0, 1] }}
              className={`group relative double-bezel-outer cursor-pointer ${prop.span} h-[400px] md:h-auto overflow-hidden`}
            >
              <div className="double-bezel-inner h-full w-full relative overflow-hidden">
                <img 
                  src={prop.image} 
                  alt={prop.title} 
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                
                <div className="absolute bottom-0 left-0 w-full p-6 md:p-8 flex flex-col gap-4">
                  <div className="flex justify-between items-end">
                    <div className="flex flex-col gap-1 text-white">
                      <h3 className="text-2xl font-medium tracking-tight">{prop.title}</h3>
                      <p className="text-sm text-white/70">{prop.location}</p>
                    </div>
                    
                    <button className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white group-hover:bg-white group-hover:text-black transition-colors duration-500">
                      <ArrowUpRight size={24} weight="light" className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-500" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/20 pt-4 text-white">
                    <p className="text-xl font-semibold">{prop.price}</p>
                    <div className="flex items-center gap-4 text-sm text-white/80">
                      <div className="flex items-center gap-1"><Bed size={16} /> {prop.beds}</div>
                      <div className="flex items-center gap-1"><Bathtub size={16} /> {prop.baths}</div>
                      <div className="flex items-center gap-1"><ArrowsOut size={16} /> {prop.area}</div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
