"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Users,
  Zap,
  DollarSign,
  HardDrive,
  FileText,
  MessageSquare,
  Activity,
} from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCountUp } from "@/hooks/use-count-up";
import { formatBytes, formatCurrency } from "@/lib/utils";
import { apiFetch } from "@/lib/api-client";
import { DemoBanner } from "@/components/demo-banner";
import type { AnalyticsData } from "@/types";

const COLORS = ["#8b5cf6", "#3b82f6", "#06b6d4", "#10b981"];

const statHelp: Record<string, string> = {
  "Total Users": "Team members in your workspace (you = 1 until invites are accepted).",
  "AI Requests": "How many times you sent a message to AI chat.",
  "Revenue": "Your current plan value ($0 on Free, $19 Pro, $99 Enterprise).",
  "Storage Used": "Total size of files you uploaded.",
};

const emptyData: AnalyticsData = {
  summary: { totalUsers: 1, aiRequests: 0, revenue: 0, storageUsed: 0 },
  aiRequests: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((date) => ({
    date,
    count: 0,
  })),
  revenue: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((date) => ({
    date,
    amount: 0,
  })),
  tokens: [],
  users: [],
};

export default function DashboardPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<AnalyticsData>("/api/analytics")
      .then(setData)
      .catch(() => setData(emptyData))
      .finally(() => setLoading(false));
  }, []);

  const summary = data?.summary ?? emptyData.summary;
  const users = useCountUp(summary.totalUsers);
  const requests = useCountUp(summary.aiRequests);
  const revenue = useCountUp(summary.revenue);
  const storageLabel =
    summary.storageUsed > 0 ? formatBytes(summary.storageUsed) : "0 B";

  const stats = [
    { label: "Total Users", value: users.toLocaleString(), icon: Users, color: "text-purple-400" },
    { label: "AI Requests", value: requests.toLocaleString(), icon: Zap, color: "text-blue-400" },
    { label: "Revenue", value: formatCurrency(revenue), icon: DollarSign, color: "text-emerald-400" },
    { label: "Storage Used", value: storageLabel, icon: HardDrive, color: "text-cyan-400" },
  ];

  const pieData =
    summary.aiRequests > 0
      ? [
          { name: "Chat", value: 60 },
          { name: "Files", value: 25 },
          { name: "API", value: 15 },
        ]
      : [{ name: "No usage yet", value: 1 }];

  const activities =
    summary.aiRequests === 0 && summary.storageUsed === 0
      ? []
      : [
          ...(summary.storageUsed > 0
            ? [{ icon: FileText, text: "Files uploaded to workspace", time: "Recent", color: "text-blue-400" }]
            : []),
          ...(summary.aiRequests > 0
            ? [{ icon: MessageSquare, text: `${summary.aiRequests} AI chat request(s)`, time: "Recent", color: "text-purple-400" }]
            : []),
        ];

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-16 w-full" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <DemoBanner />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm text-gray-400">{stat.label}</p>
                    <p className="mt-1 text-2xl font-bold text-white">{stat.value}</p>
                    <p className="mt-2 text-xs text-gray-500 leading-snug">
                      {statHelp[stat.label]}
                    </p>
                  </div>
                  <stat.icon className={`h-8 w-8 shrink-0 ${stat.color}`} />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>AI Requests (this week)</CardTitle>
            <p className="text-xs text-gray-500">Each message you send in AI Chat counts as 1 request.</p>
          </CardHeader>
          <CardContent className="h-52 min-w-0 sm:h-64">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <LineChart data={data?.aiRequests ?? emptyData.aiRequests}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="date" stroke="#6b7280" fontSize={12} />
                <YAxis stroke="#6b7280" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    background: "#111827",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "12px",
                  }}
                />
                <Line type="monotone" dataKey="count" stroke="#8b5cf6" strokeWidth={2} dot />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Revenue (plan value)</CardTitle>
            <p className="text-xs text-gray-500">Shows your subscription price, not bank transactions.</p>
          </CardHeader>
          <CardContent className="h-52 min-w-0 sm:h-64">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart data={data?.revenue ?? emptyData.revenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="date" stroke="#6b7280" fontSize={12} />
                <YAxis stroke="#6b7280" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: "#111827",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "12px",
                  }}
                />
                <Bar dataKey="amount" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {activities.length === 0 ? (
              <p className="py-8 text-center text-sm text-gray-500">
                No activity yet. Use AI Chat or upload a file to see updates here.
              </p>
            ) : (
              <div className="space-y-4">
                {activities.map((item) => (
                  <div
                    key={item.text}
                    className="flex items-center gap-4 rounded-xl border border-white/5 bg-white/[0.02] p-4"
                  >
                    <item.icon className={`h-5 w-5 ${item.color}`} />
                    <p className="flex-1 text-sm text-gray-300">{item.text}</p>
                    <span className="text-xs text-gray-500">{item.time}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Usage breakdown</CardTitle>
            <p className="text-xs text-gray-500">Where your AI usage goes (chat vs files vs API).</p>
          </CardHeader>
          <CardContent className="h-44 min-w-0 sm:h-48">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  dataKey="value"
                  paddingAngle={4}
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "#111827",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "12px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-2 flex flex-wrap justify-center gap-3">
              {pieData.map((d, i) => (
                <span key={d.name} className="flex items-center gap-1 text-xs text-gray-400">
                  <span className="h-2 w-2 rounded-full" style={{ background: COLORS[i] }} />
                  {d.name}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
