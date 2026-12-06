'use client';

import { useEffect, useRef, useState } from 'react';
import { Music, Volume2, VolumeX } from 'lucide-react';

type YouTubePlayer = {
  playVideo?: () => void;
  pauseVideo?: () => void;
  unMute?: () => void;
  mute?: () => void;
};
declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement,
        options: {
          videoId: string;
          playerVars?: Record<string, string | number>;
          events: { onReady: () => void };
        },
      ) => YouTubePlayer;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

export function MusicPlayer({ src }: { src: string }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const youtubeHost = useRef<HTMLDivElement>(null);
  const youtubePlayer = useRef<YouTubePlayer | null>(null);
  const youtubeId = src.match(
    /(?:youtu\.be\/|youtube\.com\/watch\?v=)([A-Za-z0-9_-]{11})/,
  )?.[1];
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!youtubeId || !youtubeHost.current) return;
    const createPlayer = () => {
      if (!youtubeHost.current || youtubePlayer.current || !window.YT?.Player)
        return;
      youtubePlayer.current = new window.YT.Player(youtubeHost.current, {
        videoId: youtubeId,
        playerVars: {
          autoplay: 0,
          controls: 0,
          loop: 1,
          playlist: youtubeId,
          playsinline: 1,
        },
        events: {
          onReady: () => {
            if (playing) {
              youtubePlayer.current?.unMute?.();
              youtubePlayer.current?.playVideo?.();
            }
          },
        },
      });
    };
    if (window.YT?.Player) createPlayer();
    else {
      window.onYouTubeIframeAPIReady = createPlayer;
      if (!document.querySelector('script[data-youtube-api]')) {
        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        script.async = true;
        script.dataset.youtubeApi = 'true';
        document.head.appendChild(script);
      }
    }
    return () => {
      window.onYouTubeIframeAPIReady = undefined;
    };
  }, [youtubeId, playing]);

  useEffect(() => {
    if (youtubeId) {
      const control = () => {
        if (!youtubePlayer.current) return;
        if (playing) {
          youtubePlayer.current.unMute?.();
          youtubePlayer.current.playVideo?.();
        } else youtubePlayer.current.pauseVideo?.();
      };
      if (window.YT?.Player) control();
      else window.onYouTubeIframeAPIReady = control;
      return;
    }
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.35;

    if (!playing) {
      audio.pause();
      return;
    }

    let cancelled = false;

    const tryPlay = () => {
      if (cancelled) return;
      void audio.play().catch(() => {});
    };

    tryPlay();

    const unlock = () => {
      tryPlay();
    };

    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [playing, src, youtubeId]);

  return (
    <>
      {youtubeId ? (
        <div ref={youtubeHost} className="music-youtube" aria-hidden="true" />
      ) : (
        <audio
          ref={audioRef}
          src={src}
          loop
          preload="auto"
          aria-hidden="true"
        />
      )}
      <button
        type="button"
        onClick={() => setPlaying((prev) => !prev)}
        className={'music-toggle ' + (playing ? 'is-playing' : 'is-muted')}
        aria-label={playing ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
        aria-pressed={playing}
        title={playing ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
      >
        <span className="music-toggle-icon">
          {playing ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </span>
        <span className="music-toggle-label">
          <Music size={14} />
          {playing ? 'Tắt nhạc' : 'Bật nhạc'}
        </span>
      </button>
    </>
  );
}
