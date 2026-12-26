import "./globals.css";

export const metadata = {
  title: "Undangan Tasyakur Khitan - Natan Putra Triyansyah",
  description:
    "Undangan digital Tasyakur Khitan Natan Putra Triyansyah — Minggu, 14 Maret 2027 / 05 Syawal 1448 H di Soreang, Kab. Bandung.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=Great+Vibes&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen bg-[#071733] text-[#fdfbf7] font-sans antialiased selection:bg-[#d4a437]/30 selection:text-[#f3d37a]">
        {children}
      </body>
    </html>
  );
}
