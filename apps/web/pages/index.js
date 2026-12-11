import NavBar from "../components/NavBar";
import Link from "next/link";
import ContactSection from "../components/ContactSection";

// Each entry becomes one full-width section on the homepage, in this
// order. `id` must match the ids listed in components/NavBar.js (FEATURES).
const SECTIONS = [
  {
    id: "plant-scanner",
    title: "Plant Scanner",
    lead: "Point your camera at a leaf or plant and find out what it is.",
    body:
      "Upload a photo and NatureVeda identifies it from 61 medicinal species, then shows its dosha effect, how to prepare it, the usual dosage, and safety notes. If the match is weak, it says so instead of guessing.",
    points: ["61 trained species", "Preparation, dosage and safety included", "Honest low-confidence warning"],
    href: "/scanner",
    cta: "Scan a plant",
    visual: "scanner",
  },
  {
    id: "symptom-checker",
    title: "Symptom Checker",
    lead: "Say how you feel, in English, Hindi or Hinglish.",
    body:
      "Describe a symptom in your own words and get matching Ayurvedic plants, homeopathic remedies and yoga poses, plus ready-made products you could look for. Anything that sounds like an emergency is sent to a doctor instead of a home remedy.",
    points: ["Plant, homeopathy and yoga in one answer", "Branded product suggestions", "Emergency symptoms are flagged"],
    href: "/symptom-checker",
    cta: "Check symptoms",
    visual: "symptom",
  },
  {
    id: "report-scanner",
    title: "Report Scanner",
    lead: "Turn a lab report into something you can read.",
    body:
      "Upload a photo or PDF of a blood test. NatureVeda reads the values, marks the ones outside the reference range, and suggests traditional plants, homeopathic options and yoga for each flagged result. Tap a plant to see the full remedy.",
    points: ["Photo or PDF upload", "High and low values flagged", "Tap a plant for preparation and safety"],
    href: "/report-scanner",
    cta: "Scan a report",
    visual: "report",
  },
  {
    id: "dosha-assessment",
    title: "Dosha Assessment",
    lead: "Find your constitution: Vata, Pitta or Kapha.",
    body:
      "Fourteen short questions about your body, digestion, mind and habits. Every question has an Other box, so you can answer in your own words. You get your dosha balance and a diet, routine and exercise plan to match.",
    points: ["14 questions, about 3 minutes", "Write your own answer on any question", "Personal diet and routine plan"],
    href: "/dosha-assessment",
    cta: "Take the assessment",
    visual: "dosha",
  },
  {
    id: "explore-plants",
    title: "Explore Plants",
    lead: "A searchable library of medicinal plants, with photos.",
    body:
      "Browse all 61 plants, search by name, and filter by how each one affects Vata, Pitta or Kapha. Each card shows taste, potency, benefits and safety notes.",
    points: ["Search and filter by dosha", "Photo for every plant", "Taste, potency and safety details"],
    href: "/plants",
    cta: "Explore plants",
    visual: "plants",
  },
  {
    id: "yoga",
    title: "Yoga",
    lead: "Poses and breathing practices, matched to what you need.",
    body:
      "Twenty-three asanas and pranayama with step-by-step instructions, duration and precautions. The same poses appear as suggestions in the Symptom Checker and Report Scanner.",
    points: ["Step-by-step how-to", "Dosha effect and precautions", "Linked to your symptoms and reports"],
    href: "/yoga",
    cta: "Browse yoga",
    visual: "yoga",
  },
  {
    id: "therapies",
    title: "Therapies",
    lead: "Herbal therapies with clear instructions.",
    body:
      "Every therapy lists the plant it uses, how to prepare it, how much to take, for how long, and what to watch out for.",
    points: ["Preparation and dosage", "Duration of use", "Safety notes"],
    href: "/therapies",
    cta: "Browse therapies",
    visual: "therapy",
  },
  {
    id: "homeopathy",
    title: "Homeopathy",
    lead: "Thirty classical remedies in one place.",
    body:
      "Look up a remedy by name or by the symptoms it is traditionally used for, with its common potency and usage notes.",
    points: ["Symptoms each remedy is indicated for", "Common potencies", "Usage notes"],
    href: "/homeopathy",
    cta: "Browse remedies",
    visual: "homeopathy",
  },
  {
    id: "nearby-stores",
    title: "Nearby Stores",
    lead: "Find pharmacies and Ayurvedic shops around you.",
    body:
      "When a remedy comes as a ready-made product, such as Patanjali Giloy Ghanvati, see pharmacies and herbal shops within 5 km on a map. Results come from open map data, so they show what is commonly available, not what is in stock today. Sign in to use it.",
    points: ["Pharmacies, herbalists, Ayurvedic shops", "5 km around your location", "Free sign-in required"],
    href: "/nearby-stores",
    cta: "Find stores",
    visual: "stores",
  },
  {
    id: "dashboard",
    title: "Dashboard and My Garden",
    lead: "Keep your history and your plants together.",
    body:
      "Signed-in users get every plant scan, symptom check, report scan and dosha result saved to their account, visible only to them. My Garden tracks the plants you are planning, growing or have harvested.",
    points: ["History saved to your account", "Private to you", "Garden tracker: planning, growing, harvested"],
    href: "/dashboard",
    cta: "Open dashboard",
    secondaryHref: "/my-garden",
    secondaryCta: "My Garden",
    visual: "dashboard",
  },
];

