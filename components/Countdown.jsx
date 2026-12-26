"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";

const TARGET_DATE = new Date("2027-03-14T09:00:00+07:00").getTime();

function calculateTimeLeft() {
  const diff = TARGET_DATE - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, finished: true };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    finished: false,
  };
}

export default function Countdown() {
  const [timeLeft, setTimeLeft] = useState(null);

  useEffect(() => {
    const initialTimer = setTimeout(() => {
      setTimeLeft(calculateTimeLeft());
    }, 0);
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(timer);
    };
  }, []);

  const items = [
    { label: "Hari", value: timeLeft ? timeLeft.days : "--" },
    { label: "Jam", value: timeLeft ? timeLeft.hours : "--" },
    { label: "Menit", value: timeLeft ? timeLeft.minutes : "--" },
    { label: "Detik", value: timeLeft ? timeLeft.seconds : "--" },
  ];

  return (
    <section className="gold-border rounded-3xl bg-[#0c234e]/75 px-6 py-8 text-center shadow-xl">
      <div className="mb-5 flex items-center justify-center gap-2 text-[#f3d37a]">
        <Clock className="h-5 w-5" />
        <h3 className="font-serif-title text-lg font-semibold tracking-wider uppercase">
          Menuju Hari Bahagia
        </h3>
      </div>

      {timeLeft?.finished ? (
        <p className="rounded-2xl border border-[#d4a437]/40 bg-[#071733]/70 px-4 py-4 text-base font-semibold text-[#f3d37a]">
          Acara Tasyakuran Khitan Natan sedang / telah berlangsung.
        </p>
      ) : (
        <div className="grid grid-cols-4 gap-2.5 sm:gap-4">
          {items.map((item) => (
            <div
              key={item.label}
              className="flex flex-col items-center justify-center rounded-2xl border border-[#d4a437]/40 bg-[#071733]/80 px-2 py-4 shadow-inner"
            >
              <span className="font-serif-title text-2xl font-bold text-[#f3d37a] sm:text-3xl">
                {typeof item.value === "number"
                  ? String(item.value).padStart(2, "0")
                  : item.value}
              </span>
              <span className="mt-1 text-[11px] font-medium tracking-wider text-[#fdfbf7]/75 uppercase sm:text-xs">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
