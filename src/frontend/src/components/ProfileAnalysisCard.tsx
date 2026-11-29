"use client";

import React from "react";
import { SkinToneBodyAnalysis } from "@/types";

interface ProfileAnalysisCardProps {
    analysis: SkinToneBodyAnalysis;
}

// Map color names to approximate hex codes for preview swatches
const COLOR_HEX_MAP: Record<string, string> = {
    emerald: "#097969",
    "emerald green": "#50c878",
    green: "#2e8b57",
    olive: "#808000",
    gold: "#d4af37",
    bronze: "#cd7f32",
    copper: "#b87333",
    mustard: "#e1ad01",
    terracotta: "#e2725b",
    rust: "#b7410e",
    coral: "#ff7f50",
    peach: "#ffe5b4",
    burgundy: "#800020",
    maroon: "#800000",
    navy: "#000080",
    "navy blue": "#001f3f",
    teal: "#008080",
    cobalt: "#0047ab",
    sapphire: "#0f52ba",
    royal: "#4169e1",
    "royal blue": "#4169e1",
    plum: "#dda0dd",
    magenta: "#ff00ff",
    lavender: "#e6e6fa",
    lilac: "#c8a2c8",
    ruby: "#e0115f",
    champagne: "#fad6a5",
    cream: "#fffdd0",
    ivory: "#fffff0",
    taupe: "#483c32",
    charcoal: "#36454f",
    "charcoal grey": "#36454f",
    black: "#111111",
    white: "#ffffff",
    "soft white": "#f8f9fa",
    yellow: "#ffd700",
    red: "#c41e3a",
    "true red": "#c41e3a",
    "cool berry": "#8b004f",
    berry: "#8b004f",
    orange: "#ff7518",
    "burnt orange": "#cc5500",
    pink: "#ff69b4",
    rose: "#ff007f",
    "dusty rose": "#dcae96",
    mint: "#98ff98",
    sage: "#9caf88",
    "sage green": "#87a96b",
    cerulean: "#007ba7",
    "sky blue": "#87ceeb",
    khaki: "#c3b091",
    camel: "#c19a6b",
    beige: "#f5f5dc",
    mocha: "#967969",
    espresso: "#362b28",
    slate: "#708090",
    violet: "#8f00ff",
    wine: "#722f37",
    fuchsia: "#ff00ff",
    brown: "#8b4513",
    "earth brown": "#704214",
};

function getColorSwatch(colorName: string): string {
    const clean = colorName.toLowerCase().trim();
    for (const [key, hex] of Object.entries(COLOR_HEX_MAP)) {
        if (clean.includes(key)) {
            return hex;
        }
    }
    return "#527475";
}

