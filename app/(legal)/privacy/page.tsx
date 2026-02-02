export const metadata = {
  title: "Privacy Policy | Velvet",
  description: "Velvet's Privacy Policy - Protecting your digital privacy and data security.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Hero Section */}
      <div className="relative border-b border-white/10 bg-gradient-to-b from-zinc-900/50 to-zinc-950 px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="mb-4 text-5xl font-bold tracking-tight text-white md:text-6xl">
            Privacy Policy
          </h1>
          <p className="text-lg text-zinc-400">
            Protecting your digital privacy and data security
          </p>
          <p className="mt-4 text-sm text-zinc-500">
            Effective Date: January 9, 2026 | Last Updated: January 9, 2026
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-16 md:px-8">
        <div className="rounded-2xl border border-white/10 bg-zinc-900/50 p-8 md:p-12 backdrop-blur-sm shadow-[0_0_40px_rgba(0,0,0,0.5)]">

          <div className="max-w-none space-y-12">
            <section className="pb-8 border-b border-white/5">
              <h2 className="mb-4 text-2xl font-semibold text-white">1. Introduction</h2>
              <p className="text-zinc-300 leading-relaxed">
                Welcome to Velvet ("we," "our," or "us"). We are committed to protecting your privacy and ensuring your digital interactions remain private. This Privacy Policy explains how we collect, use, and safe-guard your information when you use our AI companion application and services.
              </p>
            </section>

            <section className="pb-8 border-b border-white/5">
              <h2 className="mb-4 text-2xl font-semibold text-white">2. The "Vault" Promise (Data Training)</h2>
              <p className="text-zinc-300 leading-relaxed mb-4">
                We understand the sensitive nature of your conversations.
              </p>
              <ul className="list-disc list-inside space-y-3 text-zinc-300 ml-4">
                <li><strong className="text-violet-400">No Public Training:</strong> We do not use your private chat logs, roleplay scenarios, or personal uploads to train our public-facing foundation models.</li>
                <li><strong className="text-violet-400">Isolation:</strong> Your persona interactions are processed in an isolated environment.</li>
              </ul>
            </section>

            <section className="pb-8 border-b border-white/5">
              <h2 className="mb-4 text-2xl font-semibold text-white">3. Information We Collect</h2>
              <ul className="list-disc list-inside space-y-3 text-zinc-300 ml-4">
                <li><strong className="text-violet-400">Account Information:</strong> Email address, username, and encrypted password.</li>
                <li><strong className="text-violet-400">Voluntary User Data:</strong> Information you provide to the AI (e.g., name, job, preferences) is stored in a vector database ("Long-Term Memory") to allow the AI to remember context. You may wipe this memory at any time via Settings.</li>
                <li><strong className="text-violet-400">Uploaded Content:</strong> Images or screenshots uploaded for analysis (e.g., "Rizz Coach") are processed temporarily and then stored only if you explicitly save them to a chat thread.</li>
              </ul>
            </section>

            <section className="pb-8 border-b border-white/5">
              <h2 className="mb-4 text-2xl font-semibold text-white">4. How We Use Your Data</h2>
              <ul className="list-disc list-inside space-y-2 text-zinc-300 ml-4">
                <li>To provide and maintain the Service (generating AI responses).</li>
                <li>To manage your account and subscription.</li>
                <li>To prevent fraud and ensure compliance with our Safety Guidelines.</li>
              </ul>
            </section>

            <section className="pb-8 border-b border-white/5">
              <h2 className="mb-4 text-2xl font-semibold text-white">5. Your Rights (GDPR & CCPA)</h2>
              <p className="text-zinc-300 leading-relaxed mb-4">
                Depending on your location, you have the right to:
              </p>
              <ul className="list-disc list-inside space-y-3 text-zinc-300 ml-4">
                <li><strong className="text-violet-400">Access:</strong> Request a copy of the personal data we hold about you.</li>
                <li><strong className="text-violet-400">Rectify:</strong> Correct inaccurate data.</li>
                <li><strong className="text-violet-400">Erasure ("Right to be Forgotten"):</strong> Request the permanent deletion of your account and all associated chat history. This is irreversible.</li>
                <li><strong className="text-violet-400">Opt-Out:</strong> You may opt out of any non-essential data processing.</li>
              </ul>
            </section>

            <section className="pb-8 border-b border-white/5">
              <h2 className="mb-4 text-2xl font-semibold text-white">6. Data Security</h2>
              <p className="text-zinc-300 leading-relaxed">
                We use enterprise-grade encryption for data at rest and in transit. However, no method of transmission over the Internet is 100% secure.
              </p>
            </section>

            <section>
              <h2 className="mb-4 text-2xl font-semibold text-white">7. Contact Us</h2>
              <p className="text-zinc-300 leading-relaxed">
                For privacy concerns, contact our Data Protection Officer at:{" "}
                <a href="mailto:privacy@velvet.ai" className="text-violet-400 hover:text-violet-300 underline transition-colors">
                  privacy@velvet.ai
                </a>
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
