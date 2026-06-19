"use client";

import { useEffect, useState } from "react";
import { CreditCard, Check, ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import { apiFetch } from "@/lib/api-client";
import { DemoBanner } from "@/components/demo-banner";

interface BillingData {
  subscription: string;
  plans: Record<string, { name: string; price: number }>;
  history: { id: string; amount: number; date: string; status: string }[];
}

export default function BillingPage() {
  const [data, setData] = useState<BillingData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    apiFetch<BillingData>("/api/subscription").then(setData).catch(() => null);
  }, []);

  const upgrade = async (plan: string) => {
    setLoading(true);
    try {
      const res = await apiFetch<{ url?: string; success?: boolean }>("/api/subscription", {
        method: "POST",
        body: JSON.stringify({ plan }),
      });
      if (res.url) window.location.href = res.url;
      else window.location.reload();
    } catch {
      /* demo */
    }
    setLoading(false);
  };

  const current = data?.subscription || "free";

  return (
    <div className="space-y-6">
      <DemoBanner />
      <Card className="neon-glow">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-purple-400" />
            Current Plan
          </CardTitle>
          <CardDescription>Manage your subscription</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Badge variant="default" className="text-base capitalize px-4 py-1">
              {current}
            </Badge>
            <p className="mt-2 text-sm text-gray-500">
              {current === "free"
                ? "Upgrade to unlock more AI requests and storage"
                : "Your subscription is active"}
            </p>
          </div>
          {current === "free" && (
            <Button onClick={() => upgrade("pro")} disabled={loading}>
              Upgrade to Pro
            </Button>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        {(["free", "pro", "enterprise"] as const).map((plan) => (
          <Card
            key={plan}
            className={current === plan ? "border-purple-500/50" : ""}
          >
            <CardContent className="p-6">
              <h3 className="font-bold capitalize text-white">{plan}</h3>
              <p className="text-2xl font-bold mt-2">
                {formatCurrency(data?.plans?.[plan]?.price ?? (plan === "free" ? 0 : plan === "pro" ? 19 : 99))}
                <span className="text-sm text-gray-500">/mo</span>
              </p>
              {current === plan ? (
                <Badge className="mt-4" variant="success">
                  <Check className="h-3 w-3" /> Current
                </Badge>
              ) : (
                <Button
                  className="mt-4 w-full"
                  variant="secondary"
                  size="sm"
                  onClick={() => upgrade(plan)}
                  disabled={loading || plan === "free"}
                >
                  {plan === "free" ? "Downgrade" : "Upgrade"}
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Payment History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {(data?.history || []).map((h) => (
              <div
                key={h.id}
                className="flex items-center justify-between rounded-xl border border-white/5 p-4"
              >
                <div>
                  <p className="text-sm text-white">{formatCurrency(h.amount)}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(h.date).toLocaleDateString()}
                  </p>
                </div>
                <Badge variant={h.status === "paid" ? "success" : "outline"}>
                  {h.status}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
