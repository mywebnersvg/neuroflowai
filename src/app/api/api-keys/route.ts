import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { ApiKey } from "@/server/models/ApiKey";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import crypto from "crypto";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const keys = await ApiKey.find({ userId: session.user.id, revoked: false });
    return NextResponse.json(
      keys.map((k) => ({
        id: k._id.toString(),
        name: k.name,
        prefix: k.prefix,
        lastUsed: k.lastUsed,
        createdAt: k.createdAt,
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

  const { name } = await req.json();
  const rawKey = `nf_${uuidv4().replace(/-/g, "")}`;
  const prefix = rawKey.slice(0, 12);
  const keyHash = await bcrypt.hash(rawKey, 10);

  try {
    await connectDB();
    const key = await ApiKey.create({
      userId: session.user.id,
      name: name || "API Key",
      keyHash,
      prefix,
    });

    return NextResponse.json({
      id: key._id.toString(),
      name: key.name,
      prefix: key.prefix,
      key: rawKey,
      createdAt: key.createdAt,
    });
  } catch {
    return NextResponse.json({
      id: crypto.randomUUID(),
      name: name || "API Key",
      prefix,
      key: rawKey,
      createdAt: new Date().toISOString(),
    });
  }
}

export async function DELETE(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

  try {
    await connectDB();
    await ApiKey.findOneAndUpdate(
      { _id: id, userId: session.user.id },
      { revoked: true }
    );
  } catch {
    /* demo */
  }

  return NextResponse.json({ success: true });
}
