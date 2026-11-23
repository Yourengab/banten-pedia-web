import { ChatbotWrapper } from "@/components/shared/ChatbotWrapper";
import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import { Nanum_Myeongjo } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const nanumMyeongjo = Nanum_Myeongjo({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-nanum-myeongjo",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Banten Pedia",
  description: "Banten Pedia Web Application",
  icons: {
    icon: "/images/home/logo.png",
    apple: "/images/home/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} ${nanumMyeongjo.variable}`}>
      <body className="antialiased font-outfit">
        {children}
        <ChatbotWrapper />
      </body>
    </html>
  );
}
