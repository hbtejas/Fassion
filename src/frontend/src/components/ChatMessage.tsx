"use client";

import { useState } from "react";
import { Message, ImageResult } from "@/types";
import ImageModal from "./ImageModal";
import { ProfileAnalysisCard } from "./ProfileAnalysisCard";
import { ProductCard } from "./ProductCard";

interface ChatMessageProps {
  message: Message;
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === "user";
  const [selectedImage, setSelectedImage] = useState<ImageResult | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Lightweight markdown formatter for bold, lists, and line breaks
  const renderFormattedContent = (content: string) => {
    const lines = content.split("\n");
    return lines.map((line, idx) => {
      // Bold handling
      const parts = line.split(/(\*\*.*?\*\*)/g);
      const renderedLine = parts.map((part, pIdx) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={pIdx} className={`font-semibold ${isUser ? "text-[#FFFFFF]" : "text-[#1A1A1A]"}`}>
              {part.slice(2, -2)}
            </strong>
          );
        }
        return part;
      });

      // Bullet points
      if (line.trim().startsWith("* ") || line.trim().startsWith("- ")) {
        return (
          <li key={idx} className={`ml-4 list-disc my-1 leading-relaxed ${isUser ? "text-[#FFFFFF]/90" : "text-[#44464A]"}`}>
            {renderedLine}
          </li>
        );
      }

      // Numbered lists
      if (/^\d+\.\s/.test(line.trim())) {
        return (
          <div key={idx} className={`my-1.5 pl-2 border-l-2 ${isUser ? "border-white/40 text-[#FFFFFF]" : "border-[#527475] text-[#44464A]"} leading-relaxed`}>
            {renderedLine}
          </div>
        );
      }

      // Headings
      if (line.trim().startsWith("### ")) {
        return (
          <h4 key={idx} className={`font-prata text-base font-normal mt-3 mb-1 ${isUser ? "text-[#FFFFFF]" : "text-[#1A1A1A]"}`}>
            {line.trim().slice(4)}
          </h4>
        );
      }

      if (!line.trim()) {
        return <div key={idx} className="h-2" />;
      }

      return (
        <p key={idx} className={`my-1 leading-relaxed ${isUser ? "text-[#FFFFFF]" : "text-[#44464A]"}`}>
          {renderedLine}
        </p>
      );
    });
  };

  return (
    <>
      <div className={`flex ${isUser ? "justify-end" : "justify-start"} mb-6 group animate-in fade-in duration-200`}>
        <div className={`flex gap-3 max-w-[85%] sm:max-w-[78%] ${isUser ? "flex-row-reverse" : "flex-row"}`}>
          {/* Avatar */}
          <div
            className={`flex-shrink-0 h-8 w-8 rounded-[6px] flex items-center justify-center font-exo2 text-[11px] font-semibold tracking-wider ${
              isUser
                ? "bg-[#1A1A1A] text-[#FFFFFF]"
                : "bg-[#E4E0D5] text-[#1A1A1A] border border-[#DADADE]"
            }`}
          >
            {isUser ? "YOU" : "FA"}
          </div>

          {/* Bubble Container */}
          <div className="flex flex-col">
            <div className={`flex items-center gap-2 mb-1 px-1 ${isUser ? "justify-end" : "justify-start"}`}>
              <span className="font-onest text-xs font-medium text-[#64646E]">
                {isUser ? "You" : "Fashion Pro Stylist"}
              </span>
              <span className="font-exo2 text-[10px] text-[#64646E]" suppressHydrationWarning>
                {new Date(message.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </span>
            </div>

            <div
              className={`rounded-[16px] px-5 py-4 text-sm font-onest ${
                isUser
                  ? "bg-[#1A1A1A] text-[#FFFFFF] shadow-sm rounded-tr-[5px]"
                  : "bg-[#FFFFFF] text-[#1A1A1A] border border-[#DADADE] shadow-[0px_2px_12px_-2px_rgba(175,162,158,0.35)] rounded-tl-[5px]"
              }`}
            >
              <div className="break-words">{renderFormattedContent(message.content)}</div>

              {/* Skin Tone and Body Type Profile Analysis Card */}
              {message.analysis && (
                <ProfileAnalysisCard analysis={message.analysis} />
              )}

              {/* Real-time E-Commerce Recommendations */}
              {message.products && message.products.length > 0 && (
                <div className="mt-5 pt-4 border-t border-[#DADADE]">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-exo2 text-[10px] font-semibold text-[#527475] uppercase tracking-wider flex items-center gap-1.5">
                      <span>🛍️</span> Curated Online Finds ({message.products.length})
                    </span>
                    <span className="font-exo2 text-[10px] text-[#64646E]">Amazon · Flipkart · Meesho</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {message.products.map((product, pIdx) => (
                      <ProductCard key={pIdx} product={product} />
                    ))}
                  </div>
                </div>
              )}

              {/* Wardrobe / Result Images */}
              {message.images && message.images.length > 0 && (
                <div className="mt-4 pt-3 border-t border-[#DADADE]">
                  <span className="font-exo2 text-[10px] font-semibold text-[#527475] uppercase tracking-wider block mb-2">
                    {isUser ? `Attached Reference (${message.images.length})` : `Retrieved Wardrobe Pieces (${message.images.length})`}
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {message.images.map((img) => (
                      <div
                        key={img.image_id}
                        onClick={() => setSelectedImage(img)}
                        className="group/img relative rounded-[6px] overflow-hidden bg-[#F0F1EF] border border-[#DADADE] cursor-pointer hover:border-[#527475] transition-all hover:scale-[1.02] shadow-sm"
                      >
                        <img
                          src={img.url}
                          alt="Wardrobe piece"
                          className="h-28 w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-90 flex flex-col justify-end p-2">
                          <span className="font-exo2 text-[10px] font-medium text-white truncate">
                            ID: {img.image_id}
                          </span>
                          <span className="font-exo2 text-[9px] text-[#E4E0D5] uppercase font-semibold">
                            {img.type.replace("_", " ")}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Micro action bar */}
            {!isUser && (
              <div className="flex items-center gap-2 mt-1.5 px-2">
                <button
                  onClick={handleCopy}
                  className="font-onest text-[11px] text-[#64646E] hover:text-[#1A1A1A] flex items-center gap-1 transition-colors cursor-pointer"
                >
                  {copied ? "✓ Copied" : "📋 Copy"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <ImageModal
        isOpen={!!selectedImage}
        onClose={() => setSelectedImage(null)}
        imageUrl={selectedImage?.url || null}
        title={`Wardrobe Item ${selectedImage?.image_id || ""}`}
        type={selectedImage?.type}
      />
    </>
  );
}
