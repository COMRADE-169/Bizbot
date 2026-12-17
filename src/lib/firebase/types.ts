import type { Timestamp } from "firebase/firestore";

export type Plan = "starter" | "growth" | "scale";

export type BotStatus = "draft" | "training" | "ready" | "paused";

export type MessageRole = "user" | "assistant";

export type UserProfile = {
  id: string;
  email: string;
  displayName: string;
  plan: Plan;
  createdAt: Timestamp | null;
};

export type BotRecord = {
  id: string;
  userId: string;
  name: string;
  instructions: string;
  welcomeMessage: string;
  websiteUrl: string | null;
  status: BotStatus;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
};

export type ConversationRecord = {
  id: string;
  userId: string;
  botId: string;
  startedAt: Timestamp | null;
};

export type MessageRecord = {
  id: string;
  userId: string;
  botId: string;
  conversationId: string;
  role: MessageRole;
  content: string;
  createdAt: Timestamp | null;
};

export type PlanDefinition = {
  id: Plan;
  name: string;
  price: number;
  botLimit: number;
  messageLimit: number;
};

export const PLANS: Record<Plan, PlanDefinition> = {
  starter: { id: "starter", name: "Starter", price: 0, botLimit: 1, messageLimit: 100 },
  growth: { id: "growth", name: "Growth", price: 29, botLimit: 3, messageLimit: 5000 },
  scale: { id: "scale", name: "Scale", price: 99, botLimit: Infinity, messageLimit: 50000 },
};

export function planDefinition(plan: Plan | null | undefined): PlanDefinition {
  return plan && plan in PLANS ? PLANS[plan] : PLANS.starter;
}