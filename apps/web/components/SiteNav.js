import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { supabase } from "../lib/supabaseClient";

// Every feature lives as a section on the homepage. These ids must match
// the `id` of each section in pages/index.js.
export const FEATURES = [
  { id: "plant-scanner", label: "Plant Scanner" },
  { id: "symptom-checker", label: "Symptom Checker" },
  { id: "report-scanner", label: "Report Scanner" },
  { id: "dosha-assessment", label: "Dosha Assessment" },
  { id: "explore-plants", label: "Explore Plants" },
  { id: "yoga", label: "Yoga" },
  { id: "therapies", label: "Therapies" },
  { id: "homeopathy", label: "Homeopathy" },
  { id: "nearby-stores", label: "Nearby Stores" },
  { id: "dashboard", label: "Dashboard & My Garden" },
];

export default function SiteNav() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const acctRef = useRef(null);
  const [acctOpen, setAcctOpen] = useState(false);
  const [user, setUser] = useState(null);
  const router = useRouter();

  // Keep the navbar in step with sign-in state.
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setUser(data?.session?.user || null));
    const { data } = supabase.auth.onAuthStateChange((_e, session) => setUser(session?.user || null));
    return () => data?.subscription?.unsubscribe?.();
  }, []);

  const meta = user?.user_metadata || {};
  // Name from Google, else the start of the email, else the last digits of
  // a phone number (phone sign-in has no name or email).
  const phoneTail = user?.phone ? String(user.phone).replace(/\D/g, "").slice(-4) : "";
  const displayName = user
    ? String(
        meta.full_name || meta.name || (user.email || "").split("@")[0] ||
          (phoneTail ? `••${phoneTail}` : "friend")
      ).split(" ")[0]
    : "";

  async function logout() {
    closeAll();
    if (supabase) await supabase.auth.signOut();
    setUser(null);
    router.push("/");
  }

  // Close the desktop dropdown on outside click or Escape.
  useEffect(() => {
    function onDown(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
      if (acctRef.current && !acctRef.current.contains(e.target)) setAcctOpen(false);
    }
    function onKey(e) {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setAcctOpen(false);
        setMobileOpen(false);
      }
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  function closeAll() {
    setAcctOpen(false);
    setMenuOpen(false);
    setMobileOpen(false);
  }

  return (
    <nav className="nv-nav">
      <div className="nv-row">
        <Link href="/" className="nv-logo" onClick={closeAll}>
          <img
            src="/logo.png"
            alt=""
            width="36"
            height="36"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
          <span>NatureVeda</span>
        </Link>

        <div className="nv-desktop">
          <Link href="/" className="nv-link" onClick={closeAll}>
            Home
          </Link>

          <div className="nv-dropdown" ref={menuRef}>
            <button
              className="nv-link nv-trigger"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-haspopup="true"
            >
              Features
              <svg width="10" height="6" viewBox="0 0 10 6" aria-hidden="true"
                style={{ marginLeft: 6, transform: menuOpen ? "rotate(180deg)" : "none", transition: "transform .15s" }}>
                <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            {menuOpen && (
              <div className="nv-panel" role="menu">
                {FEATURES.map((f) => (
                  <Link key={f.id} href={`/#${f.id}`} className="nv-item" role="menuitem" onClick={closeAll}>
                    {f.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link href="/dashboard" className="nv-link" onClick={closeAll}>
            Dashboard
          </Link>
          <Link href="/#contact" className="nv-link" onClick={closeAll}>
            Contact
          </Link>
          {user ? (
            <div className="nv-dropdown" ref={acctRef}>
              <button
                className="nv-signin nv-welcome"
                onClick={() => setAcctOpen((v) => !v)}
                aria-expanded={acctOpen}
                aria-haspopup="true"
              >
                <span className="nv-welcome-text">Welcome, {displayName}</span>
                <svg width="10" height="6" viewBox="0 0 10 6" aria-hidden="true" style={{ marginLeft: 8 }}>
                  <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              {acctOpen && (
                <div className="nv-panel nv-panel-right" role="menu">
                  <Link href="/dashboard" className="nv-item" role="menuitem" onClick={closeAll}>My history</Link>
                  <Link href="/my-garden" className="nv-item" role="menuitem" onClick={closeAll}>My Garden</Link>
                  <button className="nv-item nv-itembtn" role="menuitem" onClick={logout}>Log out</button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/signin" className="nv-signin" onClick={closeAll}>
              Sign In
            </Link>
          )}
        </div>

        <button
          className="nv-burger"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
        >
          <span className={mobileOpen ? "x1" : ""} />
          <span className={mobileOpen ? "x2" : ""} />
          <span className={mobileOpen ? "x3" : ""} />
        </button>
      </div>

      {mobileOpen && (
        <div className="nv-mobile">
          <p className="nv-mobile-head">Features</p>
          {FEATURES.map((f) => (
            <Link key={f.id} href={`/#${f.id}`} className="nv-mobile-link" onClick={closeAll}>
              {f.label}
            </Link>
          ))}
          <div className="nv-mobile-foot">
            <Link href="/dashboard" className="nv-mobile-link" onClick={closeAll}>Dashboard</Link>
            <Link href="/#contact" className="nv-mobile-link" onClick={closeAll}>Contact</Link>
            {user ? (
              <>
                <p className="nv-mobile-head">Welcome, {displayName}</p>
                <button className="nv-mobile-signin" onClick={logout}>Log out</button>
              </>
            ) : (
              <Link href="/signin" className="nv-mobile-signin" onClick={closeAll}>Sign In</Link>
            )}
          </div>
        </div>
      )}

      <style jsx global>{`
        @media (prefers-reduced-motion: no-preference) {
          html { scroll-behavior: smooth; }
        }
        .nv-nav {
          position: sticky; top: 0; z-index: 50;
          background: rgba(255, 255, 255, 0.86);
          -webkit-backdrop-filter: saturate(160%) blur(12px); backdrop-filter: saturate(160%) blur(12px);
          border-bottom: 1px solid rgba(230, 226, 212, 0.9);
          font-family: var(--font-sans);
        }
        .nv-nav::after { content: ""; position: absolute; left: 0; right: 0; bottom: -1px; height: 2px; background: linear-gradient(90deg, transparent, #6DBE5B 25%, #D9A441 60%, transparent); opacity: .7; }
        .nv-row {
          display: flex; align-items: center; justify-content: space-between;
          gap: 16px; padding: 10px 24px; max-width: 1200px; margin: 0 auto;
        }
        .nv-logo {
          display: flex; align-items: center; gap: 8px; text-decoration: none;
          font-family: var(--font-serif); font-size: 21px; font-weight: 700; color: #1F3D2A;
          white-space: nowrap;
        }
        .nv-desktop { display: flex; align-items: center; gap: 8px; }
        .nv-link {
          color: #3B6340; text-decoration: none; font-size: 14.5px;
          padding: 8px 12px; border-radius: 999px; background: none; border: none;
          cursor: pointer; font-family: inherit; display: inline-flex; align-items: center;
        }
        .nv-link:hover, .nv-trigger[aria-expanded="true"] { background: var(--green-mint); }
        .nv-link:focus-visible, .nv-item:focus-visible, .nv-signin:focus-visible,
        .nv-burger:focus-visible, .nv-mobile-link:focus-visible {
          outline: 2px solid #4B7A51; outline-offset: 2px;
        }
        .nv-dropdown { position: relative; }
        .nv-panel {
          position: absolute; top: calc(100% + 8px); left: 0; min-width: 240px;
          background: #fff; border: 1px solid #E4E0D5; border-radius: 12px;
          box-shadow: 0 12px 32px rgba(43, 43, 36, 0.12); padding: 6px;
          display: flex; flex-direction: column;
        }
        .nv-item {
          padding: 10px 12px; border-radius: 8px; color: #2B2B24;
          text-decoration: none; font-size: 14.5px;
        }
        .nv-item:hover { background: var(--green-mint); color: #2F5D3A; }
        .nv-signin {
          margin-left: 6px; padding: 8px 18px; border-radius: 999px;
          background: linear-gradient(135deg, #3A8244, #2F5D3A); color: #fff; text-decoration: none; font-size: 14.5px;
        }
        .nv-signin:hover { filter: brightness(1.05); }
        .nv-welcome { border: none; cursor: pointer; font-family: inherit; display: inline-flex; align-items: center; margin-left: 6px; }
        .nv-welcome-text { max-width: 150px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .nv-panel-right { left: auto; right: 0; min-width: 190px; }
        .nv-itembtn { background: none; border: none; text-align: left; cursor: pointer; font-family: inherit; width: 100%; color: #A33A3A; }
        .nv-itembtn:hover { background: #FDECEC; color: #A33A3A; }

        .nv-burger {
          display: none; flex-direction: column; justify-content: center; gap: 5px;
          width: 40px; height: 40px; padding: 8px; background: none; border: none; cursor: pointer;
        }
        .nv-burger span {
          display: block; height: 2px; background: #2B2B24; border-radius: 2px;
          transition: transform .2s, opacity .2s;
        }
        .nv-burger .x1 { transform: translateY(7px) rotate(45deg); }
        .nv-burger .x2 { opacity: 0; }
        .nv-burger .x3 { transform: translateY(-7px) rotate(-45deg); }

        .nv-mobile {
          border-top: 1px solid #EEEBE2; background: #fff; padding: 8px 12px 16px;
          max-height: calc(100vh - 64px); overflow-y: auto;
        }
        .nv-mobile-head { margin: 8px 12px 4px; font-size: 13px; color: #8A8A7C; }
        .nv-mobile-link {
          display: block; padding: 12px; color: #2B2B24; text-decoration: none;
          font-size: 15.5px; border-radius: 8px;
        }
        .nv-mobile-link:active { background: #EEF3EC; }
        .nv-mobile-foot { border-top: 1px solid #F0EEE6; margin-top: 8px; padding-top: 8px; }
        .nv-mobile-signin {
          display: block; margin: 8px 12px 0; padding: 12px; text-align: center; width: calc(100% - 24px);
          background: #4B7A51; color: #fff; text-decoration: none; border-radius: 10px; border: none;
          font-size: 15.5px; font-family: inherit; cursor: pointer; box-sizing: border-box;
        }

        @media (max-width: 760px) {
          .nv-desktop { display: none; }
          .nv-burger { display: flex; }
          .nv-row { padding: 8px 16px; }
        }
        @media (min-width: 761px) {
          .nv-mobile { display: none; }
        }
      `}</style>
    </nav>
  );
}
