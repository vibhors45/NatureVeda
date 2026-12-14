import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import NavBar from "../components/NavBar";
import {
  signInWithGoogle,
  signInWithEmail,
  signUpWithEmail,
  signInWithPhone,
  verifyPhoneOtp,
  sendPasswordReset,
  isSupabaseConfigured,
} from "../lib/supabaseClient";

// Simple sign-in page supporting three methods, matching the
// "Google, email, phone number" sign-in requirement.
export default function SignIn() {
  const [method, setMethod] = useState("email"); // "email" | "phone"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [countryCode, setCountryCode] = useState("91");
  const [phoneDigits, setPhoneDigits] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [cooldown, setCooldown] = useState(0); // seconds until "Resend code" works
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState(null);
  const [info, setInfo] = useState(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function handleEmailSubmit(e) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    const { data, error } = isSignUp
      ? await signUpWithEmail(email, password)
      : await signInWithEmail(email, password);
    setBusy(false);
    if (error) {
      setError(error.message);
      return;
    }
    if (isSignUp && !data?.session) {
      // Email confirmation is on: the account exists but must be confirmed first.
      setInfo(
        "Account created. We sent a confirmation link to " + email +
          ". Open it to finish signing up (check your spam folder if you don't see it)."
      );
      return;
    }
    router.push("/");
  }

  async function handleForgotPassword() {
    setError(null);
    setInfo(null);
    if (!email) {
      setError("Type your email above first, then tap Forgot password.");
      return;
    }
    const { error } = await sendPasswordReset(email);
    if (error) setError(error.message);
    else setInfo("If an account exists for " + email + ", a password reset link is on its way.");
  }

  // Count down the resend timer.
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  // Full international number, e.g. "+919876543210", or null if it doesn't look valid.
  function fullPhone() {
    const digits = phoneDigits.replace(/\D/g, "").replace(/^0+/, "");
    if (countryCode === "91") return /^[6-9]\d{9}$/.test(digits) ? `+91${digits}` : null;
    return digits.length >= 6 && digits.length <= 14 ? `+${countryCode}${digits}` : null;
  }

  function maskedPhone() {
    const p = fullPhone() || "";
    return p ? `${p.slice(0, p.length - 4).replace(/\d(?=\d*$)/g, (d, i) => (i > 3 ? "•" : d))}${p.slice(-4)}` : "";
  }

  // Turns provider errors (Supabase / Twilio) into plain language. Visitors
  // never see account or configuration details, only what they can act on.
  function friendlyPhoneError(message, step) {
    const m = String(message || "");
    if (/unsupported phone provider|phone.*not enabled|provider is not enabled|sms provider/i.test(m))
      return "Phone sign-in isn't switched on for this site yet. Please use Google or email for now.";
    if (/20003|authenticat|invalid username|auth token|credentials/i.test(m))
      return "Text-message sign-in is temporarily unavailable. Please use Google or email for now.";
    if (/21408|geo|permission to send|not enabled for the region|region/i.test(m))
      return "Text messages can't be sent to this country yet. Please use Google or email.";
    if (/rate limit|too many|security purposes|after \d+ seconds/i.test(m))
      return "Too many attempts. Please wait a minute and try again.";
    if (/unverified|trial|21608|21211|not a valid phone|invalid.*phone/i.test(m))
      return "This number can't receive a code right now. If the SMS service is in trial mode it only sends to verified numbers.";
    if (step === "verify" && /invalid|expired|token/i.test(m))
      return "That code is incorrect or has expired. Check it, or request a new code.";
    if (step === "send" && /error sending|sms|otp|provider/i.test(m))
      return "We couldn't send the code right now. Please try again in a moment, or use Google or email.";
    return m || "Something went wrong. Please try again.";
  }

  async function sendCode() {
    const phone = fullPhone();
    if (!phone) {
      setError(
        countryCode === "91"
          ? "Enter a valid 10-digit mobile number (it starts with 6, 7, 8 or 9)."
          : "Enter a valid phone number."
      );
      return false;
    }
    setBusy(true);
    const { error } = await signInWithPhone(phone);
    setBusy(false);
    if (error) {
      setError(friendlyPhoneError(error.message, "send"));
      return false;
    }
    setOtpSent(true);
    setOtp("");
    setCooldown(30);
    return true;
  }

  async function handlePhoneSubmit(e) {
    e.preventDefault();
    setError(null);
    setInfo(null);

    if (!otpSent) {
      const ok = await sendCode();
      if (ok) setInfo("We sent a 6-digit code to " + maskedPhone() + ".");
      return;
    }

    if (otp.replace(/\D/g, "").length < 6) {
      setError("Enter the 6-digit code from the text message.");
      return;
    }
    setBusy(true);
    const { error } = await verifyPhoneOtp(fullPhone(), otp.replace(/\D/g, ""));
    setBusy(false);
    if (error) {
      setError(friendlyPhoneError(error.message, "verify"));
      return;
    }
    router.push("/");
  }

  async function resendCode() {
    setError(null);
    setInfo(null);
    const ok = await sendCode();
    if (ok) setInfo("A new code was sent to " + maskedPhone() + ".");
  }

  function changeNumber() {
    setOtpSent(false);
    setOtp("");
    setError(null);
    setInfo(null);
    setCooldown(0);
  }

  return (
    <div>
      <NavBar />
      <div style={pageStyles.outer}>
        <div className="signin-card" style={pageStyles.glassCard}>
          <p style={pageStyles.eyebrow}>Welcome Back</p>
          <h1 style={pageStyles.title}>Sign In</h1>
          <p style={pageStyles.subtext}>
            Continue your NatureVeda wellness journey.
          </p>

          {!isSupabaseConfigured && (
            <div style={pageStyles.noticeBox}>
              Sign-in isn't fully set up yet — add your Supabase keys to{" "}
              <code>.env.local</code> to enable this.
            </div>
          )}

          <button onClick={signInWithGoogle} style={pageStyles.googleButton}>
            <span style={pageStyles.googleIcon}>G</span>
            Continue with Google
          </button>

          <div style={pageStyles.divider}>
            <span style={pageStyles.dividerLine} />
            <span style={pageStyles.dividerText}>or</span>
            <span style={pageStyles.dividerLine} />
          </div>

          <div style={pageStyles.methodToggle}>
            <button
              onClick={() => { setMethod("email"); setError(null); setInfo(null); }}
              aria-pressed={method === "email"}
              style={{
                ...pageStyles.methodButton,
                ...(method === "email" ? pageStyles.methodButtonActive : {}),
              }}
            >
              Email
            </button>
            <button
              onClick={() => { setMethod("phone"); setError(null); setInfo(null); }}
              aria-pressed={method === "phone"}
              style={{
                ...pageStyles.methodButton,
                ...(method === "phone" ? pageStyles.methodButtonActive : {}),
              }}
            >
              Phone
            </button>
          </div>

          {method === "email" && (
            <form onSubmit={handleEmailSubmit}>
              <input
                type="email"
                autoComplete="email"
                aria-label="Email address"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={pageStyles.input}
              />
              <input
                type="password"
                autoComplete={isSignUp ? "new-password" : "current-password"}
                aria-label="Password"
                required
                minLength={6}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={pageStyles.input}
              />
              <button type="submit" style={pageStyles.primaryButton} disabled={busy}>
                {busy ? "Please wait..." : isSignUp ? "Sign Up" : "Sign In"}
              </button>
              {!isSignUp && (
                <p onClick={handleForgotPassword} style={pageStyles.switchText}>
                  Forgot password?
                </p>
              )}
              <p
                onClick={() => setIsSignUp(!isSignUp)}
                style={pageStyles.switchText}
              >
                {isSignUp
                  ? "Already have an account? Sign in"
                  : "Don't have an account? Sign up"}
              </p>
            </form>
          )}

          {method === "phone" && (
            <form onSubmit={handlePhoneSubmit}>
              {!otpSent ? (
                <>
                  <div style={pageStyles.phoneRow}>
                    <select
                      aria-label="Country code"
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      style={pageStyles.countrySelect}
                    >
                      <option value="91">+91 IN</option>
                      <option value="1">+1 US/CA</option>
                      <option value="44">+44 UK</option>
                      <option value="61">+61 AU</option>
                      <option value="971">+971 AE</option>
                      <option value="65">+65 SG</option>
                      <option value="977">+977 NP</option>
                      <option value="880">+880 BD</option>
                      <option value="94">+94 LK</option>
                    </select>
                    <input
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      aria-label="Mobile number"
                      placeholder={countryCode === "91" ? "98765 43210" : "Phone number"}
                      value={phoneDigits}
                      onChange={(e) => setPhoneDigits(e.target.value.replace(/[^\d\s]/g, ""))}
                      style={{ ...pageStyles.input, marginBottom: 0, flex: 1, minWidth: 0 }}
                    />
                  </div>
                  <p style={pageStyles.hint}>We'll text you a one-time code. Standard message rates may apply.</p>
                  {PHONE_DEMO_HINT && <p style={pageStyles.demoHint}>{PHONE_DEMO_HINT}</p>}
                  <button type="submit" style={pageStyles.primaryButton} disabled={busy}>
                    {busy ? "Sending..." : "Send code"}
                  </button>
                </>
              ) : (
                <>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    aria-label="6-digit code"
                    placeholder="6-digit code"
                    maxLength={8}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                    style={{ ...pageStyles.input, textAlign: "center", letterSpacing: 6, fontSize: 20 }}
                    autoFocus
                  />
                  <button type="submit" style={pageStyles.primaryButton} disabled={busy}>
                    {busy ? "Checking..." : "Verify and sign in"}
                  </button>
                  <div style={pageStyles.otpLinks}>
                    <button type="button" onClick={changeNumber} style={pageStyles.linkButton}>
                      Change number
                    </button>
                    <button
                      type="button"
                      onClick={resendCode}
                      disabled={cooldown > 0 || busy}
                      style={pageStyles.linkButton}
                    >
                      {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
                    </button>
                  </div>
                </>
              )}
            </form>
          )}

          {error && <p style={pageStyles.errorText}>{error}</p>}
          {info && <p style={pageStyles.infoText}>{info}</p>}

          <p style={pageStyles.footerNote}>
            Signing in lets NatureVeda save your plant scans, symptom
            checks, and report history so you can revisit them anytime —
            you can still use every feature without an account.
          </p>
        </div>
      </div>

      <style jsx>{`
        @media (max-width: 420px) {
          .signin-card {
            padding: 28px 20px !important;
            border-radius: 16px !important;
          }
        }
      `}</style>
    </div>
  );
}

// Optional note shown on the phone tab, e.g. for a live demo. Set
// NEXT_PUBLIC_PHONE_DEMO_HINT in Vercel (for example "Demo: +91 98765 43210, code 123456")
// and remove it afterwards. Nothing shows when it isn't set.
const PHONE_DEMO_HINT = process.env.NEXT_PUBLIC_PHONE_DEMO_HINT || "";

const pageStyles = {
  phoneRow: { display: "flex", gap: 8, alignItems: "stretch" },
  countrySelect: {
    padding: "12px 8px", borderRadius: 10, border: "1px solid #E4E0D5", fontSize: 14,
    backgroundColor: "#fff", color: "#2B2B24", boxSizing: "border-box", flexShrink: 0,
  },
  demoHint: { fontSize: 13, color: "#2F6B3A", background: "#E3F3DC", border: "1px solid rgba(109,190,91,.5)", borderRadius: 10, padding: "8px 12px", margin: "6px 0 10px", lineHeight: 1.5 },
  hint: { fontSize: 12.5, color: "#8A8A7C", margin: "8px 2px 6px", lineHeight: 1.5 },
  otpLinks: { display: "flex", justifyContent: "space-between", gap: 8, marginTop: 14 },
  linkButton: {
    background: "none", border: "none", padding: "6px 2px", color: "#4B7A51", fontSize: 13,
    cursor: "pointer", textDecoration: "underline", textUnderlineOffset: 3,
  },
  infoText: {
    marginTop: 14, padding: "10px 12px", borderRadius: 8, background: "#EEF3EC",
    color: "#3B6340", fontSize: 14, lineHeight: 1.5,
  },
  outer: {
    padding: "60px 24px",
    minHeight: "70vh",
    background:
      "linear-gradient(135deg, #E8E2D0 0%, #D9E3D3 45%, #F0DCC0 100%)",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",
    fontFamily: "var(--font-sans)",
  },
  glassCard: {
    maxWidth: 400,
    width: "100%",
    padding: "40px 32px",
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.7)",
    backdropFilter: "blur(14px)",
    WebkitBackdropFilter: "blur(14px)",
    border: "1px solid rgba(255, 255, 255, 0.6)",
    boxShadow: "0 8px 32px rgba(75, 122, 81, 0.12)",
    boxSizing: "border-box",
  },
  eyebrow: {
    textTransform: "uppercase",
    fontSize: 12,
    letterSpacing: 1,
    color: "#4B7A51",
    fontWeight: 600,
    margin: 0,
  },
  title: {
    fontFamily: "var(--font-serif)",
    fontSize: 30,
    margin: "6px 0 4px 0",
    color: "#2B2B24",
  },
  subtext: { color: "#6B6B5E", fontSize: 14, marginBottom: 24 },
  noticeBox: {
    padding: 12,
    marginBottom: 16,
    borderRadius: 10,
    backgroundColor: "#FCF7EE",
    border: "1px solid #F0C37A",
    color: "#946200",
    fontSize: 13,
    lineHeight: 1.5,
  },
  googleButton: {
    width: "100%",
    padding: "12px 16px",
    marginBottom: 20,
    borderRadius: 10,
    border: "1px solid #E4E0D5",
    backgroundColor: "#FFFFFF",
    color: "#2B2B24",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    boxSizing: "border-box",
  },
  googleIcon: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: 18,
    height: 18,
    borderRadius: "50%",
    backgroundColor: "#4B7A51",
    color: "#fff",
    fontSize: 11,
    fontWeight: 700,
  },
  divider: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    marginBottom: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#E4E0D5",
  },
  dividerText: { fontSize: 12, color: "#8A8A7C" },
  methodToggle: {
    display: "flex",
    gap: 8,
    marginBottom: 18,
    backgroundColor: "#F5F3EC",
    borderRadius: 10,
    padding: 4,
  },
  methodButton: {
    flex: 1,
    padding: "9px 0",
    borderRadius: 8,
    border: "none",
    backgroundColor: "transparent",
    color: "#6B6B5E",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
  },
  methodButtonActive: {
    backgroundColor: "#FFFFFF",
    color: "#2B2B24",
    boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
  },
  input: {
    width: "100%",
    padding: "12px 14px",
    marginBottom: 10,
    borderRadius: 10,
    border: "1px solid #E4E0D5",
    fontSize: 14,
    boxSizing: "border-box",
  },
  primaryButton: {
    width: "100%",
    padding: "12px 0",
    marginTop: 4,
    borderRadius: 10,
    border: "none",
    backgroundColor: "#4B7A51",
    color: "#fff",
    fontSize: 15,
    fontWeight: 600,
    cursor: "pointer",
    boxSizing: "border-box",
  },
  switchText: {
    cursor: "pointer",
    marginTop: 14,
    fontSize: 13,
    color: "#4B7A51",
    textAlign: "center",
  },
  errorText: {
    color: "#A33A3A",
    fontSize: 13,
    marginTop: 12,
    textAlign: "center",
  },
  footerNote: {
    marginTop: 20,
    paddingTop: 16,
    borderTop: "1px solid #E4E0D5",
    fontSize: 12.5,
    color: "#8A8A7C",
    lineHeight: 1.5,
    textAlign: "center",
  },
};