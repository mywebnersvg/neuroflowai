"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Sarah Chen",
    role: "Product Lead @ TechFlow",
    text: "NeuroFlow AI transformed how our team works. The analytics dashboard alone saved us 10 hours a week.",
    avatar: "SC",
  },
  {
    name: "Marcus Johnson",
    role: "Founder @ StartupLab",
    text: "Best AI SaaS I've used. File analysis and team features are incredibly polished.",
    avatar: "MJ",
  },
  {
    name: "Elena Rodriguez",
    role: "CTO @ DataSync",
    text: "Production-ready from day one. Stripe billing, API keys, everything just works.",
    avatar: "ER",
  },
];

export function Testimonials() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="py-24 overflow-hidden">
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
        <h2 className="text-3xl font-bold">
          Loved by <span className="gradient-text">teams worldwide</span>
        </h2>
        <div className="relative mt-12 h-48">
          <AnimatePresence mode="wait">
            <motion.div
              key={index}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="glass-card absolute inset-0 rounded-2xl p-8"
            >
              <div className="flex justify-center gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-lg text-gray-300">&ldquo;{testimonials[index].text}&rdquo;</p>
              <div className="mt-6 flex items-center justify-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-purple-600 to-blue-600 text-sm font-bold">
                  {testimonials[index].avatar}
                </div>
                <div className="text-left">
                  <p className="font-semibold text-white">{testimonials[index].name}</p>
                  <p className="text-sm text-gray-500">{testimonials[index].role}</p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="mt-6 flex justify-center gap-2">
          {testimonials.map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              className={`h-2 rounded-full transition-all ${
                i === index ? "w-8 bg-purple-500" : "w-2 bg-gray-600"
              }`}
              aria-label={`Testimonial ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