export default function Home() {
  return (
    <div className="home">
      <NavBar />

      <header className="hero">
        <div className="hero-card">
          <h1>NatureVeda</h1>
          <p className="shloka">"स्वस्थस्य स्वास्थ्य रक्षणम्"</p>
          <p className="shloka-tr">"Protecting the health of the healthy" — Charaka Samhita</p>
          <p className="hero-sub">
            Ancient Ayurvedic and Homeopathic wisdom, with modern AI. Identify a plant, learn your
            dosha, understand your symptoms and your lab report, all in one place. Scroll down to see
            everything NatureVeda does.
          </p>
          <div className="hero-cta">
            <Link href="/dosha-assessment" className="btn-primary">Take the free dosha assessment</Link>
            <Link href="/#plant-scanner" className="btn-ghost">See the features</Link>
          </div>
        </div>
      </header>

      {SECTIONS.map((s, i) => (
        <section key={s.id} id={s.id} className={"feature " + (i % 2 ? "alt" : "")}>
          <div className={"feature-inner " + (i % 2 ? "flip" : "")}>
            <div className="feature-text">
              <h2>{s.title}</h2>
              <p className="lead">{s.lead}</p>
              <p className="body">{s.body}</p>
              <ul>
                {s.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <div className="feature-cta">
                <Link href={s.href} className="btn-primary">{s.cta}</Link>
                {s.secondaryHref && (
                  <Link href={s.secondaryHref} className="btn-ghost">{s.secondaryCta}</Link>
                )}
              </div>
            </div>
            <div className="feature-visual">
              <Visual kind={s.visual} />
            </div>
          </div>
        </section>
      ))}

      <ContactSection />

      <p className="disclaimer">
        NatureVeda provides traditional wellness guidance rooted in Ayurveda and Homeopathy. It is not
        a substitute for professional medical advice, diagnosis, or treatment.
      </p>

      <style jsx global>{`
        .home { font-family: sans-serif; color: #2B2B24; }
        .home h1, .home h2 { font-family: Georgia, serif; margin: 0; }

        .hero {
          padding: clamp(40px, 8vw, 88px) 20px;
          background: linear-gradient(135deg, #E8E2D0 0%, #D9E3D3 45%, #F0DCC0 100%);
          display: flex; justify-content: center;
        }
        .hero-card {
          max-width: 700px; width: 100%; text-align: center;
          padding: clamp(28px, 6vw, 52px) clamp(20px, 5vw, 44px);
          border-radius: 24px; background: rgba(255,255,255,.58);
          backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
          border: 1px solid rgba(255,255,255,.65);
          box-shadow: 0 8px 32px rgba(75,122,81,.12);
        }
        .hero h1 { font-size: clamp(36px, 9vw, 60px); color: #2B2B24; overflow-wrap: anywhere; }
        .shloka { font-family: Georgia, serif; font-size: 22px; color: #3B6340; margin: 14px 0 4px; }
        .shloka-tr { font-size: 13px; color: #6F6F62; font-style: italic; margin: 0 0 20px; }
        .hero-sub { max-width: 540px; margin: 0 auto 28px; color: #55554A; font-size: 16px; line-height: 1.65; }
        .hero-cta, .feature-cta { display: flex; gap: 12px; flex-wrap: wrap; }
        .hero-cta { justify-content: center; }

        .btn-primary, .btn-ghost {
          display: inline-block; padding: 13px 24px; border-radius: 10px;
          text-decoration: none; font-size: 15px; line-height: 1.2;
        }
        .btn-primary { background: #4B7A51; color: #fff; }
        .btn-primary:hover { background: #3B6340; }
        .btn-ghost { border: 1px solid #4B7A51; color: #3B6340; background: transparent; }
        .btn-ghost:hover { background: #EEF3EC; }
        .btn-primary:focus-visible, .btn-ghost:focus-visible { outline: 2px solid #2B2B24; outline-offset: 2px; }

        .feature { scroll-margin-top: 72px; padding: clamp(44px, 7vw, 88px) 20px; background: #fff; }
        .feature.alt { background: #F5F8F2; }
        .feature-inner {
          max-width: 1080px; margin: 0 auto;
          display: grid; grid-template-columns: 1fr 1fr; gap: clamp(28px, 5vw, 64px); align-items: center;
        }
        .feature-inner.flip .feature-text { order: 2; }
        .feature h2 { font-size: clamp(28px, 4vw, 40px); line-height: 1.15; }
        .feature .lead { font-family: Georgia, serif; font-size: 19px; color: #3B6340; margin: 12px 0 14px; line-height: 1.4; }
        .feature .body { color: #55554A; font-size: 15.5px; line-height: 1.7; margin: 0 0 16px; max-width: 520px; }
        .feature ul { margin: 0 0 24px; padding-left: 20px; color: #3D3D33; font-size: 15px; line-height: 1.8; }
        .feature li::marker { color: #4B7A51; }

        .vis { background: #fff; border: 1px solid #E4E0D5; border-radius: 18px; padding: 20px; box-shadow: 0 10px 30px rgba(43,43,36,.07); }
        .vis img { display: block; width: 100%; }
        .vis-photo { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 12px; background: #EEF3EC; }
        .vis-caption { font-size: 13px; color: #6F6F62; margin: 12px 0 0; }
        .vis-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .vis-grid .vis-photo { aspect-ratio: 1 / 1; }
        .vis-grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
        .vis-grid3 > div { background: #F5F8F2; border-radius: 12px; padding: 10px; text-align: center; }
        .vis-grid3 img { height: 92px; object-fit: contain; }
        .vis-grid3 span { display: block; font-size: 12.5px; margin-top: 6px; color: #3D3D33; }
        .chip { display: inline-block; font-size: 12.5px; padding: 4px 10px; border-radius: 999px; background: #EEF3EC; color: #3B6340; margin: 0 6px 6px 0; }
        .chip.warm { background: #FCEFE3; color: #8A4B1A; }
        .chip.cool { background: #E8EFF8; color: #2F5683; }
        .bubble { background: #F5F3EC; border-radius: 12px 12px 12px 2px; padding: 12px 14px; font-size: 14.5px; margin-bottom: 14px; }
        .row { display: flex; justify-content: space-between; gap: 12px; padding: 10px 0; border-bottom: 1px solid #F0EEE6; font-size: 14px; }
        .row:last-child { border-bottom: none; }
        .flag { font-size: 12px; padding: 2px 10px; border-radius: 999px; }
        .flag.high { background: #FDECEC; color: #A33A3A; }
        .flag.ok { background: #EEF3EC; color: #3B6340; }
        .kv { margin: 0 0 10px; font-size: 14.5px; line-height: 1.55; }
        .kv b { color: #2B2B24; }
        .dosha-card { border-radius: 12px; padding: 14px; background: #F5F8F2; margin-bottom: 10px; }
        .dosha-card:last-child { margin-bottom: 0; }
        .dosha-card strong { font-family: Georgia, serif; font-size: 18px; }
        .dosha-card span { display: block; font-size: 13.5px; color: #6F6F62; margin-top: 2px; }

        .disclaimer { text-align: center; color: #6F6F62; font-size: 12.5px; padding: 28px 24px 56px; max-width: 620px; margin: 0 auto; line-height: 1.6; }

        @media (max-width: 820px) {
          .feature-inner { grid-template-columns: 1fr; }
          .feature-inner.flip .feature-text { order: 0; }
          .feature .lead { font-size: 18px; }
        }
        @media (max-width: 420px) {
          .btn-primary, .btn-ghost { width: 100%; text-align: center; }
          .vis-grid3 img { height: 72px; }
        }
      `}</style>
    </div>
  );
}

function Photo({ src, alt }) {
  return (
    <img
      className="vis-photo"
      src={src}
      alt={alt}
      loading="lazy"
      onError={(e) => {
        e.currentTarget.style.visibility = "hidden";
      }}
    />
  );
}

// Small illustrative previews. They show the shape of each feature's
// result; they are examples, not live data.
function Visual({ kind }) {
  switch (kind) {
    case "scanner":
      return (
        <div className="vis">
          <Photo src="/plant-images/tulsi.jpg" alt="Tulsi leaves" />
          <p className="vis-caption">Photo in, species out: Tulsi, with preparation, dosage and safety.</p>
        </div>
      );
    case "symptom":
      return (
        <div className="vis">
          <div className="bubble">mujhe sir dard ho raha hai aur thakaan hai</div>
          <span className="chip">Ayurvedic plant</span>
          <span className="chip warm">Homeopathic remedy</span>
          <span className="chip cool">Yoga pose</span>
          <p className="vis-caption">Example of the three kinds of guidance returned for one symptom.</p>
        </div>
      );
    case "report":
      return (
        <div className="vis">
          <div className="row"><span>LDL Cholesterol</span><span className="flag high">high</span></div>
          <div className="row"><span>Hemoglobin</span><span className="flag ok">normal</span></div>
          <div className="row"><span>TSH</span><span className="flag ok">normal</span></div>
          <p className="vis-caption">Example. Flagged rows open into plant, homeopathy and yoga suggestions.</p>
        </div>
      );
    case "dosha":
      return (
        <div className="vis">
          <div className="dosha-card"><strong>Vata</strong><span>Air and space: movement, dryness, variability</span></div>
          <div className="dosha-card"><strong>Pitta</strong><span>Fire and water: heat, sharpness, digestion</span></div>
          <div className="dosha-card"><strong>Kapha</strong><span>Earth and water: structure, steadiness, softness</span></div>
        </div>
      );
    case "plants":
      return (
        <div className="vis">
          <div className="vis-grid">
            <Photo src="/plant-images/tulsi.jpg" alt="Tulsi" />
            <Photo src="/plant-images/neem.jpg" alt="Neem" />
            <Photo src="/plant-images/ashwagandha.jpg" alt="Ashwagandha" />
            <Photo src="/plant-images/turmeric.jpg" alt="Turmeric" />
          </div>
        </div>
      );
    case "yoga":
      return (
        <div className="vis">
          <div className="vis-grid3">
            <div><img src="/yoga-images/padmasana.svg" alt="Padmasana" loading="lazy" /><span>Padmasana</span></div>
            <div><img src="/yoga-images/vrikshasana.svg" alt="Vrikshasana" loading="lazy" /><span>Vrikshasana</span></div>
            <div><img src="/yoga-images/bhujangasana.svg" alt="Bhujangasana" loading="lazy" /><span>Bhujangasana</span></div>
          </div>
        </div>
      );
    case "therapy":
      return (
        <div className="vis">
          <p className="kv"><b>Plant:</b> the herb the therapy is built on</p>
          <p className="kv"><b>Preparation:</b> step-by-step method</p>
          <p className="kv"><b>Dosage and duration:</b> how much, for how long</p>
          <p className="kv"><b>Safety:</b> who should avoid it</p>
        </div>
      );
    case "homeopathy":
      return (
        <div className="vis">
          {["Arnica Montana", "Belladonna", "Nux Vomica", "Chamomilla", "Pulsatilla", "Rhus Toxicodendron"].map((r) => (
            <span key={r} className="chip warm">{r}</span>
          ))}
          <p className="vis-caption">A few of the 30 remedies in the library.</p>
        </div>
      );
    case "stores":
      return (
        <div className="vis">
          <div className="row"><span>Pharmacies</span><span>within 5 km</span></div>
          <div className="row"><span>Herbalist shops</span><span>within 5 km</span></div>
          <div className="row"><span>Ayurvedic stores</span><span>within 5 km</span></div>
          <p className="vis-caption">From open map data. Shows what is commonly available, not live stock.</p>
        </div>
      );
    case "dashboard":
      return (
        <div className="vis">
          <div className="row"><span>Plant scans</span><span>saved</span></div>
          <div className="row"><span>Symptom checks</span><span>saved</span></div>
          <div className="row"><span>Report scans</span><span>saved</span></div>
          <div className="row"><span>Dosha results</span><span>saved</span></div>
          <p className="vis-caption">Only you can see your history.</p>
        </div>
      );
    default:
      return null;
  }
}
