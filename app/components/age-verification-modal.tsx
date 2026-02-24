"use client";

import { useState, useEffect } from "react";

export function AgeVerificationModal() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const verified = localStorage.getItem("velvet_age_verified");
    if (!verified) {
      setShow(true);
    }
  }, []);

  const handleConfirm = () => {
    localStorage.setItem("velvet_age_verified", "true");
    setShow(false);
  };

  const handleDeny = () => {
    window.location.href = "https://www.google.com";
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="mx-4 max-w-md rounded-2xl bg-zinc-900 border border-zinc-700 p-8 text-center shadow-2xl">
        <div className="mb-4 text-4xl">🔞</div>
        <h2 className="mb-2 text-2xl font-bold text-white">
          Age Verification Required
        </h2>
        <p className="mb-6 text-sm text-zinc-400 leading-relaxed">
          Velvet contains mature content intended for adults only.
          By continuing, you confirm that you are at least{" "}
          <span className="font-semibold text-white">18 years old</span> and
          agree to our Terms of Service.
        </p>
        <div className="flex gap-3">
          <button
            onClick={handleDeny}
            className="flex-1 rounded-xl border border-zinc-600 px-4 py-3 text-sm font-medium text-zinc-400 transition hover:bg-zinc-800"
          >
            I'm Under 18
          </button>
          <button
            onClick={handleConfirm}
            className="flex-1 rounded-xl bg-purple-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-purple-500"
          >
            I'm 18 or Older
          </button>
        </div>
        <p className="mt-4 text-xs text-zinc-500">
          This site is not intended for minors.
        </p>
      </div>
    </div>
  );
}
