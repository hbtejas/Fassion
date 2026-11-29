"use client";

import { useState, useEffect, useRef } from "react";
import { WardrobeItem } from "@/types";
import { getWardrobe, addToWardrobe, seedWardrobe, fileToBase64 } from "@/lib/api";

interface WardrobeDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectItem: (item: WardrobeItem) => void;
}

const CLOTHING_LABELS = [
  "Shirts & Tops",
  "Pants",
  "Dresses",
  "Coats & Jackets",
  "Shoes",
  "Handbags",
  "Jewelry",
  "Scarves & Shawls",
  "Sunglasses",
  "Skirts",
  "Shorts",
  "Sweaters",
  "Accessories",
  "Other",
];

export const REALISTIC_CATEGORY_FALLBACKS: Record<string, string> = {
  "Shirts & Tops": "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500&q=80",
  "Pants": "https://images.unsplash.com/photo-1542272604-787c3835535d?w=500&q=80",
  "Dresses": "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=500&q=80",
  "Coats & Jackets": "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=500&q=80",
  "Shoes": "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=500&q=80",
  "Handbags": "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500&q=80",
  "Jewelry": "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=500&q=80",
  "Sunglasses": "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=500&q=80",
  "Skirts": "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=500&q=80",
  "Sweaters": "https://images.unsplash.com/photo-1620799139834-6b8f844fbe61?w=500&q=80",
  "Scarves & Shawls": "https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=500&q=80",
  "Accessories": "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=500&q=80",
  "default": "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=500&q=80",
};

export const getRealisticWardrobeImage = (url?: string, label?: string): string => {
  if (url && (url.startsWith("http") || url.startsWith("data:image")) && !url.includes("pinimg.com")) {
    return url;
  }
  return REALISTIC_CATEGORY_FALLBACKS[label || ""] || REALISTIC_CATEGORY_FALLBACKS["default"];
};

