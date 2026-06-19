import mongoose, { Schema, models, model } from "mongoose";
import type { SubscriptionPlan } from "@/types";

export interface IUser {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  password?: string;
  image?: string;
  emailVerified?: Date;
  subscription: SubscriptionPlan;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  aiRequests: number;
  tokensUsed: number;
  storageUsed: number;
  workspaceId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String },
    image: { type: String },
    emailVerified: { type: Date },
    subscription: {
      type: String,
      enum: ["free", "pro", "enterprise"],
      default: "free",
    },
    stripeCustomerId: String,
    stripeSubscriptionId: String,
    aiRequests: { type: Number, default: 0 },
    tokensUsed: { type: Number, default: 0 },
    storageUsed: { type: Number, default: 0 },
    workspaceId: { type: Schema.Types.ObjectId, ref: "Workspace" },
  },
  { timestamps: true }
);

export const User = models.User || model<IUser>("User", UserSchema);
