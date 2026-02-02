"use client";

import { motion } from "framer-motion";
import { MessageCircle, Shield, Aperture, Brain } from "lucide-react";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: "easeOut" },
};

const features = [
  {
    icon: MessageCircle,
    iconColor: "text-violet-400",
    iconBg: "bg-violet-500/20",
    title: "Screenshot Analysis",
    description: "Upload screenshots from Hinge, Tinder, or iMessage. Our specialized 'Coach' model analyzes the context and drafts the perfect, non-cringe reply to get the date.",
  },
  {
    icon: Shield,
    iconColor: "text-emerald-400",
    iconBg: "bg-emerald-500/20",
    title: "Zero-Trace Privacy",
    description: "We don't sell your data. We don't read your chats. Your 'Vault' is encrypted, and you have a 'Panic Button' to wipe history instantly if you need to.",
  },
  {
    icon: Aperture,
    iconColor: "text-fuchsia-400",
    iconBg: "bg-fuchsia-500/20",
    title: "Consistent Persona Images",
    description: "Unlike other AIs that hallucinate random faces, Seraphina looks like Seraphina. Every time. Request selfies, outfit changes, and scenarios.",
  },
  {
    icon: Brain,
    iconColor: "text-purple-400",
    iconBg: "bg-purple-500/20",
    title: "Infinite Context",
    description: "They remember your name, your job, and that story you told them three weeks ago. The bond grows stronger the more you chat.",
  },
];

export function FeatureDeepDive() {
  return (
    <section className="relative border-t border-white/10 bg-zinc-950 px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <motion.div
          {...fadeInUp}
          className="text-center mb-16"
        >
          <h2 className="text-4xl sm:text-5xl font-bold text-zinc-100 mb-4">
            The <span className="bg-gradient-to-r from-violet-400 to-fuchsia-500 bg-clip-text text-transparent">Velvet Toolkit</span>
          </h2>
          <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
            Behind the fantasy lies real utility. Here&apos;s what makes Velvet different.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                {...fadeInUp}
                transition={{ delay: index * 0.1 }}
                className="group relative rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl transition hover:bg-white/10 hover:border-white/20"
              >
                <div className={`mb-6 flex h-16 w-16 items-center justify-center rounded-2xl ${feature.iconBg} transition group-hover:scale-110`}>
                  <Icon className={`h-8 w-8 ${feature.iconColor}`} />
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
