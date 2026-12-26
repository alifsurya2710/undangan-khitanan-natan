"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import CoverScreen from "@/components/CoverScreen";
import SidebarMenu from "@/components/SidebarMenu";
import HeroSection from "@/components/HeroSection";
import QuoteSection from "@/components/QuoteSection";
import Countdown from "@/components/Countdown";
import EventDetail from "@/components/EventDetail";
import RsvpForm from "@/components/RsvpForm";
import GuestBookList from "@/components/GuestBookList";
import ScrollReveal from "@/components/ScrollReveal";

const YOUTUBE_VIDEO_ID = "LPxRuSRHqRQ";

export default function HomePage() {
  const [isOpened, setIsOpened] = useState(false);
  const [isReturning, setIsReturning] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [localEntries, setLocalEntries] = useState([]);
  const playerRef = useRef(null);
  const shouldPlayRef = useRef(false);

  useEffect(() => {
    const initPlayer = () => {
      if (playerRef.current || !window.YT?.Player) return;
      playerRef.current = new window.YT.Player("yt-music-player", {
        height: "1",
        width: "1",
        videoId: YOUTUBE_VIDEO_ID,
        playerVars: {
          autoplay: 0,
          controls: 0,
          loop: 1,
          playlist: YOUTUBE_VIDEO_ID,
          playsinline: 1,
        },
        events: {
          onReady: (event) => {
            event.target.setVolume(70);
            if (shouldPlayRef.current) {
              event.target.playVideo();
            }
          },
          onStateChange: (event) => {
            if (event.data === window.YT?.PlayerState?.PLAYING) {
              setIsPlaying(true);
            } else if (
              event.data === window.YT?.PlayerState?.PAUSED ||
              event.data === window.YT?.PlayerState?.ENDED
            ) {
              setIsPlaying(false);
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      initPlayer();
    } else {
      const existingScript = document.querySelector(
        'script[src="https://www.youtube.com/iframe_api"]'
      );
      if (!existingScript) {
        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        document.body.appendChild(tag);
      }
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prevReady === "function") prevReady();
        initPlayer();
      };
    }

    return () => {
      if (playerRef.current?.destroy) {
        playerRef.current.destroy();
        playerRef.current = null;
      }
    };
  }, []);

  const startMusic = () => {
    shouldPlayRef.current = true;
    if (playerRef.current?.playVideo) {
      playerRef.current.playVideo();
      setIsPlaying(true);
    }
  };

  const handleOpenInvitation = () => {
    setIsOpened(true);
    setIsReturning(false);
    startMusic();
  };

  const handleBackToEnvelope = () => {
    setIsReturning(true);
    setIsOpened(false);
    shouldPlayRef.current = false;
    if (playerRef.current?.pauseVideo) {
      playerRef.current.pauseVideo();
    }
    setIsPlaying(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const toggleMusic = () => {
    if (isPlaying) {
      shouldPlayRef.current = false;
      playerRef.current?.pauseVideo?.();
      setIsPlaying(false);
    } else {
      shouldPlayRef.current = true;
      playerRef.current?.playVideo?.();
      setIsPlaying(true);
    }
  };

  const handleRsvpSuccess = (newEntry) => {
    if (newEntry) {
      setLocalEntries((prev) => [newEntry, ...prev]);
    }
    setRefreshKey((prev) => prev + 1);
  };

  const handleDeleteLocal = (id) => {
    setLocalEntries((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-gradient-to-b from-[#071733] via-[#0c234e] to-[#071733]">
      <div
        id="yt-music-player"
        aria-hidden="true"
        className="pointer-events-none fixed -top-10 -left-10 h-px w-px opacity-0"
      />
      {!isOpened && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071733] text-[#f3d37a]">
              Memuat undangan...
            </div>
          }
        >
          <CoverScreen
            onOpen={handleOpenInvitation}
            onStartMusic={startMusic}
            spinOnEnter={isReturning}
          />
        </Suspense>
      )}

      {isOpened && (
        <>
          <SidebarMenu onBackToEnvelope={handleBackToEnvelope} />

          <button
            type="button"
            onClick={toggleMusic}
            aria-label={isPlaying ? "Matikan musik" : "Putar musik"}
            className="fixed right-4 bottom-4 z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#d4a437]/70 bg-[#0c234e] text-[#f3d37a] shadow-md transition hover:bg-[#1a4b9c]"
          >
            {isPlaying ? (
              <Volume2 className="h-5 w-5" />
            ) : (
              <VolumeX className="h-5 w-5" />
            )}
          </button>
        </>
      )}

      {isOpened && (
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-10 px-4 py-10 sm:px-6">
          <ScrollReveal direction="clip-center" immediate>
            <HeroSection />
          </ScrollReveal>

          <ScrollReveal direction="clip">
            <QuoteSection variant="opening" />
          </ScrollReveal>

          <ScrollReveal direction="clip-center">
            <Countdown />
          </ScrollReveal>

          <ScrollReveal direction="clip">
            <EventDetail />
          </ScrollReveal>

          <ScrollReveal direction="clip">
            <RsvpForm onSuccess={handleRsvpSuccess} />
          </ScrollReveal>

          <ScrollReveal direction="clip">
            <GuestBookList
              refreshKey={refreshKey}
              localEntries={localEntries}
              onDeleteLocal={handleDeleteLocal}
            />
          </ScrollReveal>

          <ScrollReveal direction="clip-center">
            <QuoteSection variant="closing" />
          </ScrollReveal>

          <footer className="pb-4 text-left">
            <a
              href="https://www.instagram.com/mochalifsurya/?__pwa=1#"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] tracking-wide text-[#fdfbf7]/55 transition hover:text-[#f3d37a]"
            >
              dibuat oleh Alif Surya
            </a>
          </footer>
        </div>
      )}
    </main>
  );
}
