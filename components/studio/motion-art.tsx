"use client";

import { useEffect, useRef } from "react";
import { FPS, scrollFrame } from "@/lib/frame";

const clips = new Map<string, Promise<Blob>>();

// One small, local, random-access file per sculpture. Sharing the source
// avoids range requests during scrubbing and when the same art recurs.
function loadClip(art: string) {
  let clip = clips.get(art);
  if (!clip) {
    clip = fetch("/motion/" + art + ".mp4")
      .then((response) => {
        if (!response.ok) throw Error("Motion asset unavailable");
        return response.blob();
      })
      .catch((error) => {
        clips.delete(art);
        throw error;
      });
    clips.set(art, clip);
  }
  return clip;
}

export function MotionArt({
  art,
  priority = false,
}: {
  art: string;
  priority?: boolean;
}) {
  const player = useRef<HTMLVideoElement>(null);
  const hero = art === "architecture";

  useEffect(() => {
    const video = player.current!;
    const container = video.parentElement!;
    const track = container.closest<HTMLElement>(".hero-track");
    const stage = track ?? container;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let near = false;
    let request = 0;
    let loading = false;
    let active = true;
    let url = "";
    let count = 0;
    let target = 0;
    let issued = -1;

    // Never call play(). Coalesce input during a seek, then jump straight
    // to the latest requested frame, including after large reverse scrolls.
    function seek() {
      if (!count || video.seeking || issued === target) return;
      video.currentTime = (target + 0.5) / FPS;
      issued = target;
    }

    function draw() {
      request = 0;
      if (!near || !count || reduced.matches) return;
      const { top, bottom } = stage.getBoundingClientRect();
      const y = window.scrollY;
      const height = document.documentElement.clientHeight;
      target = scrollFrame(
        top + y,
        bottom + y,
        height,
        y,
        document.documentElement.scrollHeight - height,
        count,
      );
      seek();
    }

    function queue() {
      if (!request && near && !reduced.matches)
        request = requestAnimationFrame(draw);
    }

    function metadata() {
      if (!Number.isFinite(video.duration)) return;
      count = Math.round(video.duration * FPS);
      queue();
    }

    function ready() {
      if (issued < 0 || reduced.matches) return;
      video.dataset.ready = "true";
      if (track) {
        const phase = issued / (count - 1);
        track.style.setProperty("--spread", String(Math.sin(phase * Math.PI)));
        track.style.setProperty("--turn", String(phase));
      }
      seek();
    }

    function fallback() {
      delete video.dataset.ready;
      track?.style.removeProperty("--spread");
      track?.style.removeProperty("--turn");
      count = 0;
      issued = -1;
    }

    function unload() {
      video.removeAttribute("src");
      video.load();
      if (url.startsWith("blob:")) URL.revokeObjectURL(url);
      url = "";
    }

    function useFile() {
      // Some browser configurations refuse object URLs for media.
      if (!url.startsWith("blob:")) {
        fallback();
        return;
      }
      fallback();
      URL.revokeObjectURL(url);
      url = "/motion/" + art + ".mp4";
      video.src = url;
      video.load();
    }

    async function update() {
      if (reduced.matches) {
        fallback();
        if (url) unload();
        return;
      }
      if (!near || loading) return;
      if (url) {
        queue();
        return;
      }
      loading = true;
      try {
        const blob = await loadClip(art);
        if (active && !reduced.matches) {
          url = URL.createObjectURL(blob);
          video.muted = true;
          video.src = url;
          video.load();
        }
      } catch {
        fallback();
      } finally {
        loading = false;
      }
    }

    const intersection = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        void update();
      },
      { rootMargin: "480px 0px" },
    );
    intersection.observe(stage);
    const size = new ResizeObserver(queue);
    size.observe(stage);
    size.observe(document.body);
    reduced.addEventListener("change", update);
    video.addEventListener("loadedmetadata", metadata);
    video.addEventListener("seeked", ready);
    video.addEventListener("error", useFile);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    window.addEventListener("pageshow", queue);
    return () => {
      active = false;
      intersection.disconnect();
      size.disconnect();
      reduced.removeEventListener("change", update);
      video.removeEventListener("loadedmetadata", metadata);
      video.removeEventListener("seeked", ready);
      video.removeEventListener("error", useFile);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      window.removeEventListener("pageshow", queue);
      cancelAnimationFrame(request);
      fallback();
      if (url) unload();
    };
  }, [art]);

  return (
    <span className="motion-art" aria-hidden="true">
      {/* The pre-encoded poster is an exact copy of frame zero. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={"/motion/" + art + ".webp"}
        alt=""
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        width={hero ? 1376 : 960}
        height={hero ? 774 : 640}
      />
      <video
        ref={player}
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        disableRemotePlayback
        tabIndex={-1}
      />
    </span>
  );
}
