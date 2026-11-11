import { Conversation, Message } from "./types";

const STORAGE_KEY = "banten_chatbot_conversations";

export function generateConversationTitle(messages: Message[]): string {
  const firstUserMessage = messages.find((m) => m.role === "user");
  if (firstUserMessage) {
    return firstUserMessage.content.substring(0, 30) + (firstUserMessage.content.length > 30 ? "..." : "");
  }
  return "Percakapan Baru";
}

export function saveConversations(conversations: Conversation[]): void {
  if (typeof window === "undefined") return;
  try {
    const serialized = conversations.map((conv) => ({
      ...conv,
      createdAt: conv.createdAt.toISOString(),
      updatedAt: conv.updatedAt.toISOString(),
      messages: conv.messages.map((msg) => ({
        ...msg,
        timestamp: msg.timestamp.toISOString(),
      })),
    }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(serialized));
  } catch {
    console.error("Failed to save conversations");
  }
}

export function loadConversations(): Conversation[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    return parsed.map((conv: any) => ({
      ...conv,
      createdAt: new Date(conv.createdAt),
      updatedAt: new Date(conv.updatedAt),
      messages: conv.messages.map((msg: any) => ({
        ...msg,
        timestamp: new Date(msg.timestamp),
      })),
    }));
  } catch {
    console.error("Failed to load conversations");
    return [];
  }
}

export function generateMockResponse(query: string): string {
  const lowerQuery = query.toLowerCase();

  if (lowerQuery.includes("canang sari")) {
    return "Canang Sari adalah sesajen harian untuk persembahan kepada Ida Sang Hyang Widhi Wasa. Banten ini biasanya diletakkan di depan pura atau kuil.";
  }
  if (lowerQuery.includes("komponen")) {
    return "Komponen penyusun Banten Bali meliputi Sampian (anyaman daun kelapa), Porosan (janur ornamen), Jaja (kue tradisional), dan Bunga Telon (tiga jenis bunga).";
  }
  if (lowerQuery.includes("bahan")) {
    return "Bahan utama Banten Bali meliputi Daun Kelapa untuk anyaman, Janur Kuning untuk dekorasi, Bunga Kamboja untuk persembahan, dan Beras sebagai simbol kemurnian.";
  }
  if (lowerQuery.includes("cara membuat")) {
    return "Pembuatan Banten Bali memerlukan persiapan bahan-bahan alami, penyusunan komponen secara berurutan, dan penataan sesuai jenis Banten yang ingin dibuat. Setiap Banten memiliki struktur dan makna tersendiri.";
  }

  return "Saya bisa membantu menjelaskan tentang Banten Bali, komponen penyusunnya, atau bahan-bahan yang digunakan. Apa yang ingin Anda ketahui lebih detail?";
}
