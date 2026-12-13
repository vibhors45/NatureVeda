import { useEffect, useState } from "react";
import Link from "next/link";
import NavBar from "../components/NavBar";
import { supabase, isSupabaseConfigured, getCurrentUser } from "../lib/supabaseClient";
import { readCachedLocation, cacheLocation } from "../lib/location";

// Free, no-API-key alternative to Google Places: OpenStreetMap's public
// Overpass API. No billing account, no card, no key -- just open map data
// contributed by the OSM community. Coverage is real but naturally less
// complete than Google's commercial index, which is an honest trade-off
// for staying fully free.
// Several public Overpass servers: if one is busy or down, the next is tried.
const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
];
// Search near first; if nothing is mapped there, widen the search.
const RADII_METERS = [5000, 15000];
const SEARCH_RADIUS_METERS = RADII_METERS[0];

// nwr = nodes, ways AND relations. Many pharmacies are mapped as building
// outlines (ways), which a node-only query never returns.
function buildOverpassQuery(lat, lon, radius) {
  const around = `(around:${radius},${lat},${lon})`;
  return `
    [out:json][timeout:25];
    (
      nwr["amenity"="pharmacy"]${around};
      nwr["healthcare"="pharmacy"]${around};
      nwr["shop"="chemist"]${around};
      nwr["shop"="herbalist"]${around};
      nwr["healthcare"="alternative"]${around};
    );
    out tags center 80;
  `;
}

async function queryOverpass(query) {
  let lastError = null;
  for (const endpoint of OVERPASS_ENDPOINTS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        body: "data=" + encodeURIComponent(query),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`Overpass returned ${res.status}`);
      const data = await res.json();
      // A busy server can answer 200 with zero results plus a "runtime error"
      // remark. That is a failure, not "no stores nearby", so try the next one.
      if (data.remark && /runtime error|timed out|out of memory/i.test(data.remark)) {
        throw new Error("Overpass: " + data.remark);
      }
      return { data, host: new URL(endpoint).host };
    } catch (e) {
      clearTimeout(timer);
      lastError = e;
    }
  }
  throw lastError || new Error("All map servers failed");
}

// Second, independent free source (OpenStreetMap's Nominatim search) used
// when Overpass fails or finds nothing.
async function queryNominatim(lat, lon, radiusMeters) {
  const dLat = radiusMeters / 111000;
  const dLon = radiusMeters / (111000 * Math.cos((lat * Math.PI) / 180));
  const viewbox = `${lon - dLon},${lat + dLat},${lon + dLon},${lat - dLat}`;
  const terms = ["pharmacy", "chemist", "ayurvedic", "homeopathy"];
  const found = [];
  for (let i = 0; i < terms.length; i++) {
    if (i > 0) await new Promise((r) => setTimeout(r, 1100)); // Nominatim allows ~1 request/second
    try {
      const url =
        "https://nominatim.openstreetmap.org/search?format=jsonv2&limit=30&bounded=1" +
        `&viewbox=${viewbox}&q=${encodeURIComponent(terms[i])}`;
      const res = await fetch(url);
      if (!res.ok) continue;
      const rows = await res.json();
      for (const r of rows) {
        found.push({
          name: (r.name || (r.display_name || "").split(",")[0] || "").trim() || terms[i],
          category:
            terms[i] === "ayurvedic" ? "Herbal / Ayurvedic Store"
            : terms[i] === "homeopathy" ? "Alternative Medicine"
            : "Pharmacy",
          lat: parseFloat(r.lat),
          lon: parseFloat(r.lon),
        });
      }
    } catch (e) {}
  }
  return found;
}

// Haversine distance in km between two lat/lon points.
function distanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function categoryFor(tags) {
  if (tags.amenity === "pharmacy" || tags.healthcare === "pharmacy") {
    return "Pharmacy";
  }
  if (tags.shop === "herbalist") return "Herbal / Ayurvedic Store";
  if (tags.healthcare === "alternative") return "Alternative Medicine";
  return "Store";
}

