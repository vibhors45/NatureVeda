import { useEffect, useRef, useState } from "react";

// Layered, living background:
//   1. slowly crossfading nature photos with a gentle parallax on scroll
//   2. drifting "sunlight" glow and a green tint that unifies every photo
// It works together with BranchEdges (swaying branches) and Floaters
// (drifting leaves). Photos load one at a time, just before they are shown.
// Still for reduced motion, skipped entirely on data-saver connections.
const IMAGES = [
  "/backdrops/vetiver.jpg",
  "/backdrops/gooseberry.jpg",
  "/backdrops/basil.jpg",
  "/backdrops/sarsaparilla.jpg",
  "/backdrops/coriander.jpg",
  "/backdrops/vacha.jpg",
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
  const [loaded, setLoaded] = useState([]);
  const [active, setActive] = useState(-1);
  const stageRef = useRef(null);

  // photo cycling
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (navigator.connection && navigator.connection.saveData) return;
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
      if (cancelled || reduced) return;
      timer = setInterval(async () => {
        if (document.hidden) return;
        const next = (current + 1) % IMAGES.length;
        if (await show(next)) current = next;
      }, HOLD_MS);
    });
    return () => {
      cancelled = true;
      if (timer) clearInterval(timer);
    };
  }, []);

  // parallax: the photo layer moves a little slower than the page
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    function onScroll() {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (stageRef.current) {
          const y = Math.min(window.scrollY, 4000);
          stageRef.current.style.transform = `translate3d(0, ${(-y * 0.07).toFixed(1)}px, 0)`;
        }
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="backdrop" aria-hidden="true">
      <div className="bd-stage" ref={stageRef}>
        {IMAGES.map((src, i) => (
          <div
            key={src}
            className={"bd-slide" + (active === i ? " on" : "")}
            style={loaded.includes(i) ? { backgroundImage: `url(${src})` } : undefined}
          />
        ))}
      </div>
      <div className="bd-tint" />
      <div className="bd-glow" />
      <div className="bd-veil" />
    </div>
  );
}
