"use client";

import React, { useState } from "react";
import Link from "next/link";

interface Look {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  tag: string;
  image: string;
  season: string;
}

const EDITORIAL_LOOKS: Look[] = [
  {
    id: "look-1",
    number: "01",
    title: "THE NEW COLLECTION",
    subtitle: "Discover the art of modern fashion.",
    tag: "Architectural Drape",
    image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=85",
    season: "Spring / Summer 2026",
  },
  {
    id: "look-2",
    number: "02",
    title: "MONOCHROME ESSENCE",
    subtitle: "Precision tailoring in pure obsidian & ivory.",
    tag: "Minimalist Cut",
    image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=85",
    season: "Capsule Lookbook",
  },
  {
    id: "look-3",
    number: "03",
    title: "MODERN SILHOUETTES",
    subtitle: "Fluid proportions meet structural elegance.",
    tag: "Atelier Haute",
    image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=85",
    season: "Couture Edition",
  },
  {
    id: "look-4",
    number: "04",
    title: "MILANO RUNWAY ATELIER",
    subtitle: "Architectural symmetry meets luxury tailoring.",
    tag: "Milano Fashion",
    image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=85",
    season: "Milano Fall/Winter",
  },
];

interface EditorialShowcaseProps {
  className?: string;
}

export const EditorialShowcase: React.FC<EditorialShowcaseProps> = ({ className = "" }) => {
  const [activeLookIndex, setActiveLookIndex] = useState(0);
  const look = EDITORIAL_LOOKS[activeLookIndex];

  return (
    <div
      className={`relative w-full rounded-[16px] bg-[#FFFFFF] border border-[#DADADE] shadow-[0px_20px_50px_-24px_rgba(26,26,26,0.18)] overflow-hidden group select-none ${className}`}
    >
      {/* Editorial Header Bar */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-[#DADADE] bg-[#F4F4F2]">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#1A1A1A]" />
          <span className="font-exo2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#1A1A1A]">
            {look.season}
          </span>
        </div>
        <div className="font-exo2 text-[10px] tracking-[0.18em] text-[#64646E] uppercase hidden sm:block">
          PARIS · MILAN · TOKYO
        </div>
      </div>

      {/* Main Luxury Fashion Visual Container */}
      <div className="relative w-full h-[480px] sm:h-[520px] overflow-hidden bg-[#EEF0ED]">
        {/* Background Editorial Photography */}
        <img
          key={look.id}
          src={look.image}
          alt={look.title}
          onError={(e) => {
            const target = e.currentTarget;
            if (target.src !== "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=85") {
              target.src = "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=85";
            }
          }}
          className="w-full h-full object-cover object-top transition-all duration-700 ease-out group-hover:scale-[1.03] filter brightness-[0.98] contrast-[1.02]"
        />

        {/* Subtle Luxury Gradient Scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1A]/90 via-[#1A1A1A]/30 to-transparent pointer-events-none" />

        {/* Floating Look Number Badge (Top Right) */}
        <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5 px-3 py-1 rounded-[6px] bg-[#FFFFFF]/90 backdrop-blur-md border border-[#DADADE] shadow-sm">
          <span className="font-exo2 text-[10px] font-semibold uppercase tracking-wider text-[#1A1A1A]">
            LOOK N° {look.number}
          </span>
          <span className="text-[#64646E] text-[10px]">•</span>
          <span className="font-onest text-[10px] text-[#527475] font-medium">
            {look.tag}
          </span>
        </div>

        {/* Interactive Look Switcher Dots (Top Left) */}
        <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 bg-[#1A1A1A]/60 backdrop-blur-md px-2.5 py-1.5 rounded-[6px] border border-white/10">
          {EDITORIAL_LOOKS.map((item, idx) => (
            <button
              key={item.id}
              onClick={() => setActiveLookIndex(idx)}
              className={`h-1.5 transition-all duration-300 rounded-full cursor-pointer ${
                activeLookIndex === idx
                  ? "w-5 bg-[#FFFFFF]"
                  : "w-1.5 bg-[#FFFFFF]/40 hover:bg-[#FFFFFF]/70"
              }`}
              title={`Switch to ${item.title}`}
              aria-label={`Look ${idx + 1}`}
            />
          ))}
        </div>

        {/* Luxury Campaign Typography & Call-To-Action (Bottom) */}
        <div className="absolute bottom-0 inset-x-0 p-6 sm:p-7 z-10 space-y-3">
          <div className="space-y-1">
            <span className="font-exo2 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#E4E0D5] block">
              HAUTE COUTURE CAMPAIGN
            </span>
            <h2 className="font-prata text-2xl sm:text-3xl lg:text-4xl font-normal tracking-[0.04em] text-[#FFFFFF] leading-tight drop-shadow-sm">
              {look.title}
            </h2>
            <p className="font-onest text-xs sm:text-sm text-[#F0F1EF] tracking-wide font-light">
              {look.subtitle}
            </p>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              href="/app"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[6px] bg-[#FFFFFF] hover:bg-[#E4E0D5] text-[#1A1A1A] font-onest text-xs font-semibold uppercase tracking-[0.15em] transition-all duration-200 shadow-md group/btn"
            >
              <span>EXPLORE COLLECTION</span>
              <span className="transform group-hover/btn:translate-x-1 transition-transform">→</span>
            </Link>

            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center px-4 py-2.5 rounded-[6px] bg-[#1A1A1A]/50 hover:bg-[#1A1A1A]/80 backdrop-blur-md border border-white/20 text-[#FFFFFF] font-onest text-xs font-medium tracking-[0.1em] transition-colors"
            >
              Smart Closet View
            </Link>
          </div>
        </div>
      </div>

      {/* Editorial Footer Details */}
      <div className="flex items-center justify-between px-5 py-3 border-t border-[#DADADE] bg-[#FFFFFF] text-xs font-onest">
        <span className="text-[#64646E] text-[11px]">
          Curated Atelier Silhouette Selection
        </span>
        <Link
          href="/app"
          className="text-[#1A1A1A] hover:text-[#527475] font-medium text-[11px] tracking-wide flex items-center gap-1 transition-colors"
        >
          <span>View Lookbook</span>
          <span>↗</span>
        </Link>
      </div>
    </div>
  );
};

export default EditorialShowcase;
