"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Check, ArrowRight, Sparkles } from "lucide-react";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: "easeOut" },
};

const plans = [
  {
    name: "Guest",
    price: "Free",
    description: "Dip your toes in.",
    features: [
      "Standard Chat",
      "Basic Characters",
      "Limited Messages",
    ],
    cta: "Start Free",
    href: "/login",
    highlight: false,
  },
  {
    name: "Velvet Gold",
    price: "$19.99",
    period: "/month",
    description: "Deepen the bond.",
    features: [
      "Everything in Guest",
      "Voice Notes",
      "Image Generation",
      "Long-term Memory",
      "Advanced Characters",
    ],
    cta: "Upgrade to Gold",
    href: "/pricing",
    highlight: true,
  },
  {
    name: "Velvet Noir",
    price: "$39.99",
    period: "/month",
    description: "Total access.",
    features: [
      "Everything in Gold",
      "Nightly Drops",
      "NSFW Modes",
      "The Vault",
      "Priority Support",
      "Exclusive Characters",
    ],
    cta: "Go Noir",
    href: "/pricing",
    highlight: false,
  },
];

export function PricingTable() {
  return (
    <section className="relative border-t border-white/10 bg-zinc-900 px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <motion.div
          {...fadeInUp}
          className="text-center mb-16"
        >
          <h2 className="text-4xl sm:text-5xl font-bold text-zinc-100 mb-4">
            Choose Your <span className="bg-gradient-to-r from-violet-400 to-fuchsia-500 bg-clip-text text-transparent">Level</span>
          </h2>
          <p className="text-zinc-400 text-lg">
            Start free, upgrade when you&apos;re ready
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.name}
              {...fadeInUp}
              transition={{ delay: index * 0.1 }}
              className={`relative rounded-3xl border p-8 backdrop-blur-xl transition ${
                plan.highlight
                  ? "border-violet-500/50 bg-violet-500/5 shadow-[0_0_40px_rgba(168,85,247,0.3)] scale-105"
                  : "border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20"
              }`}
            >
              {plan.highlight && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="px-4 py-1 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 text-xs font-semibold text-white">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="mb-6">
                <div className="flex items-center gap-2 mb-2">
                  {plan.name === "Velvet Noir" && (
                    <Sparkles className="h-5 w-5 text-violet-400" />
                  )}
                  <h3 className="text-2xl font-bold text-zinc-100">
                    {plan.name}
                  </h3>
                </div>
                <div className="flex items-baseline gap-1 mb-2">
                  <span className="text-4xl font-bold text-zinc-100">
                    {plan.price}
                  </span>
                  {plan.period && (
                    <span className="text-zinc-400">{plan.period}</span>
                  )}
                </div>
                <p className="text-zinc-400 text-sm">{plan.description}</p>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-violet-400 flex-shrink-0 mt-0.5" />
                    <span className="text-zinc-300 text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Link
                  href={plan.href}
                  className={`block w-full text-center rounded-xl px-6 py-3 text-base font-semibold transition ${
                    plan.highlight
                      ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-[0_0_20px_rgba(168,85,247,0.5)] hover:shadow-[0_0_30px_rgba(168,85,247,0.7)]"
                      : "border border-white/20 bg-white/5 text-zinc-100 hover:bg-white/10 hover:border-white/30"
                  }`}
                >
                  {plan.cta}
                </Link>
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
