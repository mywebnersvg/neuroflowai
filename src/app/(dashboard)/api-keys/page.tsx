"use client";

import { useEffect, useState } from "react";
import { Key, Plus, Trash2, Copy, Check } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api-client";
import { demoApiKeys } from "@/lib/demo-storage";
import { DemoBanner } from "@/components/demo-banner";
import type { ApiKeyRecord } from "@/types";

export default function ApiKeysPage() {
  const [keys, setKeys] = useState<ApiKeyRecord[]>([]);
  const [name, setName] = useState("");
  const [newKey, setNewKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    apiFetch<ApiKeyRecord[]>("/api/api-keys")
      .then((api) => {
        const local = demoApiKeys.list();
        const ids = new Set(api.map((k) => k.id));
        setKeys([...api, ...local.filter((k) => !ids.has(k.id))]);
      })
      .catch(() => setKeys(demoApiKeys.list()));
  };

  useEffect(() => {
    load();
  }, []);

  const create = async () => {
    setError(null);
    const keyName = name.trim() || "API Key";

    try {
      const res = await apiFetch<ApiKeyRecord & { key: string }>("/api/api-keys", {
        method: "POST",
        body: JSON.stringify({ name: keyName }),
      });
      setNewKey(res.key);
      setName("");
      load();
    } catch {
      const rawKey = `nf_demo_${crypto.randomUUID().replace(/-/g, "")}`;
      const record: ApiKeyRecord = {
        id: `local-${Date.now()}`,
        name: keyName,
        prefix: rawKey.slice(0, 12),
        createdAt: new Date().toISOString(),
      };
      demoApiKeys.add(record);
      setNewKey(rawKey);
      setName("");
      setKeys(demoApiKeys.list());
    }
  };

  const revoke = async (id: string) => {
    try {
      await apiFetch(`/api/api-keys?id=${id}`, { method: "DELETE" });
    } catch {
      demoApiKeys.remove(id);
    }
    load();
    if (newKey) setNewKey(null);
  };

  const copyKey = () => {
    if (newKey) {
      navigator.clipboard.writeText(newKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-6">
      <DemoBanner />

      <Card className="border-white/10">
        <CardHeader>
          <CardTitle>What are API keys?</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-gray-400 space-y-2">
          <p>
            Developers use API keys to connect their own apps to NeuroFlow AI (like
            connecting a mobile app to ChatGPT).
          </p>
          <p>
            Create a key → copy it once → use it in code. You can revoke keys anytime.
          </p>
        </CardContent>
      </Card>

      {newKey && (
        <Card className="border-yellow-500/30 bg-yellow-500/5">
          <CardContent className="p-4">
            <p className="text-sm text-yellow-400 mb-2">
              Copy this key now — it won&apos;t be shown again
            </p>
            <div className="flex gap-2">
              <code className="flex-1 rounded-lg bg-black/30 px-3 py-2 text-sm text-white font-mono break-all">
                {newKey}
              </code>
              <Button size="sm" onClick={copyKey}>
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Create API key</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Input
            placeholder="Key name (e.g. Production)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="max-w-sm"
          />
          <Button onClick={create}>
            <Plus className="h-4 w-4" /> Create key
          </Button>
        </CardContent>
      </Card>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="space-y-3">
        {keys.length === 0 ? (
          <Card className="py-12 text-center">
            <Key className="mx-auto h-10 w-10 text-gray-600 mb-3" />
            <p className="text-gray-500">No API keys yet — create one above</p>
          </Card>
        ) : (
          keys.map((key) => (
            <Card key={key.id}>
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <Key className="h-5 w-5 text-purple-400" />
                  <div>
                    <p className="font-medium text-white">{key.name}</p>
                    <p className="text-sm text-gray-500 font-mono">
                      {key.prefix}••••••••
                    </p>
                    <p className="text-xs text-gray-600 mt-1">
                      Created {new Date(key.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => revoke(key.id)}>
                  <Trash2 className="h-4 w-4 text-red-400" />
                </Button>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
