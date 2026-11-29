"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import ChatMessage from "@/components/ChatMessage";
import ChatInput from "@/components/ChatInput";
import ModelPhotoModal from "@/components/ModelPhotoModal";
import WardrobeDrawer from "@/components/WardrobeDrawer";
import AgentNetworkModal from "@/components/AgentNetworkModal";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/context/AuthContext";
import { Message, WardrobeItem } from "@/types";
import { sendChatMessage, getWardrobe, fileToBase64 } from "@/lib/api";

const WELCOME_MESSAGE: Message = {
  id: "welcome-1",
  role: "assistant",
  content: `### Welcome to Fashion Pro AI Studio ✦

I am your **Autonomous Fashion Pro Stylist & Silhouette Architect**, coordinating real-time vector wardrobe retrieval and multi-agent discovery.

**What we can explore together:**
* **Complexion & Silhouette Analysis**: Upload your reference photo to compute undertones, radiance, and flattering tailoring guidelines.
* **Smart Closet Curation**: Match pieces from your indexed wardrobe with 512-dimension CLIP embeddings.
* **Live Marketplace Discovery**: Fetch matching designer apparel from **Amazon, Flipkart, and Meesho**.
* **Generative Virtual Try-On**: Visualize curated ensembles draped onto your model profile.

*Upload your reference photo or select a quick prompt below to begin!*`,
  timestamp: "2026-10-18T18:00:00.000Z",
};

