import { useEffect, useState } from "react";

// Slowly crossfading nature photos behind every page, working together with
// the floating leaves (components/Floaters.js). Photos load one at a time:
// the next one is fetched only just before it is shown, so it stays light.
// It stays still for people who prefer reduced motion and is skipped
// entirely on data-saver connections.
const IMAGES = [
  "/backdrops/vetiver.jpg",
  "/backdrops/tulsi.jpg",
  "/backdrops/basil.jpg",
  "/backdrops/coriander.jpg",
  "/backdrops/lemongrass.jpg",
];
const HOLD_MS = 10000;

function preload(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = src;
  });
}

export default function BackdropFader() {
  const [loaded, setLoaded] = useState([]); // indexes whose photo is ready
  const [active, setActive] = useState(-1);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saveData = navigator.connection && navigator.connection.saveData;
    if (saveData) return;
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let cancelled = false;
    let current = 0;
    let timer = null;

    async function show(i) {
      const ok = await preload(IMAGES[i]);
      if (cancelled || !ok) return ok;
      setLoaded((prev) => (prev.includes(i) ? prev : [...prev, i]));
      setActive(i);
      return ok;
    }

    show(0).then(() => {
      if (cancelled || reduced) return; // reduced motion: keep the first photo still
      timer = setInterval(async () => {
        if (document.hidden) return; // don't change while the tab is in the background
        const next = (current + 1) % IMAGES.length;
        const ok = await show(next);
        if (ok) current = next;
      }, HOLD_MS);
    });

    return () => {
      cancelled = true;
      if (timer) clearInterval(timer);
    };
  }, []);

  return (
    <div className="backdrop" aria-hidden="true">
      {IMAGES.map((src, i) => (
        <div
          key={src}
          className={"bd-slide" + (active === i ? " on" : "")}
          style={loaded.includes(i) ? { backgroundImage: `url(${src})` } : undefined}
        />
      ))}
      <div className="bd-veil" />
    </div>
  );
}
