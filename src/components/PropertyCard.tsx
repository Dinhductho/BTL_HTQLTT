"use client";

import { motion } from "framer-motion";
import { Bed, Bathtub, ArrowsOut, Heart } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";

export interface Property {
  id: number;
  title: string;
  location: string;
  price: string;
  beds: number;
  baths: number;
  area: string;
  image: string;
}

interface PropertyCardProps {
  property: Property;
  index: number;
}

export default function PropertyCard({ property, index }: PropertyCardProps) {
  const [isSaved, setIsSaved] = useState(false);

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, delay: index * 0.05, ease: [0.32, 0.72, 0, 1] }}
      className="group double-bezel-outer bg-white dark:bg-black w-full"
    >
      <div className="double-bezel-inner flex flex-col h-full bg-white dark:bg-[#0a0a0a]">
        <div className="relative w-full aspect-[4/3] overflow-hidden rounded-t-[calc(2rem-0.375rem)]">
          <Link href={`/property/${property.id}`}>
            <img 
              src={property.image} 
              alt={property.title} 
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
            />
          </Link>
          <button 
            onClick={() => setIsSaved(!isSaved)}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-black/40 transition-colors z-10"
          >
            <Heart size={20} weight={isSaved ? "fill" : "regular"} className={isSaved ? "text-red-500" : ""} />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-3 flex-1">
          <div className="flex flex-col gap-1">
            <h3 className="text-xl font-medium tracking-tight text-foreground truncate">
              <Link href={`/property/${property.id}`} className="hover:text-muted-foreground transition-colors">
                {property.title}
              </Link>
            </h3>
            <p className="text-sm text-muted-foreground truncate">{property.location}</p>
          </div>

          <div className="mt-auto pt-4 flex flex-col gap-4 border-t border-black/5 dark:border-white/5">
            <p className="text-2xl font-semibold text-foreground tracking-tight">{property.price}</p>
            <div className="flex items-center justify-between text-sm text-muted-foreground font-medium">
              <div className="flex items-center gap-1"><Bed size={16} /> {property.beds}</div>
              <div className="flex items-center gap-1"><Bathtub size={16} /> {property.baths}</div>
              <div className="flex items-center gap-1"><ArrowsOut size={16} /> {property.area}</div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
