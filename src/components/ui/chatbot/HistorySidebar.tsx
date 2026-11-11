import { Conversation } from "./types";
import { Trash2, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

interface HistorySidebarProps {
  conversations: Conversation[];
  currentConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onDeleteConversation: (id: string) => void;
}

export function HistorySidebar({
  conversations,
  currentConversationId,
  onSelectConversation,
  onDeleteConversation,
}: HistorySidebarProps) {
  return (
    <div className="flex flex-col h-full bg-[#F3F4EF] border-r border-[#EAEAE6]">
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {conversations.length === 0 ? (
          <p className="text-xs text-[#535353]/50 text-center py-4">
            Belum ada riwayat percakapan
          </p>
        ) : (
          conversations.map((conv) => (
            <div
              key={conv.id}
              className={cn(
                "flex items-center justify-between gap-2 p-3 rounded-lg text-left text-xs transition-colors cursor-pointer group",
                currentConversationId === conv.id
                  ? "bg-[#D9F6B1] text-[#2C2C2D]"
                  : "bg-white text-[#535353] hover:bg-[#FAFAF8]"
              )}
            >
              <button
                onClick={() => onSelectConversation(conv.id)}
                className="flex-1 flex items-center gap-2 min-w-0"
              >
                <MessageSquare className="h-3 w-3 flex-shrink-0" />
                <span className="truncate font-medium">{conv.title}</span>
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteConversation(conv.id);
                }}
                className="p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-100 rounded"
                title="Hapus percakapan"
              >
                <Trash2 className="h-3 w-3 text-red-500" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
