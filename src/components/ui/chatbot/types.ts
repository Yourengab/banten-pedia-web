import { ParsedEntity, DisambiguationOption, Relation } from "@/utils/entityParser";

export type MessageRole = "user" | "assistant";

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  isAmbiguous?: boolean;
  options?: DisambiguationOption[];
  entities?: ParsedEntity[];
  relations?: Relation[];
  isRefusal?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Suggestion {
  id: string;
  text: string;
}
