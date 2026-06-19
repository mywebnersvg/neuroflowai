import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/server/models/User";
import { Workspace } from "@/server/models/Workspace";
import type { TeamMember, TeamRole } from "@/types";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const demoMembers: TeamMember[] = [
    {
      id: session.user.id,
      name: session.user.name || "You",
      email: session.user.email || "",
      role: "admin",
      image: session.user.image || undefined,
      joinedAt: new Date().toISOString(),
    },
  ];

  try {
    await connectDB();
    const workspace = await Workspace.findOne({
      $or: [{ ownerId: session.user.id }, { "members.userId": session.user.id }],
    }).populate("members.userId", "name email image");

    if (!workspace) return NextResponse.json(demoMembers);

    const members: TeamMember[] = [];
    for (const m of workspace.members) {
      const u = m.userId as unknown as { _id: string; name: string; email: string; image?: string };
      if (u?.email) {
        members.push({
          id: u._id?.toString() || "",
          name: u.name,
          email: u.email,
          role: m.role as TeamRole,
          image: u.image,
          joinedAt: m.joinedAt.toISOString(),
        });
      }
    }
    return NextResponse.json(members.length ? members : demoMembers);
  } catch {
    return NextResponse.json(demoMembers);
  }
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { email, role } = await req.json();
  if (!email) {
    return NextResponse.json({ error: "Email required" }, { status: 400 });
  }

  try {
    await connectDB();
    const invitee = await User.findOne({ email: email.toLowerCase() });
    if (!invitee) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    let workspace = await Workspace.findOne({ ownerId: session.user.id });
    if (!workspace) {
      workspace = await Workspace.create({
        name: `${session.user.name}'s Workspace`,
        slug: `ws-${session.user.id.slice(-6)}`,
        ownerId: session.user.id,
        members: [{ userId: session.user.id, role: "admin" }],
      });
    }

    const exists = workspace.members.some(
      (m: { userId: { toString: () => string } }) =>
        m.userId.toString() === invitee._id.toString()
    );
    if (exists) {
      return NextResponse.json({ error: "Already a member" }, { status: 400 });
    }

    workspace.members.push({
      userId: invitee._id,
      role: (role as TeamRole) || "viewer",
      joinedAt: new Date(),
    });
    await workspace.save();

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: true, demo: true });
  }
}
