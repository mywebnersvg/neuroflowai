"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Send, Plus, Copy, Check, Bot, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ChatMessage, ChatSession } from "@/types";
import { apiFetch } from "@/lib/api-client";
import { demoChats } from "@/lib/demo-storage";
import { DemoBanner } from "@/components/demo-banner";

function mergeChats(api: ChatSession[], local: ChatSession[]) {
  const map = new Map<string, ChatSession>();
  [...api, ...local].forEach((c) => map.set(c.id, c));
  return Array.from(map.values()).sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export function ChatInterface() {
  const [chats, setChats] = useState<ChatSession[]>([]);
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState<number | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const loadChats = () => {
    const local = demoChats.list();
    apiFetch<ChatSession[]>("/api/chat")
      .then((api) => setChats(mergeChats(api, local)))
      .catch(() => setChats(local));
  };

  useEffect(() => {
    loadChats();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const startNewChat = () => {
    setActiveChat(null);
    setMessages([]);
  };

  const selectChat = (chat: ChatSession) => {
    setActiveChat(chat.id);
    setMessages(chat.messages);
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMsg: ChatMessage = { role: "user", content: input.trim() };
    setMessages((m) => [...m, userMsg]);
    const text = input.trim();
    setInput("");
    setLoading(true);

    const assistantPlaceholder: ChatMessage = { role: "assistant", content: "" };
    setMessages((m) => [...m, assistantPlaceholder]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          chatId: activeChat,
          stream: true,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error((err as { error?: string }).error || "Request failed");
      }

      if (!res.body) throw new Error("No stream");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let full = "";
      let newChatId = activeChat;
      let savedChat: ChatSession | null = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split("\n").filter((l) => l.startsWith("data: "));

        for (const line of lines) {
          const data = line.slice(6);
          if (data === "[DONE]") continue;
          try {
            const parsed = JSON.parse(data) as {
              content?: string;
              chatId?: string;
              title?: string;
              messages?: ChatMessage[];
            };
            if (parsed.chatId) newChatId = parsed.chatId;
            if (parsed.content) {
              full += parsed.content;
              setMessages((m) => {
                const updated = [...m];
                updated[updated.length - 1] = { role: "assistant", content: full };
                return updated;
              });
            }
            if (parsed.chatId && parsed.messages) {
              savedChat = {
                id: parsed.chatId,
                title: parsed.title || text.slice(0, 50),
                messages: parsed.messages,
                updatedAt: new Date().toISOString(),
              };
            }
          } catch {
            /* skip */
          }
        }
      }

      if (savedChat) {
        if (String(savedChat.id).startsWith("local-")) {
          demoChats.upsert(savedChat);
        }
        setActiveChat(savedChat.id);
        setChats(mergeChats([], demoChats.list()));
        loadChats();
      } else if (newChatId) {
        setActiveChat(newChatId);
        loadChats();
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Error";
      setMessages((m) => {
        const updated = [...m];
        updated[updated.length - 1] = {
          role: "assistant",
          content:
            msg === "Unauthorized"
              ? "Please log in again to use chat."
              : `Sorry, something went wrong. ${msg}`,
        };
        return updated;
      });
    } finally {
      setLoading(false);
    }
  };

  const copyMessage = (content: string, i: number) => {
    navigator.clipboard.writeText(content);
    setCopied(i);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="space-y-4">
      <DemoBanner />
      <div className="flex min-h-[min(420px,calc(100dvh-11rem))] flex-col gap-3 sm:gap-4 lg:min-h-[calc(100dvh-10rem)] lg:flex-row">
        <aside className="hidden w-full shrink-0 flex-col rounded-2xl border border-white/10 bg-[#111827]/60 lg:flex lg:w-56 xl:w-64">
          <div className="border-b border-white/10 p-4">
            <Button onClick={startNewChat} className="w-full" size="sm">
              <Plus className="h-4 w-4" /> New Chat
            </Button>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {chats.length === 0 && (
              <p className="p-4 text-center text-xs text-gray-500">
                No chats yet — send a message
              </p>
            )}
            {chats.map((chat) => (
              <button
                key={chat.id}
                onClick={() => selectChat(chat)}
                className={cn(
                  "w-full rounded-xl px-3 py-2 text-left text-sm truncate transition",
                  activeChat === chat.id
                    ? "bg-purple-500/20 text-white"
                    : "text-gray-400 hover:bg-white/5"
                )}
              >
                {chat.title}
              </button>
            ))}
          </div>
        </aside>

        <div className="flex min-h-[320px] min-w-0 flex-1 flex-col rounded-2xl border border-white/10 bg-[#111827]/40 overflow-hidden">
          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {messages.length === 0 && (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <Bot className="h-16 w-16 text-purple-500/50 mb-4" />
                <h2 className="text-xl font-semibold text-white">NeuroFlow AI Chat</h2>
                <p className="mt-2 text-gray-500 max-w-md">
                  Works without OpenAI key (demo replies). Add OPENAI_API_KEY in .env for
                  real GPT answers.
                </p>
              </div>
            )}

            {messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "flex gap-3",
                  msg.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                {msg.role === "assistant" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-purple-600 to-blue-600">
                    <Bot className="h-4 w-4 text-white" />
                  </div>
                )}
                <div
                  className={cn(
                    "group relative max-w-[80%] rounded-2xl px-4 py-3",
                    msg.role === "user"
                      ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white"
                      : "glass-card text-gray-200"
                  )}
                >
                  {msg.role === "assistant" ? (
                    <div className="prose prose-invert prose-sm max-w-none">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          code({ className, children, ...props }) {
                            const match = /language-(\w+)/.exec(className || "");
                            const inline = !match;
                            return inline ? (
                              <code className="rounded bg-white/10 px-1 py-0.5" {...props}>
                                {children}
                              </code>
                            ) : (
                              <SyntaxHighlighter
                                style={oneDark}
                                language={match[1]}
                                PreTag="div"
                              >
                                {String(children).replace(/\n$/, "")}
                              </SyntaxHighlighter>
                            );
                          },
                        }}
                      >
                        {msg.content || (loading && i === messages.length - 1 ? "▋" : "")}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <p className="text-sm">{msg.content}</p>
                  )}
                  {msg.role === "assistant" && msg.content && (
                    <button
                      onClick={() => copyMessage(msg.content, i)}
                      className="absolute -right-2 -top-2 rounded-lg bg-[#111827] p-1.5 opacity-0 group-hover:opacity-100 border border-white/10"
                    >
                      {copied === i ? (
                        <Check className="h-3 w-3 text-green-400" />
                      ) : (
                        <Copy className="h-3 w-3 text-gray-400" />
                      )}
                    </button>
                  )}
                </div>
                {msg.role === "user" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
                    <User className="h-4 w-4 text-gray-300" />
                  </div>
                )}
              </motion.div>
            ))}
            <div ref={bottomRef} />
          </div>

          <div className="border-t border-white/10 p-4">
            <div className="flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendMessage()}
                placeholder="Message NeuroFlow AI..."
                className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-gray-500 focus:border-purple-500/50 focus:outline-none"
                disabled={loading}
              />
              <Button onClick={sendMessage} disabled={loading || !input.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
