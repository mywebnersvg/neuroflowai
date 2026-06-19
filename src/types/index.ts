export type SubscriptionPlan = "free" | "pro" | "enterprise";
export type TeamRole = "admin" | "editor" | "viewer";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  image?: string;
  subscription: SubscriptionPlan;
  aiRequests: number;
  tokensUsed: number;
  storageUsed: number;
}

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
  createdAt?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  updatedAt: string;
}

export interface FileRecord {
  id: string;
  name: string;
  fileUrl: string;
  mimeType: string;
  size: number;
  aiSummary?: string;
  createdAt: string;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
}

export interface ApiKeyRecord {
  id: string;
  name: string;
  prefix: string;
  lastUsed?: string;
  createdAt: string;
}

export interface AnalyticsData {
  aiRequests: { date: string; count: number }[];
  revenue: { date: string; amount: number }[];
  tokens: { date: string; count: number }[];
  users: { date: string; count: number }[];
  summary: {
    totalUsers: number;
    aiRequests: number;
    revenue: number;
    storageUsed: number;
  };
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: TeamRole;
  image?: string;
  joinedAt: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning";
  read: boolean;
  createdAt: string;
}
