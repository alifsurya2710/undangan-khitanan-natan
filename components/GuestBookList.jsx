"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, MessageSquareHeart, Trash2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

const MY_RSVPS_KEY = "natan_my_rsvps";
const DELETE_WINDOW_MS = 35_000;

function readOwnedRsvps() {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(MY_RSVPS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(list)) return {};
    const map = {};
    for (const item of list) {
      if (item?.id && typeof item.createdAt === "number") {
        map[String(item.id)] = item.createdAt;
      }
    }
    return map;
  } catch {
    return {};
  }
}

function removeOwnedRsvp(id) {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(MY_RSVPS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(list)) return;
    const filtered = list.filter((item) => String(item.id) !== String(id));
    window.localStorage.setItem(MY_RSVPS_KEY, JSON.stringify(filtered));
  } catch {
    // Ignore storage errors
  }
}

function isWithinDeleteWindow(createdAt) {
  return Boolean(createdAt) && Date.now() - createdAt <= DELETE_WINDOW_MS;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function parseUcapanAndReason(rawUcapan = "") {
  const marker = "\n\nAlasan tidak hadir:";
  const idx = rawUcapan.indexOf(marker);
  if (idx === -1) {
    return { message: rawUcapan, reason: "-" };
  }
  return {
    message: rawUcapan.slice(0, idx).trim(),
    reason: rawUcapan.slice(idx + marker.length).trim() || "-",
  };
}

export default function GuestBookList({
  refreshKey = 0,
  localEntries = [],
  onDeleteLocal,
}) {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [ownedMap, setOwnedMap] = useState(() => readOwnedRsvps());
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const syncTimer = setTimeout(() => {
      setOwnedMap(readOwnedRsvps());
      setNow(Date.now());
    }, 0);
    return () => clearTimeout(syncTimer);
  }, [refreshKey, localEntries]);

  useEffect(() => {
    if (!supabase) return;

    let isMounted = true;
    const fetchRsvp = async () => {
      try {
        const { data, error: queryError } = await supabase
          .from("rsvp")
          .select("*")
          .order("created_at", { ascending: false });

        if (queryError) throw queryError;
        if (isMounted) {
          setEntries(data || []);
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          setError(err?.message || "Gagal memuat daftar ucapan.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchRsvp();
    return () => {
      isMounted = false;
    };
  }, [refreshKey]);

  const hasActiveCountdown = useMemo(() => {
    return Object.values(ownedMap).some(
      (createdAt) => now - createdAt < DELETE_WINDOW_MS
    );
  }, [ownedMap, now]);

  useEffect(() => {
    if (!hasActiveCountdown) return;
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, [hasActiveCountdown]);

  const handleDelete = async (id) => {
    const createdAt = ownedMap[String(id)];
    if (!isWithinDeleteWindow(createdAt)) {
      setError(
        "Batas waktu hapus (35 detik) sudah habis. Silakan isi ulang ucapan doa."
      );
      setNow(createdAt + DELETE_WINDOW_MS + 1);
      return;
    }

    setDeletingId(id);
    setError(null);

    try {
      if (supabase) {
        const { error: deleteError } = await supabase
          .from("rsvp")
          .delete()
          .eq("id", id);

        if (deleteError) throw deleteError;
        setEntries((prev) => prev.filter((item) => item.id !== id));
      } else {
        onDeleteLocal?.(id);
      }

      removeOwnedRsvp(id);
      setOwnedMap(readOwnedRsvps());
    } catch (err) {
      setError(err?.message || "Gagal menghapus ucapan.");
    } finally {
      setDeletingId(null);
    }
  };

  const displayedEntries = supabase ? entries : localEntries;

  const summary = useMemo(() => {
    let hadirCount = 0;
    let totalGuests = 0;
    let tidakHadirCount = 0;
    for (const item of displayedEntries) {
      if (item.hadir === "Hadir") {
        hadirCount += 1;
        totalGuests += Number(item.jumlah_tamu) || 1;
      } else {
        tidakHadirCount += 1;
      }
    }
    return { hadirCount, totalGuests, tidakHadirCount };
  }, [displayedEntries]);

  const handleDownloadExcel = () => {
    if (displayedEntries.length === 0) return;

    const rowsHtml = displayedEntries
      .map((item, idx) => {
        const { message, reason } = parseUcapanAndReason(item.ucapan);
        const timeText = item.created_at
          ? new Date(item.created_at).toLocaleString("id-ID")
          : "-";
        return `
          <tr>
            <td>${idx + 1}</td>
            <td>${escapeHtml(item.nama)}</td>
            <td>${escapeHtml(item.hadir)}</td>
            <td>${escapeHtml(item.hadir === "Hadir" ? item.jumlah_tamu || 1 : 0)}</td>
            <td>${escapeHtml(reason)}</td>
            <td>${escapeHtml(message)}</td>
            <td>${escapeHtml(timeText)}</td>
          </tr>`;
      })
      .join("");

    const excelHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:x="urn:schemas-microsoft-com:office:excel"
            xmlns="http://www.w3.org/TR/REC-html40">
        <head><meta charset="UTF-8" /></head>
        <body>
          <table border="1" cellspacing="0" cellpadding="6">
            <thead>
              <tr style="background-color:#0c234e;color:#f3d37a;font-weight:bold;">
                <th>No</th>
                <th>Nama Tamu</th>
                <th>Kehadiran</th>
                <th>Jumlah Tamu</th>
                <th>Alasan Tidak Hadir</th>
                <th>Ucapan &amp; Doa</th>
                <th>Waktu Kirim</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
              <tr style="font-weight:bold;background-color:#f3f4f6;">
                <td colspan="2">Total</td>
                <td>Hadir: ${summary.hadirCount} | Tidak Hadir: ${summary.tidakHadirCount}</td>
                <td>${summary.totalGuests} orang</td>
                <td colspan="3"></td>
              </tr>
            </tbody>
          </table>
        </body>
      </html>`;

    const blob = new Blob(["\uFEFF", excelHtml], {
      type: "application/vnd.ms-excel;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "daftar-tamu-khitan-natan.xls";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section className="gold-border rounded-3xl bg-[#0c234e]/75 px-6 py-9 shadow-xl">
      <div className="mb-5 flex flex-col items-center gap-3 text-center">
        <div className="flex items-center justify-center gap-2">
          <MessageSquareHeart className="h-5 w-5 text-[#f3d37a]" />
          <h3 className="font-serif-title text-xl font-bold text-[#fdfbf7] sm:text-2xl">
            Ucapan &amp; Doa Tamu
          </h3>
        </div>

        {displayedEntries.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="rounded-full border border-emerald-400/35 bg-emerald-950/40 px-3 py-1 text-[11px] font-medium text-emerald-200">
              Hadir: {summary.hadirCount} ({summary.totalGuests} org)
            </span>
            <span className="rounded-full border border-rose-400/35 bg-rose-950/40 px-3 py-1 text-[11px] font-medium text-rose-200">
              Tidak Hadir: {summary.tidakHadirCount}
            </span>
            <button
              type="button"
              onClick={handleDownloadExcel}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#d4a437]/60 bg-[#071733] px-3.5 py-1 text-[11px] font-semibold text-[#f3d37a] transition hover:bg-[#1a4b9c]"
            >
              <Download className="h-3.5 w-3.5" />
              Download Excel
            </button>
          </div>
        )}
      </div>

      {loading && (
        <p className="text-center text-sm text-[#fdfbf7]/70">
          Memuat ucapan tamu...
        </p>
      )}

      {error && (
        <p className="mb-4 rounded-xl border border-rose-400/40 bg-rose-950/50 px-4 py-3 text-center text-xs text-rose-200">
          {error}
        </p>
      )}

      {!loading && displayedEntries.length === 0 && (
        <p className="rounded-2xl border border-[#d4a437]/25 bg-[#071733]/60 px-4 py-6 text-center text-sm text-[#fdfbf7]/70">
          Belum ada ucapan. Jadilah yang pertama memberikan doa untuk Natan!
        </p>
      )}

      {!loading && displayedEntries.length > 0 && (
        <div className="max-h-96 space-y-3 overflow-y-auto pr-1">
          {displayedEntries.map((item, idx) => {
            const ownedCreatedAt = item.id ? ownedMap[String(item.id)] : null;
            const remainingSec = ownedCreatedAt
              ? Math.ceil((DELETE_WINDOW_MS - (now - ownedCreatedAt)) / 1000)
              : 0;
            const canDelete = remainingSec > 0;

            return (
              <article
                key={item.id || `${item.nama}-${idx}`}
                className="rounded-2xl border border-[#d4a437]/30 bg-[#071733]/75 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold text-[#f3d37a]">
                    {item.nama}
                  </h4>

                  <div className="flex items-center gap-2">
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        disabled={deletingId === item.id}
                        aria-label="Hapus ucapan saya"
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-rose-400/40 bg-rose-950/60 px-2.5 py-0.5 text-[11px] font-medium text-rose-200 transition hover:bg-rose-900/70 disabled:opacity-50"
                      >
                        <Trash2 className="h-3 w-3" />
                        {deletingId === item.id
                          ? "Menghapus..."
                          : `Hapus (${remainingSec}d)`}
                      </button>
                    )}

                    <span className="rounded-full border border-[#d4a437]/40 bg-[#1a4b9c]/40 px-2.5 py-0.5 text-[11px] font-medium text-[#fdfbf7]">
                      {item.hadir}
                    </span>
                  </div>
                </div>

                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#fdfbf7]/85">
                  {item.ucapan}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
