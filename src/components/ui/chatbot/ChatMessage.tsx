"use client";

import React from "react";
import Link from "next/link";
import { Copy, ExternalLink, HelpCircle, Bot, User } from "lucide-react";
import { Message } from "./types";
import { DisambiguationOption, Relation } from "@/utils/entityParser";
import { getEntityRoute } from "@/utils/router";
import { cn } from "@/lib/utils";
import { RelationViewer } from "./RelationViewer";

interface ChatMessageProps {
    message: Message;
    onCopy: (content: string) => void;
    onOptionClick?: (option: DisambiguationOption) => void;
}

/**
 * Komponen reusable untuk tombol pilihan & link detail entitas
 */
function OptionChip({
    option,
    displayLabel,
    onOptionClick,
}: {
    option: DisambiguationOption;
    displayLabel?: string;
    onOptionClick?: (option: DisambiguationOption) => void;
}) {
    const optType = (option.type || "").toLowerCase();
    const targetRoute =
        option.route ||
        (option.id && optType
            ? getEntityRoute(optType, String(option.id))
            : null);

    const text = displayLabel || option.label;

    return (
        <div className="inline-flex items-center rounded-lg border border-[#EAEAE6] bg-[#FAFAF8] shadow-xs hover:border-[#D9F6B1] transition-all overflow-hidden">
            <button
                type="button"
                onClick={() => onOptionClick?.(option)}
                className="px-2.5 py-1.5 text-xs text-[#2C2C2D] hover:bg-[#D9F6B1]/25 transition-colors text-left font-medium cursor-pointer"
                title={`Tanyakan: ${option.label}`}
            >
                {text}
            </button>
            {targetRoute && (
                <Link
                    href={targetRoute}
                    className="px-2 py-1.5 text-[#535353] hover:text-[#2C2C2D] hover:bg-[#D9F6B1]/40 border-l border-[#EAEAE6] transition-colors flex items-center justify-center"
                    title="Lihat halaman detail entitas"
                >
                    <ExternalLink className="h-3 w-3" />
                </Link>
            )}
        </div>
    );
}

/**
 * Format markdown inline: **bold**, *italic*, dan `code`
 */
