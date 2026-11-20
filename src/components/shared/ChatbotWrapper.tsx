"use client";

import { usePathname } from "next/navigation";
import { Chatbot } from "@/components/ui/chatbot";

export function ChatbotWrapper() {
    const pathname = usePathname();

    // no need chatbot
    const hiddenRoutes = [
        "/login",
        "/register",
        "/dashboard",
        "/explorer",
        "/users",
        "/detail",
    ];

    const shouldHide = hiddenRoutes.some((route) => pathname.startsWith(route));

    if (shouldHide) {
        return null;
    }

    return <Chatbot />;
}
