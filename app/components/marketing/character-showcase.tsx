"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: "easeOut" },
};

export function CharacterShowcase() {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <section className="relative border-t border-white/10 bg-zinc-900 px-4 py-20 sm:px-6 lg:px-8 overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950" />

      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left: Image with 3D phone frame effect */}
          <motion.div
            {...fadeInUp}
            className="relative"
          >
            <div className="relative aspect-[9/16] max-w-sm mx-auto lg:mx-0">
              {/* 3D tilt effect */}
              <motion.div
                className="relative rounded-3xl overflow-hidden border-4 border-white/20 shadow-2xl"
                style={{
                  transform: "perspective(1000px) rotateY(-5deg) rotateX(2deg)",
                }}
                whileHover={{
                  scale: 1.02,
                  rotateY: 0,
                  rotateX: 0,
                }}
                transition={{ duration: 0.3 }}
              >
                <Image
                  src="/Wabi_sabi_make_her_sitting_inside_of_her_carbon_Mansory_Bugatti_Chiron._kee_a8662831-d75f-48c7-b22c-3679ab3857b2.jpg"
                  alt="Seraphina Vance"
                  fill
                  className="object-cover"
                  quality={90}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/60 via-transparent to-transparent" />
              </motion.div>
            </div>
          </motion.div>

          {/* Right: Text Content */}
          <motion.div
            {...fadeInUp}
            transition={{ delay: 0.2 }}
            className="space-y-8"
          >
            <div>
              <h2 className="text-4xl sm:text-5xl font-bold text-zinc-100 mb-4">
                She&apos;s waiting in the car.
              </h2>
              <p className="text-xl text-zinc-400 leading-relaxed">
                Seraphina Vance. 49. Billionaire. Demanding. She doesn&apos;t have time for games, unless she&apos;s the one playing them. Are you ready to get in the passenger seat?
              </p>
            </div>

            {/* Voice Message Player (Fake UI) */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-500/20 border border-violet-500/30 hover:bg-violet-500/30 transition"
                >
                  {isPlaying ? (
                    <div className="flex gap-1">
                      <div className="h-3 w-1 bg-violet-400 rounded-full animate-pulse" />
                      <div className="h-3 w-1 bg-violet-400 rounded-full animate-pulse delay-75" />
                      <div className="h-3 w-1 bg-violet-400 rounded-full animate-pulse delay-150" />
                    </div>
                  ) : (
                    <Play className="h-5 w-5 text-violet-400 ml-0.5" />
                  )}
                </button>
                <div className="flex-1">
                  <p className="text-sm font-medium text-zinc-300 mb-1">
                    {isPlaying ? "Playing..." : "Play Preview"}
                  </p>
                  <p className="text-xs text-zinc-500">
                    &quot;Don&apos;t make me wait, darling.&quot;
                  </p>
                </div>
              </div>
            </div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Link
                href="/character/4"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-8 py-4 text-base font-semibold text-white shadow-[0_0_30px_rgba(168,85,247,0.5)] transition hover:shadow-[0_0_40px_rgba(168,85,247,0.7)]"
              >
                Get in the Passenger Seat
                <ArrowRight className="h-5 w-5" />
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
