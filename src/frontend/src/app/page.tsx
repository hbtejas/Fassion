"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import ThreeFashionScene from "@/components/ThreeFashionScene";
import Card3DTilt from "@/components/Card3DTilt";
import Logo from "@/components/Logo";
import { useAuth } from "@/context/AuthContext";

const FEATURES = [
  {
    icon: "✦",
    title: "Silhouette & Fit Tailoring",
    desc: "Bespoke silhouette classification and custom tailoring guidelines based on body frame, posture, and proportion analysis.",
    tag: "Silhouette AI",
  },
  {
    icon: "◈",
    title: "Visage & Complexion Harmonies",
    desc: "Analyze skin undertones and radiance to compute flattering color swatches and personalized styling palettes.",
    tag: "Gemini Vision",
  },
  {
    icon: "⬡",
    title: "Qdrant Vector Smart Closet",
    desc: "Sub-50ms cosine similarity matching retrieved fashion pieces with 512-dimension multimodal CLIP embeddings.",
    tag: "Vector DB",
  },
  {
    icon: "◇",
    title: "Live E-Commerce Discovery",
    desc: "Real-time search discovering matching designer apparel from Amazon, Flipkart, and Meesho within your budget.",
    tag: "Marketplace",
  },
  {
    icon: "⬢",
    title: "Capsule Wardrobe Architect",
    desc: "Assemble cohesive multi-piece outfits combining your existing closet items with newly discovered fashion finds.",
    tag: "Styling Hub",
  },
  {
    icon: "❖",
    title: "Autonomous Agent Orchestrator",
    desc: "LangGraph hub coordinating specialist spokes: Descriptor, Recommender, Web Search, and Vector Retrieval.",
    tag: "LangGraph",
  },
];

const PROMPTS = [
  "Analyze my skin tone & silhouette and recommend an emerald cocktail gown",
  "Find a velvet blazer under ₹2,999 on Amazon and Flipkart that matches my trousers",
  "Assemble a gala look combining my black stilettos and silk trench coat",
  "Style a sharp executive boardroom outfit with tailored wide-leg trousers",
];

