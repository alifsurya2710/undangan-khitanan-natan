"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";

export default function HeroSection() {
  const [imgError, setImgError] = useState(false);

  return (
    <section className="gold-border relative flex flex-col items-center rounded-3xl bg-[#0c234e]/75 px-6 py-12 text-center shadow-xl">
      <p className="font-serif-title text-xs font-semibold tracking-[0.25em] text-[#f3d37a] uppercase sm:text-sm">
        Walimatul Khitan
      </p>

      <h1 className="font-serif-title mt-2 text-2xl font-bold tracking-wider text-[#fdfbf7] sm:text-3xl">
        Tasyakur Khitan
      </h1>

      <div className="my-8">
        <div className="gold-border relative h-64 w-48 overflow-hidden rounded-full bg-[#071733] sm:h-72 sm:w-56">
          {!imgError ? (
            <img
              src="/foto-natan.jpg"
              alt="Foto Natan Putra Triyansyah"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#1a4b9c]/30 to-[#071733] p-4 text-center text-[#f3d37a]/80">
              <Sparkles className="mb-2 h-8 w-8" />
              <span className="text-xs text-[#fdfbf7]/70">
                Letakkan foto di <code className="text-[#f3d37a]">public/foto-natan.jpg</code>
              </span>
            </div>
          )}
        </div>
      </div>

      <h2 className="font-script gold-text-gradient text-5xl leading-tight sm:text-6xl">
        Natan Putra Triyansyah
      </h2>

      <p className="mt-3 text-sm font-medium text-[#fdfbf7]/90 sm:text-base">
        Putra dari Bpk. Yayan Sopian &amp; Ibu Trisni Melani
      </p>
      <p className="mt-1.5 text-xs tracking-wider text-[#f3d37a]/85 uppercase">
        Soreang, 14 Maret 2027
      </p>
    </section>
  );
}
