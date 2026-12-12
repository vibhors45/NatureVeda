import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import NavBar from "../components/NavBar";
import { supabase, updatePassword } from "../lib/supabaseClient";

// Landing page for the link in the password-reset email.
export default function ResetPassword() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setReady(Boolean(data?.session)));
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) setReady(true);
    });
    return () => data?.subscription?.unsubscribe?.();
  }, []);

  async function submit(e) {
    e.preventDefault();
    setError(null);
    if (password.length < 6) {
      setError("Use at least 6 characters.");
      return;
    }
    const { error } = await updatePassword(password);
    if (error) setError(error.message);
    else {
      setDone(true);
      setTimeout(() => router.push("/"), 1500);
    }
  }

  return (
    <div>
      <NavBar />
      <div style={{ maxWidth: 420, margin: "0 auto", padding: "60px 24px", fontFamily: "var(--font-sans)" }}>
        <h1 style={{ fontFamily: "var(--font-serif)", fontSize: 30, margin: "0 0 12px" }}>Set a new password</h1>
        {done ? (
          <p style={{ color: "#3B6340" }}>Password updated. Taking you to the home page...</p>
        ) : !ready ? (
          <p style={{ color: "#55554A", lineHeight: 1.6 }}>
            Open this page from the link in your password reset email. If the link has expired,
            request a new one from the sign-in page.
          </p>
        ) : (
          <form onSubmit={submit}>
            <input
              type="password"
              placeholder="New password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              style={{ width: "100%", boxSizing: "border-box", padding: 14, borderRadius: 10, border: "1px solid #D5D2C6", fontSize: 15, marginBottom: 12 }}
            />
            <button type="submit" style={{ padding: "12px 24px", borderRadius: 10, border: "none", background: "#4B7A51", color: "#fff", fontSize: 15, cursor: "pointer" }}>
              Update password
            </button>
            {error && <p style={{ color: "#A33A3A", fontSize: 14 }}>{error}</p>}
          </form>
        )}
      </div>
    </div>
  );
}
