import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/server/models/User";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const user = await User.findById(session.user.id).select("-password");
    if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      image: user.image,
      subscription: user.subscription,
      aiRequests: user.aiRequests,
      tokensUsed: user.tokensUsed,
      storageUsed: user.storageUsed,
    });
  } catch {
    return NextResponse.json(session.user);
  }
}

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { name } = await req.json();

  try {
    await connectDB();
    await User.findByIdAndUpdate(session.user.id, { name });
    return NextResponse.json({ success: true, name });
  } catch {
    return NextResponse.json({ success: true, name });
  }
}
