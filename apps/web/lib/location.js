// Remembers the user's coordinates in this browser for a short time so
// Nearby Stores doesn't have to ask again right after sign-in.
const KEY = "nv_location";
const MAX_AGE_MS = 30 * 60 * 1000;

export function readCachedLocation() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    if (v && typeof v.lat === "number" && typeof v.lng === "number" && Date.now() - v.ts < MAX_AGE_MS) {
      return v;
    }
  } catch (e) {}
  return null;
}

export function cacheLocation(lat, lng) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ lat, lng, ts: Date.now() }));
  } catch (e) {}
}
