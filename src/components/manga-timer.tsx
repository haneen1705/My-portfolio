"use client";

import { useCallback, useEffect, useState, type ComponentType } from "react";
import { MANGA_MINUTES } from "@/data/manga";

/*
 * Counts how long a visitor is really on the site (tab in front, moving,
 * scrolling or typing) across pages and refreshes, and opens the hidden manga
 * once per visit. The manga itself is only downloaded when its time comes.
 * Adding ?manga to any address opens it right away, for previewing.
 */

const TIME_KEY = "manga-seconds";
const SEEN_KEY = "manga-seen";
// A visitor who hasn't touched anything for this long has probably left.
const IDLE_AFTER = 45_000;
const ACTIVITY = [
  "pointermove",
  "pointerdown",
  "scroll",
  "wheel",
  "touchmove",
  "keydown",
] as const;

export type MangaOverlayProps = {
  /** Asked again right before the page rises: not now? */
  isBusy: () => boolean;
  onOpen: () => void;
  onDone: () => void;
};

/* Never cover the loader, an open menu, or someone filling in a field. */
function isBusy() {
  const loader = document.documentElement.dataset.loader;
  return (
    document.hidden ||
    (loader !== undefined && loader !== "done") ||
    document.querySelector("dialog[open]") !== null ||
    document.activeElement?.matches("input, textarea, select") === true
  );
}

export function MangaTimer() {
  const [Overlay, setOverlay] =
    useState<ComponentType<MangaOverlayProps> | null>(null);
  const [due, setDue] = useState(false);

  useEffect(() => {
    if (due) return;
    let storage: Storage;
    try {
      storage = window.sessionStorage;
      storage.getItem(SEEN_KEY);
    } catch {
      return; // Without storage it can't know it has already played.
    }
    const preview = new URLSearchParams(window.location.search).has("manga");
    if (storage.getItem(SEEN_KEY) && !preview) return;

    let seconds = Number(storage.getItem(TIME_KEY)) || 0;
    let lastActive = Date.now();
    let loading = false;
    let cancelled = false;
    const onActivity = () => {
      lastActive = Date.now();
    };
    const timer = window.setInterval(() => {
      if (!document.hidden && Date.now() - lastActive < IDLE_AFTER) {
        seconds++;
        storage.setItem(TIME_KEY, String(seconds));
      }
      if (loading || isBusy()) return;
      if (!preview && seconds < MANGA_MINUTES * 60) return;
      loading = true;
      import("./manga-overlay")
        .then((module) => {
          if (cancelled) return;
          setOverlay(() => module.MangaOverlay);
          setDue(true);
        })
        // An extra: if it can't load, the site carries on without it.
        .catch(() => window.clearInterval(timer));
    }, 1000);
    for (const type of ACTIVITY) {
      window.addEventListener(type, onActivity, { passive: true });
    }
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      for (const type of ACTIVITY) {
        window.removeEventListener(type, onActivity);
      }
    };
  }, [due]);

  const onOpen = useCallback(() => {
    sessionStorage.setItem(SEEN_KEY, "1");
  }, []);
  // `due` stays true, so it can't come back during this page view either.
  const onDone = useCallback(() => setOverlay(null), []);

  return due && Overlay ? (
    <Overlay isBusy={isBusy} onOpen={onOpen} onDone={onDone} />
  ) : null;
}
