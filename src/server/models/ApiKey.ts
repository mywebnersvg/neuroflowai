import mongoose, { Schema, models, model } from "mongoose";

export interface IApiKey {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  name: string;
  keyHash: string;
  prefix: string;
  lastUsed?: Date;
  revoked: boolean;
  createdAt: Date;
}

const ApiKeySchema = new Schema<IApiKey>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true },
    keyHash: { type: String, required: true },
    prefix: { type: String, required: true },
    lastUsed: Date,
    revoked: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const ApiKey = models.ApiKey || model<IApiKey>("ApiKey", ApiKeySchema);
