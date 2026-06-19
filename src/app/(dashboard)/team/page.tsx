"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { UserPlus, Shield, Edit, Eye, CheckCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { apiFetch } from "@/lib/api-client";
import { demoTeam } from "@/lib/demo-storage";
import { DemoBanner } from "@/components/demo-banner";
import type { TeamMember, TeamRole } from "@/types";

const roleIcons = { admin: Shield, editor: Edit, viewer: Eye };
const roleColors = {
  admin: "default" as const,
  editor: "secondary" as const,
  viewer: "outline" as const,
};

const roleHelp: Record<TeamRole, string> = {
  admin: "Full access — billing, team, settings",
  editor: "Can use AI, upload files, view analytics",
  viewer: "Read-only — can view dashboard & analytics",
};

export default function TeamPage() {
  const { data: session } = useSession();
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<TeamRole>("viewer");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadMembers = () => {
    apiFetch<TeamMember[]>("/api/team")
      .then((api) => {
        const local = demoTeam.list();
        const emails = new Set(api.map((m) => m.email));
        setMembers([...api, ...local.filter((m) => !emails.has(m.email))]);
      })
      .catch(() => {
        const you: TeamMember = {
          id: session?.user?.id || "you",
          name: session?.user?.name || "You",
          email: session?.user?.email || "",
          role: "admin",
          joinedAt: new Date().toISOString(),
        };
        const local = demoTeam.list();
        setMembers([you, ...local.filter((m) => m.email !== you.email)]);
      });
  };

  useEffect(() => {
    loadMembers();
  }, [session?.user?.id]);

  const invite = async () => {
    if (!email.trim()) return;
    setLoading(true);
    setMessage(null);

    try {
      await apiFetch("/api/team", {
        method: "POST",
        body: JSON.stringify({ email: email.trim(), role }),
      });
      setMessage({ type: "ok", text: `Invited ${email} as ${role}` });
      setEmail("");
      loadMembers();
    } catch {
      const invited: TeamMember = {
        id: `invite-${Date.now()}`,
        name: email.split("@")[0],
        email: email.trim(),
        role,
        joinedAt: new Date().toISOString(),
      };
      demoTeam.add(invited);
      setMessage({
        type: "ok",
        text: `Demo: ${email} added as ${role} (saved in browser until MongoDB is connected)`,
      });
      setEmail("");
      loadMembers();
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <DemoBanner />

      {message && (
        <div
          className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm ${
            message.type === "ok"
              ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              : "border border-red-500/30 bg-red-500/10 text-red-300"
          }`}
        >
          {message.type === "ok" && <CheckCircle className="h-4 w-4 shrink-0" />}
          {message.text}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Invite team member</CardTitle>
          <p className="text-sm text-gray-500">
            Admin / Editor / Viewer control what they can do in this workspace.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <Input
              placeholder="colleague@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="max-w-xs"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as TeamRole)}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white"
            >
              <option value="admin">Admin</option>
              <option value="editor">Editor</option>
              <option value="viewer">Viewer</option>
            </select>
            <Button onClick={invite} disabled={loading}>
              <UserPlus className="h-4 w-4" /> Invite
            </Button>
          </div>
          <p className="text-xs text-gray-500">{roleHelp[role]}</p>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {members.map((member) => {
          const RoleIcon = roleIcons[member.role];
          return (
            <Card key={member.id}>
              <CardContent className="flex items-center gap-4 p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-purple-600 to-blue-600 text-lg font-bold">
                  {member.name[0]?.toUpperCase() || "?"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-white truncate">{member.name}</p>
                  <p className="text-sm text-gray-500 truncate">{member.email}</p>
                  <Badge variant={roleColors[member.role]} className="mt-2">
                    <RoleIcon className="h-3 w-3 mr-1" />
                    {member.role}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
