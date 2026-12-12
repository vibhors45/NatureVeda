import { useEffect, useState } from "react";

// Friendly "working on it" panel. After a few seconds it explains that the
// free server may be waking up, so a slow first request doesn't look broken.
export function LoadingPanel({ label = "Working on it..." }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  let note = "This usually takes a few seconds.";
  if (seconds >= 6) note = "Waking up the server. The first request after a quiet spell can take up to a minute.";
  if (seconds >= 30) note = "Still working. Thank you for waiting, it should be ready very soon.";

  return (
    <div className="fb-panel fb-loading" role="status" aria-live="polite">
      <div className="fb-spinner" aria-hidden="true" />
      <div style={{ flex: 1, minWidth: 0 }}>
        <p className="fb-title">{label}</p>
        <p className="fb-text">
          {note}
          {seconds >= 6 && <span className="fb-time"> ({seconds}s)</span>}
        </p>
      </div>
      <div className="fb-skeleton" aria-hidden="true">
        <span /><span /><span />
      </div>
      <FeedbackStyles />
    </div>
  );
}

const COPY = {
  timeout: {
    title: "This is taking longer than expected",
    text: "Our free server may still be waking up. Give it a moment and try again.",
  },
  network: {
    title: "Can't reach the server",
    text: "Check your internet connection and try again. If it keeps happening, the server may be restarting, so wait a minute first.",
  },
  rate: {
    title: "Too many requests",
    text: "Please wait a minute before trying again.",
  },
  toolarge: {
    title: "That file is too large",
    text: "Try a smaller photo, or take a new one at a lower resolution.",
  },
  server: {
    title: "Something went wrong on our side",
    text: "This is not your fault. Please try again in a moment.",
  },
  client: {
    title: "We couldn't process that",
    text: "Please check your input and try again.",
  },
};

// error: { kind, message? }. `message` (when given) replaces the default text.
export function ErrorPanel({ error, onRetry, onDismiss }) {
  if (!error) return null;
  const base = COPY[error.kind] || COPY.client;
  return (
    <div className="fb-panel fb-error" role="alert">
      <span className="fb-icon" aria-hidden="true">!</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p className="fb-title">{error.title || base.title}</p>
        <p className="fb-text">{error.message || base.text}</p>
        <div className="fb-actions">
          {onRetry && (
            <button type="button" className="fb-btn" onClick={onRetry}>Try again</button>
          )}
          {onDismiss && (
            <button type="button" className="fb-btn ghost" onClick={onDismiss}>Dismiss</button>
          )}
        </div>
      </div>
      <FeedbackStyles />
    </div>
  );
}

function FeedbackStyles() {
  return (
    <style jsx global>{`
      .fb-panel {
        margin: 18px 0; padding: 18px 20px; border-radius: 16px; border: 1px solid var(--line);
        background: rgba(255,255,255,.92); box-shadow: var(--shadow-sm);
        display: flex; gap: 14px; align-items: flex-start; flex-wrap: wrap; font-family: var(--font-sans);
      }
      .fb-title { margin: 0 0 4px; font-family: var(--font-serif); font-size: 17px; color: #1F3D2A; }
      .fb-text { margin: 0; font-size: 14.5px; line-height: 1.6; color: #55554A; }
      .fb-time { color: #8A8A7C; }
      .fb-spinner {
        width: 34px; height: 34px; flex-shrink: 0; border-radius: 50%;
        border: 3px solid #DDE8D9; border-top-color: #6DBE5B; animation: fbSpin .9s linear infinite;
      }
      .fb-skeleton { flex-basis: 100%; display: grid; gap: 8px; margin-top: 4px; }
      .fb-skeleton span {
        height: 12px; border-radius: 8px;
        background: linear-gradient(90deg, #EEF3EC 25%, #E2ECDF 50%, #EEF3EC 75%); background-size: 200% 100%;
        animation: fbShimmer 1.4s ease-in-out infinite;
      }
      .fb-skeleton span:nth-child(2) { width: 82%; } .fb-skeleton span:nth-child(3) { width: 60%; }
      .fb-error { border-color: #F0CFCF; background: #FFF6F5; }
      .fb-icon {
        width: 30px; height: 30px; flex-shrink: 0; border-radius: 50%; background: #A33A3A; color: #fff;
        display: inline-flex; align-items: center; justify-content: center; font-weight: 700; font-size: 16px;
      }
      .fb-error .fb-title { color: #7A2A2A; }
      .fb-actions { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 12px; }
      .fb-btn {
        padding: 10px 20px; border-radius: 999px; border: 1.5px solid #4B7A51; background: #4B7A51;
        color: #fff; font-size: 14.5px; font-weight: 700; font-family: inherit;
      }
      .fb-btn.ghost { background: transparent; color: #3B6340; }
      @keyframes fbSpin { to { transform: rotate(360deg); } }
      @keyframes fbShimmer { from { background-position: 200% 0; } to { background-position: -200% 0; } }
      @media (prefers-reduced-motion: reduce) { .fb-spinner, .fb-skeleton span { animation: none; } }
    `}</style>
  );
}
