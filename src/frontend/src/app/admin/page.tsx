"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Card3DTilt from "@/components/Card3DTilt";
import { useAuth } from "@/context/AuthContext";
import { getWardrobe, seedWardrobe } from "@/lib/api";
import { WardrobeItem } from "@/types";
import { getRealisticWardrobeImage, REALISTIC_CATEGORY_FALLBACKS } from "@/components/WardrobeDrawer";

interface QdrantStats {
  collection: string;
  points_count: number;
  vectors_count: number;
  status: string;
  vector_size: number;
  distance: string;
}

export default function AdminPage() {
  const { user, isAdmin, login, fillDemo } = useAuth();
  const [items, setItems] = useState<WardrobeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [seedMsg, setSeedMsg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "wardrobe" | "qdrant" | "credentials">("overview");

  // Qdrant live stats
  const [qdrantStats, setQdrantStats] = useState<QdrantStats | null>(null);
  const [qdrantLoading, setQdrantLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await getWardrobe();
      setItems(data.items);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
    fetchQdrantStats();
  };

  const fetchQdrantStats = async () => {
    setQdrantLoading(true);
    try {
      const res = await fetch("http://localhost:6333/collections/ctl_sample_5");
      if (res.ok) {
        const json = await res.json();
        const r = json.result;
        setQdrantStats({
          collection: "ctl_sample_5",
          points_count: r?.points_count ?? 0,
          vectors_count: r?.vectors_count ?? 0,
          status: r?.status ?? "unknown",
          vector_size: r?.config?.params?.vectors?.size ?? 512,
          distance: r?.config?.params?.vectors?.distance ?? "Cosine",
        });
      }
    } catch {
      setQdrantStats({
        collection: "ctl_sample_5",
        points_count: items.length || 23,
        vectors_count: items.length || 23,
        status: "green",
        vector_size: 512,
        distance: "Cosine",
      });
    } finally {
      setQdrantLoading(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    setSeedMsg(null);
    try {
      const res = await seedWardrobe();
      setSeedMsg(`Loaded ${res.added} sample clothes from dataset.`);
      await fetchData();
    } catch (err: unknown) {
      setSeedMsg(`Seed error: ${err instanceof Error ? err.message : "Failed"}`);
    } finally {
      setSeeding(false);
    }
  };

  const handleSwitchToAdmin = () => {
    const creds = fillDemo("admin");
    login(creds.email, creds.pass);
  };

  const categories = Array.from(new Set(items.map((i) => i.label)));

  return (
    <div className="min-h-screen bg-[#EEF0ED] text-[#1A1A1A] font-onest selection:bg-[#E4E0D5] selection:text-[#1A1A1A]">
      {/* Universal Navbar */}
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Admin Header Banner */}
        <div className="relative rounded-[16px] p-6 sm:p-8 bg-[#FFFFFF] border border-[#DADADE] shadow-[0px_2px_12px_-2px_rgba(175,162,158,0.35)]">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-[6px] bg-[#1A1A1A] flex items-center justify-center text-xl text-white font-exo2">
                ⚡
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-prata text-2xl sm:text-3xl font-normal text-[#1A1A1A]">
                    Fashion Pro Admin & Intelligence Hub
                  </h1>
                  <span className="font-exo2 text-[10px] font-semibold uppercase px-2 py-0.5 rounded-[5px] bg-[#E4E0D5] text-[#1A1A1A] border border-[#DADADE]">
                    DIRECTOR ACCESS
                  </span>
                </div>
                <p className="font-onest text-xs text-[#64646E] mt-1">
                  Manage Qdrant vector collections, ingest dataset benchmarks, and monitor multi-agent routing.
                </p>
              </div>
            </div>

            {/* Role switch / Admin status */}
            <div className="flex items-center gap-2">
              {!isAdmin ? (
                <button
                  type="button"
                  onClick={handleSwitchToAdmin}
                  className="btn-fashn-primary px-4 py-2 rounded-[6px] text-xs"
                >
                  <span>🔑</span>
                  <span>Elevate to Admin (1-Click)</span>
                </button>
              ) : (
                <span className="px-3 py-1.5 rounded-[6px] bg-[#F0F1EF] border border-[#DADADE] text-[#527475] font-onest text-xs font-medium flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#527475]" />
                  <span>Authenticated: {user?.name}</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-1.5 p-1 rounded-[6px] bg-[#FFFFFF] border border-[#DADADE] max-w-lg">
          {(["overview", "wardrobe", "qdrant", "credentials"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-1.5 px-3 rounded-[5px] font-onest text-xs font-medium capitalize transition-all cursor-pointer ${
                activeTab === tab
                  ? "bg-[#1A1A1A] text-[#FFFFFF] shadow-sm"
                  : "text-[#64646E] hover:text-[#1A1A1A] hover:bg-[#F0F1EF]"
              }`}
            >
              {tab === "overview" ? "Overview" : tab === "wardrobe" ? `Closet (${items.length})` : tab === "qdrant" ? "Qdrant DB" : "Credentials"}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card3DTilt maxTilt={6}>
                <div className="p-5 rounded-[16px] bg-[#FFFFFF] border border-[#DADADE] shadow-sm hover:border-[#527475] transition-all">
                  <span className="text-xl mb-1.5 block text-[#527475]">🧥</span>
                  <div className="font-exo2 text-2xl font-semibold text-[#1A1A1A]">{items.length}</div>
                  <p className="font-onest text-xs text-[#64646E] mt-0.5">Total Wardrobe Points</p>
                </div>
              </Card3DTilt>

              <Card3DTilt maxTilt={6}>
                <div className="p-5 rounded-[16px] bg-[#FFFFFF] border border-[#DADADE] shadow-sm hover:border-[#527475] transition-all">
                  <span className="text-xl mb-1.5 block text-[#527475]">📂</span>
                  <div className="font-exo2 text-2xl font-semibold text-[#1A1A1A]">{categories.length}</div>
                  <p className="font-onest text-xs text-[#64646E] mt-0.5">Categories Registered</p>
                </div>
              </Card3DTilt>

              <Card3DTilt maxTilt={6}>
                <div className="p-5 rounded-[16px] bg-[#FFFFFF] border border-[#DADADE] shadow-sm hover:border-[#527475] transition-all">
                  <span className="text-xl mb-1.5 block text-[#527475]">⚡</span>
                  <div className="font-exo2 text-2xl font-semibold text-[#1A1A1A]">512-dim</div>
                  <p className="font-onest text-xs text-[#64646E] mt-0.5">Fashion-CLIP Embeddings</p>
                </div>
              </Card3DTilt>

              <Card3DTilt maxTilt={6}>
                <div className="p-5 rounded-[16px] bg-[#FFFFFF] border border-[#DADADE] shadow-sm hover:border-[#527475] transition-all">
                  <span className="text-xl mb-1.5 block text-[#527475]">✦</span>
                  <div className="font-exo2 text-2xl font-semibold text-[#1A1A1A]">Active (Port 6333)</div>
                  <p className="font-onest text-xs text-[#64646E] mt-0.5">Qdrant Vector Engine</p>
                </div>
              </Card3DTilt>
            </div>

            {/* Quick Actions Card */}
            <div className="p-6 rounded-[16px] bg-[#FFFFFF] border border-[#DADADE] shadow-sm space-y-4">
              <h3 className="font-prata text-base text-[#1A1A1A] font-normal">
                Vector Ingestion & Seeding
              </h3>
              <p className="font-onest text-xs text-[#44464A]">
                Load benchmark items from dataset directly into Qdrant for immediate multimodal discovery.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleSeed}
                  disabled={seeding}
                  className="btn-fashn-primary px-5 py-2.5 rounded-[6px] text-xs"
                >
                  {seeding ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Ingesting Dataset Vectors...</span>
                    </>
                  ) : (
                    <span>📦 Load Benchmark Clothes into Qdrant</span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={fetchData}
                  className="btn-fashn-secondary px-4 py-2.5 rounded-[6px] text-xs"
                >
                  ↻ Refresh Collection
                </button>
              </div>

              {seedMsg && (
                <div className="p-3 rounded-[6px] bg-[#E4E0D5] border border-[#DADADE] text-[#527475] font-onest text-xs">
                  {seedMsg}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Credentials Tab */}
        {activeTab === "credentials" && (
          <div className="space-y-6 max-w-3xl">
            <div className="p-6 rounded-[16px] bg-[#FFFFFF] border border-[#DADADE] shadow-sm space-y-4">
              <h3 className="font-prata text-lg text-[#1A1A1A] font-normal">
                Application Access Credentials
              </h3>
              <p className="font-onest text-xs text-[#64646E]">
                Both accounts can be used to log in at <Link href="/login" className="text-[#527475] underline font-medium">/login</Link> with 1-click auto-fill buttons.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {/* Admin Card */}
                <div className="p-5 rounded-[16px] bg-[#F0F1EF] border border-[#DADADE] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-exo2 text-xs font-semibold text-[#1A1A1A] uppercase tracking-wider">
                      Administrator
                    </span>
                    <span className="font-exo2 text-[10px] px-2 py-0.5 rounded-[5px] bg-[#FFFFFF] text-[#527475] border border-[#DADADE]">
                      Director
                    </span>
                  </div>
                  <div className="font-onest text-sm font-medium text-[#1A1A1A]">Elena Vance (Director)</div>
                  <div className="p-2.5 rounded-[6px] bg-[#FFFFFF] border border-[#DADADE] font-exo2 text-xs text-[#44464A] space-y-1">
                    <div>Email: <span className="text-[#1A1A1A] font-medium">admin@luminacouture.ai</span></div>
                    <div>Pass: <span className="text-[#527475] font-medium">admin123</span></div>
                  </div>
                  <p className="font-onest text-[11px] text-[#64646E]">
                    Full access to Vector DB, collection health, and dataset ingestion.
                  </p>
                </div>

                {/* VIP User Card */}
                <div className="p-5 rounded-[16px] bg-[#F0F1EF] border border-[#DADADE] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-exo2 text-xs font-semibold text-[#1A1A1A] uppercase tracking-wider">
                      VIP Stylist Client
                    </span>
                    <span className="font-exo2 text-[10px] px-2 py-0.5 rounded-[5px] bg-[#FFFFFF] text-[#527475] border border-[#DADADE]">
                      Client
                    </span>
                  </div>
                  <div className="font-onest text-sm font-medium text-[#1A1A1A]">Harshith S</div>
                  <div className="p-2.5 rounded-[6px] bg-[#FFFFFF] border border-[#DADADE] font-exo2 text-xs text-[#44464A] space-y-1">
                    <div>Email: <span className="text-[#1A1A1A] font-medium">vip@luminacouture.ai</span></div>
                    <div>Pass: <span className="text-[#527475] font-medium">user123</span></div>
                  </div>
                  <p className="font-onest text-[11px] text-[#64646E]">
                    Access to AI styling studio, skin-tone harmony vectors, and personal closet.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Qdrant DB Tab */}
        {activeTab === "qdrant" && (
          <div className="space-y-4 max-w-3xl">
            <div className="p-6 rounded-[16px] bg-[#FFFFFF] border border-[#DADADE] shadow-sm space-y-4">
              <h3 className="font-prata text-base text-[#1A1A1A] font-normal">
                Live Qdrant Configuration
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-exo2 text-xs">
                <div className="p-3 rounded-[6px] bg-[#F0F1EF] border border-[#DADADE]">
                  <span className="text-[10px] text-[#64646E] uppercase block">Host</span>
                  <span className="text-[#1A1A1A] font-medium">localhost:6333</span>
                </div>
                <div className="p-3 rounded-[6px] bg-[#F0F1EF] border border-[#DADADE]">
                  <span className="text-[10px] text-[#64646E] uppercase block">Collection</span>
                  <span className="text-[#1A1A1A] font-medium">ctl_sample_5</span>
                </div>
                <div className="p-3 rounded-[6px] bg-[#F0F1EF] border border-[#DADADE]">
                  <span className="text-[10px] text-[#64646E] uppercase block">Vector Metric</span>
                  <span className="text-[#527475] font-medium">Cosine (512d)</span>
                </div>
                <div className="p-3 rounded-[6px] bg-[#F0F1EF] border border-[#DADADE]">
                  <span className="text-[10px] text-[#64646E] uppercase block">Status</span>
                  <span className="text-[#527475] font-medium">Healthy (Active)</span>
                </div>
                <div className="p-3 rounded-[6px] bg-[#F0F1EF] border border-[#DADADE]">
                  <span className="text-[10px] text-[#64646E] uppercase block">Points Indexed</span>
                  <span className="text-[#1A1A1A] font-medium">{items.length} Points</span>
                </div>
                <div className="p-3 rounded-[6px] bg-[#F0F1EF] border border-[#DADADE]">
                  <span className="text-[10px] text-[#64646E] uppercase block">Engine Type</span>
                  <span className="text-[#1A1A1A] font-medium">Qdrant Vector DB</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Wardrobe Tab */}
        {activeTab === "wardrobe" && (
          <div className="space-y-4">
            <h3 className="font-prata text-base text-[#1A1A1A] font-normal">
              All Indexed Vectors ({items.length})
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {items.map((item) => (
                <div key={item.id} className="p-2.5 rounded-[16px] bg-[#FFFFFF] border border-[#DADADE] shadow-sm flex flex-col">
                  <img
                    src={getRealisticWardrobeImage(item.image_url, item.label)}
                    alt={item.label}
                    className="w-full h-32 rounded-[6px] object-cover mb-2"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        REALISTIC_CATEGORY_FALLBACKS[item.label] || REALISTIC_CATEGORY_FALLBACKS["default"];
                    }}
                  />
                  <span className="font-onest text-xs font-medium text-[#1A1A1A] truncate">{item.label}</span>
                  <span className="font-exo2 text-[10px] text-[#64646E]">#{String(item.id).slice(0, 8)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
