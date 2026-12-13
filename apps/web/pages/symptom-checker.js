import { useState } from "react";
import Link from "next/link";
import NavBar from "../components/NavBar";
import PlantImage from "../components/PlantImage";
import { LoadingPanel, ErrorPanel } from "../components/Feedback";
import { apiFetch } from "../lib/apiFetch";
import { saveHistory } from "../lib/supabaseClient";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://127.0.0.1:8000";

export default function SymptomChecker() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (!input.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await apiFetch(`${API_BASE}/api/symptoms/check`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: input }),
      });
      const data = await res.json();
      setResult(data);

      // Fire-and-forget: save to the signed-in user's history.
      if (!data?.emergency && data?.matches?.length > 0) {
        const top = data.matches[0];
        saveHistory(
          "symptom_check",
          `Checked: "${input.trim()}" → matched "${top.matched_symptom}"`,
          data
        ).catch((e) => console.error("Failed to save symptom check history:", e));
      }
    } catch (err) {
      console.error("Symptom checker request failed:", err);
      setError({ kind: err.kind || "client" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <NavBar />
      <div className="page-container" style={styles.page}>
      <div style={styles.header}>
        <p style={styles.eyebrow}>Symptom Guidance</p>
        <h1 style={styles.h1}>How are you feeling?</h1>
        <p style={styles.subtext}>
          Describe what you're experiencing in your own words — English,
          Hindi, or Hinglish all work.
        </p>
      </div>

      <form onSubmit={handleSubmit} style={styles.form}>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g. mujhe dizziness ho rahi hai, or I have a mild headache and feel tired"
          style={styles.textarea}
          rows={3}
        />
        <button type="submit" style={styles.submitButton} disabled={loading}>
          {loading ? "Checking..." : "Get Guidance"}
        </button>
      </form>

      {loading && <LoadingPanel label="Finding matching remedies..." />}
      {error && <ErrorPanel error={error} onRetry={handleSubmit} onDismiss={() => setError(null)} />}

      {result && result.emergency && (
        <div style={styles.emergencyBox}>
          <strong>⚠ {result.message}</strong>
        </div>
      )}

      {result && !result.emergency && (
        <div style={styles.resultsWrap}>
          <p style={styles.disclaimer}>{result.disclaimer}</p>

          {result.matches.map((match, i) => (
            <div key={i} className="nv-card" style={styles.matchCard}>
              <div style={styles.matchHeader}>
                <span style={styles.doshaTag}>{match.dosha_imbalance}</span>
                <span style={styles.confidence}>
                  {Math.round(match.confidence * 100)}% match
                </span>
              </div>
              <p style={styles.matchedSymptom}>
                Closest match: "{match.matched_symptom}"
              </p>

              <PlantImage
                name={match.recommended_plant}
                style={styles.matchPlantImage}
              />

              <h3 style={styles.remedyName}>{match.recommended_plant}</h3>
              <p style={styles.therapyName}>{match.recommended_therapy}</p>

              {match.plant_details && (
                <div style={styles.remedyDetails}>
                  <p style={styles.sectionLabel}>Ayurvedic Guidance</p>
                  <p>
                    <strong>How to prepare:</strong>{" "}
                    {match.plant_details.preparation}
                  </p>
                  <p>
                    <strong>Dosage:</strong> {match.plant_details.dosage}
                  </p>
                  <p style={styles.safetyNote}>
                    <strong>Safety:</strong>{" "}
                    {match.plant_details.safety_notes}
                  </p>
                </div>
              )}

              {match.suggested_homeopathy && match.suggested_homeopathy.length > 0 && (
                <div style={styles.homeopathyBox}>
                  <p style={styles.sectionLabelHomeo}>Homeopathic Options</p>
                  {match.suggested_homeopathy.map((remedy, j) => (
                    <div key={j} style={styles.homeopathyItem}>
                      <div style={styles.homeopathyItemHeader}>
                        <strong>{remedy.remedy_name}</strong>
                        <span style={styles.potencyTag}>
                          {remedy.potency_common}
                        </span>
                      </div>
                      <p style={styles.homeopathyIndication}>
                        {remedy.key_symptoms_indicated}
                      </p>
                      <p style={styles.homeopathyUsage}>
                        {remedy.usage_notes}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {match.suggested_yoga && match.suggested_yoga.length > 0 && (
                <div style={styles.yogaBox}>
                  <p style={styles.sectionLabelYoga}>Recommended Yoga</p>
                  {match.suggested_yoga.map((asana, j) => (
                    <div key={j} style={styles.yogaItem}>
                      <div style={styles.yogaItemHeader}>
                        <strong>{asana.name}</strong>
                        <span style={styles.durationTag}>{asana.duration}</span>
                      </div>
                      <p style={styles.yogaBenefits}>{asana.benefits}</p>
                      <p style={styles.yogaHowTo}>
                        <strong>How to:</strong> {asana.how_to}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {match.market_brands && match.market_brands.length > 0 && (
                <div style={styles.brandBox}>
                  <p style={styles.sectionLabelBrand}>Also Available As</p>
                  {match.market_brands.map((product, j) => (
                    <div key={j} style={styles.brandItem}>
                      <div style={styles.brandItemHeader}>
                        <strong>{product.brand_product_name}</strong>
                        <span style={styles.brandTag}>{product.product_type}</span>
                      </div>
                      <p style={styles.brandAvailability}>
                        You may check: {product.where_to_buy}
                      </p>
                    </div>
                  ))}
                  <Link href="/nearby-stores" style={styles.nearbyLink}>
                    Find pharmacies &amp; Ayurvedic stores near you →
                  </Link>
                </div>
              )}

              {match.severity_flag === "medium" && (
                <p style={styles.mediumFlag}>
                  This may need closer attention — consider consulting a
                  doctor if it persists or worsens.
                </p>
              )}
            </div>
          ))}
        </div>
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
  header: { textAlign: "center", marginBottom: 32 },
  eyebrow: {
    textTransform: "uppercase",
    fontSize: 13,
    letterSpacing: 1,
    color: "#D97742",
    fontWeight: 600,
  },
  h1: { fontFamily: "var(--font-serif)", fontSize: 32, margin: "8px 0" },
  subtext: { color: "#6B6B5E", fontSize: 15 },
  form: { marginBottom: 24 },
  textarea: {
    width: "100%",
    padding: 16,
    borderRadius: 12,
    border: "1px solid #E4E0D5",
    fontSize: 15,
    fontFamily: "var(--font-sans)",
    resize: "vertical",
    marginBottom: 12,
    boxSizing: "border-box",
  },
  submitButton: {
    padding: "12px 24px",
    borderRadius: 10,
    border: "none",
    backgroundColor: "#4B7A51",
    color: "#fff",
    fontSize: 15,
    cursor: "pointer",
  },
  errorBox: {
    padding: 16,
    borderRadius: 10,
    backgroundColor: "#FDECEC",
    color: "#A33A3A",
    fontSize: 14,
  },
  emergencyBox: {
    padding: 20,
    borderRadius: 12,
    backgroundColor: "#FDECEC",
    color: "#A33A3A",
    fontSize: 15,
    lineHeight: 1.6,
  },
  resultsWrap: { marginTop: 8 },
  disclaimer: {
    fontSize: 13,
    color: "#6B6B5E",
    marginBottom: 16,
    fontStyle: "italic",
  },
  matchCard: {
    border: "1px solid #EEEBE2",
    borderRadius: 14,
    padding: 20,
    marginBottom: 14,
  },
  matchHeader: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  doshaTag: {
    fontSize: 12,
    padding: "4px 10px",
    borderRadius: 999,
    backgroundColor: "#EEF3EC",
    color: "#4B7A51",
  },
  confidence: { fontSize: 12, color: "#6B6B5E" },
  matchedSymptom: {
    fontSize: 13,
    color: "#6B6B5E",
    fontStyle: "italic",
    marginBottom: 8,
  },
  matchPlantImage: {
    marginBottom: 12,
  },
  remedyName: {
    fontFamily: "var(--font-serif)",
    fontSize: 20,
    margin: "0 0 4px 0",
  },
  therapyName: { fontSize: 14, color: "#3D3D33" },
  remedyDetails: {
    marginTop: 10,
    paddingTop: 10,
    borderTop: "1px solid #F0EEE6",
    fontSize: 13,
    color: "#3D3D33",
    lineHeight: 1.6,
  },
  sectionLabel: {
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    color: "#4B7A51",
    fontWeight: 700,
    marginBottom: 6,
  },
  sectionLabelHomeo: {
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    color: "#946200",
    fontWeight: 700,
    marginBottom: 8,
  },
  homeopathyBox: {
    marginTop: 14,
    paddingTop: 12,
    borderTop: "1px solid #F0EEE6",
  },
  homeopathyItem: {
    backgroundColor: "#FCF7EE",
    border: "1px solid #F0DFC0",
    borderRadius: 10,
    padding: "10px 12px",
    marginBottom: 8,
  },
  homeopathyItemHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: 13,
    color: "#3D3D33",
  },
  potencyTag: {
    fontSize: 11,
    padding: "2px 8px",
    borderRadius: 999,
    backgroundColor: "#FCEFE3",
    color: "#D97742",
  },
  homeopathyIndication: {
    fontSize: 12.5,
    color: "#6B6B5E",
    margin: "4px 0",
  },
  homeopathyUsage: {
    fontSize: 12,
    color: "#8A8A7C",
    fontStyle: "italic",
    margin: 0,
  },
  yogaBox: {
    marginTop: 14,
    paddingTop: 12,
    borderTop: "1px solid #F0EEE6",
  },
  sectionLabelYoga: {
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    color: "#3D6B8A",
    fontWeight: 700,
    marginBottom: 8,
  },
  yogaItem: {
    backgroundColor: "#EEF4F8",
    border: "1px solid #D3E3EE",
    borderRadius: 10,
    padding: "10px 12px",
    marginBottom: 8,
  },
  yogaItemHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: 13,
    color: "#3D3D33",
  },
  durationTag: {
    fontSize: 11,
    padding: "2px 8px",
    borderRadius: 999,
    backgroundColor: "#DCEAF3",
    color: "#3D6B8A",
  },
  yogaBenefits: { fontSize: 12.5, color: "#6B6B5E", margin: "4px 0" },
  yogaHowTo: { fontSize: 12, color: "#3D3D33", margin: 0, lineHeight: 1.5 },
  brandBox: {
    marginTop: 14,
    paddingTop: 12,
    borderTop: "1px solid #F0EEE6",
  },
  sectionLabelBrand: {
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    color: "#7A5AA8",
    fontWeight: 700,
    marginBottom: 8,
  },
  brandItem: {
    backgroundColor: "#F5F0FA",
    border: "1px solid #E3D6F0",
    borderRadius: 10,
    padding: "10px 12px",
    marginBottom: 8,
  },
  brandItemHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: 13,
    color: "#3D3D33",
  },
  brandTag: {
    fontSize: 11,
    padding: "2px 8px",
    borderRadius: 999,
    backgroundColor: "#E9DBF5",
    color: "#7A5AA8",
  },
  brandAvailability: { fontSize: 12, color: "#6B6B5E", margin: "4px 0 0 0" },
  nearbyLink: {
    display: "inline-block",
    marginTop: 4,
    fontSize: 12.5,
    color: "#4B7A51",
    fontWeight: 600,
    textDecoration: "none",
  },
  safetyNote: { color: "#946200" },
  mediumFlag: {
    marginTop: 10,
    fontSize: 13,
    color: "#946200",
    backgroundColor: "#FCEFE3",
    padding: "8px 12px",
    borderRadius: 8,
  },
};