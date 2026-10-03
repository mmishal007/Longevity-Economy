import { useEffect, useRef } from "react";

export default function GlobeBackground() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const baseUrl = import.meta.env.BASE_URL;

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPlayback = () => {
      const video = videoRef.current;
      if (!video) return;
      if (preference.matches) {
        video.pause();
      } else {
        void video.play().catch(() => {
          // Autoplay may be blocked; the globe poster remains visible.
          video.pause();
        });
      }
    };
    syncPlayback();
    preference.addEventListener("change", syncPlayback);
    return () => preference.removeEventListener("change", syncPlayback);
  }, []);

  return (
    <div className="pb-globe-background" aria-hidden="true">
      <video
        ref={videoRef}
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        poster={`${baseUrl}videos/globe-poster.jpg`}
        tabIndex={-1}
      >
        <source src={`${baseUrl}videos/globe.mp4`} type="video/mp4" />
      </video>
      <div className="pb-globe-overlay" />
    </div>
  );
}