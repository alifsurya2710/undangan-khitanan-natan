"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Check, Copy, Gift, Menu, X } from "lucide-react";

const GIFT_ACCOUNTS = [
  {
    id: "dana",
    logoType: "dana",
    provider: "DANA",
    number: "08886023423",
    holder: "a.n. YAYAN SOPIAN",
  },
  {
    id: "gopay",
    logoType: "gopay",
    provider: "GoPay",
    number: "08886023423",
    holder: "a.n. YAYAN SOPIAN",
  },
  {
    id: "mandiri-1",
    logoType: "mandiri",
    provider: "Bank Mandiri",
    number: "1310025189996",
    holder: "a.n. YAYAN SOPIAN",
  },
  {
    id: "mandiri-2",
    logoType: "mandiri",
    provider: "Bank Mandiri",
    number: "1300023032330",
    holder: "a.n. TRISNI MELANI",
  },
  {
    id: "ocbc",
    logoType: "ocbc",
    provider: "Bank OCBC NISP",
    number: "060810234777",
    holder: "a.n. YAYAN SOPIAN",
  },
];

function ProviderLogo({ type }) {
  if (type === "dana") {
    return (
      <div className="inline-flex items-center gap-2 rounded-lg bg-[#118EEA] px-2.5 py-1 shadow-sm">
        <svg viewBox="0 0 28 20" className="h-4 w-5 shrink-0" aria-hidden="true">
          <path
            d="M2 7.5C6.5 3.5 11.5 3.5 16 7.5C19.5 10.6 22.8 10.6 26 7.5V13.5C22.5 16.8 18.8 16.8 15 13.5C11 10 6.5 10 2 13.5V7.5Z"
            fill="#FFFFFF"
          />
        </svg>
        <span className="text-xs font-extrabold tracking-wide text-white">
          DANA
        </span>
      </div>
    );
  }

  if (type === "gopay") {
    return (
      <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#00AED6] px-2.5 py-1 shadow-sm">
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" fill="#FFFFFF" />
          <circle cx="12" cy="12" r="4.5" fill="#00AED6" />
        </svg>
        <span className="text-xs font-extrabold tracking-wide text-white">
          gopay
        </span>
      </div>
    );
  }

  if (type === "mandiri") {
    return (
      <div className="inline-flex items-center rounded-lg bg-white/95 px-2.5 py-1.5 shadow-sm">
        <img
          src="/logo-mandiri.png"
          alt="Logo Bank Mandiri"
          className="h-4 w-auto object-contain"
        />
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-2.5 py-1 shadow-sm">
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" fill="#E31837" />
        <path
          d="M12 4.5C15.5 4.5 18.5 7 19.2 10.3L12 12V4.5ZM19.2 13.7C18.5 17 15.5 19.5 12 19.5V12L19.2 13.7ZM4.8 10.3C5.5 7 8.5 4.5 12 4.5V12L4.8 10.3Z"
          fill="#FFFFFF"
          opacity="0.35"
        />
        <circle cx="12" cy="12" r="3.2" fill="#FFFFFF" />
      </svg>
      <span className="text-xs font-extrabold tracking-wide text-[#E31837]">
        OCBC NISP
      </span>
    </div>
  );
}

export default function SidebarMenu({ onBackToEnvelope }) {
  const [isOpen, setIsOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [isReturning, setIsReturning] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const handleCopy = async (id, text) => {
    const cleanNumber = text.replace(/[^0-9]/g, "");
    try {
      await navigator.clipboard.writeText(cleanNumber);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Fallback ignored if clipboard unavailable
    }
  };

  return (
    <>
      {/* Tombol pembuka sidebar (tetap di atas halaman, tidak ikut scroll) */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Buka menu sidebar"
        className="absolute top-4 left-4 z-40 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#d4a437]/70 bg-[#0c234e] text-[#f3d37a] shadow-md transition hover:bg-[#1a4b9c]"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Backdrop */}
      <div
        onClick={() => setIsOpen(false)}
        aria-hidden="true"
        className={`fixed inset-0 z-50 bg-black/60 transition-opacity duration-300 ${
          isOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      />

      {/* Drawer Sidebar */}
      <aside
        aria-label="Menu Hadiah Online & Navigasi"
        className={`fixed top-0 left-0 z-50 flex h-full w-80 max-w-[85vw] flex-col justify-between border-r border-[#d4a437]/50 bg-[#091c3e] p-5 shadow-2xl transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="overflow-y-auto pr-1">
          {/* Header Sidebar */}
          <div className="flex items-center justify-between border-b border-[#d4a437]/25 pb-4">
            <div>
              <p className="font-serif-title text-xs tracking-[0.2em] text-[#f3d37a] uppercase">
                Menu Undangan
              </p>
              <p className="font-script gold-text-gradient text-2xl">
                Natan Putra
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Tutup menu sidebar"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#d4a437]/40 text-[#f3d37a] transition hover:bg-[#1a4b9c]/50"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Fitur Hadiah Online */}
          <div className="mt-5">
            <div className="flex items-center gap-2 text-[#f3d37a]">
              <Gift className="h-4 w-4 shrink-0" />
              <h2 className="font-serif-title text-sm font-semibold tracking-wider uppercase">
                Hadiah Online
              </h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#fdfbf7]/75">
              Doa restu Anda merupakan karunia terindah. Bagi yang ingin
              memberikan tanda kasih secara online, dapat melalui rekening
              berikut:
            </p>

            <div className="mt-4 space-y-3">
              {GIFT_ACCOUNTS.map((acc) => {
                const isCopied = copiedId === acc.id;
                return (
                  <div
                    key={acc.id}
                    className="rounded-2xl border border-[#d4a437]/35 bg-[#071733]/85 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <ProviderLogo type={acc.logoType} />
                      <button
                        type="button"
                        onClick={() => handleCopy(acc.id, acc.number)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#d4a437]/45 bg-[#0c234e] px-2.5 py-1 text-[11px] font-medium text-[#f3d37a] transition hover:bg-[#1a4b9c]"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-400" />
                            <span className="text-emerald-300">Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Salin</span>
                          </>
                        )}
                      </button>
                    </div>

                    <p className="mt-2.5 font-mono text-sm font-semibold tracking-wide text-[#fdfbf7]">
                      {acc.number}
                    </p>
                    <p className="mt-0.5 text-xs text-[#fdfbf7]/65">
                      {acc.holder}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Fitur Kembali ke Amplop */}
        <div className="border-t border-[#d4a437]/25 pt-4">
          <button
            type="button"
            disabled={isReturning}
            onClick={() => {
              setIsReturning(true);
              setTimeout(() => {
                setIsOpen(false);
                setIsReturning(false);
                onBackToEnvelope?.();
              }, 260);
            }}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#d4a437]/60 bg-[#071733] px-4 py-2.5 text-xs font-semibold text-[#f3d37a] transition hover:bg-[#1a4b9c] disabled:opacity-75"
          >
            <ArrowLeft
              className={`h-4 w-4 transition-transform duration-300 ${
                isReturning ? "-rotate-360" : ""
              }`}
            />
            {isReturning ? "Kembali..." : "Kembali ke Amplop"}
          </button>
        </div>
      </aside>
    </>
  );
}
