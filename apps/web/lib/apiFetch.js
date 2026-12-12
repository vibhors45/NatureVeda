// Fetch wrapper for talking to the NatureVeda backend.
// - gives slow servers real time (free hosting can need ~1 minute to wake up)
// - turns every failure into an ApiError with a `kind`, so pages can show a
//   helpful message instead of raw technical text.

export class ApiError extends Error {
  constructor(kind, message, status) {
    super(message || kind);
    this.kind = kind; // "timeout" | "network" | "rate" | "toolarge" | "server" | "client"
    this.status = status;
  }
}

export async function apiFetch(url, options = {}, { timeoutMs = 75000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let res;
  try {
    res = await fetch(url, { ...options, signal: controller.signal });
  } catch (e) {
    clearTimeout(timer);
    if (e && e.name === "AbortError") throw new ApiError("timeout");
    throw new ApiError("network");
  }
  clearTimeout(timer);

  if (!res.ok) {
    let detail = "";
    try {
      const body = await res.json();
      const d = body.detail ?? body.error ?? body.message ?? "";
      detail = typeof d === "string" ? d : ""; // validation errors come back as lists; skip those
    } catch (e) {
      // not JSON (for example an HTML error page): ignore
    }
    const kind =
      res.status === 429 ? "rate" : res.status === 413 ? "toolarge" : res.status >= 500 ? "server" : "client";
    throw new ApiError(kind, detail, res.status);
  }
  return res;
}
