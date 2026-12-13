import { useEffect, useRef, useState } from "react";

// A thin reading-progress bar at the very top, and a back-to-top button
// that appears once the visitor has scrolled a good way down.
export default function ScrollUI() {
  const barRef = useRef(null);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    let raf = 0;
    function update() {
      raf = 0;
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - doc.clientHeight);
      const p = Math.min(1, Math.max(0, window.scrollY / max));
      if (barRef.current) barRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      setShowTop(window.scrollY > 700);
    }
    function onScroll() {
      if (!raf) raf = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  function toTop() {
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }

  return (
    <>
      <div className="scroll-progress" aria-hidden="true">
        <span ref={barRef} />
      </div>
      <button
        type="button"
        className={"to-top" + (showTop ? " show" : "")}
        onClick={toTop}
        aria-label="Back to top"
        tabIndex={showTop ? 0 : -1}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 19V5M5 12l7-7 7 7" />
        </svg>
      </button>
      <style jsx global>{`
        .scroll-progress { position: fixed; top: 0; left: 0; right: 0; height: 3px; z-index: 80; pointer-events: none; }
        .scroll-progress span {
          display: block; height: 100%; transform-origin: 0 50%; transform: scaleX(0);
          background: linear-gradient(90deg, #6DBE5B, #D9A441);
        }
        .to-top {
          position: fixed; right: max(18px, env(safe-area-inset-right)); bottom: max(18px, env(safe-area-inset-bottom));
          width: 46px; height: 46px; border-radius: 50%; border: none; z-index: 60;
          background: linear-gradient(135deg, #3A8244, #2F5D3A); color: #fff;
          display: inline-flex; align-items: center; justify-content: center;
          box-shadow: 0 8px 20px rgba(31, 61, 42, 0.3);
          opacity: 0; transform: translateY(12px) scale(0.9); pointer-events: none;
          transition: opacity .25s ease, transform .25s ease, filter .2s ease;
        }
        .to-top.show { opacity: 1; transform: none; pointer-events: auto; }
        @media (prefers-reduced-motion: reduce) { .to-top { transition: none; } }
      `}</style>
    </>
  );
}
