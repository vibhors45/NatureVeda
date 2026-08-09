import { useState } from "react";

function toImageSlug(name) {
  if (!name) return "unknown";
  return name.toLowerCase().trim().replace(/\s+/g, "_");
}

// Shows a yoga pose's illustration. Same fallback pattern as PlantImage:
// tries /yoga-images/<slug>.svg, and falls back to a placeholder icon if
// missing. Kept as a separate component (not a PlantImage prop) since the
// image folder, slugging, and fallback icon are all yoga-specific.
export default function YogaImage({ name, style }) {
  const [failed, setFailed] = useState(false);
  const slug = toImageSlug(name);

  if (failed) {
    return (
      <div style={{ ...styles.placeholder, ...style }}>
        <span style={styles.placeholderIcon}>🧘</span>
      </div>
    );
  }

  return (
    <img
      src={`/yoga-images/${slug}.svg`}
      alt={name || "yoga pose"}
      style={{ ...styles.image, ...style }}
      onError={() => setFailed(true)}
    />
  );
}

const styles = {
  image: {
    width: "100%",
    height: 140,
    objectFit: "contain",
    borderRadius: 12,
    backgroundColor: "#EEF3EC",
    padding: 8,
    boxSizing: "border-box",
  },
  placeholder: {
    width: "100%",
    height: 140,
    borderRadius: 12,
    backgroundColor: "#EEF3EC",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderIcon: { fontSize: 32 },
};
