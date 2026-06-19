"use client";

import { motion } from "framer-motion";
import {
  MessageSquare,
  BarChart3,
  FileText,
  Users,
  Code2,
  Bot,
} from "lucide-react";

const features = [
  { icon: MessageSquare, title: "AI Chat", desc: "GPT-powered conversations with streaming and markdown." },
  { icon: BarChart3, title: "Smart Analytics", desc: "Track tokens, revenue, and usage in real-time." },
  { icon: FileText, title: "File AI", desc: "Upload PDFs and images — AI summarizes instantly." },
  { icon: Users, title: "Team Collaboration", desc: "Invite members with roles and permissions." },
  { icon: Code2, title: "API Access", desc: "Generate API keys for your integrations." },
  { icon: Bot, title: "AI Automation", desc: "Automate workflows with intelligent triggers." },
];

export function Features() {
  return (
    <section id="features" className="py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <h2 className="text-3xl font-bold sm:text-4xl">
            Everything you need in <span className="gradient-text">one platform</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-gray-400">
            Built for teams who want AI productivity without juggling multiple tools.
          </p>
        </motion.div>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ scale: 1.03, rotateY: 2 }}
              className="group glass-card rounded-2xl p-6 transition-all hover:border-purple-500/40 hover:shadow-[0_0_30px_rgba(139,92,246,0.15)]"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600/30 to-blue-600/30 group-hover:from-purple-600/50 group-hover:to-blue-600/50">
                <f.icon className="h-6 w-6 text-purple-400" />
              </div>
              <h3 className="text-lg font-semibold text-white">{f.title}</h3>
              <p className="mt-2 text-sm text-gray-400">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