export default function NearbyStores() {
  const [user, setUser] = useState(undefined); // undefined = checking, null = signed out
  const [status, setStatus] = useState("idle"); // idle | locating | searching | done | error
  const [errorMsg, setErrorMsg] = useState("");
  const [places, setPlaces] = useState([]);
  const [origin, setOrigin] = useState(null);
  const [debugInfo, setDebugInfo] = useState("");
  const [radiusKm, setRadiusKm] = useState(SEARCH_RADIUS_METERS / 1000);

  useEffect(() => {
    let unsub = null;
    getCurrentUser().then(setUser);
    if (supabase) {
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user || null);
      });
      unsub = data?.subscription;
    }
    return () => unsub?.unsubscribe?.();
  }, []);

  function toResults(items, latitude, longitude) {
    const seen = new Set();
    return items
      .filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lon))
      .map((p) => ({ ...p, distance: distanceKm(latitude, longitude, p.lat, p.lon) }))
      .filter((p) => {
        const key = `${p.name}|${p.lat.toFixed(4)}|${p.lon.toFixed(4)}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 20);
  }

  async function searchAt(latitude, longitude) {
    setStatus("searching");
    setOrigin({ lat: latitude, lng: longitude });
    let results = [];
    let usedRadius = RADII_METERS[0];
    let detail = "";
    let overpassFailed = false;

    for (const radius of RADII_METERS) {
      usedRadius = radius;
      try {
        const { data, host } = await queryOverpass(buildOverpassQuery(latitude, longitude, radius));
        const items = (data.elements || []).map((el) => {
          const tags = el.tags || {};
          const category = categoryFor(tags);
          return {
            name: tags.name || tags["name:en"] || `${category} (name not mapped)`,
            category,
            lat: el.lat ?? el.center?.lat,
            lon: el.lon ?? el.center?.lon,
          };
        });
        results = toResults(items, latitude, longitude);
        detail = `Searched ${radius / 1000} km via ${host}: ${items.length} map entries.`;
        if (results.length > 0) break;
      } catch (e) {
        overpassFailed = true;
        detail = `Primary map servers unavailable (${String(e.message || e).slice(0, 80)}).`;
        break;
      }
    }

    if (results.length === 0) {
      // Fall back to the second source before telling the user nothing exists.
      try {
        const items = await queryNominatim(latitude, longitude, RADII_METERS[RADII_METERS.length - 1]);
        results = toResults(items, latitude, longitude);
        usedRadius = RADII_METERS[RADII_METERS.length - 1];
        detail += ` Backup search found ${items.length} entries.`;
      } catch (e) {}
    }

    setRadiusKm(usedRadius / 1000);
    setDebugInfo(`${detail} Your position: ${latitude.toFixed(3)}, ${longitude.toFixed(3)}.`);

    if (results.length === 0 && overpassFailed) {
      setStatus("error");
      setErrorMsg(
        "The free map services are busy right now. Please try again in a minute, or use the Google Maps link below."
      );
      return;
    }
    setPlaces(results);
    setStatus("done");
  }

  function findNearby() {
    setErrorMsg("");
    setPlaces([]);

    // Reuse the location saved when the user allowed access after sign-in.
    const cached = readCachedLocation();
    if (cached) {
      searchAt(cached.lat, cached.lng);
      return;
    }

    if (!navigator.geolocation) {
      setStatus("error");
      setErrorMsg("Your browser doesn't support location access.");
      return;
    }

    setStatus("locating");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        cacheLocation(latitude, longitude);
        searchAt(latitude, longitude);
      },
      (geoError) => {
        setStatus("error");
        setErrorMsg(
          geoError.code === geoError.PERMISSION_DENIED
            ? "Location access was denied. Enable it in your browser settings to use this feature."
            : "Couldn't get your location. Please try again."
        );
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  }

  // Arriving from the "Find nearby stores" button after sign-in: search
  // straight away if we already have a saved location.
  useEffect(() => {
    if (
      user &&
      status === "idle" &&
      typeof window !== "undefined" &&
      window.location.search.includes("auto=1") &&
      readCachedLocation()
    ) {
      findNearby();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  return (
    <div>
      <NavBar />
      <div style={styles.page}>
        <p style={styles.eyebrow}>Find Real Stores</p>
        <h1 style={styles.h1}>Nearby Pharmacies &amp; Ayurvedic Stores</h1>

        {user === undefined && <p style={styles.subtext}>Checking sign-in status...</p>}

        {user === null && isSupabaseConfigured && (
          <div style={styles.gateBox}>
            <p style={styles.gateText}>
              Sign in to find pharmacies, Ayurvedic, and homeopathic stores
              near you.
            </p>
            <Link href="/signin" style={styles.gateLink}>
              Sign In to Continue
            </Link>
          </div>
        )}

        {user === null && !isSupabaseConfigured && (
          <div style={styles.gateBox}>
            <p style={styles.gateText}>
              Sign-in isn't fully set up yet in this environment, so this
              feature is shown unlocked for now.
            </p>
            <button onClick={findNearby} style={styles.primaryButton}>
              Find Nearby Stores
            </button>
          </div>
        )}

        {user && (
          <>
            <p style={styles.subtext}>
              We'll use your location to check OpenStreetMap's open, public
              map data for pharmacies and Ayurvedic/homeopathic stores near
              you.
            </p>
            <div style={styles.disclaimer}>
              These are commonly available nearby options based on open map
              data — not a confirmation that any specific product is
              currently in stock. Data quality depends on community mapping
              and may be incomplete in some areas.
            </div>

            <button
              onClick={findNearby}
              style={styles.primaryButton}
              disabled={status === "locating" || status === "searching"}
            >
              {status === "locating" && "Getting your location..."}
              {status === "searching" && "Searching nearby..."}
              {(status === "idle" || status === "done" || status === "error") &&
                "Find Nearby Stores"}
            </button>

            {status === "error" && <p style={styles.errorText}>{errorMsg}</p>}

            {status === "done" && places.length === 0 && (
              <p style={styles.subtext}>
                No pharmacies or Ayurvedic/homeopathic stores are mapped within {radiusKm} km of you on
                OpenStreetMap. Try the Google Maps search below, which has wider coverage.
              </p>
            )}

            {status === "done" && places.length > 0 && radiusKm > SEARCH_RADIUS_METERS / 1000 && (
              <p style={styles.subtext}>
                Nothing was mapped within {SEARCH_RADIUS_METERS / 1000} km, so the search was widened to {radiusKm} km.
              </p>
            )}

            {places.length > 0 && (
              <div style={styles.list}>
                {places.map((place, i) => (
                  <div key={i} className="nv-card" style={styles.placeCard}>
                    <div style={styles.placeHeader}>
                      <strong>{place.name}</strong>
                      <span style={styles.distanceTag}>
                        {place.distance.toFixed(1)} km
                      </span>
                    </div>
                    <span style={styles.categoryTag}>{place.category}</span>{" "}
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lon}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={styles.mapLink}
                    >
                      Open in Maps
                    </a>
                  </div>
                ))}
              </div>
            )}

            {(status === "done" || status === "error") && debugInfo && (
              <p style={{ ...styles.subtext, fontSize: 12.5, color: "#8A8A7C" }}>{debugInfo}</p>
            )}

            {(status === "done" || status === "error") && origin && (
              <p style={styles.subtext}>
                <a
                  href={`https://www.google.com/maps/search/pharmacy+ayurvedic+store/@${origin.lat},${origin.lng},14z`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={styles.mapLink}
                >
                  Search pharmacies and Ayurvedic stores on Google Maps
                </a>
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    maxWidth: 640,
    margin: "0 auto",
    padding: "60px 24px",
    fontFamily: "var(--font-sans)",
    color: "#2B2B24",
  },
  eyebrow: {
    textTransform: "uppercase",
    fontSize: 13,
    letterSpacing: 1,
    color: "#D97742",
    fontWeight: 600,
  },
  h1: { fontFamily: "var(--font-serif)", fontSize: 30, margin: "8px 0 16px 0" },
  subtext: { color: "#6B6B5E", fontSize: 14.5, lineHeight: 1.6, marginBottom: 16 },
  disclaimer: {
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#FCF7EE",
    border: "1px solid #F0C37A",
    color: "#946200",
    fontSize: 13,
    lineHeight: 1.5,
    marginBottom: 20,
  },
  gateBox: {
    padding: 24,
    borderRadius: 14,
    backgroundColor: "#F5F3EC",
    textAlign: "center",
  },
  gateText: { color: "#6B6B5E", fontSize: 14.5, marginBottom: 16 },
  gateLink: {
    display: "inline-block",
    padding: "12px 24px",
    borderRadius: 10,
    backgroundColor: "#4B7A51",
    color: "#fff",
    textDecoration: "none",
    fontSize: 14,
    fontWeight: 600,
  },
  primaryButton: {
    padding: "12px 24px",
    borderRadius: 10,
    border: "none",
    backgroundColor: "#4B7A51",
    color: "#fff",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
  },
  errorText: { color: "#A33A3A", fontSize: 13.5, marginTop: 12 },
  list: { marginTop: 20, display: "flex", flexDirection: "column", gap: 10 },
  mapLink: { color: "#3B6340", fontSize: 13.5, textDecoration: "underline" },
  placeCard: {
    border: "1px solid #EEEBE2",
    borderRadius: 12,
    padding: "12px 16px",
    backgroundColor: "#fff",
  },
  placeHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: 15,
  },
  distanceTag: {
    fontSize: 12,
    padding: "3px 10px",
    borderRadius: 999,
    backgroundColor: "#EEF3EC",
    color: "#4B7A51",
  },
  categoryTag: {
    display: "inline-block",
    marginTop: 6,
    fontSize: 12,
    color: "#8A8A7C",
  },
};
