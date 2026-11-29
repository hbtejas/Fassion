"use client";

import React from "react";
import Link from "next/link";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
  href?: string;
}

export const Logo: React.FC<LogoProps> = ({
  size = "md",
  showWordmark = true,
  className = "",
  href = "/",
}) => {
  const dimensions = {
    sm: { box: "w-7 h-7", text: "text-base", badge: "text-[9px] px-1.5 py-0.2" },
    md: { box: "w-8 h-8", text: "text-lg", badge: "text-[10px] px-2 py-0.5" },
    lg: { box: "w-11 h-11", text: "text-2xl", badge: "text-xs px-2.5 py-0.5" },
  }[size];

  const content = (
    <div className={`inline-flex items-center gap-2.5 group cursor-pointer select-none ${className}`}>
      {/* Precision Fashion Pro Vector Mark */}
      <div
        className={`relative ${dimensions.box} rounded-[7px] bg-[#1A1A1A] flex items-center justify-center shadow-[0px_2px_8px_-2px_rgba(26,26,26,0.3),0px_1px_0px_0px_rgba(255,255,255,0.15)_inset] group-hover:bg-[#44464A] transition-all duration-200 flex-shrink-0`}
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-[78%] h-[78%]"
        >
          {/* Subtle geometric grid line */}
          <path
            d="M6 18H30"
            stroke="#527475"
            strokeWidth="0.75"
            strokeDasharray="1.5 2"
            opacity="0.6"
          />
          {/* Main Stylized 'F' & 'P' Architecture */}
          {/* Stem */}
          <path
            d="M10 8V28"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* 'F' Top Arm */}
          <path
            d="M10 9.5H23C24 9.5 25 10.5 25 11.5V11.5C25 12.5 24 13.5 23 13.5H10"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* 'F' Mid Arm linking into 'P' Loop */}
          <path
            d="M10 17H21C23.7614 17 26 14.7614 26 12C26 9.23858 23.7614 7 21 7"
            stroke="#527475"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Atelier Diamond Star Cut in center */}
          <path
            d="M27 21L28.2 23.8L31 25L28.2 26.2L27 29L25.8 26.2L23 25L25.8 23.8L27 21Z"
            fill="#E4E0D5"
          />
          {/* 'P' Lower Accent Notch */}
          <path
            d="M14 22H19.5"
            stroke="#E4E0D5"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Wordmark */}
      {showWordmark && (
        <div className="flex items-baseline gap-2">
          <span className={`font-prata ${dimensions.text} font-normal tracking-[0.06em] text-[#1A1A1A] group-hover:text-[#527475] transition-colors leading-none`}>
            Fashion Pro
          </span>
          <span className={`font-exo2 ${dimensions.badge} font-semibold uppercase tracking-wider rounded-[5px] bg-[#1A1A1A] text-[#FFFFFF] shadow-sm`}>
            PRO
          </span>
        </div>
      )}
    </div>
  );

  if (href) {
    return <Link href={href} className="inline-block">{content}</Link>;
  }

  return content;
};

export default Logo;
