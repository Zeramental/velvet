export const metadata = {
  title: "Support | Velvet",
  description: "Get help and support for Velvet AI - Contact us for assistance.",
};

export default function SupportPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Hero Section */}
      <div className="relative border-b border-white/10 bg-gradient-to-b from-zinc-900/50 to-zinc-950 px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="mb-4 text-5xl font-bold tracking-tight text-white md:text-6xl">
            Support Center
          </h1>
          <p className="text-xl text-zinc-400">
            We're here to help you get the most out of Velvet
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-16 md:px-8">
        <div className="space-y-12">
          {/* Contact Section */}
          <section className="rounded-2xl border border-white/10 bg-zinc-900/50 p-8 md:p-12 backdrop-blur-sm">
            <h2 className="mb-6 text-3xl font-bold text-white">Get in Touch</h2>
            <div className="space-y-6">
              <div>
                <h3 className="mb-2 text-lg font-semibold text-violet-400">General Support</h3>
                <p className="text-zinc-300 leading-relaxed">
                  For general questions, technical issues, or account help:
                </p>
                <a 
                  href="mailto:support@velvet.ai" 
                  className="mt-2 inline-block text-purple-400 hover:text-purple-300 underline transition-colors"
                >
                  support@velvet.ai
                </a>
              </div>

              <div>
                <h3 className="mb-2 text-lg font-semibold text-violet-400">Billing & Subscriptions</h3>
                <p className="text-zinc-300 leading-relaxed">
                  Questions about your subscription, billing, or payment:
                </p>
                <a 
                  href="mailto:billing@velvet.ai" 
                  className="mt-2 inline-block text-purple-400 hover:text-purple-300 underline transition-colors"
                >
                  billing@velvet.ai
                </a>
              </div>

              <div>
                <h3 className="mb-2 text-lg font-semibold text-violet-400">Privacy & Data</h3>
                <p className="text-zinc-300 leading-relaxed">
                  For privacy concerns or data-related requests:
                </p>
                <a 
                  href="mailto:privacy@velvet.ai" 
                  className="mt-2 inline-block text-purple-400 hover:text-purple-300 underline transition-colors"
                >
                  privacy@velvet.ai
                </a>
              </div>
            </div>
          </section>

          {/* FAQ Section */}
          <section className="rounded-2xl border border-white/10 bg-zinc-900/50 p-8 md:p-12 backdrop-blur-sm">
            <h2 className="mb-6 text-3xl font-bold text-white">Frequently Asked Questions</h2>
            <div className="space-y-6">
              <div>
                <h3 className="mb-2 text-lg font-semibold text-violet-400">How do I cancel my subscription?</h3>
                <p className="text-zinc-300 leading-relaxed">
                  You can cancel your subscription at any time from your Dashboard. Go to Settings → Subscription → Cancel Subscription. Your access will continue until the end of your current billing cycle.
                </p>
              </div>

              <div>
                <h3 className="mb-2 text-lg font-semibold text-violet-400">I'm having trouble generating images</h3>
                <p className="text-zinc-300 leading-relaxed">
                  Image generation requires a Velvet Gold or Noir subscription. Make sure you're subscribed and try again. If issues persist, check that your prompts are clear and not violating our content guidelines.
                </p>
              </div>

              <div>
                <h3 className="mb-2 text-lg font-semibold text-violet-400">How do I delete my account?</h3>
                <p className="text-zinc-300 leading-relaxed">
                  You can request account deletion from your Settings page. This will permanently delete all your data, including chat history. This action cannot be undone.
                </p>
              </div>

              <div>
                <h3 className="mb-2 text-lg font-semibold text-violet-400">Can I get a refund?</h3>
                <p className="text-zinc-300 leading-relaxed">
                  Due to the high compute costs associated with AI generation, we generally do not offer refunds once the service has been used. However, we review refund requests on a case-by-case basis. Contact billing@velvet.ai with your request.
                </p>
              </div>
            </div>
          </section>

          {/* Response Time */}
          <section className="rounded-2xl border border-white/10 bg-gradient-to-br from-violet-900/20 to-fuchsia-900/20 p-8 md:p-12 backdrop-blur-sm">
            <h2 className="mb-4 text-2xl font-bold text-white">Response Times</h2>
            <p className="text-zinc-300 leading-relaxed mb-4">
              We aim to respond to all support requests within 24-48 hours during business days. 
              For urgent billing or account issues, we prioritize these requests and typically respond within 12 hours.
            </p>
            <p className="text-sm text-zinc-400">
              Business hours: Monday - Friday, 9 AM - 5 PM PST
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
