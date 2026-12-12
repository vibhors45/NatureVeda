import NavBar from "../components/NavBar";
import useReveal from "../lib/useReveal";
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

const KICKERS = {
  "plant-scanner": "Photo to plant",
  "symptom-checker": "Symptom guidance",
  "report-scanner": "Lab report reader",
  "dosha-assessment": "Know your constitution",
  "explore-plants": "Plant library",
  "yoga": "Movement and breath",
  "therapies": "Herbal care",
  "homeopathy": "Remedy library",
  "nearby-stores": "Find it near you",
  "dashboard": "Your records",
};

const STATS = [
  ["61", "medicinal plants"],
  ["23", "yoga practices"],
  ["30", "homeopathic remedies"],
  ["3", "languages: English, Hindi, Hinglish"],
];

const PILLARS = [
  {
    title: "Ayurveda",
    text: "India's classical system of balance, built around the three doshas: Vata, Pitta and Kapha.",
    icon: "M12 2C6.500 5.500 3.500 11.500 5.500 20c6.800-1 12.200-5.800 13.500-14-2-1.800-4.600-3.200-7-4zM12 6c-1.600 3.400-2.800 7.200-3.600 11",
  },
  {
    title: "Homeopathy",
    text: "Highly diluted remedies chosen to match a person's whole pattern of symptoms.",
    icon: "M12 2.500c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z",
  },
  {
    title: "Naturopathy",
    text: "Gentle, nature-based care: herbs, food, water, rest and movement before anything stronger.",
    icon: "M12 21v-8M12 13c0-4 3-6 7-6 0 4-3 6-7 6zM12 15c0-3-2.500-5-6-5 0 3.500 2.500 5 6 5z",
  },
  {
    title: "Yoga",
    text: "Postures and breathing practices that support the body and settle the mind.",
    icon: "M12 20c-3-1-5-4-5-8 2 1 4 3 5 5 1-2 3-4 5-5 0 4-2 7-5 8zM12 4c2 2 3 5 0 9-3-4-2-7 0-9z",
  },
];

