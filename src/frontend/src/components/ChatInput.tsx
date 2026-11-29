"use client";

import { useState, useRef, ChangeEvent, FormEvent, KeyboardEvent } from "react";

interface ChatInputProps {
  onSendMessage: (message: string, images: File[]) => void;
  isLoading: boolean;
  onSelectSuggestion?: (text: string) => void;
}

const SUGGESTIONS = [
  { label: "✨ Complexion & Silhouette", prompt: "Analyze my skin tone and body type from my uploaded photo, and recommend flattering colors and tailoring guidelines." },
  { label: "🛍️ Shop Amazon & Flipkart", prompt: "Find a flattering emerald green party dress on Amazon, Flipkart, or Meesho that suits my skin tone and frame." },
  { label: "👗 Meesho Cocktail & Party", prompt: "Search Meesho and Amazon for an elegant cocktail outfit tailored for my silhouette." },
  { label: "🍸 Evening Gala Closet", prompt: "Recommend an elegant evening gala outfit with shoes and a stylish coat from my wardrobe." },
  { label: "💼 Sharp Business", prompt: "Create a sophisticated business outfit pairing tailored trousers with a jacket." },
];

export default function ChatInput({
  onSendMessage,
  isLoading,
}: ChatInputProps) {
  const [message, setMessage] = useState("");
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (e?: FormEvent) => {
    if (e) e.preventDefault();

    if (message.trim() || selectedImages.length > 0) {
      onSendMessage(message, selectedImages);
      setMessage("");
      setSelectedImages([]);
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleImageSelect = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setSelectedImages((prev) => [...prev, ...files]);
    }
  };

  const removeImage = (index: number) => {
    setSelectedImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSuggestionClick = (prompt: string) => {
    if (isLoading) return;
    onSendMessage(prompt, selectedImages);
    setMessage("");
    setSelectedImages([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  return (
    <div className="border-t border-[#DADADE] bg-[#EEF0ED] p-4 sm:p-5">
      <div className="max-w-4xl mx-auto space-y-3">
        {/* Quick Suggestion Chips */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {SUGGESTIONS.map((s, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSuggestionClick(s.prompt)}
              className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-onest font-medium bg-[#F0F1EF] hover:bg-[#E4E0D5] border border-[#DADADE] hover:border-[#527475] text-[#44464A] hover:text-[#1A1A1A] transition-all cursor-pointer shadow-sm"
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Selected Image Pills */}
        {selectedImages.length > 0 && (
          <div className="flex flex-wrap gap-2.5 p-2 rounded-[6px] bg-[#FFFFFF] border border-[#DADADE]">
            {selectedImages.map((file, index) => (
              <div key={index} className="relative group/pill flex items-center gap-1.5 p-1 rounded-[6px] bg-[#F0F1EF] border border-[#DADADE]">
                <img
                  src={URL.createObjectURL(file)}
                  alt={`Upload ${index + 1}`}
                  className="h-10 w-10 rounded-[5px] object-cover border border-[#DADADE]"
                />
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="px-1.5 py-1 text-[10px] text-[#64646E] hover:text-[#1A1A1A] transition-colors cursor-pointer"
                  title="Remove image"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Main Input Bar */}
        <form onSubmit={handleSubmit} className="flex items-end gap-2.5 bg-[#FFFFFF] rounded-[16px] p-2 sm:p-2.5 shadow-[0px_18px_55px_-32px_rgba(55,55,60,0.24)] border border-[#DADADE] focus-within:border-[#527475] transition-colors">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageSelect}
            accept="image/*"
            multiple
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Attach reference portrait or item images"
            className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-[6px] bg-[#F0F1EF] hover:bg-[#E4E0D5] text-[#44464A] hover:text-[#1A1A1A] transition-all border border-[#DADADE] cursor-pointer"
            disabled={isLoading}
          >
            📷
          </button>

          <textarea
            ref={textareaRef}
            rows={1}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              e.target.style.height = "auto";
              e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
            }}
            onKeyDown={handleKeyDown}
            placeholder="Ask your Fashion Pro stylist (e.g. 'Style an outfit with black shoes from my closet')..."
            className="flex-1 max-h-32 bg-transparent px-2 py-2 text-sm font-onest text-[#1A1A1A] placeholder:text-[#64646E] focus:outline-none resize-none leading-relaxed"
            disabled={isLoading}
          />

          <button
            type="submit"
            disabled={isLoading || (!message.trim() && selectedImages.length === 0)}
            className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-[6px] bg-[#1A1A1A] hover:bg-[#44464A] text-[#FFFFFF] font-exo2 font-semibold shadow-sm disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            {isLoading ? (
              <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              "→"
            )}
          </button>
        </form>

        <p className="font-exo2 text-[10px] text-center text-[#64646E]">
          Powered by Gemini 3.1 & Qdrant Vector Engine · Press <kbd className="px-1 py-0.5 rounded bg-[#F0F1EF] border border-[#DADADE] text-[#44464A]">Enter</kbd> to submit
        </p>
      </div>
    </div>
  );
}
