"use client";

import React from "react";
import Link from "next/link";
import { CarpetProduct } from "@/lib/tajmahal_data";

interface CarpetCardProps {
  product: CarpetProduct;
  nameOnly?: boolean;
  slim?: boolean;
  centered?: boolean;
}

export function CarpetCard({
  product,
  nameOnly = false,
  slim = false,
  centered = false,
}: CarpetCardProps) {
  const displayName = product.title.toUpperCase();
  const displaySize = product.size.toUpperCase();
  const displayColl = product.collection_name.toUpperCase();
  const displayColor = product.color.toUpperCase();

  return (
    <div
      className={`group bg-white flex flex-col transition-all duration-300 relative ${
        centered ? "text-center" : "text-left"
      } ${slim ? "w-[88%] sm:w-[86%] mx-auto" : "w-full"}`}
    >
      {/* Carpet Image Frame */}
      <div className="relative aspect-[2/3] w-full bg-[#F5F5F5] overflow-hidden mb-3 border border-zinc-100 group-hover:border-zinc-300 transition-colors">
        <Link href={`/shop/${product.id}`} className="block w-full h-full">
          <img
            src={product.image_url}
            alt={product.title}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
            loading="lazy"
          />
        </Link>
      </div>

      {/* Typography */}
      <div className="space-y-1.5 pt-1">
        <Link href={`/shop/${product.id}`} className="block group/title">
          <h3 className="text-[12.5px] sm:text-xs font-normal uppercase tracking-[0.11em] sm:tracking-[0.13em] text-[#1C1C1C] group-hover/title:text-zinc-500 transition-colors line-clamp-2 leading-relaxed">
            {nameOnly
              ? displayName
              : `${displayName} | ${displaySize} | ${displayColl} | ${displayColor}`}
          </h3>
        </Link>
      </div>
    </div>
  );
}