export default function WardrobeDrawer({
  isOpen,
  onClose,
  onSelectItem,
}: WardrobeDrawerProps) {
  const [items, setItems] = useState<WardrobeItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [visibleLimit, setVisibleLimit] = useState(36);
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [seedMsg, setSeedMsg] = useState<string | null>(null);

  // Add-item panel state
  const [showAddPanel, setShowAddPanel] = useState(false);
  const [addLabel, setAddLabel] = useState(CLOTHING_LABELS[0]);
  const [addPreview, setAddPreview] = useState<string | null>(null);
  const [addFile, setAddFile] = useState<File | null>(null);
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [addSuccess, setAddSuccess] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && items.length === 0) {
      fetchItems();
    }
  }, [isOpen]);

  const fetchItems = async () => {
    setLoading(true);
    const data = await getWardrobe();
    setItems(data.items);
    setLoading(false);
  };

  // File handling
  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setAddError("Please select an image file.");
      return;
    }
    setAddFile(file);
    setAddError(null);
    const reader = new FileReader();
    reader.onload = () => setAddPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  // Add item
  const handleAddItem = async () => {
    if (!addFile) { setAddError("Please choose an image first."); return; }
    setAdding(true);
    setAddError(null);
    setAddSuccess(null);
    try {
      const base64 = await fileToBase64(addFile);
      await addToWardrobe(base64, addLabel);
      setAddSuccess(`✓ "${addLabel}" added to your wardrobe!`);
      setAddFile(null);
      setAddPreview(null);
      setAddLabel(CLOTHING_LABELS[0]);
      const data = await getWardrobe();
      setItems(data.items);
    } catch (err: unknown) {
      setAddError(err instanceof Error ? err.message : "Failed to add item.");
    } finally {
      setAdding(false);
    }
  };

  // Seed sample data
  const handleSeed = async () => {
    setSeeding(true);
    setSeedMsg(null);
    try {
      const res = await seedWardrobe();
      setSeedMsg(`✓ Loaded ${res.added} sample items.`);
      const data = await getWardrobe();
      setItems(data.items);
    } catch (err: unknown) {
      setSeedMsg(`✗ ${err instanceof Error ? err.message : "Seed failed"}`);
    } finally {
      setSeeding(false);
    }
  };

  const categories = ["All", ...Array.from(new Set(items.map((i) => i.label)))];
  const filteredItems =
    selectedCategory === "All"
      ? items
      : items.filter((i) => i.label === selectedCategory);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-[#1A1A1A]/40 backdrop-blur-sm transition-all"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full bg-[#EEF0ED] border-l border-[#DADADE] shadow-[0px_18px_32px_-20px_rgba(55,55,60,0.28)] flex flex-col overflow-hidden font-onest animate-in slide-in-from-right duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#FFFFFF] border-b border-[#DADADE] flex-shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[#527475] text-base">✦</span>
              <h2 className="font-prata text-lg text-[#1A1A1A] font-normal">Smart Closet Intelligence</h2>
            </div>
            <p className="font-exo2 text-[10px] text-[#64646E] mt-0.5">
              {items.length} indexed items in Qdrant Vector Engine
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => { setShowAddPanel((v) => !v); setAddSuccess(null); setAddError(null); }}
              title="Add new clothing"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-xs font-onest font-medium transition-all cursor-pointer ${showAddPanel
                ? "bg-[#1A1A1A] text-[#FFFFFF]"
                : "bg-[#F0F1EF] text-[#1A1A1A] hover:bg-[#E4E0D5] border border-[#DADADE]"
                }`}
            >
              <span>{showAddPanel ? "✕" : "+"}</span>
              {showAddPanel ? "Close" : "Add Item"}
            </button>
            <button
              onClick={onClose}
              className="flex h-7 w-7 items-center justify-center rounded-[6px] bg-[#F0F1EF] hover:bg-[#E4E0D5] text-[#1A1A1A] border border-[#DADADE] transition-colors cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Add Item Panel */}
        {showAddPanel && (
          <div className="flex-shrink-0 border-b border-[#DADADE] bg-[#FFFFFF] px-6 py-5 space-y-3.5">
            <p className="font-prata text-sm text-[#1A1A1A]">Index Clothing Item</p>

            {/* Drop zone */}
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`relative w-full h-32 rounded-[6px] border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all select-none ${dragOver
                ? "border-[#527475] bg-[#E4E0D5]/50"
                : "border-[#DADADE] hover:border-[#527475] bg-[#F0F1EF]"
                }`}
            >
              {addPreview ? (
                <img
                  src={addPreview}
                  alt="preview"
                  className="w-full h-full object-contain rounded-[6px] p-1"
                />
              ) : (
                <>
                  <span className="text-2xl mb-1 text-[#527475]">👗</span>
                  <p className="font-onest text-xs text-[#44464A]">
                    Drag & drop or <span className="text-[#527475] underline">browse</span>
                  </p>
                  <p className="font-exo2 text-[10px] text-[#64646E] mt-0.5">JPG, PNG, WEBP</p>
                </>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              />
            </div>

            {/* Label selector */}
            <div className="space-y-1">
              <label className="font-exo2 text-[10px] uppercase font-semibold text-[#64646E]">Category / Label</label>
              <select
                value={addLabel}
                onChange={(e) => setAddLabel(e.target.value)}
                className="w-full bg-[#FFFFFF] border border-[#DADADE] text-[#1A1A1A] font-onest text-sm rounded-[6px] px-3 py-1.5 focus:outline-none focus:border-[#527475]"
              >
                {CLOTHING_LABELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>

            {/* Feedback */}
            {addError && (
              <p className="font-onest text-xs text-[#1A1A1A] bg-[#F0F1EF] border border-[#DADADE] rounded-[6px] px-3 py-2">{addError}</p>
            )}
            {addSuccess && (
              <p className="font-onest text-xs text-[#527475] bg-[#E4E0D5] border border-[#DADADE] rounded-[6px] px-3 py-2">{addSuccess}</p>
            )}

            {/* Submit */}
            <button
              onClick={handleAddItem}
              disabled={adding || !addFile}
              className="btn-fashn-primary w-full py-2 rounded-[6px] text-xs"
            >
              {adding ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Embedding Vector in Qdrant...
                </>
              ) : (
                "✦ Add to Wardrobe"
              )}
            </button>

            <button
              onClick={handleSeed}
              disabled={seeding}
              className="btn-fashn-secondary w-full py-1.5 rounded-[6px] text-xs"
            >
              {seeding ? "Indexing..." : "Load Sample Clothes Dataset"}
            </button>
            {seedMsg && (
              <p className="font-onest text-xs text-[#527475] bg-[#F0F1EF] border border-[#DADADE] rounded-[6px] px-3 py-1.5">
                {seedMsg}
              </p>
            )}
          </div>
        )}

        {/* Category Filter */}
        <div className="flex gap-1.5 px-6 py-2.5 overflow-x-auto no-scrollbar border-b border-[#DADADE] bg-[#FFFFFF] flex-shrink-0">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-[5px] font-onest text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${selectedCategory === cat
                ? "bg-[#1A1A1A] text-[#FFFFFF]"
                : "bg-[#F0F1EF] text-[#44464A] hover:bg-[#E4E0D5] border border-[#DADADE]"
                }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Items Grid */}
        <div className="flex-1 overflow-y-auto py-4 px-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-48 text-[#64646E] gap-2">
              <div className="w-6 h-6 rounded-full border-2 border-[#1A1A1A] border-t-transparent animate-spin" />
              <p className="font-onest text-xs">Querying vector embeddings...</p>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-center gap-2">
              <span className="text-3xl text-[#527475]">👔</span>
              <p className="font-onest text-sm font-medium text-[#1A1A1A]">No pieces found</p>
              <p className="font-onest text-xs text-[#64646E] max-w-[220px]">
                Add custom items or load demo clothing to begin styling.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {filteredItems.slice(0, visibleLimit).map((item) => (
                  <div
                    key={item.id}
                    className="rounded-[16px] bg-[#FFFFFF] border border-[#DADADE] p-2.5 flex flex-col group relative shadow-sm hover:border-[#527475] transition-all"
                  >
                    <div className="w-full h-32 rounded-[6px] bg-[#F0F1EF] overflow-hidden mb-2">
                      <img
                        src={getRealisticWardrobeImage(item.image_url, item.label)}
                        alt={item.label}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            REALISTIC_CATEGORY_FALLBACKS[item.label] || REALISTIC_CATEGORY_FALLBACKS["default"];
                        }}
                      />
                    </div>
                    <span className="font-onest text-xs font-medium text-[#1A1A1A] line-clamp-1" title={item.name || item.label}>
                      {item.name || item.label}
                    </span>
                    <div className="flex items-center justify-between text-[10px] text-[#64646E] font-exo2 mt-0.5">
                      <span className="uppercase tracking-wider font-semibold text-[#527475]">{item.label}</span>
                      <span>#{String(item.id).slice(0, 8)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => { onSelectItem(item); onClose(); }}
                      className="mt-2 w-full py-1.5 rounded-[6px] bg-[#F0F1EF] hover:bg-[#1A1A1A] text-[11px] font-onest font-medium text-[#1A1A1A] hover:text-[#FFFFFF] border border-[#DADADE] hover:border-[#1A1A1A] transition-all cursor-pointer"
                    >
                      ✦ Style Piece
                    </button>
                  </div>
                ))}
              </div>

              {visibleLimit < filteredItems.length && (
                <div className="flex justify-center pt-1">
                  <button
                    type="button"
                    onClick={() => setVisibleLimit((prev) => Math.min(prev + 30, filteredItems.length))}
                    className="px-4 py-2 rounded-[6px] bg-[#1A1A1A] hover:bg-[#527475] text-[#FFFFFF] font-onest text-[11px] font-medium tracking-wide uppercase transition-colors"
                  >
                    Show More ({visibleLimit} of {filteredItems.length})
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-[#DADADE] bg-[#FFFFFF] flex-shrink-0 text-center">
          <button
            onClick={fetchItems}
            className="font-exo2 text-[10px] uppercase font-semibold text-[#527475] hover:text-[#1A1A1A] cursor-pointer"
          >
            ↻ Sync Closet from Qdrant
          </button>
        </div>
      </div>
    </div>
  );
}
