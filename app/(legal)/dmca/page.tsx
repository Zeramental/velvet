export const metadata = {
  title: "DMCA Copyright Policy | Velvet",
  description: "Velvet's DMCA Copyright Policy - How to report copyright infringement.",
};

export default function DMCAPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-4xl px-4 py-16 md:px-8">
        <div className="rounded-2xl border border-white/10 bg-zinc-900/50 p-8 md:p-12 backdrop-blur-sm">
          <h1 className="mb-8 text-4xl font-bold tracking-tight text-white md:text-5xl">
            DMCA Copyright Policy
          </h1>

          <div className="max-w-none space-y-8">
            <p className="text-zinc-300 leading-relaxed">
              Velvet respects the intellectual property rights of others. If you believe that material available on our Service infringes on your copyright, please notify us.
            </p>

            <section>
              <h2 className="mb-4 text-2xl font-semibold text-white">1. Filing a Complaint</h2>
              <p className="text-zinc-300 leading-relaxed mb-4">
                Please send a written notice to{" "}
                <a href="mailto:legal@velvet.ai" className="text-purple-400 hover:text-purple-300 underline">
                  legal@velvet.ai
                </a>{" "}
                containing:
              </p>
              <ul className="list-disc list-inside space-y-2 text-zinc-300 ml-4">
                <li>A description of the copyrighted work.</li>
                <li>The URL or location on our Service where the material is found.</li>
                <li>Your contact information.</li>
                <li>A statement that you have a good faith belief that the use is not authorized.</li>
              </ul>
            </section>

            <section>
              <h2 className="mb-4 text-2xl font-semibold text-white">2. Counter-Notice</h2>
              <p className="text-zinc-300 leading-relaxed">
                If your content was removed due to a mistake, you may file a counter-notice explaining why you have the right to use the content.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