function renderInlineMarkdown(text: string): React.ReactNode[] {
    const tokenRegex = /(\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`)/g;
    const nodes: React.ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = tokenRegex.exec(text)) !== null) {
        const matchIndex = match.index;
        if (matchIndex > lastIndex) {
            nodes.push(text.substring(lastIndex, matchIndex));
        }

        if (match[2]) {
            nodes.push(
                <strong
                    key={`bold-${matchIndex}`}
                    className="font-semibold text-[#1F2937]"
                >
                    {match[2]}
                </strong>,
            );
        } else if (match[3]) {
            nodes.push(
                <em key={`italic-${matchIndex}`} className="italic">
                    {match[3]}
                </em>,
            );
        } else if (match[4]) {
            nodes.push(
                <code
                    key={`code-${matchIndex}`}
                    className="px-1 py-0.5 rounded bg-[#F3F4F6] text-xs font-mono text-[#1F2937]"
                >
                    {match[4]}
                </code>,
            );
        }

        lastIndex = matchIndex + match[0].length;
    }

    if (lastIndex < text.length) {
        nodes.push(text.substring(lastIndex));
    }

    return nodes.length > 0 ? nodes : [text];
}

/**
 * Render baris teks, bullet list, dan numbered list
 */
function formatLineElement(
    line: string,
    keyPrefix: string,
    options?: DisambiguationOption[],
    onOptionClick?: (option: DisambiguationOption) => void,
    matchedOptionIds?: Set<string>,
): React.ReactNode {
    const trimmed = line.trim();

    if (!trimmed) {
        return <div key={`${keyPrefix}-blank`} className="h-1.5" />;
    }

    // Bullet item (*, -, •)
    const bulletMatch = trimmed.match(/^[*•-]\s+(.+)$/);
    if (bulletMatch) {
        const bulletText = bulletMatch[1].trim();
        const cleanBullet = bulletText.replace(/\*\*/g, "").toLowerCase().trim();

        // Cek apakah bullet ini mewakili salah satu option:
        // Catatan: di backend label bisa 'Kojong (komponen)' sedangkan di bullet teks 'Kojong'
        const matchedOption = options?.find((opt) => {
            const rawOptLabel = (opt.label || "").toLowerCase().trim();
            // Hapus suffix tipe seperti '(komponen)', '(banten)', '(bahan)' dari label jika ada
            const cleanOptLabel = rawOptLabel.replace(/\s*\((komponen|banten|bahan)\)\s*$/i, "").trim();
            
            return (
                cleanOptLabel === cleanBullet ||
                rawOptLabel === cleanBullet ||
                cleanBullet.startsWith(cleanOptLabel) ||
                cleanOptLabel.startsWith(cleanBullet) ||
                cleanBullet.includes(cleanOptLabel) ||
                cleanOptLabel.includes(cleanBullet)
            );
        });

        if (matchedOption) {
            if (matchedOption.id) {
                matchedOptionIds?.add(String(matchedOption.id));
            }
            return (
                <div key={`${keyPrefix}-opt-bullet`} className="my-1.5">
                    <OptionChip
                        option={matchedOption}
                        displayLabel={bulletText.replace(/\*\*/g, "")}
                        onOptionClick={onOptionClick}
                    />
                </div>
            );
        }

        return (
            <div
                key={`${keyPrefix}-bullet`}
                className="flex items-start gap-2 ml-1 my-1"
            >
                <span className="text-[#2C2C2D] font-bold select-none">•</span>
                <span className="flex-1 leading-relaxed">
                    {renderInlineMarkdown(bulletText)}
                </span>
            </div>
        );
    }

    // Numbered item (1. item)
    const numberMatch = trimmed.match(/^(\d+\.)\s+(.+)$/);
    if (numberMatch) {
        return (
            <div
                key={`${keyPrefix}-num`}
                className="flex items-start gap-2 ml-1 my-1"
            >
                <span className="font-semibold text-[#535353] select-none text-xs mt-0.5">
                    {numberMatch[1]}
                </span>
                <span className="flex-1 leading-relaxed">
                    {renderInlineMarkdown(numberMatch[2])}
                </span>
            </div>
        );
    }

    // Paragraf biasa (hindari pemecahan kalimat agresif yang memotong singkatan)
    return (
        <p key={`${keyPrefix}-p`} className="mb-2 last:mb-0 leading-relaxed">
            {renderInlineMarkdown(trimmed)}
        </p>
    );
}

export function ChatMessage({
    message,
    onCopy,
    onOptionClick,
}: ChatMessageProps) {
    const isUser = message.role === "user";

    // Lacak option yang sudah dirender sebagai pengganti bullet agar tidak dobel di bawah
    const inlineMatchedOptionIds = new Set<string>();

    const renderBotContent = () => {
        // ── Step 1: Pre-process bullet lines containing entity markers ──
        // "• Name (ID: uuid | Type: 'type')"  →  \x01Name\x02uuid\x02type\x01
        let processed = message.content.replace(
            /^[•*\-]\s+(.+?)\s*\(\s*ID:\s*([a-zA-Z0-9_-]+)\s*\|\s*Type:\s*['"]?([a-zA-Z0-9_-]+)['"]?\s*\)/gm,
            (_full, name, id, type) =>
                `\x01${name.trim()}\x02${id}\x02${type.toLowerCase()}\x01`,
        );

        // ── Step 2: Handle remaining inline entity markers (not in bullets) ──
        // "Name (ID: uuid | Type: 'type')"  →  \x00Name\x02uuid\x02type\x00
        processed = processed.replace(
            /([^\n\x01\x02(]+?)\s*\(\s*ID:\s*([a-zA-Z0-9_-]+)\s*\|\s*Type:\s*['"]?([a-zA-Z0-9_-]+)['"]?\s*\)/g,
            (_full, name, id, type) =>
                `\x00${name.trim()}\x02${id}\x02${type.toLowerCase()}\x00`,
        );

        // ── Step 3: Split into typed segments ──
        const tokenRegex = /(\x01[^\x01]+\x01|\x00[^\x00]+\x00)/g;
        const segments: {
            type: "text" | "bullet-entity" | "inline-entity";
            text?: string;
            name?: string;
            id?: string;
            entityType?: string;
        }[] = [];

        let lastIndex = 0;
        let match: RegExpExecArray | null;

        while ((match = tokenRegex.exec(processed)) !== null) {
            if (match.index > lastIndex) {
                segments.push({
                    type: "text",
                    text: processed.substring(lastIndex, match.index),
                });
            }
            const isBullet = match[0].startsWith("\x01");
            const inner = match[0].slice(1, -1);
            const [name, id, entityType] = inner.split("\x02");
            segments.push({
                type: isBullet ? "bullet-entity" : "inline-entity",
                name,
                id,
                entityType,
            });
            lastIndex = match.index + match[0].length;
        }

        if (lastIndex < processed.length) {
            segments.push({ type: "text", text: processed.substring(lastIndex) });
        }

        return (
            <div className="space-y-1">
                {segments.map((seg, idx) => {
                    // ── Bullet entity: render as OptionChip (button + detail link) ──
                    if (seg.type === "bullet-entity" && seg.id && seg.entityType) {
                        const route = getEntityRoute(seg.entityType, seg.id);
                        const fallbackOpt: DisambiguationOption = {
                            id: seg.id,
                            label: seg.name || seg.entityType,
                            type: seg.entityType as any,
                            route,
                        };
                        const matchedOption =
                            message.options?.find(
                                (o) => String(o.id) === seg.id,
                            ) ?? fallbackOpt;
                        if (matchedOption.id) {
                            inlineMatchedOptionIds.add(String(matchedOption.id));
                        }
                        return (
                            <div key={`bent-${idx}`} className="my-1.5">
                                <OptionChip
                                    option={matchedOption}
                                    displayLabel={seg.name}
                                    onOptionClick={onOptionClick}
                                />
                            </div>
                        );
                    }

                    // ── Inline entity: render as a named link chip ──
                    if (
                        seg.type === "inline-entity" &&
                        seg.id &&
                        seg.entityType
                    ) {
                        const route = getEntityRoute(seg.entityType, seg.id);
                        return (
                            <Link
                                key={`ient-${idx}`}
                                href={route}
                                className="inline-flex items-center gap-1 mx-1 px-2.5 py-1 rounded-lg bg-[#D9F6B1]/40 hover:bg-[#D9F6B1] text-[#2C2C2D] font-medium transition-colors text-xs border border-[#D9F6B1]"
                            >
                                <span>{seg.name || seg.entityType}</span>
                                <ExternalLink className="h-3 w-3" />
                            </Link>
                        );
                    }

                    // ── Plain text: render line-by-line with markdown ──
                    const lines = (seg.text || "").split("\n");
                    return (
                        <div key={`txt-${idx}`}>
                            {lines.map((line, lineIdx) =>
                                formatLineElement(
                                    line,
                                    `seg-${idx}-l-${lineIdx}`,
                                    message.options,
                                    onOptionClick,
                                    inlineMatchedOptionIds,
                                ),
                            )}
                        </div>
                    );
                })}
            </div>
        );
    };
    const renderedBody = isUser ? (
        <span className="whitespace-pre-wrap">{message.content}</span>
    ) : (
        renderBotContent()
    );

    // Hanya tampilkan di panel bawah jika option belum dirender inline di atas
    const remainingOptions = (message.options || []).filter(
        (opt) => !opt.id || !inlineMatchedOptionIds.has(String(opt.id)),
    );

    return (
        <div
            className={cn(
                "flex w-full items-start gap-2",
                isUser ? "flex-row-reverse" : "flex-row",
            )}
        >
            {/* Avatar */}
            <div
                className={cn(
                    "flex h-7 w-7 sm:h-8 sm:w-8 flex-shrink-0 items-center justify-center rounded-full mt-1",
                    isUser
                        ? "bg-[#2C2C2D] text-white"
                        : "bg-[#D9F6B1] text-[#2C2C2D]",
                )}
            >
                {isUser ? (
                    <User className="h-4 w-4" />
                ) : (
                    <Bot className="h-4 w-4" />
                )}
            </div>

            {/* Bubble & Metadata */}
            <div
                className={cn(
                    "flex max-w-[85%] flex-col",
                    isUser ? "items-end" : "items-start",
                )}
            >
                <div
                    className={cn(
                        "rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm w-full",
                        isUser
                            ? "bg-[#2C2C2D] text-white rounded-tr-sm"
                            : "bg-white text-[#2C2C2D] border border-[#EAEAE6] rounded-tl-sm",
                    )}
                >
                    <div>{renderedBody}</div>

                    {/* Section Relasi: Bahan & Komponen Terkait */}
                    {!isUser && message.relations && message.relations.length > 0 && (
                        <RelationViewer
                            relations={message.relations}
                            onItemClick={(item) =>
                                onOptionClick?.({
                                    id: item.id,
                                    label: item.name,
                                    type: item.type as any,
                                })
                            }
                        />
                    )}

                    {/* Panel Options / Disambiguation */}
                    {!isUser && remainingOptions.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-[#EAEAE6]/80 w-full">
                            <div className="flex items-center gap-1.5 mb-2 text-xs font-semibold text-[#535353]">
                                <HelpCircle className="h-3.5 w-3.5 text-[#2C2C2D]" />
                                <span>
                                    {message.isAmbiguous
                                        ? "Mungkin Relevan:"
                                        : "Pilihan Terkait:"}
                                </span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {remainingOptions.map((option, idx) => (
                                    <OptionChip
                                        key={option.id || idx}
                                        option={option}
                                        onOptionClick={onOptionClick}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Timestamp & Copy Button */}
                <div className="flex items-center gap-1.5 mt-1 px-1">
                    {!isUser && (
                        <button
                            type="button"
                            onClick={() => onCopy(message.content)}
                            className="text-[10px] text-[#535353]/60 hover:text-[#535353] transition-colors cursor-pointer"
                            title="Salin jawaban"
                            aria-label="Salin jawaban"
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
        </div>
    );
}
