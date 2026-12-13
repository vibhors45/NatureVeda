import { useEffect, useState } from "react";
import NavBar from "../components/NavBar";
import YogaImage from "../components/YogaImage";

export default function YogaExplorer() {
  const [asanas, setAsanas] = useState([]);
  const [search, setSearch] = useState("");
  const [doshaFilter, setDoshaFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [expandedName, setExpandedName] = useState(null);

  useEffect(() => {
    fetch("/data/yoga.json")
      .then((r) => r.json())
      .then((data) => {
        setAsanas(data);
        setLoading(false);
      });
  }, []);

  const doshaOptions = ["All", "Vata", "Pitta", "Kapha", "Tridoshic"];

  const filtered = asanas.filter((asana) => {
    const matchesSearch =
      search.trim() === "" ||
      (asana.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (asana.sanskrit_name || "").toLowerCase().includes(search.toLowerCase()) ||
      (asana.benefits || "").toLowerCase().includes(search.toLowerCase()) ||
      (asana.conditions_helped || "").toLowerCase().includes(search.toLowerCase());

    const matchesDosha =
      doshaFilter === "All" || asana.dosha_effect === doshaFilter;

    return matchesSearch && matchesDosha;
  });

  if (loading) {
    return <div className="page-container" style={styles.page}>Loading yoga database...</div>;
  }

  return (
    <div>
      <NavBar />
      <div className="page-container" style={styles.page}>
      <div style={styles.header}>
        <p style={styles.eyebrow}>Movement &amp; Breath</p>
        <h1 style={styles.h1}>Explore Yoga Asanas</h1>
        <p style={styles.subtext}>
          Traditional yoga poses and pranayama practices —
          {" "}{asanas.length} techniques and counting. Tap a card for
          benefits and how to do it.
        </p>
      </div>

      <div style={styles.searchBar}>
        <input
          type="text"
          placeholder="Search asanas by name or benefit (e.g. stress, digestion, sleep)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.searchInput}
        />
      </div>

      <div style={styles.filterRow}>
        {doshaOptions.map((option) => (
          <button
            key={option}
            onClick={() => setDoshaFilter(option)}
            style={{
              ...styles.filterPill,
              ...(doshaFilter === option ? styles.filterPillActive : {}),
            }}
          >
            {option}
          </button>
        ))}
      </div>

      <p style={styles.resultCount}>
        {filtered.length} asana{filtered.length !== 1 ? "s" : ""} found
      </p>

      <div className="card-grid" style={styles.grid}>
        {filtered.map((asana) => (
          <YogaCard
            key={asana.name}
            asana={asana}
            isOpen={expandedName === asana.name}
            onToggle={() =>
              setExpandedName(expandedName === asana.name ? null : asana.name)
            }
          />
        ))}
      </div>

      {filtered.length === 0 && (
        <p style={styles.emptyState}>
          No asanas match your search. Try a different term or filter.
        </p>
      )}
      </div>
    </div>
  );
}

function toSteps(howTo) {
  if (!howTo) return [];
  // Splits on ". " so each instruction sentence becomes its own numbered
  // step -- same numbered-steps presentation the original spec asked for,
  // ready to swap in real per-step photos later without changing this
  // component's structure.
  return howTo
    .split(/(?<=[.])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function YogaCard({ asana, isOpen, onToggle }) {
  const benefits = (asana.benefits || "").split(",").map((b) => b.trim()).filter(Boolean);

  return (
    <button className="nv-card" style={styles.card} onClick={onToggle}>
      <YogaImage name={asana.name} />

      <div style={styles.cardTags}>
        <span style={styles.tag}>{asana.dosha_effect}</span>
        <span style={styles.tagOutline}>{asana.difficulty_level}</span>
      </div>

      <h3 style={styles.cardTitle}>{asana.name}</h3>
      <p style={styles.sanskritName}>{asana.sanskrit_name}</p>

      <div style={styles.benefitTags}>
        {benefits.slice(0, 3).map((b) => (
          <span key={b} style={styles.benefitTag}>
            {b}
          </span>
        ))}
      </div>

      <p style={styles.tapHint}>{isOpen ? "Tap to close" : "Tap for benefits & how to do it"}</p>

      {isOpen && (
        <div style={styles.cardDetails}>
          <p>
            <strong>Benefits:</strong> {asana.benefits}
          </p>
          <p style={styles.howToLabel}>
            <strong>How to do it:</strong>
          </p>
          <ol style={styles.stepList}>
            {toSteps(asana.how_to).map((step, i) => (
              <li key={i} style={styles.stepItem}>
                {step}
              </li>
            ))}
          </ol>
          <p>
            <strong>Duration:</strong> {asana.duration}
          </p>
          {asana.precautions && (
            <p style={styles.safetyNote}>
              <strong>Precautions:</strong> {asana.precautions}
            </p>
          )}
        </div>
      )}
    </button>
  );
}

const styles = {
  page: {
    maxWidth: 1100,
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
  h1: {
    fontFamily: "var(--font-serif)",
    fontSize: 36,
    margin: "8px 0",
  },
  subtext: { color: "#6B6B5E", fontSize: 15 },
  searchBar: { marginBottom: 16 },
  searchInput: {
    width: "100%",
    padding: "14px 18px",
    borderRadius: 12,
    border: "1px solid #E4E0D5",
    fontSize: 15,
  },
  filterRow: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
    marginBottom: 8,
  },
  filterPill: {
    padding: "8px 16px",
    borderRadius: 999,
    border: "1px solid #E4E0D5",
    backgroundColor: "#FAFAF7",
    cursor: "pointer",
    fontSize: 14,
  },
  filterPillActive: {
    backgroundColor: "#4B7A51",
    color: "#fff",
    borderColor: "#4B7A51",
  },
  resultCount: { color: "#6B6B5E", fontSize: 13, marginBottom: 20 },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
    gap: 20,
  },
  card: {
    border: "1px solid #EEEBE2",
    borderRadius: 16,
    padding: 20,
    backgroundColor: "#fff",
    textAlign: "left",
    cursor: "pointer",
    fontFamily: "var(--font-sans)",
    width: "100%",
  },
  cardTags: { display: "flex", gap: 6, marginBottom: 10 },
  tag: {
    fontSize: 12,
    padding: "4px 10px",
    borderRadius: 999,
    backgroundColor: "#EEF3EC",
    color: "#4B7A51",
  },
  tagOutline: {
    fontSize: 12,
    padding: "4px 10px",
    borderRadius: 999,
    border: "1px solid #E4E0D5",
    color: "#6B6B5E",
  },
  cardTitle: {
    fontFamily: "var(--font-serif)",
    fontSize: 22,
    margin: "0 0 4px 0",
  },
  sanskritName: { color: "#6B6B5E", fontSize: 13, marginBottom: 12, fontStyle: "italic" },
  benefitTags: { display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 },
  benefitTag: {
    fontSize: 12,
    padding: "4px 10px",
    borderRadius: 999,
    backgroundColor: "#FCEFE3",
    color: "#D97742",
  },
  tapHint: { fontSize: 12, color: "#4B7A51", fontWeight: 600, margin: 0 },
  howToLabel: { marginBottom: 4 },
  stepList: { margin: "0 0 10px 0", paddingLeft: 18 },
  stepItem: { marginBottom: 6, lineHeight: 1.5 },
  cardDetails: {
    marginTop: 12,
    paddingTop: 12,
    borderTop: "1px solid #F0EEE6",
    fontSize: 13,
    lineHeight: 1.6,
    color: "#3D3D33",
  },
  safetyNote: { color: "#946200", marginTop: 6 },
  emptyState: { textAlign: "center", color: "#6B6B5E", marginTop: 40 },
};
