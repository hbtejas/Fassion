"use client";

interface AgentNetworkModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const NODES = [
  {
    id: "descriptor",
    name: "Descriptor Tool",
    icon: "👁️",
    desc: "Multimodal visual feature extraction & garment classification",
    tech: "Gemini Vision + CLIP",
  },
  {
    id: "vton",
    name: "VTON Tool",
    icon: "📷",
    desc: "Generative Virtual Try-On synthesis on user portrait",
    tech: "Gemini 3 Pro Image",
  },
  {
    id: "retrieval",
    name: "Retrieval Tool [wardrobe]",
    icon: "🧥",
    desc: "Cosine similarity search across indexed wardrobe vectors",
    tech: "Qdrant + Fashion-CLIP 512d",
    badge: "Active DB (23 Items)",
  },
  {
    id: "recommender",
    name: "Recommender Tool",
    icon: "✦",
    desc: "Bespoke outfit combination & color harmony analysis",
    tech: "Gemini 3.1 Flash",
  },
  {
    id: "search",
    name: "Marketplace Search Tool",
    icon: "🛍️",
    desc: "Real-time web discovery for Amazon, Flipkart & Meesho",
    tech: "E-Commerce Scraper",
  },
];

export default function AgentNetworkModal({
  isOpen,
  onClose,
}: AgentNetworkModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1A1A]/50 backdrop-blur-sm p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative max-w-3xl w-full bg-[#FFFFFF] rounded-[16px] p-6 sm:p-8 border border-[#DADADE] shadow-[0px_18px_32px_-20px_rgba(55,55,60,0.28)] overflow-hidden max-h-[90vh] flex flex-col font-onest"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#DADADE] mb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[#527475] text-base">✦</span>
              <h3 className="font-prata text-xl text-[#1A1A1A] font-normal">
                Multi-Agent Architecture & Tool Network
              </h3>
            </div>
            <p className="font-onest text-xs text-[#64646E] mt-1">
              Autonomous LangGraph orchestrator directing 5 specialized fashion tool spokes
            </p>
          </div>
          <button
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-[6px] bg-[#F0F1EF] hover:bg-[#E4E0D5] text-[#1A1A1A] border border-[#DADADE] transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Interactive Network Diagram */}
        <div className="overflow-y-auto pr-1 flex-1 space-y-6">
          {/* Central Hub Card */}
          <div className="mx-auto max-w-md p-5 rounded-[16px] bg-[#E4E0D5] border border-[#DADADE] shadow-sm text-center relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-[5px] font-exo2 text-[9px] font-semibold bg-[#1A1A1A] text-[#FFFFFF] tracking-wider uppercase">
              Central Orchestrator
            </div>
            <div className="text-2xl mb-1 text-[#1A1A1A]">⚡</div>
            <h4 className="font-prata text-base text-[#1A1A1A] font-normal">
              Stylist Agent (LangGraph Hub)
            </h4>
            <p className="font-onest text-xs text-[#44464A] mt-1 leading-[18px]">
              Maintains session state, parses fashion queries, routes requests to specialist tools, and synthesizes bespoke wardrobe recommendations.
            </p>
            <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-[5px] font-exo2 text-[10px] bg-[#FFFFFF] border border-[#DADADE] text-[#44464A]">
              <span>Model: Gemini 3.1 Flash</span>
              <span>•</span>
              <span className="text-[#527475] font-semibold">● Ready</span>
            </div>
          </div>

          {/* Connected Spokes Grid */}
          <div>
            <h5 className="font-exo2 text-[10px] font-semibold text-[#527475] uppercase tracking-wider mb-3">
              Specialist Spoke Tools (Bidirectional Protocol)
            </h5>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {NODES.map((node) => (
                <div
                  key={node.id}
                  className="p-4 rounded-[6px] border border-[#DADADE] bg-[#F0F1EF] hover:border-[#527475] transition-all"
                >
                  <div className="flex items-start justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xl text-[#527475]">{node.icon}</span>
                      <h5 className="font-onest text-sm font-medium text-[#1A1A1A]">{node.name}</h5>
                    </div>
                    {node.badge && (
                      <span className="px-2 py-0.5 rounded-[5px] font-exo2 text-[9px] font-semibold bg-[#E4E0D5] text-[#1A1A1A] border border-[#DADADE]">
                        {node.badge}
                      </span>
                    )}
                  </div>
                  <p className="font-onest text-xs text-[#64646E] mb-2 leading-relaxed">
                    {node.desc}
                  </p>
                  <div className="flex items-center justify-between pt-2 border-t border-[#DADADE] font-exo2 text-[10px] text-[#64646E]">
                    <span>Engine: {node.tech}</span>
                    <span className="text-[#527475] font-semibold">Ready</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-[#DADADE] flex justify-between items-center text-xs font-onest text-[#64646E]">
          <span className="font-exo2 text-[10px]">Real-time Multi-Agent Loop Active</span>
          <button
            onClick={onClose}
            className="btn-fashn-primary px-4 py-2 rounded-[6px] text-xs"
          >
            Back to Studio
          </button>
        </div>
      </div>
    </div>
  );
}
