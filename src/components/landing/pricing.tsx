"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const plans = [
  {
    name: "Free",
    price: { monthly: 0, yearly: 0 },
    desc: "Perfect to get started",
    features: ["100 AI requests/mo", "1GB storage", "Basic analytics", "Email support"],
    cta: "Start Free",
    popular: false,
  },
  {
    name: "Pro",
    price: { monthly: 19, yearly: 190 },
    desc: "For growing teams",
    features: [
      "10,000 AI requests/mo",
      "50GB storage",
      "Advanced analytics",
      "Team collaboration",
      "API access",
      "Priority support",
    ],
    cta: "Get Pro",
    popular: true,
  },
  {
    name: "Enterprise",
    price: { monthly: 99, yearly: 990 },
    desc: "For large organizations",
    features: [
      "Unlimited AI requests",
      "500GB storage",
      "Custom analytics",
      "SSO & SAML",
      "Dedicated support",
      "SLA guarantee",
    ],
    cta: "Contact Sales",
    popular: false,
  },
];

export function Pricing() {
  const [yearly, setYearly] = useState(false);

  return (
    <section id="pricing" className="py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">
            Simple, transparent <span className="gradient-text">pricing</span>
          </h2>
          <div className="mt-8 inline-flex rounded-xl border border-white/10 bg-white/5 p-1">
            <button
              onClick={() => setYearly(false)}
              className={cn(
                "rounded-lg px-4 py-2 text-sm transition",
                !yearly ? "bg-purple-600 text-white" : "text-gray-400"
              )}
            >
              Monthly
            </button>
            <button
              onClick={() => setYearly(true)}
              className={cn(
                "rounded-lg px-4 py-2 text-sm transition",
                yearly ? "bg-purple-600 text-white" : "text-gray-400"
              )}
            >
              Yearly <span className="text-xs text-purple-300">-17%</span>
            </button>
          </div>
        </div>

        <div className="mt-16 grid gap-8 lg:grid-cols-3">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={cn(
                "glass-card relative rounded-2xl p-8",
                plan.popular && "border-purple-500/50 neon-glow scale-105"
              )}
            >
              {plan.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 px-3 py-1 text-xs font-medium">
                  Most Popular
                </span>
              )}
              <h3 className="text-xl font-bold">{plan.name}</h3>
              <p className="mt-1 text-sm text-gray-400">{plan.desc}</p>
              <p className="mt-6 text-4xl font-bold">
                ${yearly ? plan.price.yearly : plan.price.monthly}
                <span className="text-base font-normal text-gray-500">
                  /{yearly ? "yr" : "mo"}
                </span>
              </p>
              <ul className="mt-8 space-y-3">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-gray-300">
                    <Check className="h-4 w-4 shrink-0 text-purple-400" />
                    {f}
                  </li>
                ))}
              </ul>
              <Button
                className="mt-8 w-full"
                variant={plan.popular ? "default" : "secondary"}
                asChild
              >
                <Link href="/signup">{plan.cta}</Link>
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
