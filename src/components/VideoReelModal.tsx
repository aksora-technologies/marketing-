import React, { useEffect, useRef, useState } from "react";
import { X, Play, Pause, Volume2, VolumeX } from "lucide-react";

interface VideoReelModalProps {
  open: boolean;
  onClose: () => void;
}

export const VideoReelModal: React.FC<VideoReelModalProps> = ({ open, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (open && videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
      setPlaying(true);
    }
  }, [open]);

  if (!open) return null;

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-[#0B0B14]/95 backdrop-blur-xl flex flex-col justify-between p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label="ENTNT Film Player"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4 max-w-[1280px] w-full mx-auto">
        <div className="flex items-center gap-3">
          <img src="/entntlogo.svg" alt="ENTNT" className="h-7 w-auto brightness-0 invert" />
          <span className="font-mono-tech text-xs uppercase tracking-widest text-[#B9B4FF]">
            Life &amp; Engineering at ENTNT
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close video player"
          className="inline-flex items-center gap-2 rounded-full bg-[#15152A] border border-[#2A2A40] px-4 py-2 text-xs font-mono-tech text-white hover:border-[#B9B4FF] transition-colors"
        >
          Close <X className="h-4 w-4" />
        </button>
      </div>

      {/* Main Cinema Stage */}
      <div className="relative flex-1 flex items-center justify-center max-w-[1180px] w-full mx-auto my-4">
        <div
          onClick={togglePlay}
          className="relative w-full aspect-video rounded-[24px] overflow-hidden border border-[#2A2A40] bg-black shadow-2xl cursor-pointer"
        >
          <video
            ref={videoRef}
            src="/media/entnt-film.mp4"
            poster="/media/entnt-poster.jpg"
            playsInline
            loop
            muted={muted}
            onTimeUpdate={() => {
              const v = videoRef.current;
              if (v && v.duration) {
                setProgress((v.currentTime / v.duration) * 100);
              }
            }}
            className="w-full h-full object-cover"
          />

          {!playing && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/35">
              <span className="h-16 w-16 rounded-full bg-[#3B31DE] text-white flex items-center justify-center shadow-2xl">
                <Play className="h-7 w-7 ml-0.5" />
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Cinema Controls */}
      <div className="max-w-[1180px] w-full mx-auto flex items-center gap-4">
        <button
          type="button"
          onClick={togglePlay}
          className="inline-flex items-center gap-2 rounded-full bg-[#3B31DE] hover:bg-[#5249F5] px-4 py-2 text-xs font-semibold text-white transition-colors"
        >
          {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          {playing ? "Pause" : "Play"}
        </button>

        <div className="flex-1 h-1.5 rounded-full bg-[#15152A] overflow-hidden border border-[#2A2A40]">
          <div
            className="h-full bg-gradient-to-r from-[#3B31DE] to-[#B9B4FF] transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>

        <button
          type="button"
          onClick={toggleMute}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#15152A] border border-[#2A2A40] px-3.5 py-2 text-xs font-mono-tech text-[#B9B4FF] hover:text-white transition-colors"
        >
          {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          {muted ? "Muted" : "Sound"}
        </button>
      </div>
    </div>
  );
};
