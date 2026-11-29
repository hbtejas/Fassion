"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Card3DTilt from "@/components/Card3DTilt";
import { useAuth } from "@/context/AuthContext";
import { getWardrobe } from "@/lib/api";
import { WardrobeItem } from "@/types";
import { getRealisticWardrobeImage, REALISTIC_CATEGORY_FALLBACKS } from "@/components/WardrobeDrawer";

const QUICK_PROMPTS = [
  { icon: "👗", label: "Today's Ensemble", prompt: "Recommend an outfit for today from my wardrobe pieces" },
  { icon: "🍸", label: "Evening Gala", prompt: "Create a formal evening outfit using my closet and flattering accessories" },
  { icon: "💼", label: "Boardroom Chic", prompt: "Design a professional corporate outfit with my tops and blazers" },
  { icon: "✦", label: "Complexion Match", prompt: "Analyze what items in my closet best flatter my skin tone and undertone" },
];

export default function DashboardPage() {
  const { user, isAdmin } = useAuth();
  const [wardrobeItems, setWardrobeItems] = useState<WardrobeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(36);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<"overview" | "wardrobe" | "tips">("overview");

  useEffect(() => {
    setSessionId(localStorage.getItem("fashion_session_id"));
    getWardrobe().then((data) => {
      setWardrobeItems(data.items);
      setLoading(false);
    });
  }, []);

  const byLabel: Record<string, WardrobeItem[]> = {};
  wardrobeItems.forEach((item) => {
    if (!byLabel[item.label]) byLabel[item.label] = [];
    byLabel[item.label].push(item);
  });

  return (
    <div className="min-h-screen bg-[#EEF0ED] text-[#1A1A1A] font-onest selection:bg-[#E4E0D5] selection:text-[#1A1A1A]">
      {/* Universal Navbar */}
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Welcome & User Profile Banner */}
        <div className="relative rounded-[16px] p-6 sm:p-8 bg-[#FFFFFF] border border-[#DADADE] shadow-[0px_2px_12px_-2px_rgba(175,162,158,0.35)] overflow-hidden">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative z-10">
            <div className="flex items-center gap-4">
              <img
                src={user?.avatar || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80"}
                alt="Avatar"
                className="w-16 h-16 rounded-[6px] object-cover border border-[#DADADE] shadow-sm"
              />
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-prata text-2xl sm:text-3xl font-normal text-[#1A1A1A]">
                    {user?.name || "Harshith S"}
                  </h1>
                  <span className="font-exo2 text-[10px] font-semibold uppercase px-2.5 py-0.5 rounded-[5px] bg-[#E4E0D5] text-[#1A1A1A] border border-[#DADADE]">
                    {user?.tier || "VIP Stylist Client"}
                  </span>
                </div>
                <p className="font-onest text-xs text-[#64646E] mt-1">
                  Client ID: <code className="font-exo2 text-[#1A1A1A]">{user?.id || "usr_vip_001"}</code> · Email: {user?.email || "vip@luminacouture.ai"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/app"
                className="btn-fashn-primary px-5 py-2.5 rounded-[6px] text-xs"
              >
                <span>✦</span>
                <span>Open Stylist Studio</span>
              </Link>

              {isAdmin && (
                <Link
                  href="/admin"
                  className="btn-fashn-secondary px-4 py-2.5 rounded-[6px] text-xs"
                >
                  <span>Admin Hub</span>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-1.5 p-1 rounded-[6px] bg-[#FFFFFF] border border-[#DADADE] max-w-md">
          {(["overview", "wardrobe", "tips"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveSection(tab)}
              className={`flex-1 py-1.5 px-3 rounded-[5px] font-onest text-xs font-medium capitalize transition-all cursor-pointer ${
                activeSection === tab
                  ? "bg-[#1A1A1A] text-[#FFFFFF] shadow-sm"
                  : "text-[#64646E] hover:text-[#1A1A1A] hover:bg-[#F0F1EF]"
              }`}
            >
              {tab === "overview" ? "Closet Overview" : tab === "wardrobe" ? `Pieces (${wardrobeItems.length})` : "Styling Intelligence"}
            </button>
          ))}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card3DTilt maxTilt={6}>
            <div className="p-5 rounded-[16px] bg-[#FFFFFF] border border-[#DADADE] shadow-[0px_2px_12px_-2px_rgba(175,162,158,0.35)] hover:border-[#527475] transition-all">
              <span className="text-xl mb-1.5 block text-[#527475]">🧥</span>
              <div className="font-exo2 text-2xl font-semibold text-[#1A1A1A]">{wardrobeItems.length}</div>
              <p className="font-onest text-xs text-[#64646E] mt-0.5">Indexed Wardrobe Items</p>
            </div>
          </Card3DTilt>

          <Card3DTilt maxTilt={6}>
            <div className="p-5 rounded-[16px] bg-[#FFFFFF] border border-[#DADADE] shadow-[0px_2px_12px_-2px_rgba(175,162,158,0.35)] hover:border-[#527475] transition-all">
              <span className="text-xl mb-1.5 block text-[#527475]">📂</span>
              <div className="font-exo2 text-2xl font-semibold text-[#1A1A1A]">{Object.keys(byLabel).length}</div>
              <p className="font-onest text-xs text-[#64646E] mt-0.5">Fashion Categories</p>
            </div>
          </Card3DTilt>

          <Card3DTilt maxTilt={6}>
            <div className="p-5 rounded-[16px] bg-[#FFFFFF] border border-[#DADADE] shadow-[0px_2px_12px_-2px_rgba(175,162,158,0.35)] hover:border-[#527475] transition-all">
              <span className="text-xl mb-1.5 block text-[#527475]">⚡</span>
              <div className="font-exo2 text-2xl font-semibold text-[#1A1A1A]">512-dim</div>
              <p className="font-onest text-xs text-[#64646E] mt-0.5">CLIP Vector Embeddings</p>
            </div>
          </Card3DTilt>

          <Card3DTilt maxTilt={6}>
            <div className="p-5 rounded-[16px] bg-[#FFFFFF] border border-[#DADADE] shadow-[0px_2px_12px_-2px_rgba(175,162,158,0.35)] hover:border-[#527475] transition-all">
              <span className="text-xl mb-1.5 block text-[#527475]">✦</span>
              <div className="font-exo2 text-2xl font-semibold text-[#1A1A1A]">Online</div>
              <p className="font-onest text-xs text-[#64646E] mt-0.5">Qdrant Vector Engine</p>
            </div>
          </Card3DTilt>
        </div>

        {/* Overview Tab Content */}
        {activeSection === "overview" && (
          <div className="space-y-6">
            <div>
              <h3 className="font-prata text-lg text-[#1A1A1A] font-normal mb-3">
                Quick Consult Prompts
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {QUICK_PROMPTS.map((p, idx) => (
                  <Card3DTilt key={idx} maxTilt={6}>
                    <Link
                      href="/app"
                      className="block p-4 rounded-[16px] border border-[#DADADE] bg-[#FFFFFF] shadow-sm hover:border-[#527475] hover:shadow-[0px_12px_40px_-24px_rgba(26,26,26,0.18)] transition-all"
                    >
                      <span className="text-xl mb-1 block text-[#527475]">{p.icon}</span>
                      <h4 className="font-onest text-sm font-medium text-[#1A1A1A]">{p.label}</h4>
                      <p className="font-onest text-xs text-[#64646E] mt-1 leading-relaxed">
                        {p.prompt}
                      </p>
                    </Link>
                  </Card3DTilt>
                ))}
              </div>
            </div>

            {/* Category Breakdown */}
            <div className="p-6 rounded-[16px] bg-[#FFFFFF] border border-[#DADADE] shadow-sm">
              <h3 className="font-prata text-base text-[#1A1A1A] font-normal mb-4">
                Wardrobe Categories Distribution
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {Object.entries(byLabel).map(([category, items]) => (
                  <div
                    key={category}
                    className="p-3.5 rounded-[6px] bg-[#F0F1EF] border border-[#DADADE] flex items-center justify-between"
                  >
                    <div>
                      <div className="font-onest text-xs font-medium text-[#1A1A1A]">{category}</div>
                      <div className="font-exo2 text-[10px] text-[#64646E]">Indexed for Cosine Search</div>
                    </div>
                    <span className="px-2 py-0.5 rounded-[5px] font-exo2 text-xs font-semibold bg-[#E4E0D5] text-[#1A1A1A] border border-[#DADADE]">
                      {items.length}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Wardrobe Grid Tab */}
        {activeSection === "wardrobe" && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-prata text-lg text-[#1A1A1A] font-normal">
                Indexed Closet Pieces
              </h3>
              <Link
                href="/app"
                className="font-onest text-xs text-[#527475] hover:text-[#1A1A1A] font-medium"
              >
                + Style a piece in Studio →
              </Link>
            </div>

            {loading ? (
              <div className="flex items-center justify-center h-48 text-[#64646E]">
                <div className="w-6 h-6 rounded-full border-2 border-[#1A1A1A] border-t-transparent animate-spin" />
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                  {wardrobeItems.slice(0, visibleCount).map((item) => (
                    <div
                      key={item.id}
                      className="p-2.5 rounded-[16px] bg-[#FFFFFF] border border-[#DADADE] hover:border-[#527475] shadow-sm transition-all flex flex-col group"
                    >
                      <div className="w-full h-32 rounded-[6px] bg-[#F0F1EF] overflow-hidden mb-2">
                        <img
                          src={getRealisticWardrobeImage(item.image_url, item.label)}
                          alt={item.label}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              REALISTIC_CATEGORY_FALLBACKS[item.label] || REALISTIC_CATEGORY_FALLBACKS["default"];
                          }}
                        />
                      </div>
                      <span className="font-onest text-xs font-medium text-[#1A1A1A] truncate">{item.label}</span>
                      <span className="font-exo2 text-[10px] text-[#64646E]">#{String(item.id).slice(0, 8)}</span>
                      <Link
                        href="/app"
                        className="mt-2 py-1 rounded-[6px] bg-[#F0F1EF] hover:bg-[#1A1A1A] hover:text-[#FFFFFF] text-[10px] font-onest font-medium text-center text-[#1A1A1A] border border-[#DADADE] hover:border-[#1A1A1A] transition-colors"
                      >
                        Style with AI
                      </Link>
                    </div>
                  ))}
                </div>

                {visibleCount < wardrobeItems.length && (
                  <div className="flex justify-center pt-2">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((prev) => Math.min(prev + 48, wardrobeItems.length))}
                      className="px-6 py-2.5 rounded-[6px] bg-[#1A1A1A] hover:bg-[#527475] text-[#FFFFFF] font-onest text-xs font-medium tracking-wider uppercase transition-all shadow-sm cursor-pointer"
                    >
                      Load More Pieces ({visibleCount} of {wardrobeItems.length})
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Styling Tips Tab */}
        {activeSection === "tips" && (
          <div className="space-y-4 max-w-3xl">
            <div className="p-5 rounded-[16px] bg-[#FFFFFF] border border-[#DADADE] shadow-sm">
              <h4 className="font-prata text-sm text-[#1A1A1A] mb-1 font-normal">Complexion & Undertone Correlation</h4>
              <p className="font-onest text-xs text-[#44464A] leading-relaxed">
                Warm undertones resonate in terracotta, olive, and champagnes. Cool undertones resonate with emerald, sapphire, and charcoal. Our multi-agent vision framework calculates your precise swatch spectrum upon portrait upload.
              </p>
            </div>

            <div className="p-5 rounded-[16px] bg-[#FFFFFF] border border-[#DADADE] shadow-sm">
              <h4 className="font-prata text-sm text-[#1A1A1A] mb-1 font-normal">Vector Smart Search</h4>
              <p className="font-onest text-xs text-[#44464A] leading-relaxed">
                Your wardrobe is stored in Qdrant as 512-dimensional multimodal CLIP vectors. You can query with natural phrases like &ldquo;chic autumn brunch jacket&rdquo; and our agent finds visually compatible matches instantly.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
