"use client";

import { useRef } from "react";

interface ModelPhotoModalProps {
  isOpen: boolean;
  onClose: () => void;
  previewUrl: string | null;
  onSetFile: (file: File | null) => void;
  onAnalyze?: () => void;
}

export default function ModelPhotoModal({
  isOpen,
  onClose,
  previewUrl,
  onSetFile,
  onAnalyze,
}: ModelPhotoModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1A1A]/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="relative max-w-md w-full bg-[#FFFFFF] rounded-[16px] p-6 border border-[#DADADE] shadow-[0px_18px_32px_-20px_rgba(55,55,60,0.28)] font-onest"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#DADADE] mb-4">
          <div className="flex items-center gap-2">
            <span className="text-[#527475] text-base">✦</span>
            <h3 className="font-prata text-lg text-[#1A1A1A] font-normal">Reference Portrait Profile</h3>
          </div>
          <button
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-[6px] bg-[#F0F1EF] hover:bg-[#E4E0D5] text-[#1A1A1A] border border-[#DADADE] transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        <p className="font-onest text-sm text-[#44464A] mb-5 leading-[20px]">
          Upload a portrait or full-body photo. The Fashion Pro styling engine analyzes undertones, silhouette proportions, and draping for virtual try-on.
        </p>

        <input
          type="file"
          ref={fileInputRef}
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0] || null;
            onSetFile(file);
          }}
        />

        {previewUrl ? (
          <div className="space-y-4">
            <div className="relative mx-auto w-48 h-64 rounded-[6px] overflow-hidden border-2 border-[#527475] shadow-md">
              <img
                src={previewUrl}
                alt="Your model avatar"
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-[5px] font-exo2 text-[10px] font-semibold bg-[#1A1A1A] text-[#FFFFFF]">
                Active Profile
              </span>
            </div>

            <div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onAnalyze) onAnalyze();
                }}
                className="w-full py-2.5 rounded-[6px] bg-[#1A1A1A] hover:bg-[#44464A] text-[#FFFFFF] font-onest font-medium text-xs shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>✦ Analyze Visage & Silhouette</span>
              </button>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 py-2 rounded-[6px] bg-[#F0F1EF] hover:bg-[#E4E0D5] text-[#1A1A1A] text-xs font-onest font-medium border border-[#DADADE] transition-colors cursor-pointer"
              >
                Change Photo
              </button>
              <button
                type="button"
                onClick={() => {
                  onSetFile(null);
                }}
                className="py-2 px-4 rounded-[6px] bg-[#F0F1EF] hover:bg-[#E4E0D5] text-[#64646E] hover:text-[#1A1A1A] text-xs font-onest font-medium border border-[#DADADE] transition-colors cursor-pointer"
              >
                Remove
              </button>
            </div>
          </div>
        ) : (
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-[#DADADE] hover:border-[#527475] rounded-[6px] p-8 text-center cursor-pointer transition-colors bg-[#F0F1EF] hover:bg-[#E4E0D5]/50"
          >
            <div className="mx-auto w-10 h-10 rounded-[6px] bg-[#FFFFFF] border border-[#DADADE] flex items-center justify-center text-lg mb-3 text-[#527475]">
              📷
            </div>
            <p className="font-onest text-sm font-medium text-[#1A1A1A] mb-1">Select Reference Image</p>
            <p className="font-exo2 text-[10px] text-[#64646E]">PNG, JPG, or WEBP up to 10MB</p>
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="btn-fashn-primary px-5 py-2.5 rounded-[6px] text-xs"
          >
            Save & Close
          </button>
        </div>
      </div>
    </div>
  );
}
