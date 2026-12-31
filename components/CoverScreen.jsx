"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

export default function CoverScreen({
  onOpen,
  onStartMusic,
  spinOnEnter = false,
}) {
  const searchParams = useSearchParams();
  const guestName = searchParams.get("to") || "Bapak/Ibu/Saudara/i";

  // "sealed" -> "spinning" -> "opening" -> fade out & masuk halaman utama
  const [stage, setStage] = useState("sealed");
  const [flapBehind, setFlapBehind] = useState(false);
  const [cardLifted, setCardLifted] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (stage === "spinning") {
      const openSeqTimer = setTimeout(() => {
        setStage("opening");
      }, 1150);
      return () => clearTimeout(openSeqTimer);
    }

    if (stage !== "opening") return;

    const flapTimer = setTimeout(() => {
      setFlapBehind(true);
    }, 220);

    const liftTimer = setTimeout(() => {
      setCardLifted(true);
    }, 280);

    const fadeTimer = setTimeout(() => {
      setIsClosing(true);
    }, 1050);

    const openTimer = setTimeout(() => {
      onOpen?.();
    }, 1400);

    return () => {
      clearTimeout(flapTimer);
      clearTimeout(liftTimer);
      clearTimeout(fadeTimer);
      clearTimeout(openTimer);
    };
  }, [stage, onOpen]);

  const handleOpenEnvelope = () => {
    if (stage !== "sealed") return;
    onStartMusic?.();
    setStage("spinning");
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-gradient-to-b from-[#071733] via-[#0c234e] to-[#071733] px-4 py-8 transition-opacity duration-350 ease-out ${
        isClosing ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* Lightweight ambient glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 20% 20%, rgba(243,211,122,0.10), transparent 45%), radial-gradient(circle at 80% 75%, rgba(243,211,122,0.08), transparent 45%)",
        }}
      />

      <div className="relative z-10 flex w-full max-w-md flex-col items-center text-center">
        <div
          className={`transition-opacity duration-400 ${
            cardLifted ? "opacity-35" : "opacity-100"
          }`}
        >
          <p className="font-serif-title mb-2 text-xs font-semibold tracking-[0.26em] text-[#f3d37a] uppercase">
            Undangan Spesial Untuk
          </p>
          <p className="mb-10 text-lg font-semibold text-[#fdfbf7]">
            {guestName}
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenEnvelope}
          aria-label="Buka amplop undangan"
          className={`envelope-perspective group relative w-full max-w-[330px] cursor-pointer focus:outline-none ${
            stage === "spinning"
              ? "animate-envelope-tap-spin"
              : spinOnEnter && stage === "sealed"
                ? "animate-envelope-spin-in"
                : stage === "sealed"
                  ? "animate-float"
                  : ""
          }`}
        >
          <div
            className={`envelope-body relative h-52 w-full rounded-2xl border border-[#d4a437]/70 bg-[#dfd2bc] shadow-xl sm:h-56 ${
              stage === "opening" ? "is-tilted" : ""
            }`}
          >
            {/* Solid Interior Back Wall */}
            <div className="absolute inset-0 z-0 rounded-2xl bg-gradient-to-b from-[#cbb99b] to-[#e6d9c3]" />

            {/* Inner Card */}
            <div
              className={`absolute inset-x-5 top-4 bottom-4 z-20 flex flex-col items-center justify-center rounded-xl border border-[#d4a437]/80 bg-gradient-to-b from-[#112d63] to-[#081a3a] px-4 text-center transition-all duration-650 ease-out ${
                cardLifted
                  ? "-translate-y-20 scale-100 opacity-100 shadow-lg"
                  : "translate-y-2 scale-95 opacity-0"
              }`}
            >
              <span className="font-serif-title text-[10px] tracking-[0.22em] text-[#f3d37a] uppercase">
                Tasyakur Khitan
              </span>
              <span className="font-script gold-text-gradient mt-1.5 text-3xl leading-tight">
                Natan Putra Triyansyah
              </span>
              <span className="mt-2 text-[10px] tracking-widest text-[#fdfbf7]/75 uppercase">
                14 Maret 2027
              </span>
            </div>

            {/* Opaque Front Pocket Folds */}
            <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-2xl">
              <div
                className="absolute inset-0"
                style={{
                  clipPath: "polygon(0 0, 50% 54%, 0 100%)",
                  background:
                    "linear-gradient(135deg, #f1e9da 0%, #e1d4be 100%)",
                }}
              />
              <div
                className="absolute inset-0"
                style={{
                  clipPath: "polygon(100% 0, 50% 54%, 100% 100%)",
                  background:
                    "linear-gradient(225deg, #f1e9da 0%, #e1d4be 100%)",
                }}
              />
              <div
                className="absolute inset-0 border-t border-[#c9b79c]/50"
                style={{
                  clipPath: "polygon(0 100%, 50% 46%, 100% 100%)",
                  background:
                    "linear-gradient(0deg, #e7dac5 0%, #f7f2e7 100%)",
                }}
              />
            </div>

            {/* Top Flap */}
            <div
              className={`envelope-flap pointer-events-none absolute inset-x-0 top-0 h-32 ${
                flapBehind ? "z-10" : "z-30"
              } ${stage === "opening" ? "is-open" : ""}`}
            >
              <svg
                viewBox="0 0 340 130"
                className="h-full w-full"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="flapGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fbf8f1" />
                    <stop offset="100%" stopColor="#e8dcc8" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,0 L340,0 L170,122 Z"
                  fill="url(#flapGrad)"
                  stroke="#d4a437"
                  strokeWidth="1.5"
                />
                <path
                  d="M16,6 L170,112 L324,6"
                  fill="none"
                  stroke="#c89225"
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                  opacity="0.7"
                />
              </svg>
            </div>

            {/* Gold Wax Seal */}
            <div
              className={`absolute top-[52%] left-1/2 z-40 -translate-x-1/2 -translate-y-1/2 transition-all duration-350 ease-out ${
                stage === "opening"
                  ? "scale-110 opacity-0"
                  : "scale-100 opacity-100"
              }`}
            >
              <div className="animate-seal-pulse flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#f7e08b] bg-gradient-to-br from-[#f3d37a] via-[#c89225] to-[#8f6210] shadow-md">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#fff3c4]/60">
                  <span className="font-script text-2xl font-bold text-[#4a3104]">
                    N
                  </span>
                </div>
              </div>
            </div>
          </div>
        </button>

        <p className="mt-8 text-xs tracking-[0.2em] text-[#f3d37a]/90 uppercase">
          {stage === "spinning" || stage === "opening"
            ? "Membuka undangan..."
            : "Ketuk amplop untuk membuka undangan"}
        </p>
      </div>
    </div>
  );
}
