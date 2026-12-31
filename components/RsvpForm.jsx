"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Gift, ImagePlus, Send, X } from "lucide-react";
import { supabase } from "@/lib/supabase";

const MY_RSVPS_KEY = "natan_my_rsvps";

function saveOwnedRsvp(id) {
  if (typeof window === "undefined" || !id) return;
  try {
    const raw = window.localStorage.getItem(MY_RSVPS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    const now = Date.now();
    const fresh = Array.isArray(list)
      ? list.filter((item) => now - item.createdAt < 60_000)
      : [];
    fresh.push({ id: String(id), createdAt: now });
    window.localStorage.setItem(MY_RSVPS_KEY, JSON.stringify(fresh));
  } catch {
    // Ignore storage errors
  }
}

function compressImageToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 420;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas tidak didukung."));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.62));
      };
      img.onerror = () => reject(new Error("Gagal membaca file gambar."));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error("Gagal membaca file."));
    reader.readAsDataURL(file);
  });
}

const ATTENDANCE_OPTIONS = [
  { value: "Hadir", label: "Hadir", dot: "bg-emerald-400" },
  { value: "Tidak Hadir", label: "Tidak Hadir", dot: "bg-rose-400" },
];

export default function RsvpForm({ onSuccess }) {
  const [nama, setNama] = useState("");
  const [hadir, setHadir] = useState("Hadir");
  const [alasan, setAlasan] = useState("");
  const [giftChoice, setGiftChoice] = useState("amplop");
  const [proofDataUrl, setProofDataUrl] = useState("");
  const [proofFileName, setProofFileName] = useState("");
  const [compressing, setCompressing] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [jumlahTamu, setJumlahTamu] = useState(1);
  const [ucapan, setUcapan] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const dropdownRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === "Escape") setIsDropdownOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const selectedOption =
    ATTENDANCE_OPTIONS.find((opt) => opt.value === hadir) ||
    ATTENDANCE_OPTIONS[0];

  const handleProofChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setFeedback({
        type: "error",
        message: "Bukti transfer harus berupa file gambar (JPG/PNG).",
      });
      return;
    }
    setCompressing(true);
    setFeedback(null);
    try {
      const compressed = await compressImageToDataUrl(file);
      setProofDataUrl(compressed);
      setProofFileName(file.name);
    } catch (err) {
      setFeedback({
        type: "error",
        message: err?.message || "Gagal memproses gambar bukti transfer.",
      });
    } finally {
      setCompressing(false);
    }
  };

  const clearProof = () => {
    setProofDataUrl("");
    setProofFileName("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nama.trim() || !ucapan.trim()) {
      setFeedback({ type: "error", message: "Nama dan ucapan wajib diisi." });
      return;
    }

    if (hadir === "Tidak Hadir" && !alasan.trim()) {
      setFeedback({
        type: "error",
        message: "Mohon sertakan alasan tidak dapat hadir.",
      });
      return;
    }

    if (giftChoice === "online" && !proofDataUrl) {
      setFeedback({
        type: "error",
        message: "Mohon unggah bukti transfer hadiah online Anda.",
      });
      return;
    }

    setLoading(true);
    setFeedback(null);

    const baseMessage =
      hadir === "Tidak Hadir"
        ? `${ucapan.trim()}\n\nAlasan tidak hadir: ${alasan.trim()}`
        : ucapan.trim();

    const giftMeta =
      giftChoice === "online"
        ? `\n\n[GIFT_META]:online|${proofDataUrl}`
        : `\n\n[GIFT_META]:amplop`;

    const formattedUcapan = `${baseMessage}${giftMeta}`;

    const payload = {
      nama: nama.trim(),
      hadir,
      jumlah_tamu: hadir === "Hadir" ? Number(jumlahTamu) || 1 : 0,
      ucapan: formattedUcapan,
    };

    try {
      if (!supabase) {
        const localItem = {
          id: `local-${Date.now()}`,
          ...payload,
          created_at: new Date().toISOString(),
        };
        saveOwnedRsvp(localItem.id);
        setFeedback({
          type: "success",
          message:
            "Terima kasih! Ucapan tersimpan sementara (konfigurasi Supabase belum diisi).",
        });
        setNama("");
        setUcapan("");
        setAlasan("");
        setGiftChoice("amplop");
        clearProof();
        setJumlahTamu(1);
        onSuccess?.(localItem);
        return;
      }

      const { data, error } = await supabase
        .from("rsvp")
        .insert([payload])
        .select("id")
        .single();
      if (error) throw error;

      if (data?.id) {
        saveOwnedRsvp(data.id);
      }

      setFeedback({
        type: "success",
        message: "Terima kasih! Konfirmasi kehadiran & doa Anda telah terkirim.",
      });
      setNama("");
      setUcapan("");
      setAlasan("");
      setGiftChoice("amplop");
      clearProof();
      setJumlahTamu(1);
      onSuccess?.();
    } catch (err) {
      setFeedback({
        type: "error",
        message: err?.message || "Gagal mengirim RSVP. Silakan coba lagi.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="gold-border rounded-3xl bg-[#0c234e]/75 px-6 py-9 shadow-xl">
      <div className="text-center">
        <p className="font-serif-title text-xs font-semibold tracking-[0.22em] text-[#f3d37a] uppercase">
          Konfirmasi Kehadiran
        </p>
        <h3 className="font-serif-title mt-1 text-2xl font-bold text-[#fdfbf7]">
          RSVP &amp; Doa Restu
        </h3>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium tracking-wider text-[#f3d37a] uppercase">
            Nama Lengkap
          </label>
          <input
            type="text"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Masukkan nama Anda"
            className="w-full rounded-xl border border-[#d4a437]/40 bg-[#071733]/80 px-4 py-2.5 text-sm text-[#fdfbf7] placeholder-[#fdfbf7]/40 outline-none transition focus:border-[#f3d37a] focus:ring-2 focus:ring-[#d4a437]/20"
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div ref={dropdownRef} className="relative">
            <label className="mb-1.5 block text-xs font-medium tracking-wider text-[#f3d37a] uppercase">
              Kehadiran
            </label>
            <button
              type="button"
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={isDropdownOpen}
              className={`flex w-full cursor-pointer items-center justify-between rounded-xl border bg-[#071733]/80 px-4 py-2.5 text-sm text-[#fdfbf7] outline-none transition ${
                isDropdownOpen
                  ? "border-[#f3d37a] ring-2 ring-[#d4a437]/20"
                  : "border-[#d4a437]/40 hover:border-[#d4a437]/70"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <span
                  className={`h-2 w-2 rounded-full ${selectedOption.dot}`}
                />
                <span>{selectedOption.label}</span>
              </span>
              <ChevronDown
                className={`h-4 w-4 text-[#f3d37a] transition-transform duration-200 ${
                  isDropdownOpen ? "rotate-180" : "rotate-0"
                }`}
              />
            </button>

            {isDropdownOpen && (
              <ul
                role="listbox"
                className="absolute right-0 left-0 z-30 mt-2 overflow-hidden rounded-xl border border-[#d4a437]/50 bg-[#091c3e] p-1.5 shadow-xl"
              >
                {ATTENDANCE_OPTIONS.map((option) => {
                  const isSelected = option.value === hadir;
                  return (
                    <li key={option.value}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          setHadir(option.value);
                          setIsDropdownOpen(false);
                        }}
                        className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition ${
                          isSelected
                            ? "bg-[#1a4b9c]/60 font-semibold text-[#f3d37a]"
                            : "text-[#fdfbf7]/90 hover:bg-[#1a4b9c]/35 hover:text-[#fdfbf7]"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <span
                            className={`h-2 w-2 rounded-full ${option.dot}`}
                          />
                          <span>{option.label}</span>
                        </span>
                        {isSelected && (
                          <Check className="h-4 w-4 text-[#f3d37a]" />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium tracking-wider text-[#f3d37a] uppercase">
              Jumlah Tamu
            </label>
            <input
              type="number"
              min={hadir === "Hadir" ? 1 : 0}
              max={10}
              value={hadir === "Hadir" ? jumlahTamu : 0}
              disabled={hadir !== "Hadir"}
              onChange={(e) => setJumlahTamu(e.target.value)}
              className="w-full rounded-xl border border-[#d4a437]/40 bg-[#071733]/80 px-4 py-2.5 text-sm text-[#fdfbf7] outline-none transition focus:border-[#f3d37a] focus:ring-2 focus:ring-[#d4a437]/20 disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
        </div>

        {hadir === "Tidak Hadir" && (
          <div>
            <label className="mb-1.5 block text-xs font-medium tracking-wider text-[#f3d37a] uppercase">
              Alasan Tidak Hadir
            </label>
            <input
              type="text"
              value={alasan}
              onChange={(e) => setAlasan(e.target.value)}
              placeholder="Contoh: Sedang ada acara keluarga / di luar kota"
              className="w-full rounded-xl border border-[#d4a437]/40 bg-[#071733]/80 px-4 py-2.5 text-sm text-[#fdfbf7] placeholder-[#fdfbf7]/40 outline-none transition focus:border-[#f3d37a] focus:ring-2 focus:ring-[#d4a437]/20"
              required
            />
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-medium tracking-wider text-[#f3d37a] uppercase">
            Ucapan &amp; Doa
          </label>
          <textarea
            rows={3}
            value={ucapan}
            onChange={(e) => setUcapan(e.target.value)}
            placeholder="Tulis ucapan dan doa terbaik untuk Natan..."
            className="w-full rounded-xl border border-[#d4a437]/40 bg-[#071733]/80 px-4 py-2.5 text-sm text-[#fdfbf7] placeholder-[#fdfbf7]/40 outline-none transition focus:border-[#f3d37a] focus:ring-2 focus:ring-[#d4a437]/20"
            required
          />
        </div>

        {/* Pilihan Hadiah Online vs Amplop Asli */}
        <div className="rounded-2xl border border-[#d4a437]/30 bg-[#071733]/65 p-4">
          <div className="flex items-center gap-2 text-xs font-medium tracking-wider text-[#f3d37a] uppercase">
            <Gift className="h-4 w-4 shrink-0" />
            <span>Apakah Anda ingin memberi hadiah online?</span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setGiftChoice("amplop");
                clearProof();
              }}
              className={`cursor-pointer rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                giftChoice === "amplop"
                  ? "border-[#f3d37a] bg-[#1a4b9c]/60 text-[#f3d37a]"
                  : "border-[#d4a437]/35 bg-[#0c234e]/60 text-[#fdfbf7]/80 hover:border-[#d4a437]/60"
              }`}
            >
              Tidak (Amplop Asli)
            </button>

            <button
              type="button"
              onClick={() => setGiftChoice("online")}
              className={`cursor-pointer rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                giftChoice === "online"
                  ? "border-[#f3d37a] bg-[#1a4b9c]/60 text-[#f3d37a]"
                  : "border-[#d4a437]/35 bg-[#0c234e]/60 text-[#fdfbf7]/80 hover:border-[#d4a437]/60"
              }`}
            >
              Ya (Hadiah Online)
            </button>
          </div>

          {giftChoice === "online" && (
            <div className="mt-3 space-y-2.5">
              <p className="text-[11px] leading-relaxed text-[#fdfbf7]/75">
                Silakan unggah bukti transfer (nomor rekening tersedia di menu
                kiri atas).
              </p>

              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#d4a437]/60 bg-[#0c234e]/70 px-4 py-3 text-xs font-medium text-[#f3d37a] transition hover:bg-[#1a4b9c]/40">
                <ImagePlus className="h-4 w-4 shrink-0" />
                <span>
                  {compressing
                    ? "Memproses gambar..."
                    : proofFileName
                      ? `Ganti Bukti (${proofFileName})`
                      : "Unggah Bukti Transfer"}
                </span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleProofChange}
                  className="hidden"
                />
              </label>

              {proofDataUrl && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-400/35 bg-emerald-950/30 p-2.5">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={proofDataUrl}
                      alt="Pratinjau bukti transfer"
                      className="h-12 w-12 rounded-lg border border-[#d4a437]/40 object-cover"
                    />
                    <span className="text-xs font-medium text-emerald-200">
                      Bukti transfer siap dikirim
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={clearProof}
                    aria-label="Hapus bukti transfer"
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-rose-950/60 text-rose-200 hover:bg-rose-900"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {feedback && (
          <p
            className={`rounded-xl px-4 py-2.5 text-xs font-medium ${
              feedback.type === "success"
                ? "border border-emerald-400/40 bg-emerald-950/50 text-emerald-200"
                : "border border-rose-400/40 bg-rose-950/50 text-rose-200"
            }`}
          >
            {feedback.message}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#c89225] via-[#f3d37a] to-[#d4a437] px-6 py-3 text-sm font-bold text-[#071733] shadow-lg transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
          {loading ? "Mengirim..." : "Kirim Ucapan & RSVP"}
        </button>
      </form>
    </section>
  );
}
