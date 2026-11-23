import { Relation } from "@/utils/entityParser";

const RAW_BASE_URL =
    process.env.NEXT_PUBLIC_RAG_BACKEND_URL || process.env.RAG_BACKEND_URL || "";
const BASE_URL = RAW_BASE_URL.replace(/\/+$/, "");

export interface ChatSession {
    id: string;
    name?: string;
    title?: string;
    created_at?: string;
    updated_at?: string;
}

export interface ChatHistoryMessage {
    id?: string;
    role: "user" | "assistant";
    content?: string;
    query?: string;
    response?: string;
    ambiguous?: boolean;
    options?: any[];
    relations?: Relation[];
    search_performed?: boolean;
    top_score?: number;
    created_at?: string;
}

export interface DisambiguationItem {
    id?: string;
    label?: string;
    name?: string;
    title?: string;
    type?: string;
    [key: string]: unknown;
}

export interface SendMessageResponse {
    session_id: string;
    answer?: string;
    response?: string;
    content?: string;
    message?: string;
    ambiguous?: boolean;
    options?: DisambiguationItem[] | string[];
    relations?: Relation[];
    top_score?: number;
    search_performed?: boolean;
    [key: string]: unknown;
}

export const chatService = {
    // 1. Send Message (Create OR Follow-up)
    sendMessage: async (
        query: string,
        sessionId: string | null = null,
    ): Promise<SendMessageResponse> => {
        const res = await fetch(`${BASE_URL}/chat`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ query, session_id: sessionId }),
        });
        if (!res.ok) {
            let errorMessage = "Error sending message";
            try {
                const errorData = await res.json();
                console.error(
                    "[chatService.sendMessage] Backend error details:",
                    errorData,
                );
                errorMessage =
                    errorData.message ||
                    (typeof errorData.detail === "string"
                        ? errorData.detail
                        : JSON.stringify(errorData.detail)) ||
                    errorData.error ||
                    errorMessage;
            } catch {
                // non-json error response
            }
            throw new Error(errorMessage);
        }
        const data = await res.json();
        console.log("[chatService.sendMessage] Response from backend:", data);
        return data;
    },

    // 2. Fetch all chat sessions for sidebar
    getSessions: async (): Promise<ChatSession[]> => {
        const res = await fetch(`${BASE_URL}/chat/sessions`);
        if (!res.ok) {
            let errorMessage = "Error fetching sessions";
            try {
                const errorData = await res.json();
                errorMessage =
                    errorData.message ||
                    errorData.detail ||
                    errorData.error ||
                    errorMessage;
            } catch {}
            throw new Error(errorMessage);
        }
        return res.json();
    },

    // 3. Fetch history for a specific session
    getHistory: async (sessionId: string): Promise<any> => {
        const res = await fetch(`${BASE_URL}/chat/${sessionId}/history`);
        if (!res.ok) {
            let errorMessage = "Error fetching history";
            try {
                const errorData = await res.json();
                errorMessage =
                    errorData.message ||
                    errorData.detail ||
                    errorData.error ||
                    errorMessage;
            } catch {}
            throw new Error(errorMessage);
        }
        return res.json();
    },

    // 4. Update session title
    updateSession: async (sessionId: string, name: string): Promise<any> => {
        const res = await fetch(`${BASE_URL}/chat/${sessionId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name }),
        });
        if (!res.ok) {
            let errorMessage = "Error updating session";
            try {
                const errorData = await res.json();
                errorMessage =
                    errorData.message ||
                    errorData.detail ||
                    errorData.error ||
                    errorMessage;
            } catch {}
            throw new Error(errorMessage);
        }
        return res.json();
    },

    // 5. Delete session
    deleteSession: async (sessionId: string): Promise<void> => {
        const res = await fetch(`${BASE_URL}/chat/${sessionId}`, {
            method: "DELETE",
        });
        if (!res.ok) {
            let errorMessage = "Error deleting session";
            try {
                const errorData = await res.json();
                errorMessage =
                    errorData.message ||
                    errorData.detail ||
                    errorData.error ||
                    errorMessage;
            } catch {}
            throw new Error(errorMessage);
        }
    },
};
