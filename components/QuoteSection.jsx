"use client";

export default function QuoteSection({ variant = "opening" }) {
  if (variant === "closing") {
    return (
      <section className="gold-border rounded-3xl bg-[#0c234e]/75 px-6 py-9 text-center shadow-xl">
        <p className="text-sm leading-relaxed text-[#fdfbf7]/85 sm:text-base">
          Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila
          Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu kepada
          putra kami.
        </p>
        <p className="font-serif-title mt-5 text-base font-semibold text-[#f3d37a] sm:text-lg">
          Wassalamu&apos;alaikum Wr. Wb.
        </p>

        <div className="mt-6 space-y-3 border-t border-[#d4a437]/25 pt-5">
          <div>
            <p className="text-xs tracking-wider text-[#fdfbf7]/65 uppercase">
              Hormat Kami
            </p>
            <p className="mt-1 text-sm font-semibold text-[#f3d37a] sm:text-base">
              Bpk. Yayan Sopian &amp; Ibu Trisni Melani
            </p>
          </div>
          <div>
            <p className="text-xs tracking-wider text-[#fdfbf7]/65 uppercase">
              Turut Mengundang
            </p>
            <p className="mt-0.5 text-sm text-[#fdfbf7]/85">
              Segenap Keluarga
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="gold-border rounded-3xl bg-[#0c234e]/75 px-6 py-9 text-center shadow-xl">
      <p className="text-sm italic text-[#fdfbf7]/80">
        Bismillahirrahmanirrahim
      </p>
      <p className="font-serif-title mt-1 text-base font-semibold text-[#f3d37a] sm:text-lg">
        Assalamu&apos;alaikum Wr. Wb.
      </p>
      <p className="mt-4 text-sm leading-relaxed text-[#fdfbf7]/85 sm:text-base">
        Dengan memohon rahmat Allah SWT, kami mengundang Bapak/Ibu/Saudara/i
        untuk menghadiri Tasyakur Khitan putra kami yang akan diselenggarakan:
      </p>
      <blockquote className="mt-5 rounded-2xl border border-[#d4a437]/30 bg-[#071733]/65 px-5 py-4 text-xs leading-relaxed text-[#f3d37a]/90 italic sm:text-sm">
        &ldquo;Ya Allah, jadikanlah ia anak yang sholeh, berbakti kepada kedua
        orang tua, sehat wal&apos;afiat, serta berguna bagi agama, nusa, dan
        bangsa.&rdquo;
      </blockquote>
    </section>
  );
}
