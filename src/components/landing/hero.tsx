"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Play, MessageSquare, BarChart3, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

const floatingCards = [
  {
    icon: MessageSquare,
    title: "AI Chat",
    desc: "GPT-powered assistant",
    x: -20,
    y: 10,
    delay: 0.2,
  },
  {
    icon: BarChart3,
    title: "Analytics",
    desc: "Real-time insights",
    x: 20,
    y: -10,
    delay: 0.4,
  },
  {
    icon: Zap,
    title: "Token Usage",
    desc: "2.4M tokens used",
    x: 0,
    y: 30,
    delay: 0.6,
  },
];

export function Hero() {
  return (
    <section className="relative min-h-screen overflow-hidden pt-24 grid-bg">
      <div className="hero-blob absolute -left-32 top-20 h-96 w-96 rounded-full bg-purple-600" />
      <div className="hero-blob absolute -right-32 top-40 h-80 w-80 rounded-full bg-blue-600" />

      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-20 lg:grid-cols-2 lg:items-center lg:gap-8 lg:px-6">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-1.5 text-sm text-purple-300">
            <span className="h-2 w-2 animate-pulse rounded-full bg-purple-400" />
            AI-Powered SaaS Platform
          </p>
          <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Your AI Workspace for the{" "}
            <span className="gradient-text">Future</span>
          </h1>
          <p className="mt-6 max-w-lg text-lg text-gray-400">
            AI tools, analytics, and productivity — all in one futuristic dashboard.
            Chat, upload files, manage teams, and scale with subscriptions.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Button size="lg" asChild>
              <Link href="/signup">
                Start Free <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="secondary" asChild>
              <Link href="#demo">
                <Play className="h-4 w-4" /> Watch Demo
              </Link>
            </Button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="relative mx-auto aspect-square max-w-lg"
        >
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-purple-600/20 to-blue-600/20 neon-glow" />
          <div className="relative flex h-full items-center justify-center rounded-3xl border border-white/10 bg-[#111827]/60 p-8 backdrop-blur-xl">
            <div className="h-48 w-full rounded-2xl bg-gradient-to-br from-[#1a1f35] to-[#111827] p-4">
              <div className="mb-3 flex gap-2">
                <div className="h-3 w-3 rounded-full bg-red-500/80" />
                <div className="h-3 w-3 rounded-full bg-yellow-500/80" />
                <div className="h-3 w-3 rounded-full bg-green-500/80" />
              </div>
              <div className="space-y-2 font-mono text-xs text-gray-400">
                <p className="text-purple-400">$ neuroflow status</p>
                <p>✓ AI Engine online</p>
                <p>✓ 12 workspaces active</p>
                <p className="text-blue-400">→ Ready for commands</p>
              </div>
            </div>
          </div>

          {floatingCards.map((card, i) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: [0, -8, 0] }}
              transition={{
                opacity: { delay: card.delay },
                y: { repeat: Infinity, duration: 3 + i * 0.5, ease: "easeInOut" },
              }}
              style={{ left: `${30 + card.x}%`, top: `${20 + card.y}%` }}
              className="absolute glass-card rounded-xl p-3 shadow-lg"
            >
              <card.icon className="mb-1 h-4 w-4 text-purple-400" />
              <p className="text-xs font-semibold text-white">{card.title}</p>
              <p className="text-[10px] text-gray-500">{card.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
