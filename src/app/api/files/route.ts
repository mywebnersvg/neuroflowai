import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { FileModel } from "@/server/models/File";
import { User } from "@/server/models/User";
import { generateAIResponse } from "@/lib/openai";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const files = await FileModel.find({ userId: session.user.id }).sort({ createdAt: -1 });
    return NextResponse.json(
      files.map((f) => ({
        id: f._id.toString(),
        name: f.name,
        fileUrl: f.fileUrl,
        mimeType: f.mimeType,
        size: f.size,
        aiSummary: f.aiSummary,
        createdAt: f.createdAt,
      }))
    );
  } catch {
    return NextResponse.json([]);
  }
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { name, fileUrl, mimeType, size } = body;

  if (!name || !fileUrl) {
    return NextResponse.json({ error: "Missing file data" }, { status: 400 });
  }

  let aiSummary = "AI analysis pending...";
  try {
    aiSummary = await generateAIResponse([
      {
        role: "system",
        content: "Summarize this uploaded file for the user in 2-3 sentences.",
      },
      {
        role: "user",
        content: `File: ${name} (${mimeType}, ${size} bytes). Provide a brief summary of what this file might contain and how it could be useful.`,
      },
    ]);
  } catch {
    aiSummary = `Uploaded ${name}. AI summary will be available when OpenAI is configured.`;
  }

  try {
    await connectDB();
    const file = await FileModel.create({
      userId: session.user.id,
      name,
      fileUrl,
      mimeType: mimeType || "application/octet-stream",
      size: size || 0,
      aiSummary,
    });

    await User.findByIdAndUpdate(session.user.id, {
      $inc: { storageUsed: size || 0 },
    });

    return NextResponse.json({
      id: file._id.toString(),
      name: file.name,
      fileUrl: file.fileUrl,
      mimeType: file.mimeType,
      size: file.size,
      aiSummary: file.aiSummary,
      createdAt: file.createdAt,
    });
  } catch {
    return NextResponse.json({
      id: "demo",
      name,
      fileUrl,
      mimeType,
      size,
      aiSummary,
      createdAt: new Date().toISOString(),
    });
  }
}