export default function LandingPage() {
  const { user } = useAuth();
  const [activePrompt, setActivePrompt] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActivePrompt((prev) => (prev + 1) % PROMPTS.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-[#EEF0ED] text-[#1A1A1A] font-onest selection:bg-[#E4E0D5] selection:text-[#1A1A1A] overflow-x-hidden">
      {/* Universal Navbar */}
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-12 pb-20 md:pt-20 md:pb-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Hero Copy & CTA */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[6px] bg-[#FFFFFF] border border-[#DADADE] shadow-[0px_1px_0px_0px_rgba(255,255,255,0.1)_inset]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#527475]" />
              <span className="font-exo2 text-[10px] font-semibold tracking-wider uppercase text-[#527475]">
                FASHION PRO · AI STUDIO 2026
              </span>
            </div>

            <h1 className="font-prata text-4xl sm:text-5xl lg:text-9 font-normal tracking-tight text-[#1A1A1A] leading-[1.08]">
              Next-Gen AI for <br />
              <span className="italic text-[#527475]">Fashion & Styling</span>
            </h1>

            <p className="font-onest text-base sm:text-lg text-[#44464A] max-w-2xl font-normal leading-[24px]">
              Fashion Pro delivers intelligent silhouette analysis, vector wardrobe retrieval, complexion harmony swatches, and real-time e-commerce discovery for creators and stylists.
            </p>

            {/* Interactive Rotating Prompt Preview */}
            <div className="p-4 rounded-[16px] bg-[#FFFFFF] border border-[#DADADE] shadow-[0px_2px_12px_-2px_rgba(175,162,158,0.35)] max-w-xl">
              <span className="font-exo2 text-[10px] uppercase font-semibold tracking-wider text-[#527475] block mb-1">
                Ask Fashion Pro Stylist:
              </span>
              <p className="font-onest text-sm font-medium text-[#1A1A1A] transition-all duration-300 min-h-[44px] flex items-center">
                &ldquo;{PROMPTS[activePrompt]}&rdquo;
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/app"
                className="btn-fashn-primary px-6 py-3 rounded-[6px] text-sm group"
              >
                <span>Launch Stylist Studio</span>
                <span className="transform group-hover:translate-x-1 transition-transform">→</span>
              </Link>

              <Link
                href="/login"
                className="btn-fashn-secondary px-5 py-3 rounded-[6px] text-sm"
              >
                <span>Sign In / Demo Access</span>
              </Link>

              <Link
                href="/dashboard"
                className="px-4 py-3 rounded-[6px] text-[#527475] hover:text-[#1A1A1A] text-sm font-medium transition-colors"
              >
                Smart Closet →
              </Link>
            </div>

            {/* Quick Demo Credentials */}
            <div className="flex items-center gap-4 pt-2 text-xs text-[#64646E] font-onest">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#527475]" />
                <span>Admin: <code className="font-exo2 text-[#1A1A1A] font-medium">admin@luminacouture.ai</code></span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#527475]" />
                <span>VIP: <code className="font-exo2 text-[#1A1A1A] font-medium">vip@luminacouture.ai</code></span>
              </div>
            </div>
          </div>

          {/* Right Column: 3D Interactive Three.js Gem Showcase */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center relative">
            <Card3DTilt maxTilt={8} className="w-full">
              <div className="relative rounded-[16px] p-6 bg-[#FFFFFF] border border-[#DADADE] shadow-[0px_18px_55px_-32px_rgba(55,55,60,0.24)] overflow-hidden">
                <div className="flex items-center justify-between pb-3 mb-2 border-b border-[#DADADE]">
                  <div className="flex items-center gap-2">
                    <span className="text-[#527475] text-sm">✦</span>
                    <span className="font-exo2 text-[10px] font-semibold text-[#1A1A1A] tracking-wider uppercase">
                      Fashion Pro Runway Gem
                    </span>
                  </div>
                  <span className="font-exo2 text-[10px] px-2 py-0.5 rounded-[5px] bg-[#F0F1EF] text-[#527475] border border-[#DADADE]">
                    WebGL 60FPS
                  </span>
                </div>

                <div className="w-full h-[320px] relative">
                  <ThreeFashionScene className="w-full h-full" />
                </div>

                <div className="mt-2 pt-3 border-t border-[#DADADE] flex items-center justify-between text-xs font-onest">
                  <span className="text-[#64646E]">Interactive 3D viewport</span>
                  <Link
                    href="/app"
                    className="text-[#527475] hover:text-[#1A1A1A] font-medium flex items-center gap-1 transition-colors"
                  >
                    <span>Open Studio</span>
                    <span>↗</span>
                  </Link>
                </div>
              </div>
            </Card3DTilt>
          </div>
        </div>
      </section>

      {/* Silhouette & Tailoring Showcase Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-[#DADADE]">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="font-exo2 text-[10px] uppercase tracking-wider text-[#527475] font-semibold">
            Bespoke Styling Architecture
          </span>
          <h2 className="font-prata text-3xl sm:text-4xl font-normal text-[#1A1A1A] mt-2">
            Visage & Silhouette Intelligence
          </h2>
          <p className="font-onest text-sm text-[#44464A] mt-3 leading-[20px]">
            Fashion Pro multi-agent vision framework computing posture proportions, undertones, and flattering apparel guidelines.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-[16px] bg-[#FFFFFF] border border-[#DADADE] shadow-[0px_2px_12px_-2px_rgba(175,162,158,0.35)] hover:border-[#527475] transition-all">
            <div className="w-10 h-10 rounded-[6px] bg-[#F0F1EF] border border-[#DADADE] flex items-center justify-center text-lg text-[#527475] mb-4">
              📐
            </div>
            <h4 className="font-prata text-lg font-normal text-[#1A1A1A] mb-2">Precision Silhouette Analysis</h4>
            <p className="font-onest text-xs text-[#64646E] leading-relaxed">
              Determines body frame balance (Hourglass, Pear, Rectangle, Athletic, Inverted Triangle) and provides tailored necklines, hemlines, and waist-cinching advice.
            </p>
          </div>

          <div className="p-6 rounded-[16px] bg-[#FFFFFF] border border-[#DADADE] shadow-[0px_2px_12px_-2px_rgba(175,162,158,0.35)] hover:border-[#527475] transition-all">
            <div className="w-10 h-10 rounded-[6px] bg-[#F0F1EF] border border-[#DADADE] flex items-center justify-center text-lg text-[#527475] mb-4">
              🎨
            </div>
            <h4 className="font-prata text-lg font-normal text-[#1A1A1A] mb-2">Flattering Radiance Swatches</h4>
            <p className="font-onest text-xs text-[#64646E] leading-relaxed">
              Calculates seasonal color harmonies (Warm Autumn, Cool Winter, Soft Summer, Bright Spring) with interactive color swatches that enhance your natural complexion.
            </p>
          </div>

          <div className="p-6 rounded-[16px] bg-[#FFFFFF] border border-[#DADADE] shadow-[0px_2px_12px_-2px_rgba(175,162,158,0.35)] hover:border-[#527475] transition-all">
            <div className="w-10 h-10 rounded-[6px] bg-[#F0F1EF] border border-[#DADADE] flex items-center justify-center text-lg text-[#527475] mb-4">
              ⚡
            </div>
            <h4 className="font-prata text-lg font-normal text-[#1A1A1A] mb-2">Live Marketplace Discovery</h4>
            <p className="font-onest text-xs text-[#64646E] leading-relaxed">
              Queries live marketplaces (Amazon, Flipkart, Meesho) in real-time to locate pieces tailored to your exact generated palette and body archetype.
            </p>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-[#DADADE]">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="font-exo2 text-[10px] uppercase tracking-wider text-[#527475] font-semibold">
            System Capabilities
          </span>
          <h2 className="font-prata text-3xl sm:text-4xl font-normal text-[#1A1A1A] mt-2">
            Autonomous Multi-Agent Architecture
          </h2>
          <p className="font-onest text-sm text-[#44464A] mt-3 leading-[20px]">
            Fashion Pro LangGraph orchestrator managing specialist tools for recommendation, vector search, and marketplace discovery.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((feat, idx) => (
            <Card3DTilt key={idx} maxTilt={8}>
              <div className="h-full p-6 rounded-[16px] bg-[#FFFFFF] border border-[#DADADE] shadow-[0px_2px_12px_-2px_rgba(175,162,158,0.35)] hover:border-[#527475] transition-all flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xl text-[#527475]">{feat.icon}</span>
                    <span className="font-exo2 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-[5px] bg-[#F0F1EF] text-[#527475] border border-[#DADADE]">
                      {feat.tag}
                    </span>
                  </div>
                  <h3 className="font-prata text-lg font-normal text-[#1A1A1A] mb-2">
                    {feat.title}
                  </h3>
                  <p className="font-onest text-xs text-[#64646E] leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              </div>
            </Card3DTilt>
          ))}
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center">
        <div className="p-10 sm:p-14 rounded-[16px] bg-[#E4E0D5] border border-[#DADADE] shadow-[0px_18px_55px_-32px_rgba(55,55,60,0.24)] relative overflow-hidden">
          <div className="relative z-10 space-y-4">
            <span className="font-exo2 text-[10px] uppercase tracking-wider text-[#527475] font-semibold">
              Conversion-Focused Studio
            </span>
            <h2 className="font-prata text-3xl sm:text-4xl font-normal text-[#1A1A1A]">
              Experience Fashion Pro Today
            </h2>
            <p className="font-onest text-sm text-[#44464A] max-w-xl mx-auto leading-[20px]">
              Sign in with 1-click credentials to access your smart closet, personal silhouette styling studio, and multi-agent recommendations.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
              <Link
                href="/app"
                className="btn-fashn-primary px-6 py-3 rounded-[6px] text-sm"
              >
                Launch Studio Now →
              </Link>
              <Link
                href="/login"
                className="btn-fashn-secondary px-5 py-3 rounded-[6px] text-sm"
              >
                Sign In / Demo Credentials
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#DADADE] bg-[#F0F1EF] py-8 text-center text-xs font-onest text-[#64646E]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Logo size="sm" />
          <div className="flex items-center gap-4">
            <Link href="/login" className="hover:text-[#1A1A1A] transition-colors">Login</Link>
            <Link href="/app" className="hover:text-[#1A1A1A] transition-colors">AI Stylist</Link>
            <Link href="/dashboard" className="hover:text-[#1A1A1A] transition-colors">Smart Closet</Link>
            <Link href="/admin" className="hover:text-[#1A1A1A] transition-colors">Admin Hub</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
