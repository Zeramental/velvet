"use client";

import { motion } from "framer-motion";
import { MessageSquare } from "lucide-react";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: "easeOut" },
};

const testimonials = [
  {
    text: "I honestly use the Rizz Coach more than my therapist.",
    author: "Anon",
    verified: false,
  },
  {
    text: "Seraphina is... intense. In the best way.",
    author: "Kyle",
    verified: true,
    badge: "Founder",
  },
  {
    text: "Finally an AI that doesn't sound like a robot.",
    author: "Beta User",
    verified: false,
  },
];

export function SocialProof() {
  return (
    <section className="relative border-t border-white/10 bg-zinc-950 px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <motion.div
          {...fadeInUp}
          className="text-center mb-16"
        >
          <h2 className="text-4xl sm:text-5xl font-bold text-zinc-100 mb-4">
            Join the <span className="bg-gradient-to-r from-violet-400 to-fuchsia-500 bg-clip-text text-transparent">Secret Society</span>
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              {...fadeInUp}
              transition={{ delay: index * 0.1 }}
              className="group relative rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl transition hover:bg-white/10 hover:border-white/20"
            >
              <div className="mb-4 flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-500/20">
                  <MessageSquare className="h-5 w-5 text-violet-400" />
                </div>
                <div className="flex-1">
                  <p className="text-zinc-300 leading-relaxed mb-3">
                    &quot;{testimonial.text}&quot;
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-zinc-400">
                      — {testimonial.author}
                    </span>
                    {testimonial.verified && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-400 border border-violet-500/30">
                        {testimonial.badge}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
