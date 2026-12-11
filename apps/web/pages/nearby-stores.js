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
const OVERPASS_ENDPOINT = "https://overpass-api.de/api/interpreter";
const SEARCH_RADIUS_METERS = 5000;

function buildOverpassQuery(lat, lon) {
  return `
    [out:json][timeout:25];
    (
      node["amenity"="pharmacy"](around:${SEARCH_RADIUS_METERS},${lat},${lon});
      node["healthcare"="pharmacy"](around:${SEARCH_RADIUS_METERS},${lat},${lon});
      node["shop"="herbalist"](around:${SEARCH_RADIUS_METERS},${lat},${lon});
      node["healthcare"="alternative"](around:${SEARCH_RADIUS_METERS},${lat},${lon});
    );
    out center;
  `;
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

  async function searchAt(latitude, longitude) {
    setStatus("searching");
    try {
      const res = await fetch(OVERPASS_ENDPOINT, {
        method: "POST",
        body: "data=" + encodeURIComponent(buildOverpassQuery(latitude, longitude)),
      });
      if (!res.ok) throw new Error(`Overpass returned ${res.status}`);
      const data = await res.json();

      const results = (data.elements || [])
        .filter((el) => el.tags?.name)
        .map((el) => ({
          name: el.tags.name,
          category: categoryFor(el.tags),
          distance: distanceKm(latitude, longitude, el.lat, el.lon),
          lat: el.lat,
          lon: el.lon,
        }))
        .sort((a, b) => a.distance - b.distance)
        .slice(0, 20);

      setPlaces(results);
      setStatus("done");
    } catch (e) {
      setStatus("error");
      setErrorMsg("Couldn't reach the map data service right now. Please try again in a moment.");
    }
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
                No pharmacies or Ayurvedic/homeopathic stores found within{" "}
                {SEARCH_RADIUS_METERS / 1000}km on OpenStreetMap's data for
                this area.
              </p>
            )}

            {places.length > 0 && (
              <div style={styles.list}>
                {places.map((place, i) => (
                  <div key={i} style={styles.placeCard}>
                    <div style={styles.placeHeader}>
                      <strong>{place.name}</strong>
                      <span style={styles.distanceTag}>
                        {place.distance.toFixed(1)} km
                      </span>
                    </div>
                    <span style={styles.categoryTag}>{place.category}</span>
                  </div>
                ))}
              </div>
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
    fontFamily: "sans-serif",
    color: "#2B2B24",
  },
  eyebrow: {
    textTransform: "uppercase",
    fontSize: 13,
    letterSpacing: 1,
    color: "#D97742",
    fontWeight: 600,
  },
  h1: { fontFamily: "Georgia, serif", fontSize: 30, margin: "8px 0 16px 0" },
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
