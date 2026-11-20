import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ session_id: string }> }
) {
  try {
    const { session_id } = await params;
    const body = await request.json();
    const { content } = body;
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();

    let currentSessionId = session_id;

    // 1. If "new", create a new session in chat_sessions table first using 'name'
    if (currentSessionId === "new") {
      const { data: newSession, error: sessError } = await supabase
        .from("chat_sessions")
        .insert({
          name: content.slice(0, 30) + "...",
        })
        .select()
        .single();

      if (sessError) {
        console.error("Create session error:", sessError);
        currentSessionId = crypto.randomUUID();
      } else {
        currentSessionId = newSession.id;
      }
    }

    // 2. Call RAG backend
    let aiResponseContent = "Maaf, backend RAG sedang tidak merespons.";
    try {
      const ragUrl = process.env.RAG_BACKEND_URL || "http://localhost:8000";
      const ragResponse = await fetch(`${ragUrl}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          message: content,
          session_id: currentSessionId === "new" ? undefined : currentSessionId 
        }),
      });

      if (ragResponse.ok) {
        const ragData = await ragResponse.json();
        aiResponseContent = ragData.response || ragData.answer || ragData.content || aiResponseContent;
      }
    } catch (ragErr) {
      console.warn("RAG backend warning:", ragErr);
    }

    // 3. Save messages to DB
    try {
      await supabase
        .from("chat_messages")
        .insert([
          {
            session_id: currentSessionId,
            role: "user",
            content: content,
          },
          {
            session_id: currentSessionId,
            role: "assistant",
            content: aiResponseContent,
          }
        ]);
    } catch (dbErr) {
      console.warn("Database message save warning:", dbErr);
    }

    return NextResponse.json({ 
        content: aiResponseContent,
        session_id: currentSessionId 
    });
  } catch (error) {
    console.error("Chat API Critical Error:", error);
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
}
