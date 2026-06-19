"use client";

import { useSession } from "next-auth/react";
import { useState } from "react";
import { User, Shield, Palette, Bell } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useTheme, type Theme } from "@/components/theme-provider";

const tabs = [
  { id: "profile", label: "Profile", icon: User },
  { id: "security", label: "Security", icon: Shield },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "notifications", label: "Notifications", icon: Bell },
] as const;

export default function SettingsPage() {
  const { data: session, update } = useSession();
  const { theme, setTheme, mounted } = useTheme();
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]["id"]>("profile");
  const [name, setName] = useState(session?.user?.name || "");
  const [saving, setSaving] = useState(false);

  const saveProfile = async () => {
    setSaving(true);
    await fetch("/api/user", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    await update({ name });
    setSaving(false);
  };

  return (
    <div className="flex flex-col gap-6 lg:flex-row">
      <Card className="lg:w-56 shrink-0 h-fit">
        <CardContent className="p-2 space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
                activeTab === tab.id
                  ? "bg-purple-500/20 text-white"
                  : "text-gray-400 hover:bg-white/5"
              )}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </CardContent>
      </Card>

      <Card className="flex-1">
        <CardHeader>
          <CardTitle>{tabs.find((t) => t.id === activeTab)?.label}</CardTitle>
        </CardHeader>
        <CardContent>
          {activeTab === "profile" && (
            <div className="space-y-4 max-w-md">
              <Input
                placeholder="Full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <Input
                placeholder="Email"
                value={session?.user?.email || ""}
                disabled
              />
              <Button onClick={saveProfile} disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          )}

          {activeTab === "security" && (
            <div className="space-y-4 max-w-md">
              <Input type="password" placeholder="Current password" />
              <Input type="password" placeholder="New password" />
              <Button>Update Password</Button>
            </div>
          )}

          {activeTab === "appearance" && (
            <div className="space-y-4">
              <p className="text-sm text-gray-400">Theme</p>
              <div className="flex gap-2">
                {(["dark", "light", "system"] as const).map((t) => (
                  <Button
                    key={t}
                    variant={mounted && theme === t ? "default" : "secondary"}
                    size="sm"
                    onClick={() => setTheme(t as Theme)}
                    disabled={!mounted}
                    className="capitalize"
                  >
                    {t}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {activeTab === "notifications" && (
            <div className="space-y-4">
              {["Email notifications", "AI usage alerts", "Team activity", "Billing updates"].map(
                (label) => (
                  <label
                    key={label}
                    className="flex items-center justify-between rounded-xl border border-white/10 p-4 cursor-pointer"
                  >
                    <span className="text-sm text-gray-300">{label}</span>
                    <input type="checkbox" defaultChecked className="accent-purple-500" />
                  </label>
                )
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
