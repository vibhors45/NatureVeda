import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabaseClient";
import { cacheLocation } from "../lib/location";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://127.0.0.1:8000";
const FRESH_MS = 15 * 60 * 1000; // only treat a session as a "new sign-in" if it just happened

// Mounted once in _app.js. When someone signs in or signs up:
//   1. asks the backend to send the NatureVeda welcome / sign-in email
//   2. asks (politely, once per sign-in) for location access so Nearby
//      Stores can find pharmacies around them.
export default function AuthEffects() {
  const [prompt, setPrompt] = useState(null); // null | {phase, msg}
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!supabase) return;

    async function maybePromptLocation() {
      if (typeof navigator === "undefined" || !navigator.geolocation) return;
      let state = "prompt";
      try {
        if (navigator.permissions?.query) {
          state = (await navigator.permissions.query({ name: "geolocation" })).state;
        }
      } catch (e) {}

      if (state === "denied") return; // blocked in browser settings, don't nag
      if (state === "granted") {
        navigator.geolocation.getCurrentPosition(
          (p) => cacheLocation(p.coords.latitude, p.coords.longitude),
          () => {},
          { timeout: 10000 }
        );
        return;
      }
      setPrompt({ phase: "ask" });
    }

    function handle(session) {
      const u = session?.user;
      if (!u || !session.access_token) return;

      const signedInAt = Date.parse(u.last_sign_in_at || "");
      if (!(Date.now() - signedInAt < FRESH_MS)) return; // an old, restored session

      const key = `nv_login_${u.id}_${u.last_sign_in_at}`;
      try {
        if (localStorage.getItem(key)) return; // already handled this sign-in
        localStorage.setItem(key, "1");
        for (let i = localStorage.length - 1; i >= 0; i--) {
          const k = localStorage.key(i);
          if (k && k.startsWith(`nv_login_${u.id}_`) && k !== key) localStorage.removeItem(k);
        }
      } catch (e) {}

      // Fire and forget: the email must never slow down or break sign-in.
      fetch(`${API_BASE}/api/auth/notify`, {
        method: "POST",
        headers: { Authorization: `Bearer ${session.access_token}` },
      }).catch(() => {});

      maybePromptLocation();
    }

    supabase.auth.getSession().then(({ data }) => handle(data?.session));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => handle(session));
    return () => data?.subscription?.unsubscribe?.();
  }, []);

  useEffect(() => {
    if (!prompt) return;
    function onKey(e) {
      if (e.key === "Escape") setPrompt(null);
    }
    document.addEventListener("keydown", onKey);
    dialogRef.current?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [prompt]);

  function allow() {
    setPrompt({ phase: "locating" });
    navigator.geolocation.getCurrentPosition(
      (p) => {
        cacheLocation(p.coords.latitude, p.coords.longitude);
        setPrompt({ phase: "done" });
      },
      (err) => {
        setPrompt({
          phase: "error",
          msg:
            err.code === err.PERMISSION_DENIED
              ? "Location is blocked for this site. You can turn it on in your browser's site settings, then use Nearby Stores any time."
              : "Couldn't get your location right now. You can try again from the Nearby Stores page.",
        });
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  }

  if (!prompt) return null;
  const close = () => setPrompt(null);

  return (
    <div style={s.backdrop} onClick={close}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="nv-loc-title"
        tabIndex={-1}
        style={s.card}
        onClick={(e) => e.stopPropagation()}
      >
        {(prompt.phase === "ask" || prompt.phase === "locating") && (
          <>
            <h2 id="nv-loc-title" style={s.title}>Find pharmacies and stores near you?</h2>
            <p style={s.text}>
              Allow location access and NatureVeda can show nearby pharmacies and Ayurvedic stores
              for the remedies you look up. Your location stays in this browser for 30 minutes and is
              only sent to OpenStreetMap's map service when you search for stores.
            </p>
            <div style={s.row}>
              <button style={s.primary} onClick={allow} disabled={prompt.phase === "locating"}>
                {prompt.phase === "locating" ? "Getting location..." : "Allow location"}
              </button>
              <button style={s.ghost} onClick={close}>Not now</button>
            </div>
          </>
        )}
        {prompt.phase === "done" && (
          <>
            <h2 id="nv-loc-title" style={s.title}>Location saved</h2>
            <p style={s.text}>You can search for nearby stores right away.</p>
            <div style={s.row}>
              <Link href="/nearby-stores?auto=1" style={s.primaryLink} onClick={close}>
                Find nearby stores
              </Link>
              <button style={s.ghost} onClick={close}>Close</button>
            </div>
          </>
        )}
        {prompt.phase === "error" && (
          <>
            <h2 id="nv-loc-title" style={s.title}>Location not available</h2>
            <p style={s.text}>{prompt.msg}</p>
            <div style={s.row}>
              <button style={s.ghost} onClick={close}>Close</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const s = {
  backdrop: {
    position: "fixed", inset: 0, zIndex: 100, background: "rgba(43,43,36,0.45)",
    display: "flex", alignItems: "center", justifyContent: "center", padding: 16,
  },
  card: {
    width: "100%", maxWidth: 440, background: "#fff", borderRadius: 18, padding: 24,
    fontFamily: "var(--font-sans)", boxShadow: "0 20px 50px rgba(0,0,0,0.25)", outline: "none",
    boxSizing: "border-box",
  },
  title: { fontFamily: "var(--font-serif)", fontSize: 21, margin: "0 0 10px", color: "#2B2B24" },
  text: { fontSize: 14.5, lineHeight: 1.6, color: "#55554A", margin: "0 0 18px" },
  row: { display: "flex", gap: 10, flexWrap: "wrap" },
  primary: {
    padding: "12px 20px", borderRadius: 10, border: "none", background: "#4B7A51",
    color: "#fff", fontSize: 15, cursor: "pointer",
  },
  primaryLink: {
    padding: "12px 20px", borderRadius: 10, background: "#4B7A51", color: "#fff",
    fontSize: 15, textDecoration: "none", display: "inline-block",
  },
  ghost: {
    padding: "12px 20px", borderRadius: 10, border: "1px solid #D5D2C6", background: "#fff",
    color: "#3D3D33", fontSize: 15, cursor: "pointer",
  },
};