export default function Home() {
  useReveal();
  return (
    <div className="home">
      <NavBar />

      <header className="hero">
        <div className="hero-inner">
          <div className="hero-copy">
            <span className="hero-chip">Ayurveda · Homeopathy · Naturopathy · Yoga</span>
            <h1>Nature's healing wisdom, made clear.</h1>
            <p className="shloka">"स्वस्थस्य स्वास्थ्य रक्षणम्"</p>
            <p className="shloka-tr">"Protecting the health of the healthy" · Charaka Samhita</p>
            <p className="hero-sub">
              Identify a medicinal plant from a photo, learn your dosha, and understand your symptoms
              and lab reports, with traditional remedies, yoga and nearby stores in one place.
            </p>
            <div className="hero-cta">
              <Link href="/dosha-assessment" className="btn-primary">Take the free dosha assessment</Link>
              <Link href="/#plant-scanner" className="btn-ghost">See the features</Link>
            </div>
          </div>

          <div className="hero-art" aria-hidden="true">
            <svg className="mandala m1" viewBox="0 0 400 400"><circle cx="200" cy="200" r="190" fill="none" stroke="#6DBE5B" strokeWidth="1.2" strokeDasharray="2 9" strokeLinecap="round" /></svg>
            <svg className="mandala m2" viewBox="0 0 400 400"><circle cx="200" cy="200" r="150" fill="none" stroke="#D9A441" strokeWidth="1.4" strokeDasharray="14 10" strokeLinecap="round" opacity="0.7" /></svg>
            <div className="hero-disc"><img src="/logo.png" alt="" onError={(e) => { e.currentTarget.style.display = "none"; }} /></div>
            <span className="orb o1">Plant ID</span>
            <span className="orb o2">Dosha</span>
            <span className="orb o3">Yoga</span>
            <span className="orb o4">Reports</span>
          </div>
        </div>
      </header>

      <section className="stats" aria-label="NatureVeda at a glance">
        <div className="stats-inner">
          {STATS.map(([n, label]) => (
            <div key={label} className="stat reveal">
              <strong>{n}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="traditions" aria-labelledby="traditions-title">
        <div className="traditions-inner">
          <h2 id="traditions-title" className="reveal">Four traditions, one place</h2>
          <p className="traditions-lead reveal">
            NatureVeda brings classical natural-health systems together so you can compare them
            side by side. They are traditional approaches, and the evidence for each varies.
          </p>
          <div className="pillar-grid">
            {PILLARS.map((p) => (
              <article key={p.title} className="pillar reveal">
                <span className="pillar-icon">
                  <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={p.icon} /></svg>
                </span>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {SECTIONS.map((s, i) => (
        <section key={s.id} id={s.id} className={"feature " + (i % 2 ? "alt" : "")}>
          <div className={"feature-inner " + (i % 2 ? "flip" : "")}>
            <div className="feature-text reveal">
              <span className="kicker">{KICKERS[s.id]}</span>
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
            <div className="feature-visual reveal">
              <Visual kind={s.visual} />
            </div>
          </div>
        </section>
      ))}

      <ContactSection />



      <style jsx global>{`
        .home { font-family: var(--font-sans); color: #2B2B24; }
        .home h1, .home h2 { font-family: var(--font-serif); margin: 0; }

        .hero { padding: clamp(36px, 7vw, 84px) 20px clamp(72px, 9vw, 120px); overflow: hidden; }
        .feature-inner > *, .hero-inner > * { min-width: 0; }
        .hero-inner {
          max-width: 1080px; margin: 0 auto; display: grid;
          grid-template-columns: 1.15fr 0.85fr; gap: clamp(24px, 5vw, 56px); align-items: center;
        }
        .hero-chip {
          display: inline-block; font-size: 13px; color: #2F5D3A; background: var(--green-mint);
          border: 1px solid rgba(109,190,91,.45); padding: 6px 14px; border-radius: 999px; margin-bottom: 18px;
        }
        .hero h1 { font-size: clamp(34px, 5.4vw, 58px); line-height: 1.08; color: #1F3D2A; text-wrap: balance; }
        .shloka { font-family: var(--font-serif); font-size: 20px; color: #3B6340; margin: 20px 0 2px; }
        .shloka-tr { font-size: 13.5px; color: #6F6F62; font-style: italic; margin: 0 0 18px; }
        .hero-sub { max-width: 520px; margin: 0 0 28px; color: #55554A; font-size: 17px; line-height: 1.7; }
        .hero-cta, .feature-cta { display: flex; gap: 12px; flex-wrap: wrap; }

        .hero-art { position: relative; width: 100%; max-width: 420px; aspect-ratio: 1; margin: 0 auto; }
        .hero-art::before {
          content: ""; position: absolute; inset: 8%; border-radius: 50%;
          background: radial-gradient(circle, rgba(169,201,164,.55) 0%, rgba(169,201,164,0) 70%);
          animation: breathe 6s ease-in-out infinite;
        }
        .mandala { position: absolute; inset: 0; width: 100%; height: 100%; }
        .m1 { animation: spinSlow 90s linear infinite; }
        .m2 { animation: spinSlow 60s linear infinite reverse; }
        .hero-disc {
          position: absolute; inset: 26%; border-radius: 50%; background: #fff;
          box-shadow: var(--shadow-lg), inset 0 0 0 6px rgba(228,238,225,.9);
          display: flex; align-items: center; justify-content: center;
        }
        .hero-disc img { width: 62%; height: 62%; object-fit: contain; }
        .orb {
          position: absolute; font-size: 13.5px; color: #2F5D3A; background: rgba(255,255,255,.92);
          border: 1px solid #DDE7D9; padding: 7px 14px; border-radius: 999px; box-shadow: var(--shadow-sm);
          animation: bob 5s ease-in-out infinite; white-space: nowrap;
        }
        .o1 { top: 8%; left: 2%; } .o2 { top: 14%; right: 0; animation-delay: -1.2s; }
        .o3 { bottom: 12%; left: 0; animation-delay: -2.4s; } .o4 { bottom: 6%; right: 4%; animation-delay: -3.6s; }

        .stats { padding: 0 20px; }
        .stats-inner {
          max-width: 1080px; margin: 0 auto; display: grid; grid-template-columns: repeat(4, 1fr);
          background: #fff; border: 1px solid var(--line); border-radius: 18px; box-shadow: var(--shadow-md);
          overflow: hidden; transform: translateY(-50%); margin-bottom: -28px; border-top: 3px solid #6DBE5B;
        }
        .stat { padding: 22px 16px; text-align: center; border-right: 1px solid var(--line); }
        .stat:last-child { border-right: none; }
        .stat strong { display: block; font-family: var(--font-serif); font-size: clamp(28px, 3.4vw, 38px); color: #2F6B3A; line-height: 1.1; }
        .stat span { font-size: 13.5px; color: #6F6F62; }

        .traditions { padding: clamp(36px, 6vw, 72px) 20px clamp(24px, 4vw, 48px); }
        .traditions-inner { max-width: 1080px; margin: 0 auto; text-align: center; }
        .traditions h2 { font-size: clamp(26px, 3.6vw, 36px); color: #1F3D2A; }
        .traditions-lead { max-width: 620px; margin: 12px auto 30px; color: #55554A; font-size: 16px; line-height: 1.7; }
        .pillar-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; text-align: left; }
        .pillar {
          background: rgba(255,255,255,.88); border: 1px solid var(--line); border-radius: 16px; padding: 22px;
          transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease;
        }
        .pillar:hover { transform: translateY(-4px); box-shadow: var(--shadow-md); border-color: #6DBE5B; }
        .pillar-icon {
          width: 46px; height: 46px; border-radius: 12px; background: var(--green-mint); color: #2F7A3A;
          display: inline-flex; align-items: center; justify-content: center; margin-bottom: 14px;
        }
        .pillar h3 { margin: 0 0 6px; font-size: 19px; color: #1F3D2A; }
        .pillar p { margin: 0; font-size: 14.5px; line-height: 1.65; color: #55554A; }

        .kicker { display: inline-flex; align-items: center; gap: 8px; font-size: 13.5px; font-weight: 700; color: #C9764A; margin-bottom: 10px; }
        .kicker::before { content: ""; width: 26px; height: 3px; background: linear-gradient(90deg, #6DBE5B, #D9A441); border-radius: 3px; }

        .btn-primary, .btn-ghost {
          display: inline-block; padding: 14px 26px; border-radius: 999px;
          text-decoration: none; font-size: 15.5px; font-weight: 700; line-height: 1.2;
        }
        .btn-primary { background: linear-gradient(135deg, #3A8244, #2F5D3A); color: #fff; box-shadow: 0 6px 16px rgba(47,93,58,.28); }
        .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 10px 22px rgba(47,93,58,.32); }
        .btn-ghost { border: 1.5px solid #4B7A51; color: #2F5D3A; background: rgba(255,255,255,.6); }
        .btn-ghost:hover { background: #E4EEE1; transform: translateY(-2px); }
        .btn-primary:active, .btn-ghost:active { transform: translateY(1px); }

        .feature { scroll-margin-top: 72px; padding: clamp(44px, 7vw, 88px) 20px; background: transparent; }
        .feature.alt { background: rgba(227, 243, 220, 0.5); border-top: 1px solid rgba(207,224,203,.6); border-bottom: 1px solid rgba(207,224,203,.6); }
        .feature-inner {
          max-width: 1080px; margin: 0 auto;
          display: grid; grid-template-columns: 1fr 1fr; gap: clamp(28px, 5vw, 64px); align-items: center;
        }
        .feature-inner.flip .feature-text { order: 2; }
        .feature h2 { font-size: clamp(28px, 4vw, 40px); line-height: 1.15; }
        .feature .lead { font-family: var(--font-serif); font-size: 19px; color: #3B6340; margin: 12px 0 14px; line-height: 1.4; }
        .feature .body { color: #55554A; font-size: 15.5px; line-height: 1.7; margin: 0 0 16px; max-width: 520px; }
        .feature ul { margin: 0 0 24px; padding-left: 20px; color: #3D3D33; font-size: 15px; line-height: 1.8; }
        .feature li::marker { color: #4B7A51; }

        .vis { background: rgba(255,255,255,.95); border: 1px solid #E4E0D5; border-radius: 20px; padding: 20px; box-shadow: var(--shadow-md); transition: transform .3s ease, box-shadow .3s ease; }
        .vis:hover { transform: translateY(-4px); box-shadow: var(--shadow-lg); }
        .vis img { display: block; width: 100%; }
        .vis-photo { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 12px; background: #EEF3EC; }
        .vis-caption { font-size: 13px; color: #6F6F62; margin: 12px 0 0; }
        .vis-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
        .vis-grid .vis-photo { aspect-ratio: 1 / 1; }
        .vis-grid3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
        .vis-grid3 > div { background: #F5F8F2; border-radius: 12px; padding: 10px 6px; text-align: center; min-width: 0; }
        .vis-grid3 img { height: 92px; object-fit: contain; }
        .vis-grid3 span { display: block; font-size: 12.5px; margin-top: 6px; color: #3D3D33; overflow-wrap: anywhere; }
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
        .dosha-card strong { font-family: var(--font-serif); font-size: 18px; }
        .dosha-card span { display: block; font-size: 13.5px; color: #6F6F62; margin-top: 2px; }

        
        @media (max-width: 900px) {
          .hero-inner { grid-template-columns: minmax(0, 1fr); text-align: center; }
          .hero-sub, .hero-copy { margin-left: auto; margin-right: auto; }
          .hero-cta { justify-content: center; }
          .hero-art { max-width: 320px; }
          .pillar-grid { grid-template-columns: 1fr 1fr; }
          .stats-inner { grid-template-columns: 1fr 1fr; transform: none; margin-bottom: 0; }
          .stat:nth-child(2) { border-right: none; }
          .stat:nth-child(-n+2) { border-bottom: 1px solid var(--line); }
        }
        @media (max-width: 820px) {
          .feature-inner { grid-template-columns: minmax(0, 1fr); }
          .feature-inner.flip .feature-text { order: 0; }
          .feature .lead { font-size: 18px; }
        }
        @media (max-width: 560px) {
          .pillar-grid { grid-template-columns: 1fr; }
          .hero-art { max-width: 250px; margin-top: 6px; }
          .orb { font-size: 12px; padding: 5px 10px; }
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
