"use client";

interface ImageModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string | null;
  title?: string;
  type?: string;
}

export default function ImageModal({
  isOpen,
  onClose,
  imageUrl,
  title,
  type,
}: ImageModalProps) {
  if (!isOpen || !imageUrl) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1A1A]/50 backdrop-blur-sm p-4 transition-all"
      onClick={onClose}
    >
      <div
        className="relative max-w-2xl w-full bg-[#FFFFFF] rounded-[16px] p-5 overflow-hidden border border-[#DADADE] shadow-[0px_18px_32px_-20px_rgba(55,55,60,0.28)] font-onest"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#DADADE] mb-4">
          <div>
            <span className="font-exo2 text-[10px] font-semibold tracking-wider text-[#527475] uppercase">
              {type || "Wardrobe Piece"}
            </span>
            <h3 className="font-prata text-lg font-normal text-[#1A1A1A]">{title || "Item Preview"}</h3>
          </div>
          <button
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-[6px] bg-[#F0F1EF] hover:bg-[#E4E0D5] text-[#1A1A1A] border border-[#DADADE] transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="flex justify-center bg-[#F0F1EF] rounded-[6px] border border-[#DADADE] overflow-hidden max-h-[70vh] p-2">
          <img
            src={imageUrl}
            alt={title || "Item"}
            className="max-h-[62vh] w-auto object-contain rounded-[5px]"
          />
        </div>

        <div className="mt-4 flex items-center justify-between text-xs font-onest text-[#64646E]">
          <span className="font-exo2 text-[10px]">Fashion Pro Wardrobe Intelligence</span>
          <a
            href={imageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#527475] hover:text-[#1A1A1A] font-medium"
          >
            Open Original ↗
          </a>
        </div>
      </div>
    </div>
  );
}