export const ProfileAnalysisCard: React.FC<ProfileAnalysisCardProps> = ({ analysis }) => {
    return (
        <div className="mt-4 p-5 rounded-[16px] bg-[#FFFFFF] border border-[#DADADE] shadow-[0px_2px_12px_-2px_rgba(175,162,158,0.35)] transition-all duration-200 hover:border-[#527475]">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#DADADE]">
                <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-[6px] bg-[#1A1A1A] flex items-center justify-center text-white text-xs font-exo2">
                        ✦
                    </div>
                    <div>
                        <h4 className="font-prata text-base text-[#1A1A1A] font-normal flex items-center gap-2 flex-wrap">
                            Silhouette & Undertone Analysis
                            <span className="font-exo2 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-[5px] bg-[#E4E0D5] text-[#1A1A1A] border border-[#DADADE]">
                                Fashion Pro Vision
                            </span>
                            {analysis.gender && (
                                <span className="font-exo2 text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-[5px] bg-[#1A1A1A] text-[#FFFFFF] font-semibold shadow-sm">
                                    ✦ {analysis.gender}
                                </span>
                            )}
                        </h4>
                        <p className="font-onest text-xs text-[#64646E]">Bespoke harmony & tailoring guidelines</p>
                    </div>
                </div>
            </div>

            {/* Core Metrics: Client Profile / Gender, Skin Tone, Undertone, Body Silhouette */}
            <div className={`grid grid-cols-1 ${analysis.gender ? "sm:grid-cols-4" : "sm:grid-cols-3"} gap-3 mb-4`}>
                {analysis.gender && (
                    <div className="p-3 rounded-[6px] bg-[#F0F1EF] border border-[#DADADE] flex flex-col">
                        <span className="font-exo2 text-[10px] uppercase tracking-wider text-[#64646E] mb-1 font-semibold">Identified Profile</span>
                        <div className="flex items-center gap-2">
                            <span className="text-xs text-[#527475]">✦</span>
                            <span className="font-onest text-sm font-medium text-[#1A1A1A]">{analysis.gender}</span>
                        </div>
                    </div>
                )}

                {/* Skin Tone */}
                <div className="p-3 rounded-[6px] bg-[#F0F1EF] border border-[#DADADE] flex flex-col">
                    <span className="font-exo2 text-[10px] uppercase tracking-wider text-[#64646E] mb-1 font-semibold">Skin Tone</span>
                    <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-[#E4E0D5] border border-[#DADADE]" />
                        <span className="font-onest text-sm font-medium text-[#1A1A1A]">{analysis.skin_tone}</span>
                    </div>
                </div>

                {/* Undertone */}
                <div className="p-3 rounded-[6px] bg-[#F0F1EF] border border-[#DADADE] flex flex-col">
                    <span className="font-exo2 text-[10px] uppercase tracking-wider text-[#64646E] mb-1 font-semibold">Undertone</span>
                    <div className="flex items-center gap-2">
                        <span className={`w-3 h-3 rounded-full ${
                            analysis.undertone.toLowerCase().includes("warm")
                                ? "bg-[#d4af37]"
                                : analysis.undertone.toLowerCase().includes("cool")
                                ? "bg-[#527475]"
                                : "bg-[#64646E]"
                        }`} />
                        <span className="font-onest text-sm font-medium text-[#1A1A1A]">{analysis.undertone}</span>
                    </div>
                </div>

                {/* Body Type */}
                <div className="p-3 rounded-[6px] bg-[#F0F1EF] border border-[#DADADE] flex flex-col">
                    <span className="font-exo2 text-[10px] uppercase tracking-wider text-[#64646E] mb-1 font-semibold">Body Silhouette</span>
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-[#527475]">⬡</span>
                        <span className="font-onest text-sm font-medium text-[#1A1A1A]">{analysis.body_type}</span>
                    </div>
                </div>
            </div>

            {/* Color Harmonies */}
            <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                    <span className="font-exo2 text-[10px] uppercase tracking-wider text-[#64646E] font-semibold">
                        Flattering Color Harmonies
                    </span>
                    <span className="font-exo2 text-[10px] text-[#527475] flex items-center gap-1 font-semibold">
                        <span>✦</span> Curated Palette
                    </span>
                </div>
                <div className="flex flex-wrap gap-2">
                    {analysis.flattering_colors.map((color, idx) => {
                        const swatch = getColorSwatch(color);
                        return (
                            <div
                                key={idx}
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0F1EF] border border-[#DADADE] text-xs font-onest text-[#1A1A1A]"
                            >
                                <span
                                    className="w-2.5 h-2.5 rounded-full border border-black/10"
                                    style={{ backgroundColor: swatch }}
                                />
                                <span>{color}</span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Colors to avoid */}
            {analysis.colors_to_avoid && analysis.colors_to_avoid.length > 0 && (
                <div className="mb-4">
                    <span className="font-exo2 text-[10px] uppercase tracking-wider text-[#64646E] mb-2 font-semibold block">
                        Tones to Avoid or Use as Accents
                    </span>
                    <div className="flex flex-wrap gap-2">
                        {analysis.colors_to_avoid.map((color, idx) => (
                            <span
                                key={idx}
                                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F0F1EF] border border-[#DADADE] font-onest text-[11px] text-[#64646E]"
                            >
                                <span className="font-exo2 text-[10px]">×</span> {color}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* Silhouette Tailoring Guidelines */}
            {analysis.silhouette_tips && analysis.silhouette_tips.length > 0 && (
                <div className="pt-3 border-t border-[#DADADE]">
                    <span className="font-exo2 text-[10px] uppercase tracking-wider text-[#527475] mb-2 font-semibold block">
                        Silhouette & Fit Recommendations
                    </span>
                    <ul className="space-y-1.5">
                        {analysis.silhouette_tips.map((tip, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-xs font-onest text-[#44464A] leading-relaxed">
                                <span className="text-[#527475] text-xs leading-none mt-1">✦</span>
                                <span>{tip}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};
