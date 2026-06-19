import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/server/models/User";
import { Chat } from "@/server/models/Chat";
import { FileModel } from "@/server/models/File";
import type { AnalyticsData } from "@/types";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function emptyCharts() {
  return {
    aiRequests: days.map((date) => ({ date, count: 0 })),
    revenue: days.map((date) => ({ date, amount: 0 })),
    tokens: days.map((date) => ({ date, count: 0 })),
    users: days.map((date) => ({ date, count: 0 })),
  };
}

export async function GET() {
  const session = await auth();

  const empty: AnalyticsData = {
    ...emptyCharts(),
    summary: {
      totalUsers: 1,
      aiRequests: 0,
      revenue: 0,
      storageUsed: 0,
    },
  };

  if (!session?.user?.id) {
    return NextResponse.json(empty);
  }

  try {
    await connectDB();
    const user = await User.findById(session.user.id);
    const chatCount = await Chat.countDocuments({ userId: session.user.id });
    const fileCount = await FileModel.countDocuments({ userId: session.user.id });

    const aiRequests = user?.aiRequests ?? chatCount;
    const storageUsed = user?.storageUsed ?? 0;
    const plan = user?.subscription ?? "free";
    const revenue =
      plan === "pro" ? 19 : plan === "enterprise" ? 99 : 0;

    const charts = emptyCharts();
    if (aiRequests > 0) {
      const perDay = Math.max(1, Math.ceil(aiRequests / 7));
      charts.aiRequests = days.map((date, i) => ({
        date,
        count: i === 6 ? aiRequests - perDay * 6 : perDay,
      }));
    }
    if (revenue > 0) {
      charts.revenue[6] = { date: "Sun", amount: revenue };
    }

    const data: AnalyticsData = {
      ...charts,
      summary: {
        totalUsers: 1,
        aiRequests,
        revenue,
        storageUsed,
      },
    };

    return NextResponse.json({
      ...data,
      meta: { chatCount, fileCount, plan },
    });
  } catch {
    return NextResponse.json({
      ...empty,
      summary: {
        totalUsers: 1,
        aiRequests: session.user.aiRequests ?? 0,
        revenue: 0,
        storageUsed: session.user.storageUsed ?? 0,
      },
    });
  }
}