export default function AppPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);

  // Model photo states
  const [modelPhotoFile, setModelPhotoFile] = useState<File | null>(null);
  const [modelPhotoPreview, setModelPhotoPreview] = useState<string | null>(null);
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);

  // Wardrobe drawer state
  const [isWardrobeOpen, setIsWardrobeOpen] = useState(false);
  const [wardrobeCount, setWardrobeCount] = useState<number>(0);

  // Agent network modal state
  const [isNetworkModalOpen, setIsNetworkModalOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let sid = localStorage.getItem("fashion_session_id");
    if (!sid) {
      sid = "sess_" + Math.random().toString(36).substring(2, 10);
      localStorage.setItem("fashion_session_id", sid);
    }
    setSessionId(sid);

    getWardrobe().then((data) => {
      setWardrobeCount(data.total);
    });
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSetModelPhoto = (file: File | null) => {
    setModelPhotoFile(file);
    if (file) {
      const url = URL.createObjectURL(file);
      setModelPhotoPreview(url);
    } else {
      setModelPhotoPreview(null);
    }
  };

  const handleAnalyzePhoto = async () => {
    if (!modelPhotoFile) return;
    const prompt =
      "Analyze my skin tone and body type from my uploaded photo, and recommend flattering colors and tailoring guidelines.";
    await handleSendMessage(prompt, [modelPhotoFile]);
  };

  const handleSendMessage = async (text: string, images: File[] = []) => {
    if (!text.trim() && images.length === 0) return;

    let base64Images: string[] = [];
    try {
      base64Images = await Promise.all(images.map((f) => fileToBase64(f)));
    } catch {
      // Continue without base64 images if encoding fails
    }

    const userMsg: Message = {
      id: "msg-" + Date.now(),
      role: "user",
      content: text,
      timestamp: new Date().toISOString(),
      images: images.map((f, i) => ({
        image_id: "upload-" + i,
        url: URL.createObjectURL(f),
        type: "inspiration_piece",
      })),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      let modelPhotoB64: string | undefined;
      if (modelPhotoFile) {
        try {
          modelPhotoB64 = await fileToBase64(modelPhotoFile);
        } catch {
          // ignore
        }
      }

      const response = await sendChatMessage(
        text,
        base64Images,
        sessionId || undefined,
        modelPhotoB64
      );

      const botMsg: Message = {
        id: "msg-" + (Date.now() + 1),
        role: "assistant",
        content: response.reply,
        timestamp: new Date().toISOString(),
        images: response.retrieved_images,
        analysis: response.analysis,
        products: response.products,
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch {
      const errorMsg: Message = {
        id: "err-" + Date.now(),
        role: "assistant",
        content:
          "I encountered an issue processing your styling request. Please verify the backend service is running or try a different prompt.",
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectWardrobeItem = (item: WardrobeItem) => {
    handleSendMessage(`Please create a complete outfit built around this ${item.label}.`);
  };

  const handleClearHistory = () => {
    const newSid = "sess_" + Math.random().toString(36).substring(2, 10);
    localStorage.setItem("fashion_session_id", newSid);
    setSessionId(newSid);
    setMessages([WELCOME_MESSAGE]);
  };

  return (
    <div className="flex flex-col h-screen bg-[#EEF0ED] text-[#1A1A1A] font-onest overflow-hidden">
      {/* Universal Navbar */}
      <Navbar />

      {/* Sub-header / Studio Toolbar */}
      <header className="flex-shrink-0 flex items-center justify-between px-4 sm:px-6 py-2.5 bg-[#F0F1EF] border-b border-[#DADADE]">
        <div className="flex items-center gap-2">
          <span className="font-prata text-sm text-[#1A1A1A] font-normal">Fashion Pro Studio</span>
          <span className="font-exo2 text-[10px] text-[#64646E] hidden sm:inline" suppressHydrationWarning>
            · Session: <code className="text-[#1A1A1A]" suppressHydrationWarning>{sessionId?.slice(0, 10) || "Active"}</code>
          </span>
          {user && (
            <span className="font-exo2 text-[10px] font-semibold uppercase px-2 py-0.5 rounded-[5px] bg-[#E4E0D5] text-[#1A1A1A] border border-[#DADADE]" suppressHydrationWarning>
              {user.tier}
            </span>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Model Photo Button */}
          <button
            onClick={() => setIsPhotoModalOpen(true)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-xs font-onest font-medium border transition-all cursor-pointer ${
              modelPhotoPreview
                ? "bg-[#FFFFFF] text-[#527475] border-[#527475] shadow-sm"
                : "bg-[#FFFFFF] text-[#44464A] border-[#DADADE] hover:bg-[#E4E0D5]"
            }`}
          >
            <span>📷</span>
            <span className="hidden sm:inline">Reference Photo</span>
            {modelPhotoPreview && <span className="w-1.5 h-1.5 rounded-full bg-[#527475]" />}
          </button>

          {/* Wardrobe Drawer Button */}
          <button
            onClick={() => setIsWardrobeOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-xs font-onest font-medium bg-[#FFFFFF] hover:bg-[#E4E0D5] text-[#1A1A1A] border border-[#DADADE] transition-all cursor-pointer shadow-sm"
          >
            <span>🧥</span>
            <span className="hidden sm:inline">Smart Closet</span>
            {wardrobeCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full font-exo2 text-[10px] bg-[#1A1A1A] text-[#FFFFFF] font-semibold">
                {wardrobeCount}
              </span>
            )}
          </button>

          {/* Agent Architecture */}
          <button
            onClick={() => setIsNetworkModalOpen(true)}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-xs font-onest font-medium bg-[#FFFFFF] hover:bg-[#E4E0D5] text-[#44464A] border border-[#DADADE] transition-all cursor-pointer shadow-sm"
          >
            <span>🕸️</span>
            <span>Agent Spokes</span>
          </button>

          {/* Clear Session */}
          <button
            onClick={handleClearHistory}
            title="Reset conversation"
            className="p-1.5 rounded-[6px] bg-[#FFFFFF] hover:bg-[#E4E0D5] text-[#64646E] hover:text-[#1A1A1A] border border-[#DADADE] transition-colors cursor-pointer"
          >
            🗑️
          </button>
        </div>
      </header>

      {/* Main Workspace Body with Focused Chat Stream */}
      <div className="flex-1 flex overflow-hidden relative">
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          <div className="max-w-4xl mx-auto space-y-4">
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}

            {isLoading && (
              <div className="flex items-center gap-3 p-4 rounded-[16px] bg-[#FFFFFF] max-w-sm border border-[#DADADE] shadow-[0px_2px_12px_-2px_rgba(175,162,158,0.35)] animate-pulse">
                <div className="w-7 h-7 rounded-[6px] bg-[#1A1A1A] flex items-center justify-center text-white font-exo2 text-xs">
                  ✦
                </div>
                <div className="space-y-1">
                  <p className="font-onest text-xs font-medium text-[#1A1A1A]">Fashion Pro Synthesizing...</p>
                  <p className="font-onest text-[10px] text-[#64646E]">
                    Consulting visual descriptor, vector closet & search spokes
                  </p>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </main>
      </div>

      {/* Input Bar */}
      <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />

      {/* Modals & Drawers */}
      <ModelPhotoModal
        isOpen={isPhotoModalOpen}
        onClose={() => setIsPhotoModalOpen(false)}
        previewUrl={modelPhotoPreview}
        onSetFile={handleSetModelPhoto}
        onAnalyze={handleAnalyzePhoto}
      />

      <WardrobeDrawer
        isOpen={isWardrobeOpen}
        onClose={() => setIsWardrobeOpen(false)}
        onSelectItem={handleSelectWardrobeItem}
      />

      <AgentNetworkModal
        isOpen={isNetworkModalOpen}
        onClose={() => setIsNetworkModalOpen(false)}
      />
    </div>
  );
}
