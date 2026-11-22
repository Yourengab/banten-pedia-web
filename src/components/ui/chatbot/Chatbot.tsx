"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useMediaQuery } from "react-responsive";
import {
    MessageCircle,
    X,
    Send,
    Plus,
    History,
    Bot,
    ChevronLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Message, Conversation, Suggestion } from "./types";
import {
    generateConversationTitle,
    saveConversations,
    loadConversations,
} from "./utils";
import { HistorySidebar } from "./HistorySidebar";
import { ChatMessage } from "./ChatMessage";
import { ChatLoading } from "./ChatLoading";
import { chatService } from "@/lib/chatService";
import {
    parseEntityResponse,
    DisambiguationOption,
} from "@/utils/entityParser";

const suggestions: Suggestion[] = [
    { id: "1", text: "Apa itu Canang Sari?" },
    { id: "2", text: "Komponen apa saja yang digunakan?" },
    { id: "3", text: "Bahan apa yang biasa digunakan?" },
    { id: "4", text: "Bagaimana cara membuat Banten?" },
];

const initialMessages: Message[] = [
    {
        id: "welcome",
        role: "assistant",
        content:
            "Om Swastyastu! Saya Asisten BantenPedia. Ada yang bisa saya bantu tentang Banten Bali?",
        timestamp: new Date(),
    },
];

