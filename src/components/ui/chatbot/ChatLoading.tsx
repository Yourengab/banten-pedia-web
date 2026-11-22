"use client";

import React, { useEffect, useState } from "react";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";
import { Bot, Loader2 } from "lucide-react";
import loadingAnim from "../../../../public/assets/loading.json";
import searchingAnim from "../../../../public/assets/searching.json";
import shippingAnim from "../../../../public/assets/shipping.json";

interface ChatLoadingProps {
  isFirstChat: boolean;
}

// Urutan: loading -> searching -> shipping
const STAGES = [
  {
    data: loadingAnim,
    text: "Memulai pencarian info Banten...",
  },
  {
    data: searchingAnim,
    text: "Mencari detail dan bahan terkait...",
  },
  {
    data: shippingAnim,
    text: "Jawabanmu lagi dikirim, tunggu ya!",
  },
];

export function ChatLoading({ isFirstChat }: ChatLoadingProps) {
  const [currentStage, setCurrentStage] = useState(0);

  useEffect(() => {
    if (!isFirstChat) return;

    const interval = setInterval(() => {
      setCurrentStage((prev) => (prev < STAGES.length - 1 ? prev + 1 : prev));
    }, 4000);

    return () => clearInterval(interval);
  }, [isFirstChat]);

  const activeStage = isFirstChat
    ? STAGES[currentStage]
    : {
        data: searchingAnim,
        text: "Sedang mencari info untukmu...",
      };

  return (
    <div className="flex w-full items-start gap-2">
      {/* Bot Avatar */}
      <div className="flex h-7 w-7 sm:h-8 sm:w-8 flex-shrink-0 items-center justify-center rounded-full bg-[#D9F6B1] text-[#2C2C2D] mt-1 shadow-sm">
        <Bot className="h-4 w-4" />
      </div>

      {/* Bubble Container */}
      <div className="flex flex-col items-start max-w-[85%]">
        <div className="flex flex-col items-center justify-center rounded-2xl rounded-tl-sm bg-white px-5 py-3.5 shadow-sm border border-[#EAEAE6] text-center min-w-[210px]">
          <div className="w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center overflow-hidden my-0.5 relative">
            <DotLottieReact
              data={activeStage.data}
              loop
              autoplay
              style={{ width: "100%", height: "100%" }}
            />
          </div>
          <div className="flex items-center gap-1.5 mt-1.5">
            <Loader2 className="h-3 w-3 animate-spin text-[#535353]/60" />
            <p className="font-outfit text-xs sm:text-sm font-medium text-[#535353] transition-all duration-300">
              {activeStage.text}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
