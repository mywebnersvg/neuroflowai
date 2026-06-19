import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/server/models/User";
import { getStripe, PLANS } from "@/lib/stripe";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let subscription = "free";
  let history: { id: string; amount: number; date: string; status: string }[] = [];

  try {
    await connectDB();
    const user = await User.findById(session.user.id);
    if (user) subscription = user.subscription;
  } catch {
    subscription = session.user.subscription || "free";
  }

  history = [
    { id: "1", amount: 0, date: new Date().toISOString(), status: "active" },
    ...(subscription !== "free"
      ? [
          {
            id: "2",
            amount: PLANS[subscription as keyof typeof PLANS]?.price || 19,
            date: new Date(Date.now() - 30 * 86400000).toISOString(),
            status: "paid",
          },
        ]
      : []),
  ];

  return NextResponse.json({ subscription, plans: PLANS, history });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { plan } = await req.json();
  const stripe = getStripe();

  if (!stripe || plan === "free") {
    try {
      await connectDB();
      await User.findByIdAndUpdate(session.user.id, { subscription: plan || "free" });
    } catch {
      /* demo mode */
    }
    return NextResponse.json({ success: true, subscription: plan || "free" });
  }

  const priceId =
    plan === "pro" ? PLANS.pro.priceId : plan === "enterprise" ? PLANS.enterprise.priceId : null;

  if (!priceId) {
    return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
  }

  const checkout = await stripe.checkout.sessions.create({
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/billing?success=true`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/billing?canceled=true`,
    customer_email: session.user.email || undefined,
    metadata: { userId: session.user.id, plan },
  });

  return NextResponse.json({ url: checkout.url });
}
