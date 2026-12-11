// Supabase client setup -- shared across the web app.
// Requires NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
// in a .env.local file (free, self-generated from your Supabase project dashboard).

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

// Only create a real client if both env vars are actually set. Without this
// guard, createClient() throws immediately at import time whenever the
// .env.local values are missing/placeholder, which crashes every page that
// imports this file (500 error) instead of just disabling auth gracefully.
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

const NOT_CONFIGURED_ERROR = {
  data: null,
  error: {
    message:
      "Sign-in isn't configured yet. Add your Supabase URL and anon key to .env.local (see docs/SETUP.md).",
  },
};

// --- Auth helper functions covering Google, email, and phone sign-in ---

// Where Supabase sends people back to after Google sign-in or clicking an
// email link. Uses the current site (so it works on Vercel and localhost);
// this address must also be allowed under Supabase -> Authentication ->
// URL Configuration -> Redirect URLs.
function siteOrigin() {
  return typeof window !== "undefined" ? window.location.origin : undefined;
}

export async function signInWithGoogle() {
  if (!supabase) return NOT_CONFIGURED_ERROR;
  return supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: siteOrigin() },
  });
}

export async function sendPasswordReset(email) {
  if (!supabase) return NOT_CONFIGURED_ERROR;
  return supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteOrigin()}/reset-password`,
  });
}

export async function updatePassword(newPassword) {
  if (!supabase) return NOT_CONFIGURED_ERROR;
  return supabase.auth.updateUser({ password: newPassword });
}

export async function signUpWithEmail(email, password) {
  if (!supabase) return NOT_CONFIGURED_ERROR;
  return supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: siteOrigin() },
  });
}

export async function signInWithEmail(email, password) {
  if (!supabase) return NOT_CONFIGURED_ERROR;
  return supabase.auth.signInWithPassword({ email, password });
}

// Phone auth: step 1, send OTP
export async function signInWithPhone(phone) {
  if (!supabase) return NOT_CONFIGURED_ERROR;
  return supabase.auth.signInWithOtp({ phone });
}

// Phone auth: step 2, verify the OTP code the user received via SMS
export async function verifyPhoneOtp(phone, token) {
  if (!supabase) return NOT_CONFIGURED_ERROR;
  return supabase.auth.verifyOtp({ phone, token, type: "sms" });
}

export async function signOut() {
  if (!supabase) return NOT_CONFIGURED_ERROR;
  return supabase.auth.signOut();
}

// Returns the current signed-in user, or null if not signed in / auth not
// configured. Used to gate features (like Nearby Stores) behind sign-in.
export async function getCurrentUser() {
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data?.user || null;
}

// Saves one row of activity history (plant scan, symptom check, report
// scan, or dosha assessment result) for the signed-in user. Silently does
// nothing if no one is signed in or Supabase isn't configured -- saving
// history should never block or break the actual feature it's attached
// to, so callers can fire-and-forget this without extra guards.
export async function saveHistory(featureType, summary, data) {
  if (!supabase) return { data: null, error: null };
  const user = await getCurrentUser();
  if (!user) return { data: null, error: null };

  return supabase.from("user_history").insert({
    user_id: user.id,
    feature_type: featureType,
    summary,
    data,
  });
}

// Fetches the signed-in user's recent activity history, most recent
// first. Returns an empty array (not an error) if not signed in.
export async function getHistory(limit = 20) {
  if (!supabase) return [];
  const user = await getCurrentUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("user_history")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Failed to fetch history:", error.message);
    return [];
  }
  return data || [];
}
