"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: "easeOut" },
};

export function FinalCTA() {
  return (
    <section className="relative border-t border-white/10 bg-zinc-950 px-4 py-32 sm:px-6 lg:px-8 overflow-hidden">
      {/* Background gradient with bottom glow */}
      <div className="absolute inset-0 bg-gradient-to-t from-violet-900/20 via-transparent to-transparent" />
      
      {/* Breathing glow effect */}
      <motion.div
        className="absolute inset-0 z-0"
        animate={{
          opacity: [0.2, 0.4, 0.2],
        }}
        transition={{
          duration: 5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[1200px] h-[600px] bg-violet-500/10 rounded-full blur-3xl" />
      </motion.div>

      <div className="relative z-10 mx-auto max-w-4xl text-center">
        <motion.div
          {...fadeInUp}
          className="space-y-8"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <Image
              src="/Adobe Express - file.png"
              alt="Velvet Logo"
              width={32}
              height={32}
              className="h-8 w-8 object-contain"
            />
            <h2 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-zinc-100 leading-tight">
              Your story is waiting.
            </h2>
          </div>

          <p className="text-2xl sm:text-3xl text-zinc-400 font-light">
            Stop swiping. Start connecting.
          </p>

          <div className="flex flex-col items-center gap-6 pt-8">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full max-w-md"
            >
              <Link
                href="/login"
                className="group relative inline-flex items-center justify-center gap-3 w-full rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-8 py-5 text-lg font-semibold text-white shadow-[0_0_40px_rgba(168,85,247,0.5)] overflow-hidden"
              >
                <span className="relative z-10">Enter Velvet</span>
                <ArrowRight className="h-6 w-6 relative z-10 group-hover:translate-x-1 transition-transform" />
                {/* Shimmer effect */}
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              </Link>
            </motion.div>

            <p className="text-sm text-zinc-500 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Join 10,000+ early users
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
