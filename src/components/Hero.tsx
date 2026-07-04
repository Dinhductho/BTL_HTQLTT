"use client";

import { motion } from "framer-motion";
import { MagnifyingGlass, MapPin } from "@phosphor-icons/react";
import Link from "next/link";

export default function Hero() {
  return (
    <section className="relative min-h-[100dvh] w-full flex flex-col justify-end p-4 md:p-8">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/10 to-black/80 z-10" />
        <video 
          autoPlay 
          loop 
          muted 
          playsInline
          className="w-full h-full object-cover"
        >
          <source src="/images/hero_video.webm" type="video/webm" />
        </video>
      </div>

      <div className="relative z-20 w-full max-w-7xl mx-auto flex flex-col items-center text-center gap-12 pb-12 md:pb-24">
        {/* Massive Typography */}
        <motion.div 
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1, ease: [0.32, 0.72, 0, 1] }}
          className="max-w-4xl flex flex-col items-center"
        >
          <div className="mb-6 inline-flex items-center rounded-full px-3 py-1 text-[10px] uppercase tracking-[0.2em] font-medium bg-white/20 text-white backdrop-blur-md ring-1 ring-white/30">
            Nền tảng giao dịch cao cấp
          </div>
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-light tracking-tighter text-white leading-[1.1]">
            Không gian sống <br />
            <span className="font-semibold">nâng tầm vị thế.</span>
          </h1>
        </motion.div>

        {/* Floating CTA Button */}
        <motion.div 
          initial={{ y: 40, opacity: 0, filter: "blur(10px)" }}
          animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
          transition={{ duration: 1, delay: 0.2, ease: [0.32, 0.72, 0, 1] }}
          className="max-w-max"
        >
          <Link href="/search" className="group w-full md:w-auto bg-primary text-primary-foreground px-10 py-5 rounded-full font-medium flex items-center justify-center gap-3 hover:scale-[0.98] transition-all duration-500 text-lg shadow-2xl">
            <span>Khám phá ngay</span>
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center group-hover:translate-x-1 transition-transform duration-500">
              <MagnifyingGlass size={20} weight="bold" />
            </div>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
