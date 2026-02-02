"use client";

import { motion } from "framer-motion";
import { Sparkles, Zap, Lock } from "lucide-react";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: "easeOut" },
};

const features = [
  {
    icon: Sparkles,
    iconColor: "text-violet-400",
    iconBg: "bg-violet-500/20",
    title: "The Perfect Fantasy",
    description: "From billionaire CEOs to cyberpunk hackers. Explore curated storylines or build your own dynamic. They remember every detail.",
  },
  {
    icon: Zap,
    iconColor: "text-emerald-400",
    iconBg: "bg-emerald-500/20",
    title: "The Rizz Coach",
    description: "Awkward on Tinder? Upload your screenshots. Get instant, calm advice on how to reply and escalate the date.",
  },
  {
    icon: Lock,
    iconColor: "text-zinc-400",
    iconBg: "bg-zinc-500/20",
    title: "The Vault",
    description: "Your chats are yours. Encrypted, private, and erased from our servers when you say so. What happens in Velvet, stays in Velvet.",
  },
];

export function FeatureGrid() {
  return (
    <section className="relative border-t border-white/10 bg-zinc-950 px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <motion.div
          {...fadeInUp}
          className="text-center mb-16"
        >
          <h2 className="text-4xl sm:text-5xl font-bold text-zinc-100 mb-4">
            The <span className="bg-gradient-to-r from-violet-400 to-fuchsia-500 bg-clip-text text-transparent">Why</span>
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                {...fadeInUp}
                transition={{ delay: index * 0.1 }}
                className="group relative rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl transition hover:bg-white/10 hover:border-white/20"
              >
                <div className={`mb-6 flex h-14 w-14 items-center justify-center rounded-2xl ${feature.iconBg} transition group-hover:scale-110`}>
                  <Icon className={`h-7 w-7 ${feature.iconColor}`} />
                </div>
                <h3 className="text-2xl font-bold text-zinc-100 mb-3">
                  {feature.title}
                </h3>
                <p className="text-zinc-400 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
