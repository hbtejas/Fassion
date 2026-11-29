"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Logo from "@/components/Logo";

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const { user, isAdmin, logout } = useAuth();

  const isLinkActive = (path: string) => {
    if (path === "/" && pathname === "/") return true;
    if (path !== "/" && pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-[#DADADE] bg-[#EEF0ED]/90 backdrop-blur-xl transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo & Name */}
        <Logo size="md" />

        {/* Center Nav Links */}
        <div className="hidden md:flex items-center gap-1 p-1 rounded-[6px] bg-[#F0F1EF] border border-[#DADADE]">
          <Link
            href="/"
            className={`px-3 py-1.5 rounded-[5px] font-onest text-xs font-medium transition-all ${
              isLinkActive("/") && pathname === "/"
                ? "bg-[#1A1A1A] text-[#FFFFFF] shadow-sm"
                : "text-[#44464A] hover:text-[#1A1A1A] hover:bg-[#E4E0D5]"
            }`}
          >
            Showcase
          </Link>

          <Link
            href="/app"
            className={`px-3 py-1.5 rounded-[5px] font-onest text-xs font-medium transition-all flex items-center gap-1.5 ${
              isLinkActive("/app")
                ? "bg-[#1A1A1A] text-[#FFFFFF] shadow-sm"
                : "text-[#44464A] hover:text-[#1A1A1A] hover:bg-[#E4E0D5]"
            }`}
          >
            <span>✦</span>
            <span>AI Stylist</span>
          </Link>

          <Link
            href="/dashboard"
            className={`px-3 py-1.5 rounded-[5px] font-onest text-xs font-medium transition-all flex items-center gap-1.5 ${
              isLinkActive("/dashboard")
                ? "bg-[#1A1A1A] text-[#FFFFFF] shadow-sm"
                : "text-[#44464A] hover:text-[#1A1A1A] hover:bg-[#E4E0D5]"
            }`}
          >
            <span>Smart Closet</span>
          </Link>

          <Link
            href="/admin"
            className={`px-3 py-1.5 rounded-[5px] font-onest text-xs font-medium transition-all flex items-center gap-1.5 ${
              isLinkActive("/admin")
                ? "bg-[#1A1A1A] text-[#FFFFFF] shadow-sm"
                : "text-[#44464A] hover:text-[#1A1A1A] hover:bg-[#E4E0D5]"
            }`}
          >
            <span>Admin Hub</span>
            {isAdmin && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#527475]" />
            )}
          </Link>
        </div>

        {/* Right Section: Auth User Badge or Login */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 pl-2.5 pr-2 py-1 rounded-[6px] bg-[#FFFFFF] border border-[#DADADE] shadow-[0px_1px_0px_0px_rgba(255,255,255,0.1)_inset]">
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-6 h-6 rounded-[5px] object-cover border border-[#DADADE]"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect width='100' height='100' fill='%23527475'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23fff' font-size='40'%3EFP%3C/text%3E%3C/svg%3E";
                  }}
                />
                <div className="text-left hidden sm:block">
                  <div className="font-onest text-xs font-medium text-[#1A1A1A] truncate max-w-[100px]">
                    {user.name}
                  </div>
                  <div className="font-exo2 text-[9px] text-[#527475] flex items-center gap-1">
                    <span className="w-1 h-1 rounded-full bg-[#527475]" />
                    <span>{user.tier}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={logout}
                  title="Sign out"
                  className="ml-1 font-onest text-[11px] px-2 py-0.5 rounded-[5px] bg-[#F0F1EF] hover:bg-[#E4E0D5] text-[#44464A] hover:text-[#1A1A1A] border border-[#DADADE] transition-colors"
                >
                  Logout
                </button>
              </div>
            </div>
          ) : (
            <Link
              href="/login"
              className="px-3.5 py-1.5 rounded-[6px] bg-[#1A1A1A] hover:bg-[#44464A] text-[#FFFFFF] font-onest font-medium text-xs shadow-sm transition-all flex items-center gap-1.5"
            >
              <span>Sign In</span>
            </Link>
          )}

          {/* Quick CTA to Studio */}
          <Link
            href="/app"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[6px] bg-[#FFFFFF] hover:bg-[#F0F1EF] text-[#1A1A1A] text-xs font-onest font-medium border border-[#DADADE] transition-all hover:border-[#527475]"
          >
            <span>Launch Studio</span>
            <span className="text-[#527475]">→</span>
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
