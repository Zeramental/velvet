"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: "easeOut" },
};

const faqs = [
  {
    question: "Are these real humans?",
    answer: "No. They are highly advanced AI personas designed to react, remember, and feel incredibly real. This ensures 24/7 availability and zero judgment.",
  },
  {
    question: "Is my chat history private?",
    answer: "Absolutely. Your chats are encrypted. We do not use your private roleplay data to train public models. What happens in Velvet stays in Velvet.",
  },
  {
    question: "Can I generate NSFW images?",
    answer: "Velvet allows for 'Spicy' content within the boundaries of our safety guidelines. The 'Noir' tier unlocks the uncensored visual gallery.",
  },
  {
    question: "How does the billing work?",
    answer: "It is a monthly subscription. You can cancel anytime via the Settings panel. No hidden fees.",
  },
];

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className="relative border-t border-white/10 bg-zinc-900 px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <motion.div
          {...fadeInUp}
          className="text-center mb-16"
        >
          <h2 className="text-4xl sm:text-5xl font-bold text-zinc-100 mb-4">
            Frequently Asked <span className="bg-gradient-to-r from-violet-400 to-fuchsia-500 bg-clip-text text-transparent">Questions</span>
          </h2>
        </motion.div>

        <div className="space-y-0">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <motion.div
                key={index}
                {...fadeInUp}
                transition={{ delay: index * 0.1 }}
                className="border-b border-white/10 last:border-b-0"
              >
                <button
                  onClick={() => toggleFAQ(index)}
                  className="w-full py-6 text-left flex items-center justify-between group"
                >
                  <h3
                    className={`text-lg font-semibold transition-colors ${
                      isOpen ? "text-violet-400" : "text-zinc-100 group-hover:text-zinc-300"
                    }`}
                  >
                    {faq.question}
                  </h3>
                  <motion.div
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                    className={`flex-shrink-0 ml-4 ${
                      isOpen ? "text-violet-400" : "text-zinc-400"
                    }`}
                  >
                    <ChevronDown className="h-5 w-5" />
                  </motion.div>
                </button>
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <p className="pb-6 text-zinc-400 leading-relaxed">
                        {faq.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
