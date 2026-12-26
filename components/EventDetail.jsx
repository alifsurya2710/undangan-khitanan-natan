"use client";

import { Calendar, Clock, MapPin, Navigation } from "lucide-react";

const GOOGLE_MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=Kp.+Andir+Soreang+Kabupaten+Bandung";

export default function EventDetail() {
  return (
    <section className="gold-border rounded-3xl bg-[#0c234e]/75 px-6 py-9 text-center shadow-xl">
      <p className="font-serif-title text-xs font-semibold tracking-[0.22em] text-[#f3d37a] uppercase">
        Acara Tasyakur Khitan
      </p>
      <h3 className="font-serif-title mt-1 text-2xl font-bold text-[#fdfbf7]">
        Detail Acara
      </h3>

      <div className="mt-6 space-y-4 rounded-2xl border border-[#d4a437]/30 bg-[#071733]/70 p-5 text-left">
        <div className="flex items-start gap-3">
          <Calendar className="mt-0.5 h-5 w-5 shrink-0 text-[#f3d37a]" />
          <div>
            <p className="text-xs tracking-wider text-[#fdfbf7]/65 uppercase">
              Hari &amp; Tanggal
            </p>
            <p className="text-base font-semibold text-[#fdfbf7]">
              Minggu, 14 Maret 2027
            </p>
            <p className="mt-0.5 text-xs text-[#f3d37a]/85">
              Ahad, 05 Syawal 1448 H
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#f3d37a]" />
          <div>
            <p className="text-xs tracking-wider text-[#fdfbf7]/65 uppercase">
              Waktu
            </p>
            <p className="text-base font-semibold text-[#fdfbf7]">
              09.00 WIB – Selesai
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#f3d37a]" />
          <div>
            <p className="text-xs tracking-wider text-[#fdfbf7]/65 uppercase">
              Bertempat Di
            </p>
            <p className="text-base font-semibold text-[#fdfbf7]">
              Kediaman Ibu Engkay
            </p>
            <p className="mt-0.5 text-sm text-[#fdfbf7]/80">
              Kp. Andir RT.002/RW.009, Ds./Kec. Soreang, Kab. Bandung
            </p>
          </div>
        </div>
      </div>

      <a
        href={GOOGLE_MAPS_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#c89225] via-[#f3d37a] to-[#d4a437] px-6 py-3 text-sm font-bold text-[#071733] shadow-lg transition hover:scale-105"
      >
        <Navigation className="h-4 w-4" />
        Buka Google Maps
      </a>
    </section>
  );
}
