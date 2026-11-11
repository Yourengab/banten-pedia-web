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
  Copy,
  Bot,
  ChevronLeft
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Message, Conversation, Suggestion } from "./types";
import { 
  generateConversationTitle, 
  saveConversations, 
  loadConversations,
  generateMockResponse 
} from "./utils";
import { HistorySidebar } from "./HistorySidebar";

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
    content: "Om Swastyastu! Saya Asisten BantenPedia. Ada yang bisa saya bantu tentang Banten Bali?",
    timestamp: new Date(),
  },
];

export function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const isMobile = useMediaQuery({ maxWidth: 640 });
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Load conversations on mount
  useEffect(() => {
    const loaded = loadConversations();
    setConversations(loaded);
    if (loaded.length > 0) {
      setCurrentConversationId(loaded[0].id);
    }
  }, []);

  // Save conversations when updated
  useEffect(() => {
    if (conversations.length > 0) {
      saveConversations(conversations);
    }
  }, [conversations]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentConversationId, isTyping]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [inputText]);

  const currentConversation = conversations.find((c) => c.id === currentConversationId);
  const messages = currentConversation?.messages || initialMessages;

  const handleSendMessage = () => {
    if (!inputText.trim()) return;

    const newUserMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: inputText.trim(),
      timestamp: new Date(),
    };

    let updatedConversation: Conversation;

    if (!currentConversationId) {
      // Create new conversation
      updatedConversation = {
        id: Date.now().toString(),
        title: generateConversationTitle([newUserMessage]),
        messages: [newUserMessage],
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      setConversations((prev) => [updatedConversation, ...prev]);
      setCurrentConversationId(updatedConversation.id);
    } else {
      // Update existing conversation
      const existingConv = conversations.find((c) => c.id === currentConversationId);
      if (existingConv) {
        updatedConversation = {
          ...existingConv,
          messages: [...existingConv.messages, newUserMessage],
          title: existingConv.messages.length === 0 ? generateConversationTitle([newUserMessage]) : existingConv.title,
          updatedAt: new Date(),
        };
        setConversations((prev) =>
          prev.map((c) => (c.id === currentConversationId ? updatedConversation : c))
        );
      }
    }

    setInputText("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: generateMockResponse(newUserMessage.content),
        timestamp: new Date(),
      };

      setConversations((prev) =>
        prev.map((c) =>
          c.id === currentConversationId
            ? { ...c, messages: [...c.messages, assistantMessage], updatedAt: new Date() }
            : c
        )
      );
      setIsTyping(false);
    }, 1000);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleNewChat = () => {
    setCurrentConversationId(null);
    setShowHistory(false);
  };

  const handleSelectConversation = (id: string) => {
    setCurrentConversationId(id);
    setShowHistory(false);
  };

  const handleDeleteConversation = (id: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (currentConversationId === id) {
      setCurrentConversationId(null);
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
              showHistory && !isMobile && "max-w-[600px]"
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
                  transition={{ type: "spring", duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <HistorySidebar
                    conversations={conversations}
                    currentConversationId={currentConversationId}
                    onSelectConversation={handleSelectConversation}
                    onDeleteConversation={handleDeleteConversation}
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
                      onClick={() => setShowHistory(false)}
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
                        <p className="font-outfit text-[10px] sm:text-xs text-[#535353]">Online</p>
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
                      onClick={() => setShowHistory(!showHistory)}
                      className={cn(
                        "rounded-lg p-1.5 sm:p-2 transition-colors",
                        showHistory
                          ? "bg-[#D9F6B1] text-[#2C2C2D]"
                          : "text-[#535353] hover:bg-white hover:text-[#2C2C2D]"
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
                  currentConversationId={currentConversationId}
                  onSelectConversation={handleSelectConversation}
                  onDeleteConversation={handleDeleteConversation}
                />
              ) : (
              <>
              <div className="flex-1 overflow-y-auto bg-[#FAFAF8] p-3 sm:p-4">
                {messages.length === 1 && messages[0].id === "welcome" ? (
                  <div className="flex h-full flex-col items-center justify-center gap-6 text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#D9F6B1]">
                      <Bot className="h-8 w-8 text-[#2C2C2D]" />
                    </div>
                    <div>
                      <h3 className="mb-2 font-nanum-myeongjo text-xl font-bold text-[#2C2C2D]">
                        Om Swastyastu!
                      </h3>
                      <p className="font-outfit text-sm text-[#535353]">
                        Ada yang bisa saya bantu tentang Banten Bali?
                      </p>
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {suggestions.map((suggestion) => (
                        <button
                          key={suggestion.id}
                          onClick={() => {
                            setInputText(suggestion.text);
                          }}
                          className="rounded-lg border border-[#EAEAE6] bg-white px-3 py-2 text-left text-xs font-medium text-[#535353] transition-colors hover:border-[#D9F6B1] hover:bg-[#F3F4EF]"
                        >
                          {suggestion.text}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={cn(
                          "flex w-full max-w-[90%] flex-col",
                          message.role === "user" ? "ml-auto" : "mr-auto"
                        )}
                      >
                        <div
                          className={cn(
                            "rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm",
                            message.role === "user"
                              ? "bg-[#2C2C2D] text-white"
                              : "bg-white text-[#2C2C2D] border border-[#EAEAE6]"
                          )}
                        >
                          {message.content}
                        </div>
                        <div className="flex justify-end gap-1 mt-1">
                          {message.role === "assistant" && (
                            <button
                              onClick={() => handleCopy(message.content)}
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
                    ))}
                    
                    {isTyping && (
                      <div className="flex w-full max-w-[90%] animate-pulse">
                        <div className="flex items-center gap-2 rounded-2xl bg-white px-4 py-3 shadow-sm border border-[#EAEAE6]">
                          <div className="flex gap-1">
                            <span className="h-2 w-2 rounded-full bg-[#D9F6B1]" />
                            <span className="h-2 w-2 rounded-full bg-[#D9F6B1]" />
                            <span className="h-2 w-2 rounded-full bg-[#D9F6B1]" />
                          </div>
                        </div>
                      </div>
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
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Tulis pesan..."
                    rows={1}
                    className="max-h-[100px] sm:max-h-[120px] flex-1 resize-none rounded-xl border border-[#EAEAE6] bg-white px-3 py-2.5 sm:px-4 sm:py-3 pr-10 text-sm text-[#2C2C2D] placeholder:text-[#535353]/50 focus:border-[#D9F6B1] focus:outline-none focus:ring-1 focus:ring-[#D9F6B1]"
                    style={{ minHeight: "40px" }}
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={!inputText.trim() || isTyping}
                    className={cn(
                      "mb-0.5 flex h-9 w-9 sm:h-10 sm:w-10 flex-shrink-0 items-center justify-center rounded-lg transition-colors",
                      inputText.trim() && !isTyping
                        ? "bg-[#D9F6B1] text-[#2C2C2D]"
                        : "bg-[#EAEAE6] text-[#535353]/50"
                    )}
                    aria-label="Kirim pesan"
                  >
                    <Send className="h-4 w-4 sm:h-5 sm:w-5" />
                  </button>
                </div>
                <p className="mt-2 text-center text-[9px] sm:text-[10px] text-[#535353]/40">
                  BantenPedia Chatbot - Jawaban AI may not be accurate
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
