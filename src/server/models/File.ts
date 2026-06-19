import mongoose, { Schema, models, model } from "mongoose";

export interface IFile {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  name: string;
  fileUrl: string;
  mimeType: string;
  size: number;
  aiSummary?: string;
  createdAt: Date;
}

const FileSchema = new Schema<IFile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true },
    fileUrl: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, default: 0 },
    aiSummary: String,
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const FileModel = models.File || model<IFile>("File", FileSchema);
