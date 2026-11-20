"use client";

import React from "react";
import Link from "next/link";
import { Copy, ExternalLink, HelpCircle, ShieldAlert } from "lucide-react";
import { Message } from "./types";
import { DisambiguationOption } from "@/utils/entityParser";
import { getEntityRoute } from "@/utils/router";
import { cn } from "@/lib/utils";

interface ChatMessageProps {
  message: Message;
  onCopy: (content: string) => void;
  onOptionClick?: (option: DisambiguationOption) => void;
}

/**
 * Render message content and parse entity links like `ID: <uuid> | Type: '<type>'`
 * turning them into clickable links using dynamic entity routing.
 */
function renderMessageContent(content: string) {
  const entityRegex = /ID:\s*([a-zA-Z0-9_-]+)\s*\|\s*Type:\s*['"]?([a-zA-Z0-9_-]+)['"]?/gi;

  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = entityRegex.exec(content)) !== null) {
    const matchIndex = match.index;
    if (matchIndex > lastIndex) {
      parts.push(content.substring(lastIndex, matchIndex));
    }

    const id = match[1];
    const type = match[2].toLowerCase();
    const route = getEntityRoute(type, id);

    parts.push(
      <Link
        key={`${id}-${matchIndex}`}
        href={route}
        className="inline-flex items-center gap-1 mx-1 px-2 py-0.5 rounded-md bg-[#D9F6B1]/40 hover:bg-[#D9F6B1] text-[#2C2C2D] font-medium transition-colors text-xs border border-[#D9F6B1]"
      >
        <span className="capitalize">{type}</span>
        <ExternalLink className="h-3 w-3" />
      </Link>
    );

    lastIndex = matchIndex + match[0].length;
  }

  if (lastIndex < content.length) {
    parts.push(content.substring(lastIndex));
  }

  return parts.length > 0 ? parts : content;
}

export function ChatMessage({ message, onCopy, onOptionClick }: ChatMessageProps) {
  const isUser = message.role === "user";
  const isRefusal = Boolean(message.isRefusal);

  return (
    <div
      className={cn(
        "flex w-full max-w-[90%] flex-col",
        isUser ? "ml-auto" : "mr-auto"
      )}
    >
      <div
        className={cn(
          "rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm",
          isUser
            ? "bg-[#2C2C2D] text-white"
            : isRefusal
            ? "bg-[#FFFBEB] text-[#78350F] border border-[#FDE68A]" // Warning/info style for domain guardrails
            : "bg-white text-[#2C2C2D] border border-[#EAEAE6]"
        )}
      >
        {/* Guardrail header banner if refusal detected */}
        {isRefusal && !isUser && (
          <div className="flex items-center gap-1.5 mb-2 pb-1.5 border-b border-[#FDE68A] text-xs font-semibold text-[#92400E]">
            <ShieldAlert className="h-3.5 w-3.5 text-[#B45309]" />
            <span>Di Luar Cakupan Banten Bali</span>
          </div>
        )}

        <div>{renderMessageContent(message.content)}</div>

        {/* Options / Disambiguation Cards */}
        {message.options && message.options.length > 0 && (
          <div className="mt-3 pt-3 border-t border-[#EAEAE6]/60">
            <div className="flex items-center gap-1.5 mb-2 text-xs font-semibold text-[#535353]">
              <HelpCircle className="h-3.5 w-3.5 text-[#2C2C2D]" />
              <span>{message.isAmbiguous ? "Maksud Anda:" : "Pilihan Terkait:"}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {message.options.map((option, idx) => {
                const targetRoute =
                  option.route ||
                  (option.id && option.type ? getEntityRoute(option.type, option.id) : null);

                return (
                  <div
                    key={idx}
                    className="inline-flex items-center rounded-lg border border-[#EAEAE6] bg-[#FAFAF8] shadow-sm hover:border-[#D9F6B1] transition-all overflow-hidden"
                  >
                    <button
                      onClick={() => onOptionClick?.(option)}
                      className="px-2.5 py-1.5 text-xs text-[#2C2C2D] hover:bg-[#D9F6B1]/20 transition-colors text-left font-medium"
                      title={`Tanyakan: ${option.label}`}
                    >
                      {option.label}
                    </button>
                    {targetRoute && (
                      <Link
                        href={targetRoute}
                        className="px-2 py-1.5 text-[#535353] hover:text-[#2C2C2D] hover:bg-[#D9F6B1]/30 border-l border-[#EAEAE6] transition-colors"
                        title="Lihat halaman detail entitas"
                      >
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-end gap-1 mt-1">
        {!isUser && (
          <button
            onClick={() => onCopy(message.content)}
            className="text-[10px] text-[#535353]/60 hover:text-[#535353] transition-colors"
            title="Salin jawaban"
          >
            <Copy className="h-3 w-3" />
          </button>
        )}
        <span className="text-[10px] text-[#535353]/40">
          {message.timestamp.toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      </div>
    </div>
  );
}
