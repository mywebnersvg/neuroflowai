import type { SubscriptionPlan } from "./index";
import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      subscription?: SubscriptionPlan;
      aiRequests?: number;
      tokensUsed?: number;
      storageUsed?: number;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
  }
}
