import type { Metadata } from "next";
import { AuthProvider } from "@/context/AuthContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fashion Pro · Generative AI Fashion Studio & Silhouette Intelligence",
  description: "Next-generation generative AI fashion studio, precision silhouette styling, complexion harmony vectors, and real-time wardrobe intelligence.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#EEF0ED] text-[#1A1A1A] font-onest antialiased selection:bg-[#E4E0D5] selection:text-[#1A1A1A]">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
