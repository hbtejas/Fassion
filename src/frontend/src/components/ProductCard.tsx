"use client";

import React from "react";
import { ECommerceProduct } from "@/types";

interface ProductCardProps {
    product: ECommerceProduct;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
    const platformLower = product.platform.toLowerCase();

    let platformLabel = product.platform;
    if (platformLower.includes("amazon")) {
        platformLabel = "Amazon";
    } else if (platformLower.includes("flipkart")) {
        platformLabel = "Flipkart";
    } else if (platformLower.includes("meesho")) {
        platformLabel = "Meesho";
    }

    return (
        <div className="group relative flex flex-col justify-between p-4 rounded-[16px] bg-[#FFFFFF] border border-[#DADADE] hover:border-[#527475] hover:shadow-[0px_12px_40px_-24px_rgba(26,26,26,0.18)] transition-all duration-200">
            <div>
                {/* Header: Platform Badge + Price */}
                <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="font-exo2 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-[5px] bg-[#F0F1EF] text-[#527475] border border-[#DADADE]">
                        {platformLabel}
                    </span>
                    {product.price && (
                        <span className="font-exo2 text-xs font-semibold text-[#1A1A1A] bg-[#E4E0D5] px-2 py-0.5 rounded-[5px] border border-[#DADADE]">
                            {product.price}
                        </span>
                    )}
                </div>

                {/* Product Title */}
                <h4 className="font-onest text-sm font-medium text-[#1A1A1A] line-clamp-2 leading-snug group-hover:text-[#527475] transition-colors mb-2">
                    {product.title}
                </h4>

                {/* Optional match reason */}
                {product.reason && (
                    <p className="font-onest text-xs text-[#64646E] line-clamp-2 leading-relaxed mb-3 italic">
                        &ldquo;{product.reason}&rdquo;
                    </p>
                )}
            </div>

            {/* Action: Direct Marketplace Link */}
            <div className="mt-3">
                <a
                    href={product.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-[6px] font-onest text-xs font-medium bg-[#F0F1EF] hover:bg-[#1A1A1A] text-[#1A1A1A] hover:text-[#FFFFFF] transition-all border border-[#DADADE] hover:border-[#1A1A1A]"
                >
                    <span>View on {platformLabel}</span>
                    <svg className="w-3.5 h-3.5 transform group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                </a>
            </div>
        </div>
    );
};
