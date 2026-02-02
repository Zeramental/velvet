export const metadata = {
  title: "Terms of Service | Velvet",
  description: "Velvet's Terms of Service - User agreement and service terms.",
};

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Hero Section */}
      <div className="relative border-b border-white/10 bg-gradient-to-b from-zinc-900/50 to-zinc-950 px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="mb-4 text-5xl font-bold tracking-tight text-white md:text-6xl">
            Terms of Service
          </h1>
          <p className="text-lg text-zinc-400">
            User agreement and service terms
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-16 md:px-8">
        <div className="rounded-2xl border border-white/10 bg-zinc-900/50 p-8 md:p-12 backdrop-blur-sm shadow-[0_0_40px_rgba(0,0,0,0.5)]">

          <div className="max-w-none space-y-12">
            <section className="pb-8 border-b border-white/5">
              <h2 className="mb-4 text-2xl font-semibold text-white">1. Acceptance of Terms</h2>
              <p className="text-zinc-300 leading-relaxed">
                By accessing or using Velvet, you confirm that you are at least 18 years old and have the legal capacity to enter into this agreement. If you are under 18, you are strictly prohibited from using this Service.
              </p>
            </section>

            <section className="pb-8 border-b border-white/5">
              <h2 className="mb-4 text-2xl font-semibold text-white">2. Nature of Service (AI Disclaimer)</h2>
              <ul className="list-disc list-inside space-y-3 text-zinc-300 ml-4">
                <li><strong className="text-violet-400">Artificial Intelligence:</strong> You acknowledge that you are interacting with an Artificial Intelligence ("AI"), not a human being. The characters, personas (e.g., "Seraphina"), and scenarios are fictional.</li>
                <li><strong className="text-violet-400">Entertainment Only:</strong> Velvet is for entertainment and novelty purposes only. It is not a substitute for professional advice (medical, legal, financial, or romantic).</li>
                <li><strong className="text-violet-400">No Reliance:</strong> You should not make real-life decisions based on advice or "coaching" provided by the AI.</li>
              </ul>
            </section>

            <section className="pb-8 border-b border-white/5">
              <h2 className="mb-4 text-2xl font-semibold text-white">3. User Conduct</h2>
              <p className="text-zinc-300 leading-relaxed mb-4">
                You agree not to use the Service to:
              </p>
              <ul className="list-disc list-inside space-y-2 text-zinc-300 ml-4">
                <li>Generate illegal content, including Child Sexual Abuse Material (CSAM) or non-consensual deepfakes.</li>
                <li>Promote self-harm, suicide, or violence.</li>
                <li>Attempt to "jailbreak" or manipulate the AI into violating its safety filters.</li>
              </ul>
              <p className="text-zinc-300 leading-relaxed mt-4">
                We reserve the right to ban any account found violating these rules without refund.
              </p>
            </section>

            <section className="pb-8 border-b border-white/5">
              <h2 className="mb-4 text-2xl font-semibold text-white">4. Subscriptions & Refunds</h2>
              <ul className="list-disc list-inside space-y-3 text-zinc-300 ml-4">
                <li><strong className="text-violet-400">Billing:</strong> Services are billed on a monthly subscription basis.</li>
                <li><strong className="text-violet-400">Cancellation:</strong> You may cancel at any time via your Dashboard. Access continues until the end of the billing cycle.</li>
                <li><strong className="text-violet-400">No Refunds:</strong> Due to the high compute costs associated with AI generation, we generally do not offer refunds once the service has been used, except where required by law.</li>
              </ul>
            </section>

            <section className="pb-8 border-b border-white/5">
              <h2 className="mb-4 text-2xl font-semibold text-white">5. Intellectual Property</h2>
              <ul className="list-disc list-inside space-y-3 text-zinc-300 ml-4">
                <li><strong className="text-violet-400">Our IP:</strong> The Velvet brand, interface, and underlying code are owned by [Your LLC Name].</li>
                <li><strong className="text-violet-400">Your Content:</strong> You retain ownership of the text prompts and images you upload. You grant us a limited license to host and process this content solely to provide the Service to you.</li>
              </ul>
            </section>

            <section className="pb-8 border-b border-white/5">
              <h2 className="mb-4 text-2xl font-semibold text-white">6. Limitation of Liability</h2>
              <p className="text-zinc-300 leading-relaxed">
                To the fullest extent permitted by law, [Your LLC Name] shall not be liable for any indirect, incidental, or consequential damages arising from your use of the AI, including emotional distress or reliance on AI advice.
              </p>
            </section>

            <section>
              <h2 className="mb-4 text-2xl font-semibold text-white">7. Governing Law</h2>
              <p className="text-zinc-300 leading-relaxed">
                These Terms shall be governed by the laws of the State of Wyoming, United States, without regard to its conflict of law provisions.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