export function Chatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const [showHistory, setShowHistory] = useState(false);
    const isMobile = useMediaQuery({ maxWidth: 640 });
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [currentConversationId, setCurrentConversationId] = useState<
        string | null
    >(null);
    const [messages, setMessages] = useState<Message[]>(initialMessages);
    const [inputText, setInputText] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const [isFirstChatTurn, setIsFirstChatTurn] = useState(true);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const skipHistoryLoadRef = useRef<boolean>(false);

    // Sync sessions from backend
    const fetchSessionsFromBackend = async () => {
        try {
            const response = await chatService.getSessions();
            const sessions = Array.isArray(response)
                ? response
                : (response as any)?.sessions || (response as any)?.data || [];

            if (Array.isArray(sessions) && sessions.length > 0) {
                const formattedSessions: Conversation[] = sessions.map(
                    (s: any) => ({
                        id: s.id || s.session_id,
                        title:
                            s.name ||
                            s.title ||
                            s.label ||
                            generateConversationTitle([]),
                        messages: [],
                        createdAt: s.created_at
                            ? new Date(s.created_at)
                            : new Date(),
                        updatedAt: s.updated_at
                            ? new Date(s.updated_at)
                            : new Date(),
                    }),
                );
                setConversations(formattedSessions);
                return formattedSessions;
            } else {
                const loaded = loadConversations();
                if (loaded.length > 0) {
                    setConversations(loaded);
                    return loaded;
                }
            }
        } catch (err) {
            console.warn(
                "Backend getSessions failed, fallback to local storage:",
                err,
            );
            const loaded = loadConversations();
            setConversations(loaded);
            return loaded;
        }
    };

    // Load conversations on mount
    useEffect(() => {
        fetchSessionsFromBackend();
    }, []);

    // Save conversations to localStorage as backup
    useEffect(() => {
        if (conversations.length > 0) {
            saveConversations(conversations);
        }
    }, [conversations]);

    // Load message history when selecting conversation
    useEffect(() => {
        if (!currentConversationId) {
            setMessages(initialMessages);
            return;
        }

        // Cegah loadHistory menimpa state messages yang baru saja diterima pada chat pertama
        if (skipHistoryLoadRef.current) {
            skipHistoryLoadRef.current = false;
            return;
        }

        const loadHistory = async () => {
            try {
                const historyData = await chatService.getHistory(
                    currentConversationId,
                );
                const rawList = Array.isArray(historyData)
                    ? historyData
                    : historyData?.messages || historyData?.history || [];

                if (Array.isArray(rawList) && rawList.length > 0) {
                    const loadedMsgs: Message[] = [];
                    rawList.forEach((item: any, idx: number) => {
                        if (item.query || item.response) {
                            if (item.query) {
                                loadedMsgs.push({
                                    id: `user-${idx}`,
                                    role: "user",
                                    content: item.query,
                                    timestamp: item.created_at
                                        ? new Date(item.created_at)
                                        : new Date(),
                                });
                            }
                            if (item.response) {
                                const parsed = parseEntityResponse(item);
                                loadedMsgs.push({
                                    id: `assistant-${idx}`,
                                    role: "assistant",
                                    content:
                                        parsed.cleanContent || item.response,
                                    timestamp: item.created_at
                                        ? new Date(item.created_at)
                                        : new Date(),
                                    isAmbiguous: parsed.isAmbiguous,
                                    options: parsed.options,
                                    entities: parsed.entities,
                                    relations: parsed.relations,
                                });
                            }
                        } else {
                            const isAssistant = item.role === "assistant";
                            const parsed = isAssistant
                                ? parseEntityResponse(item)
                                : null;
                            loadedMsgs.push({
                                id: item.id || `msg-${idx}`,
                                role:
                                    item.role === "user" ? "user" : "assistant",
                                content:
                                    parsed?.cleanContent ||
                                    item.content ||
                                    item.message ||
                                    "",
                                timestamp:
                                    item.created_at || item.timestamp
                                        ? new Date(
                                              item.created_at || item.timestamp,
                                          )
                                        : new Date(),
                                isAmbiguous: parsed?.isAmbiguous,
                                options: parsed?.options,
                                entities: parsed?.entities,
                                relations: parsed?.relations,
                            });
                        }
                    });
                    setMessages(loadedMsgs);
                } else {
                    const localConv = conversations.find(
                        (c) => c.id === currentConversationId,
                    );
                    setMessages(
                        localConv?.messages?.length
                            ? localConv.messages
                            : initialMessages,
                    );
                }
            } catch (err) {
                console.warn(
                    "Could not load backend history, fallback to local:",
                    err,
                );
                const localConv = conversations.find(
                    (c) => c.id === currentConversationId,
                );
                setMessages(
                    localConv?.messages?.length
                        ? localConv.messages
                        : initialMessages,
                );
            }
        };

        loadHistory();
    }, [currentConversationId]);

    // Auto-scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isTyping]);

    // Auto-resize textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
        }
    }, [inputText]);

    const sendQuery = async (queryText: string) => {
        if (!queryText.trim() || isTyping) return;

        const isFirstTurn = !currentConversationId;
        setIsFirstChatTurn(isFirstTurn);

        const newUserMessage: Message = {
            id: Date.now().toString(),
            role: "user",
            content: queryText,
            timestamp: new Date(),
        };

        setMessages((prev) =>
            prev.length === 1 && prev[0].id === "welcome"
                ? [newUserMessage]
                : [...prev, newUserMessage],
        );

        setInputText("");
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
        }

        setIsTyping(true);

        try {
            const response = await chatService.sendMessage(
                queryText,
                currentConversationId,
            );
            console.log("[Chatbot] Raw backend response:", response);
            const parsed = parseEntityResponse(response);
            console.log("[Chatbot] Parsed entity & options:", parsed);

            const realSessionId = response.session_id;
            const responseContent =
                parsed.cleanContent || "Jawaban telah diterima.";

            const assistantMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: "assistant",
                content: responseContent,
                timestamp: new Date(),
                isAmbiguous: parsed.isAmbiguous,
                options: parsed.options,
                entities: parsed.entities,
                relations: parsed.relations,
                isRefusal: parsed.isRefusal,
            };

            setMessages((prev) => [...prev, assistantMessage]);

            const effectiveSessionId =
                realSessionId || currentConversationId || Date.now().toString();

            // Update or create conversation in state and localStorage
            setConversations((prev) => {
                const existingIdx = prev.findIndex(
                    (c) =>
                        c.id === effectiveSessionId ||
                        (isFirstTurn && c.id === currentConversationId),
                );
                const titleText =
                    queryText.substring(0, 30) +
                    (queryText.length > 30 ? "..." : "");

                if (existingIdx !== -1) {
                    const updated = [...prev];
                    updated[existingIdx] = {
                        ...updated[existingIdx],
                        id: effectiveSessionId,
                        title:
                            updated[existingIdx].title &&
                            updated[existingIdx].title !== "Percakapan"
                                ? updated[existingIdx].title
                                : titleText,
                        messages: [
                            ...updated[existingIdx].messages,
                            newUserMessage,
                            assistantMessage,
                        ],
                        updatedAt: new Date(),
                    };
                    saveConversations(updated);
                    return updated;
                } else {
                    const newConv: Conversation = {
                        id: effectiveSessionId,
                        title: titleText,
                        messages: [newUserMessage, assistantMessage],
                        createdAt: new Date(),
                        updatedAt: new Date(),
                    };
                    const updated = [newConv, ...prev];
                    saveConversations(updated);
                    return updated;
                }
            });

            if (isFirstTurn && realSessionId) {
                skipHistoryLoadRef.current = true;
                setCurrentConversationId(realSessionId);

                // Refresh session list from backend silently
                try {
                    const sessions = await chatService.getSessions();
                    const sessionList = Array.isArray(sessions)
                        ? sessions
                        : (sessions as any)?.sessions ||
                          (sessions as any)?.data ||
                          [];
                    if (Array.isArray(sessionList) && sessionList.length > 0) {
                        setConversations((prev) => {
                            const merged = sessionList.map((s: any) => {
                                const sId = s.id || s.session_id;
                                const existing = prev.find((p) => p.id === sId);
                                return {
                                    id: sId,
                                    title:
                                        s.name ||
                                        s.title ||
                                        s.label ||
                                        existing?.title ||
                                        "Percakapan",
                                    messages: existing?.messages || [],
                                    createdAt: s.created_at
                                        ? new Date(s.created_at)
                                        : existing?.createdAt || new Date(),
                                    updatedAt: s.updated_at
                                        ? new Date(s.updated_at)
                                        : existing?.updatedAt || new Date(),
                                };
                            });
                            saveConversations(merged);
                            return merged;
                        });
                    }
                } catch (e) {
                    console.warn("Silent session refresh error:", e);
                }
            }
        } catch (error: any) {
            console.error("Chat error:", error);
            const errText = error?.message || "Gagal mengirim pesan ke server.";
            alert(errText);
        } finally {
            setIsTyping(false);
        }
    };

    const handleSendMessage = () => {
        sendQuery(inputText.trim());
    };

    const handleOptionClick = (option: DisambiguationOption) => {
        const triggerText = `Detail tentang ${option.label}`;
        sendQuery(triggerText);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    const handleNewChat = () => {
        setCurrentConversationId(null);
        setMessages(initialMessages);
        setShowHistory(false);
    };

    const handleSelectConversation = (id: string) => {
        setCurrentConversationId(id);
        setShowHistory(false);
    };

    const handleDeleteConversation = async (id: string) => {
        try {
            await chatService.deleteSession(id);
        } catch (error) {
            console.error("Delete session error:", error);
            alert("Gagal menghapus sesi dari server.");
            return;
        }
        setConversations((prev) => prev.filter((c) => c.id !== id));
        if (currentConversationId === id) {
            setCurrentConversationId(null);
            setMessages(initialMessages);
        }
    };

    const handleCopy = (content: string) => {
        navigator.clipboard.writeText(content);
    };

    return (
        <>
            {/* Floating Action Button */}
            <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50">
                <motion.button
                    onClick={() => setIsOpen(true)}
                    className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-[#D9F6B1] shadow-lg transition-colors hover:bg-[#c8e5a0]"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    aria-label="Buka Chatbot"
                >
                    <MessageCircle className="h-5 w-5 sm:h-6 sm:w-6 text-[#2C2C2D]" />
                </motion.button>
            </div>

            {/* Overlay */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsOpen(false)}
                        className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm"
                    />
                )}
            </AnimatePresence>

            {/* Chatbot Panel */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        transition={{ type: "spring", duration: 0.4 }}
                        className={cn(
                            "fixed z-50 flex overflow-hidden rounded-2xl bg-white shadow-2xl",
                            "bottom-[72px] right-4 sm:bottom-20 sm:right-6",
                            "w-[calc(100vw-32px)] max-w-[400px] sm:w-full",
                            "h-[calc(100vh-88px)] max-h-[600px] sm:max-h-[80vh]",
                            showHistory && !isMobile && "max-w-[600px]",
                        )}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* History Sidebar - desktop only */}
                        <AnimatePresence>
                            {showHistory && !isMobile && (
                                <motion.div
                                    initial={{ width: 0, opacity: 0 }}
                                    animate={{ width: 200, opacity: 1 }}
                                    exit={{ width: 0, opacity: 0 }}
                                    transition={{
                                        type: "spring",
                                        duration: 0.3,
                                    }}
                                    className="overflow-hidden"
                                >
                                    <HistorySidebar
                                        conversations={conversations}
                                        currentConversationId={
                                            currentConversationId
                                        }
                                        onSelectConversation={
                                            handleSelectConversation
                                        }
                                        onDeleteConversation={
                                            handleDeleteConversation
                                        }
                                    />
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Main Chat Panel / Mobile History View */}
                        <div className="flex flex-1 flex-col">
                            {/* Header */}
                            <div className="flex items-center justify-between border-b border-[#EAEAE6] bg-[#FAFAF8] px-3 py-2.5 sm:px-4 sm:py-3">
                                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                                    {showHistory && (
                                        <button
                                            onClick={() =>
                                                setShowHistory(false)
                                            }
                                            className="rounded-lg p-1 text-[#535353] hover:bg-white hover:text-[#2C2C2D] transition-colors"
                                            aria-label="Kembali ke chat"
                                        >
                                            <ChevronLeft className="h-4 w-4" />
                                        </button>
                                    )}
                                    {showHistory && isMobile ? (
                                        <h3 className="font-nanum-myeongjo font-bold text-[#2C2C2D] text-sm sm:text-base truncate">
                                            Riwayat Percakapan
                                        </h3>
                                    ) : (
                                        <>
                                            <div className="relative flex-shrink-0">
                                                <div className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-[#D9F6B1]">
                                                    <Bot className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#2C2C2D]" />
                                                </div>
                                                <span className="absolute bottom-0 right-0 h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full bg-green-500 ring-2 ring-white" />
                                            </div>
                                            <div className="min-w-0">
                                                <h3 className="font-nanum-myeongjo font-bold text-[#2C2C2D] text-sm sm:text-base truncate">
                                                    Asisten BantenPedia
                                                </h3>
                                                <p className="font-outfit text-[10px] sm:text-xs text-[#535353]">
                                                    Online
                                                </p>
                                            </div>
                                        </>
                                    )}
                                </div>
                                <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                                    <button
                                        onClick={handleNewChat}
                                        className="rounded-lg p-1.5 sm:p-2 text-[#535353] hover:bg-white hover:text-[#2C2C2D] transition-colors"
                                        title="Percakapan baru"
                                    >
                                        <Plus className="h-4 w-4" />
                                    </button>
                                    {!(showHistory && isMobile) && (
                                        <button
                                            onClick={() => {
                                                const next = !showHistory;
                                                setShowHistory(next);
                                                if (next) {
                                                    fetchSessionsFromBackend();
                                                }
                                            }}
                                            className={cn(
                                                "rounded-lg p-1.5 sm:p-2 transition-colors",
                                                showHistory
                                                    ? "bg-[#D9F6B1] text-[#2C2C2D]"
                                                    : "text-[#535353] hover:bg-white hover:text-[#2C2C2D]",
                                            )}
                                            title="Riwayat"
                                        >
                                            <History className="h-4 w-4" />
                                        </button>
                                    )}
                                    <button
                                        onClick={() => setIsOpen(false)}
                                        className="rounded-lg p-1.5 sm:p-2 text-[#535353] hover:bg-white hover:text-[#2C2C2D] transition-colors"
                                        aria-label="Tutup chatbot"
                                    >
                                        <X className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>

                            {/* Chat Area / Mobile History */}
                            {showHistory && isMobile ? (
                                <HistorySidebar
                                    conversations={conversations}
                                    currentConversationId={
                                        currentConversationId
                                    }
                                    onSelectConversation={
                                        handleSelectConversation
                                    }
                                    onDeleteConversation={
                                        handleDeleteConversation
                                    }
                                />
                            ) : (
                                <>
                                    <div className="flex-1 overflow-y-auto bg-[#FAFAF8] p-3 sm:p-4">
                                        {messages.length === 1 &&
                                        messages[0].id === "welcome" ? (
                                            <div className="flex h-full flex-col items-center justify-center gap-6 text-center">
                                                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#D9F6B1]">
                                                    <Bot className="h-8 w-8 text-[#2C2C2D]" />
                                                </div>
                                                <div>
                                                    <h3 className="mb-2 font-nanum-myeongjo text-xl font-bold text-[#2C2C2D]">
                                                        Om Swastyastu!
                                                    </h3>
                                                    <p className="font-outfit text-sm text-[#535353]">
                                                        Ada yang bisa saya bantu
                                                        tentang Banten Bali?
                                                    </p>
                                                </div>
                                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                                    {suggestions.map(
                                                        (suggestion) => (
                                                            <button
                                                                key={
                                                                    suggestion.id
                                                                }
                                                                onClick={() => {
                                                                    setInputText(
                                                                        suggestion.text,
                                                                    );
                                                                }}
                                                                className="rounded-lg border border-[#EAEAE6] bg-white px-3 py-2 text-left text-xs font-medium text-[#535353] transition-colors hover:border-[#D9F6B1] hover:bg-[#F3F4EF]"
                                                            >
                                                                {
                                                                    suggestion.text
                                                                }
                                                            </button>
                                                        ),
                                                    )}
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="space-y-4">
                                                {messages.map((message) => (
                                                    <ChatMessage
                                                        key={message.id}
                                                        message={message}
                                                        onCopy={handleCopy}
                                                        onOptionClick={
                                                            handleOptionClick
                                                        }
                                                    />
                                                ))}

                                                {isTyping && (
                                                    <ChatLoading
                                                        isFirstChat={
                                                            isFirstChatTurn
                                                        }
                                                    />
                                                )}

                                                <div ref={messagesEndRef} />
                                            </div>
                                        )}
                                    </div>

                                    {/* Input Area */}
                                    <div className="border-t border-[#EAEAE6] bg-[#FAFAF8] p-3 sm:p-4">
                                        <div className="relative flex items-end gap-2">
                                            <textarea
                                                ref={textareaRef}
                                                value={inputText}
                                                onChange={(e) =>
                                                    setInputText(e.target.value)
                                                }
                                                onKeyDown={handleKeyDown}
                                                placeholder="Tulis pesan..."
                                                rows={1}
                                                className="max-h-[100px] sm:max-h-[120px] flex-1 resize-none rounded-xl border border-[#EAEAE6] bg-white px-3 py-2.5 sm:px-4 sm:py-3 pr-10 text-sm text-[#2C2C2D] placeholder:text-[#535353]/50 focus:border-[#D9F6B1] focus:outline-none focus:ring-1 focus:ring-[#D9F6B1]"
                                                style={{ minHeight: "40px" }}
                                            />
                                            <button
                                                onClick={handleSendMessage}
                                                disabled={
                                                    !inputText.trim() ||
                                                    isTyping
                                                }
                                                className={cn(
                                                    "mb-0.5 flex h-9 w-9 sm:h-10 sm:w-10 flex-shrink-0 items-center justify-center rounded-lg transition-colors",
                                                    inputText.trim() &&
                                                        !isTyping
                                                        ? "bg-[#D9F6B1] text-[#2C2C2D]"
                                                        : "bg-[#EAEAE6] text-[#535353]/50",
                                                )}
                                                aria-label="Kirim pesan"
                                            >
                                                <Send className="h-4 w-4 sm:h-5 sm:w-5" />
                                            </button>
                                        </div>
                                        <p className="mt-2 text-center text-[9px] sm:text-[10px] text-[#535353]/40">
                                            BantenPedia Chatbot - Jawaban AI may
                                            not be accurate
                                        </p>
                                    </div>
                                </>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
