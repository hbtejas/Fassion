"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth, DEMO_CREDENTIALS, UserRole } from "@/context/AuthContext";
import ThreeFashionScene from "@/components/ThreeFashionScene";
import Card3DTilt from "@/components/Card3DTilt";
import Logo from "@/components/Logo";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [activeTab, setActiveTab] = useState<UserRole>("user");
  const [email, setEmail] = useState(DEMO_CREDENTIALS.user.email);
  const [password, setPassword] = useState(DEMO_CREDENTIALS.user.password);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const handleTabChange = (role: UserRole) => {
    setActiveTab(role);
    setEmail(DEMO_CREDENTIALS[role].email);
    setPassword(DEMO_CREDENTIALS[role].password);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    setTimeout(() => {
      const res = login(email, password);
      if (res.success) {
        if (email.toLowerCase().includes("admin")) {
          router.push("/admin");
        } else {
          router.push("/app");
        }
      } else {
        setError(res.error || "Authentication failed. Please verify credentials.");
        setLoading(false);
      }
    }, 450);
  };

  const handleQuickFill = (role: UserRole) => {
    setActiveTab(role);
    setEmail(DEMO_CREDENTIALS[role].email);
    setPassword(DEMO_CREDENTIALS[role].password);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#EEF0ED] text-[#1A1A1A] font-onest flex flex-col justify-between relative overflow-hidden selection:bg-[#E4E0D5] selection:text-[#1A1A1A]">
      {/* Top Header */}
      <header className="relative z-10 flex items-center justify-between px-6 sm:px-12 py-5 border-b border-[#DADADE] bg-[#EEF0ED]/90 backdrop-blur-md">
        <Logo size="md" />

        <Link
          href="/"
          className="font-onest text-xs text-[#64646E] hover:text-[#1A1A1A] flex items-center gap-1.5 transition-colors px-3 py-1.5 rounded-[6px] hover:bg-[#F0F1EF] border border-transparent hover:border-[#DADADE]"
        >
          <span>←</span> Back to Showcase
        </Link>
      </header>

      {/* Main Login Workspace */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-8">
        <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: 3D Interactive Visualizer Showcase */}
          <div className="lg:col-span-6 hidden lg:flex flex-col items-center justify-center p-6 text-center">
            <div className="w-full max-w-md h-[360px] relative rounded-[16px] bg-[#FFFFFF] border border-[#DADADE] shadow-[0px_2px_12px_-2px_rgba(175,162,158,0.35)] p-4">
              <ThreeFashionScene className="w-full h-full" />
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-3 py-1 rounded-[5px] bg-[#FFFFFF] border border-[#DADADE] font-exo2 text-[10px] text-[#527475] flex items-center gap-2 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-[#527475]" />
                <span>Interactive 3D Runway Gem · Drag to Rotate</span>
              </div>
            </div>

            <div className="mt-4 max-w-sm">
              <h3 className="font-prata text-2xl font-normal text-[#1A1A1A]">
                Fashion Pro AI Studio
              </h3>
              <p className="font-onest text-xs text-[#64646E] mt-2 leading-[20px]">
                Sign in to access vector smart closet retrieval, complexion undertone vectors, silhouette analysis, and multi-agent recommendations.
              </p>
            </div>
          </div>

          {/* Right Column: Login Card */}
          <div className="lg:col-span-6 w-full max-w-md mx-auto">
            <Card3DTilt maxTilt={6}>
              <div className="rounded-[16px] p-7 sm:p-8 bg-[#FFFFFF] border border-[#DADADE] shadow-[0px_18px_32px_-20px_rgba(55,55,60,0.28)]">
                {/* Header inside card */}
                <div className="mb-6">
                  <span className="font-exo2 text-[10px] uppercase tracking-wider text-[#527475] font-semibold">
                    Atelier Access
                  </span>
                  <h2 className="font-prata text-2xl font-normal text-[#1A1A1A] mt-1">
                    Sign in to Fashion Pro
                  </h2>
                  <p className="font-onest text-xs text-[#64646E] mt-1">
                    Select a demo credential or enter your credentials.
                  </p>
                </div>

                {/* Role Switcher Tabs */}
                <div className="grid grid-cols-2 p-1 rounded-[6px] bg-[#F0F1EF] border border-[#DADADE] mb-5">
                  <button
                    type="button"
                    onClick={() => handleTabChange("user")}
                    className={`py-1.5 px-3 rounded-[5px] font-onest text-xs font-medium transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      activeTab === "user"
                        ? "bg-[#1A1A1A] text-[#FFFFFF] shadow-sm"
                        : "text-[#64646E] hover:text-[#1A1A1A]"
                    }`}
                  >
                    <span>✦</span>
                    <span>VIP Stylist</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTabChange("admin")}
                    className={`py-1.5 px-3 rounded-[5px] font-onest text-xs font-medium transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      activeTab === "admin"
                        ? "bg-[#1A1A1A] text-[#FFFFFF] shadow-sm"
                        : "text-[#64646E] hover:text-[#1A1A1A]"
                    }`}
                  >
                    <span>⚡</span>
                    <span>Admin Hub</span>
                  </button>
                </div>

                {/* Demo Credentials Quick Fill Badges */}
                <div className="p-3 rounded-[6px] bg-[#F0F1EF] border border-[#DADADE] mb-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-onest text-xs font-medium text-[#1A1A1A] flex items-center gap-1.5">
                      <span>🔑</span> 1-Click Demo Accounts
                    </span>
                    <span className="font-exo2 text-[9px] uppercase tracking-wider text-[#527475] bg-[#FFFFFF] px-2 py-0.5 rounded-[5px] border border-[#DADADE]">
                      Ready
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                    {/* VIP Client Pill */}
                    <div
                      onClick={() => handleQuickFill("user")}
                      className={`p-2 rounded-[6px] border text-left cursor-pointer transition-all ${
                        activeTab === "user"
                          ? "bg-[#FFFFFF] border-[#1A1A1A] shadow-sm"
                          : "bg-[#FFFFFF] border-[#DADADE] hover:border-[#527475]"
                      }`}
                    >
                      <div className="flex items-center justify-between font-onest text-xs font-medium text-[#1A1A1A] mb-0.5">
                        <span>VIP Client</span>
                        <span className="font-exo2 text-[9px] text-[#527475]">Auto-fill</span>
                      </div>
                      <div className="font-exo2 text-[10px] text-[#64646E] truncate">vip@luminacouture.ai</div>
                      <div className="font-exo2 text-[10px] text-[#64646E]">pass: user123</div>
                    </div>

                    {/* Admin Pill */}
                    <div
                      onClick={() => handleQuickFill("admin")}
                      className={`p-2 rounded-[6px] border text-left cursor-pointer transition-all ${
                        activeTab === "admin"
                          ? "bg-[#FFFFFF] border-[#1A1A1A] shadow-sm"
                          : "bg-[#FFFFFF] border-[#DADADE] hover:border-[#527475]"
                      }`}
                    >
                      <div className="flex items-center justify-between font-onest text-xs font-medium text-[#1A1A1A] mb-0.5">
                        <span>Admin Hub</span>
                        <span className="font-exo2 text-[9px] text-[#527475]">Auto-fill</span>
                      </div>
                      <div className="font-exo2 text-[10px] text-[#64646E] truncate">admin@luminacouture.ai</div>
                      <div className="font-exo2 text-[10px] text-[#64646E]">pass: admin123</div>
                    </div>
                  </div>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  {error && (
                    <div className="p-3 rounded-[6px] bg-[#F0F1EF] border border-[#DADADE] text-[#1A1A1A] text-xs flex items-center gap-2">
                      <span>⚠️</span>
                      <span>{error}</span>
                    </div>
                  )}

                  {/* Email Field */}
                  <div className="space-y-1">
                    <label className="font-exo2 text-[10px] font-semibold uppercase text-[#64646E] block">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@domain.com"
                      className="w-full px-3 py-2 rounded-[6px] bg-[#FFFFFF] border border-[#DADADE] text-[#1A1A1A] placeholder-[#64646E] font-onest text-sm focus:outline-none focus:border-[#527475] transition-all"
                    />
                  </div>

                  {/* Password Field */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="font-exo2 text-[10px] font-semibold uppercase text-[#64646E] block">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="font-onest text-[11px] text-[#527475] hover:underline cursor-pointer"
                      >
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3 py-2 rounded-[6px] bg-[#FFFFFF] border border-[#DADADE] text-[#1A1A1A] placeholder-[#64646E] font-exo2 text-sm focus:outline-none focus:border-[#527475] transition-all"
                    />
                  </div>

                  {/* Remember Me */}
                  <div className="flex items-center justify-between text-xs pt-1 font-onest">
                    <label className="flex items-center gap-2 text-[#64646E] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-3.5 h-3.5 rounded-[4px] border-[#DADADE] text-[#1A1A1A] focus:ring-0 cursor-pointer"
                      />
                      <span>Keep me signed in</span>
                    </label>
                    <span className="font-exo2 text-[10px] text-[#64646E]">256-bit Secure Vault</span>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-fashn-primary w-full mt-2 py-2.5 rounded-[6px] text-xs"
                  >
                    {loading ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Verifying Access...</span>
                      </>
                    ) : (
                      <>
                        <span>Enter Fashion Pro</span>
                        <span>→</span>
                      </>
                    )}
                  </button>
                </form>

                {/* Footer links */}
                <div className="mt-6 pt-4 border-t border-[#DADADE] flex items-center justify-between text-xs font-onest text-[#64646E]">
                  <span>Guest Preview Available</span>
                  <Link
                    href="/app"
                    className="text-[#527475] hover:text-[#1A1A1A] font-medium"
                  >
                    Explore as Guest →
                  </Link>
                </div>
              </div>
            </Card3DTilt>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-5 text-center font-onest text-xs text-[#64646E] border-t border-[#DADADE] bg-[#F0F1EF]">
        Fashion Pro © 2026 · Autonomous Multi-Agent Fashion Engine & Studio
      </footer>
    </div>
  );
}
