"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const demoPrompt = "Generate marketing strategy";
const demoResponse = `Here's a comprehensive marketing strategy:

1. **Target Audience** — Identify your ideal customer profile
2. **Content Marketing** — Blog posts, social media, SEO
3. **Paid Ads** — Google & Meta campaigns with A/B testing
4. **Email Funnels** — Nurture leads with automated sequences
5. **Analytics** — Track KPIs and optimize weekly`;

export function AiShowcase() {
  const [typed, setTyped] = useState("");
  const [showResponse, setShowResponse] = useState(false);
  const [responseText, setResponseText] = useState("");

  useEffect(() => {
    let i = 0;
    const typePrompt = setInterval(() => {
      if (i <= demoPrompt.length) {
        setTyped(demoPrompt.slice(0, i));
        i++;
      } else {
        clearInterval(typePrompt);
        setTimeout(() => setShowResponse(true), 500);
      }
    }, 80);
    return () => clearInterval(typePrompt);
  }, []);

  useEffect(() => {
    if (!showResponse) return;
    let i = 0;
    const typeResponse = setInterval(() => {
      if (i <= demoResponse.length) {
        setResponseText(demoResponse.slice(0, i));
        i++;
      } else clearInterval(typeResponse);
    }, 15);
    return () => clearInterval(typeResponse);
  }, [showResponse]);

  return (
    <section id="demo" className="py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold">
            See AI in <span className="gradient-text">action</span>
          </h2>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card overflow-hidden rounded-2xl font-mono text-sm"
        >
          <div className="flex items-center gap-2 border-b border-white/10 bg-black/30 px-4 py-3">
            <div className="h-3 w-3 rounded-full bg-red-500/80" />
            <div className="h-3 w-3 rounded-full bg-yellow-500/80" />
            <div className="h-3 w-3 rounded-full bg-green-500/80" />
            <span className="ml-2 text-xs text-gray-500">neuroflow-ai — terminal</span>
          </div>
          <div className="space-y-4 p-6">
            <p>
              <span className="text-purple-400">you@neuroflow</span>
              <span className="text-gray-500"> $ </span>
              {typed}
              <span className="animate-pulse text-purple-400">|</span>
            </p>
            {showResponse && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="rounded-lg bg-purple-500/5 border border-purple-500/20 p-4 text-gray-300 whitespace-pre-wrap"
              >
                <span className="text-blue-400">NeuroFlow AI:</span>
                {"\n"}
                {responseText}
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
