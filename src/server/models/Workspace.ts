import mongoose, { Schema, models, model } from "mongoose";
import type { TeamRole } from "@/types";

const MemberSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  role: { type: String, enum: ["admin", "editor", "viewer"], default: "viewer" },
  joinedAt: { type: Date, default: Date.now },
});

export interface IWorkspace {
  _id: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  ownerId: mongoose.Types.ObjectId;
  members: { userId: mongoose.Types.ObjectId; role: TeamRole; joinedAt: Date }[];
  createdAt: Date;
}

const WorkspaceSchema = new Schema<IWorkspace>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    members: [MemberSchema],
  },
  { timestamps: true }
);

export const Workspace =
  models.Workspace || model<IWorkspace>("Workspace", WorkspaceSchema);
