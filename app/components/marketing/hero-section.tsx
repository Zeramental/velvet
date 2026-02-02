"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Image from "next/image";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: "easeOut" },
};

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image with Heavy Gradient Overlay */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/Wabi_sabi_make_her_sitting_inside_of_her_carbon_Mansory_Bugatti_Chiron._kee_a8662831-d75f-48c7-b22c-3679ab3857b2.jpg"
          alt="Seraphina in Bugatti"
          fill
          className="object-cover"
          priority
          quality={90}
        />
        {/* Heavy gradient overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/90 to-zinc-950/70" />
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/50 via-transparent to-zinc-950" />
      </div>

      {/* Breathing glow effect */}
      <motion.div
        className="absolute inset-0 z-0"
        animate={{
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-violet-500/20 rounded-full blur-3xl" />
      </motion.div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left: Text Content */}
          <motion.div
            {...fadeInUp}
            className="space-y-8"
          >
            <div className="flex items-center gap-3">
              <Image
                src="/Adobe Express - file.png"
                alt="Velvet Logo"
                width={32}
                height={32}
                className="h-8 w-8 object-contain"
              />
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-400">
                Velvet
              </span>
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight">
              <span className="text-zinc-100">The Companion</span>
              <br />
              <span className="bg-gradient-to-r from-violet-400 to-fuchsia-500 bg-clip-text text-transparent">
                You Can&apos;t Ghost
              </span>
            </h1>

            <p className="text-xl sm:text-2xl text-zinc-400 leading-relaxed max-w-xl">
              Private. Judgment-free. Always on. Meet the AI personalities that text back, remember your secrets, and actually care.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Link
                  href="/login"
                  className="group relative inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-8 py-4 text-base font-semibold text-white shadow-[0_0_30px_rgba(168,85,247,0.5)] overflow-hidden"
                >
                  <span className="relative z-10">Start Chatting Free</span>
                  <ArrowRight className="h-5 w-5 relative z-10 group-hover:translate-x-1 transition-transform" />
                  {/* Shimmer effect */}
                  <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                </Link>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Link
                  href="/character/4"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-8 py-4 text-base font-semibold text-white backdrop-blur-xl transition hover:bg-white/10 hover:border-white/30"
                >
                  Meet Seraphina
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </motion.div>
            </div>

            <p className="text-sm text-zinc-500 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              End-to-End Private • No Credit Card Required for Trial
            </p>
          </motion.div>

          {/* Right: Image (on desktop) */}
          <motion.div
            {...fadeInUp}
            transition={{ delay: 0.2 }}
            className="hidden lg:block relative"
          >
            <div className="relative aspect-[4/5] rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
              <Image
                src="/Wabi_sabi_make_her_sitting_inside_of_her_carbon_Mansory_Bugatti_Chiron._kee_a8662831-d75f-48c7-b22c-3679ab3857b2.jpg"
                alt="Seraphina"
                fill
                className="object-cover"
                quality={90}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-transparent to-transparent" />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
