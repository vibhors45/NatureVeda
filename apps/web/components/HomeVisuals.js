import { useEffect, useRef, useState } from "react";
import Link from "next/link";

// Live, animated previews for the homepage. Every example uses real data from
// NatureVeda's own datasets and is labelled "Example". Animations start when a
// preview scrolls into view and stay still for people who prefer reduced motion.

function useInViewOnce() {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    if (typeof IntersectionObserver === "undefined") { setSeen(true); return; }
    const io = new IntersectionObserver((e) => {
      if (e[0].isIntersecting) { setSeen(true); io.disconnect(); }
    }, { threshold: 0.25 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return [ref, seen];
}

function prefersReduced() {
  return typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function Frame({ children, label = "Example" }) {
  return (
    <div className="vis demo">
      <div className="demo-head"><span className="demo-tag">{label}</span></div>
      {children}
    </div>
  );
}

/* ---------- Hero: an app preview with floating result cards ---------- */
export function HeroDevice() {
  return (
    <div className="hero-device" aria-hidden="true">
      <div className="hd-glow" />
      <div className="dev-card">
        <div className="dev-photo">
          <img src="/plant-images/tulsi.jpg" alt="" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />
          <i className="corner tl" /><i className="corner tr" /><i className="corner bl" /><i className="corner br" />
          <i className="scanline" />
        </div>
        <div className="dev-body">
          <div className="dev-top"><span className="dev-chip">Match found</span><span className="demo-tag">Example</span></div>
          <h3>Tulsi</h3>
          <p>Ocimum sanctum</p>
          <div className="dev-tags"><span>Tridoshic</span><span>Hot</span></div>
          <div className="dev-bar"><span /></div>
        </div>
      </div>
      <div className="float-card fc1"><b>Dosha</b>Pitta · Vata</div>
      <div className="float-card fc2"><b>LDL high</b>Guggul · Trikonasana</div>
      <div className="float-card fc3"><b>Yoga</b>Anulom Vilom</div>
    </div>
  );
}

/* ---------- How it works ---------- */
const STEPS = [
  { t: "Show or tell", d: "Upload a plant photo or a lab report, or describe how you feel in your own words.", i: "M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" },
  { t: "Get matched guidance", d: "See plants, homeopathic remedies and yoga that fit, with preparation, dosage and safety notes.", i: "M12 2C6.5 5.5 3.5 11.5 5.5 20c6.8-1 12.2-5.8 13.5-14-2-1.8-4.6-3.2-7-4zM12 6c-1.6 3.4-2.8 7.2-3.6 11" },
  { t: "Find it, keep it", d: "Look up nearby stores, and keep every result in your account where only you can see it.", i: "M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11zM12 12a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4z" },
];
export function HowItWorks() {
  return (
    <section className="how" aria-labelledby="how-title">
      <div className="how-inner">
        <h2 id="how-title" className="reveal">How NatureVeda works</h2>
        <ol className="how-steps">
          {STEPS.map((s, n) => (
            <li key={s.t} className="how-step reveal" style={{ transitionDelay: `${n * 90}ms` }}>
              <span className="how-ico">
                <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={s.i} /></svg>
              </span>
              <h3>{s.t}</h3>
              <p>{s.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- Plant Scanner ---------- */
function ScannerDemo() {
  return (
    <Frame>
      <div className="sd-photo">
        <img src="/plant-images/tulsi.jpg" alt="Tulsi leaves being scanned" loading="lazy" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />
        <i className="corner tl" /><i className="corner tr" /><i className="corner bl" /><i className="corner br" />
        <i className="scanline" />
        <span className="sd-chip">Match found</span>
      </div>
      <p className="sd-name"><b>Tulsi</b> (Ocimum sanctum)</p>
      <div className="dev-tags"><span>Tridoshic</span><span>Hot</span></div>
      <div className="dev-bar"><span /></div>
      <p className="vis-caption">Photo in, species out, with preparation, dosage and safety notes.</p>
    </Frame>
  );
}

/* ---------- Symptom Checker: typing animation with real matcher output ---------- */
const SYMPTOMS = [
  { text: "mujhe sir dard ho raha hai", dosha: "Pitta", plant: "Rose", homeo: "Belladonna", yoga: "Anulom Vilom" },
  { text: "mild cough and sore throat", dosha: "Kapha", plant: "Tulsi", homeo: "Bryonia Alba", yoga: "Bhujangasana" },
  { text: "neend nahi aati aur ghabrahat", dosha: "Vata", plant: "Ashwagandha", homeo: null, yoga: "Anulom Vilom" },
];
function SymptomDemo() {
  const [ref, seen] = useInViewOnce();
  const [idx, setIdx] = useState(0);
  const [typed, setTyped] = useState("");
  const [phase, setPhase] = useState("typing");

  useEffect(() => {
    if (!seen) return;
    if (prefersReduced()) { setTyped(SYMPTOMS[0].text); setPhase("done"); return; }
    let t;
    const full = SYMPTOMS[idx].text;
    if (phase === "typing") {
      if (typed.length < full.length) t = setTimeout(() => setTyped(full.slice(0, typed.length + 1)), 48);
      else t = setTimeout(() => setPhase("done"), 400);
    } else if (phase === "done") {
      t = setTimeout(() => setPhase("erasing"), 3600);
    } else {
      t = setTimeout(() => { setIdx((idx + 1) % SYMPTOMS.length); setTyped(""); setPhase("typing"); }, 350);
    }
    return () => clearTimeout(t);
  }, [seen, typed, phase, idx]);

  const ex = SYMPTOMS[idx];
  const done = phase === "done";
  return (
    <Frame>
      <div ref={ref}>
        <div className="typebox" aria-live="off">
          <span>{typed}</span><i className="caret" />
        </div>
        <div className={"sym-results" + (done ? " show" : "")}>
          <span className="rchip g">Dosha: {ex.dosha}</span>
          <span className="rchip g">Plant: {ex.plant}</span>
          {ex.homeo && <span className="rchip w">Homeopathy: {ex.homeo}</span>}
          <span className="rchip b">Yoga: {ex.yoga}</span>
        </div>
        <p className="vis-caption">English, Hindi or Hinglish. One answer covers plant, homeopathy and yoga.</p>
      </div>
    </Frame>
  );
}

/* ---------- Report Scanner: scan line over a lipid profile ---------- */
const ROWS = [
  ["Total Cholesterol", "228 mg/dL", "< 200", "high"],
  ["LDL Cholesterol", "152 mg/dL", "< 100", "high"],
  ["HDL Cholesterol", "38 mg/dL", "> 40", "low"],
  ["Triglycerides", "210 mg/dL", "< 150", "high"],
];
function ReportDemo() {
  return (
    <Frame>
      <div className="rep">
        <i className="scanline wide" />
        <div className="rep-head"><span>Test</span><span>Result</span><span>Range</span><span /></div>
        {ROWS.map((r, i) => (
          <div key={r[0]} className="rep-row" style={{ "--d": `${1.1 + i * 0.5}s` }}>
            <span>{r[0]}</span><span>{r[1]}</span><span>{r[2]}</span>
            <span className={"flag " + r[3]}>{r[3]}</span>
          </div>
        ))}
      </div>
      <div className="rep-sugg">
        <span className="rchip g">Guggul</span>
        <span className="rchip w">Calcarea Carbonica</span>
        <span className="rchip b">Trikonasana</span>
      </div>
      <p className="vis-caption">Flagged values open into plant, homeopathy and yoga suggestions.</p>
    </Frame>
  );
}

/* ---------- Dosha ---------- */
function DoshaDemo() {
  const bars = [["Pitta", 46, "Fire and water"], ["Vata", 34, "Air and space"], ["Kapha", 20, "Earth and water"]];
  return (
    <Frame>
      {bars.map(([n, v, el]) => (
        <div key={n} className="dbar">
          <div className="dbar-top"><b>{n}</b><span>{el}</span><em>{v}%</em></div>
          <div className="dbar-track"><span style={{ "--w": `${v}%` }} /></div>
        </div>
      ))}
      <p className="vis-caption">Your result also comes with a diet, routine and exercise plan.</p>
    </Frame>
  );
}

/* ---------- Plants ---------- */
const PLANTS = [
  ["tulsi", "Tulsi", "Tridoshic"],
  ["neem", "Neem", "Pitta"],
  ["hibiscus", "Hibiscus", "Pitta"],
  ["turmeric", "Turmeric", "Kapha"],
];
function PlantsDemo() {
  return (
    <Frame>
      <div className="pl-grid">
        {PLANTS.map(([f, n, d]) => (
          <figure key={f} className="pl-tile">
            <img src={`/plant-images/${f}.jpg`} alt={n} loading="lazy" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />
            <figcaption><b>{n}</b><span>{d}</span></figcaption>
          </figure>
        ))}
      </div>
    </Frame>
  );
}

/* ---------- Yoga ---------- */
function YogaDemo() {
  return (
    <Frame>
      <div className="yo">
        <img className="yo-img" src="/yoga-images/vrikshasana.svg" alt="Vrikshasana, tree pose" loading="lazy" />
        <div>
          <p className="yo-name"><b>Vrikshasana</b> <span>Tree Pose</span></p>
          <div className="dev-tags"><span>Kapha</span><span>Beginner</span><span>30-60 sec per side</span></div>
        </div>
      </div>
      <ol className="yo-steps">
        <li>Stand tall and shift weight onto your left foot.</li>
        <li>Place the sole of your right foot on your inner left thigh or calf, avoiding the knee.</li>
        <li>Bring your palms together at your chest or overhead, hold, then switch sides.</li>
      </ol>
      <p className="vis-caption">Precaution: use a wall for support if balance is a concern.</p>
    </Frame>
  );
}

/* ---------- Therapies ---------- */
function TherapyDemo() {
  return (
    <Frame>
      <p className="th-title">Tulsi Tea for Respiratory Health</p>
      <dl className="th-list">
        <div><dt>Plant</dt><dd>Tulsi (Ocimum sanctum)</dd></div>
        <div><dt>Preparation</dt><dd>Boil 10-12 fresh tulsi leaves in 1 cup water for 5 minutes. Add honey and ginger if desired.</dd></div>
        <div><dt>Dosage</dt><dd>1 cup, 2-3 times daily</dd></div>
        <div><dt>Duration</dt><dd>5-7 days</dd></div>
      </dl>
    </Frame>
  );
}

/* ---------- Homeopathy ---------- */
function HomeoDemo() {
  return (
    <Frame>
      <div className="ho-top"><p className="th-title">Arnica Montana</p><span className="rchip w">30C</span></div>
      <p className="ho-src">Leopard's Bane (plant)</p>
      <dl className="th-list">
        <div><dt>Indicated for</dt><dd>Bruising, muscle soreness, trauma, shock after injury</dd></div>
        <div><dt>Usage notes</dt><dd>Commonly used for physical trauma and soreness; not for open wounds without guidance.</dd></div>
      </dl>
    </Frame>
  );
}

/* ---------- Nearby stores ---------- */
function StoresDemo() {
  return (
    <Frame>
      <div className="map">
        <svg viewBox="0 0 320 190" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="320" height="190" fill="#E7F1E0" />
          <path d="M-10 120 C 70 95, 120 150, 200 110 S 300 70, 340 90" stroke="#fff" strokeWidth="14" fill="none" />
          <path d="M60 -10 C 80 50, 60 110, 110 200" stroke="#fff" strokeWidth="10" fill="none" />
          <path d="M230 -10 C 215 60, 250 120, 235 200" stroke="#fff" strokeWidth="9" fill="none" />
          <rect x="120" y="22" width="52" height="34" rx="6" fill="#D3E6C8" />
          <rect x="262" y="120" width="46" height="40" rx="6" fill="#D3E6C8" />
          <rect x="14" y="140" width="40" height="36" rx="6" fill="#D3E6C8" />
        </svg>
        <i className="pin p1" /><i className="pin p2" /><i className="pin p3" /><i className="you" />
      </div>
      <div className="st-list">
        <div><span>Pharmacy</span><em>0.4 km</em></div>
        <div><span>Herbal shop</span><em>0.9 km</em></div>
        <div><span>Ayurvedic store</span><em>1.6 km</em></div>
      </div>
      <p className="vis-caption">From open map data. Shows what is commonly available, not live stock.</p>
    </Frame>
  );
}

/* ---------- Dashboard ---------- */
function DashboardDemo() {
  const items = [["Plant scan", "Tulsi identified", "Today"], ["Symptom check", "Mild cough and sore throat", "Today"], ["Report scan", "Lipid profile, 4 flagged", "Yesterday"], ["Dosha result", "Pitta and Vata", "Last week"]];
  return (
    <Frame>
      <div className="hist">
        {items.map(([t, d, w]) => (
          <div key={t} className="hist-row">
            <span className="hist-dot" />
            <div><b>{t}</b><span>{d}</span></div>
            <em>{w}</em>
          </div>
        ))}
      </div>
      <p className="vis-caption">Saved to your account. Only you can see your history.</p>
    </Frame>
  );
}

const DEMOS = { scanner: ScannerDemo, symptom: SymptomDemo, report: ReportDemo, dosha: DoshaDemo, plants: PlantsDemo, yoga: YogaDemo, therapy: TherapyDemo, homeopathy: HomeoDemo, stores: StoresDemo, dashboard: DashboardDemo };
export function Demo({ kind }) {
  const C = DEMOS[kind];
  return C ? <C /> : null;
}

/* ---------- Call to action band ---------- */
export function CtaBand() {
  return (
    <section className="cta" aria-labelledby="cta-title">
      <div className="cta-inner reveal">
        <div>
          <h2 id="cta-title">Not sure where to start?</h2>
          <p>Take the 3-minute dosha assessment, or snap a photo of a plant you are curious about.</p>
        </div>
        <div className="cta-btns">
          <Link href="/dosha-assessment" className="cta-primary">Find my dosha</Link>
          <Link href="/scanner" className="cta-ghost">Scan a plant</Link>
        </div>
      </div>
    </section>
  );
}

export default function HomeVisualStyles() {
  return (
    <style jsx global>{`
      .demo { position: relative; }
      .demo-head { display: flex; justify-content: flex-end; margin: -4px 0 10px; }
      .demo-tag { display: inline-block; font-size: 11.5px; font-weight: 700; letter-spacing: .04em; color: #2F6B3A; background: var(--green-mint); border: 1px solid rgba(109,190,91,.5); padding: 3px 10px; border-radius: 999px; }
      .corner { position: absolute; width: 22px; height: 22px; border: 3px solid #fff; z-index: 2; filter: drop-shadow(0 1px 3px rgba(0,0,0,.35)); }
      .corner.tl { top: 10px; left: 10px; border-right: none; border-bottom: none; border-top-left-radius: 8px; }
      .corner.tr { top: 10px; right: 10px; border-left: none; border-bottom: none; border-top-right-radius: 8px; }
      .corner.bl { bottom: 10px; left: 10px; border-right: none; border-top: none; border-bottom-left-radius: 8px; }
      .corner.br { bottom: 10px; right: 10px; border-left: none; border-top: none; border-bottom-right-radius: 8px; }
      .scanline { position: absolute; left: 6%; right: 6%; top: 8%; height: 3px; z-index: 2; border-radius: 3px; background: linear-gradient(90deg, transparent, #8CE07A, transparent); box-shadow: 0 0 14px 3px rgba(140,224,122,.7); animation: scanMove 3.4s ease-in-out infinite; }
      .scanline.wide { left: 0; right: 0; }
      @keyframes scanMove { 0%, 100% { top: 8%; opacity: 0; } 12% { opacity: 1; } 50% { top: 90%; opacity: 1; } 62% { opacity: 0; } }

      .hero-device { position: relative; width: 100%; max-width: 400px; margin: 0 auto; padding: 26px 26px 46px; }
      .hd-glow { position: absolute; inset: 4% 0 0; border-radius: 50%; background: radial-gradient(circle, rgba(109,190,91,.35), transparent 68%); animation: breathe 6s ease-in-out infinite; }
      .dev-card { position: relative; background: #fff; border-radius: 26px; padding: 12px; box-shadow: 0 30px 70px rgba(31,61,42,.22), 0 0 0 1px rgba(230,226,212,.9); transform: rotate(-2.5deg); }
      .dev-photo { position: relative; border-radius: 18px; overflow: hidden; aspect-ratio: 4 / 3; background: #E4EEE1; }
      .dev-photo img, .sd-photo img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .dev-body { padding: 14px 8px 8px; }
      .dev-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
      .dev-chip, .sd-chip { display: inline-block; font-size: 12px; font-weight: 700; color: #1F6B2E; background: #DDF2D4; padding: 4px 10px; border-radius: 999px; }
      .dev-body h3 { margin: 8px 0 0; font-size: 24px; color: #1F3D2A; }
      .dev-body p { margin: 0 0 8px; font-size: 13.5px; color: #6F6F62; font-style: italic; }
      .dev-tags { display: flex; gap: 6px; flex-wrap: wrap; margin: 6px 0; }
      .dev-tags span { font-size: 12px; padding: 3px 10px; border-radius: 999px; background: #F2EFE4; color: #55554A; }
      .dev-bar { height: 7px; border-radius: 7px; background: #EAEFE6; overflow: hidden; margin-top: 8px; }
      .dev-bar span { display: block; height: 100%; width: 91%; border-radius: 7px; background: linear-gradient(90deg, #6DBE5B, #2F6B3A); transform-origin: 0 50%; animation: fillBar 5s ease-in-out infinite; }
      @keyframes fillBar { 0% { transform: scaleX(0); } 30%, 85% { transform: scaleX(1); } 100% { transform: scaleX(1); opacity: .4; } }
      .float-card { position: absolute; background: rgba(255,255,255,.96); border: 1px solid #DDE7D9; border-radius: 14px; padding: 9px 14px; box-shadow: 0 14px 30px rgba(31,61,42,.16); font-size: 13.5px; color: #3D3D33; line-height: 1.35; animation: bob 5.5s ease-in-out infinite; }
      .float-card b { display: block; font-size: 11.5px; letter-spacing: .04em; text-transform: uppercase; color: #3A8244; }
      .fc1 { top: 0; right: -6px; }
      .fc2 { bottom: 0; left: -8px; animation-delay: -1.8s; }
      .fc3 { bottom: 12px; right: -4px; animation-delay: -3.4s; }

      .how { padding: clamp(40px, 6vw, 72px) 20px 8px; }
      .how-inner { max-width: 1080px; margin: 0 auto; text-align: center; }
      .how h2 { font-size: clamp(26px, 3.4vw, 34px); color: #1F3D2A; margin-bottom: 28px; }
      .how-steps { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; position: relative; text-align: left; }
      .how-steps::before { content: ""; position: absolute; top: 49px; left: 16%; right: 16%; height: 2px; background: repeating-linear-gradient(90deg, #6DBE5B 0 8px, transparent 8px 16px); opacity: .6; }
      .how-step { position: relative; background: rgba(255,255,255,.9); border: 1px solid var(--line); border-radius: 18px; padding: 24px 22px; }
      .how-ico { width: 52px; height: 52px; border-radius: 50%; background: var(--green-mint); color: #2F7A3A; display: inline-flex; align-items: center; justify-content: center; border: 3px solid #fff; box-shadow: 0 0 0 1px #CFE8C6; margin-bottom: 12px; position: relative; }
      .how-step h3 { margin: 0 0 6px; font-size: 19px; color: #1F3D2A; }
      .how-step p { margin: 0; font-size: 14.5px; line-height: 1.65; color: #55554A; }

      .sd-photo { position: relative; border-radius: 14px; overflow: hidden; aspect-ratio: 4 / 3; background: #E4EEE1; }
      .sd-chip { position: absolute; left: 12px; bottom: 12px; z-index: 3; animation: chipPop 5s ease-in-out infinite; }
      @keyframes chipPop { 0%, 38% { opacity: 0; transform: translateY(8px); } 50%, 88% { opacity: 1; transform: none; } 100% { opacity: 0; } }
      .sd-name { margin: 12px 0 2px; font-size: 15.5px; color: #2B2B24; }

      .typebox { min-height: 56px; display: flex; align-items: center; background: #F7F6EF; border: 1px solid #E4E0D5; border-radius: 14px; padding: 14px 16px; font-size: 16px; color: #2B2B24; margin-bottom: 14px; }
      .caret { display: inline-block; width: 2px; height: 1.15em; background: #3A8244; margin-left: 2px; animation: blink 1s steps(1) infinite; }
      @keyframes blink { 50% { opacity: 0; } }
      .sym-results { display: flex; flex-wrap: wrap; gap: 8px; min-height: 76px; align-content: flex-start; opacity: 0; transform: translateY(8px); transition: opacity .5s ease, transform .5s ease; }
      .sym-results.show { opacity: 1; transform: none; }
      .rchip { font-size: 13px; padding: 6px 12px; border-radius: 999px; font-weight: 600; }
      .rchip.g { background: #E3F3DC; color: #1F6B2E; } .rchip.w { background: #FCEFE3; color: #8A4B1A; } .rchip.b { background: #E4EEF8; color: #2F5683; }

      .rep { position: relative; border: 1px solid #E4E0D5; border-radius: 14px; overflow: hidden; background: #fff; }
      .rep-head, .rep-row { display: grid; grid-template-columns: 1.5fr 1fr .8fr auto; gap: 8px; padding: 10px 14px; font-size: 13.5px; align-items: center; }
      .rep-head { background: #F5F8F2; color: #6F6F62; font-size: 12px; }
      .rep-row { border-top: 1px solid #F0EEE6; }
      .rep-row .flag { font-size: 11.5px; padding: 2px 10px; border-radius: 999px; min-width: 46px; text-align: center; }
      .flag.high { background: #FDECEC; color: #A33A3A; } .flag.low { background: #E4EEF8; color: #2F5683; }
      .rep-row { animation: rowFlash 5s ease-in-out infinite; animation-delay: var(--d); }
      @keyframes rowFlash { 0%, 100% { background: transparent; } 8%, 24% { background: #FFF4E5; } 36% { background: transparent; } }
      .rep-sugg { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }

      .dbar { margin-bottom: 16px; }
      .dbar-top { display: flex; align-items: baseline; gap: 10px; margin-bottom: 6px; }
      .dbar-top b { font-family: var(--font-serif); font-size: 17px; color: #1F3D2A; }
      .dbar-top span { font-size: 13px; color: #8A8A7C; flex: 1; }
      .dbar-top em { font-style: normal; font-weight: 700; color: #2F6B3A; }
      .dbar-track { height: 12px; border-radius: 12px; background: #EAEFE6; overflow: hidden; }
      .dbar-track span { display: block; height: 100%; width: 0; border-radius: 12px; background: linear-gradient(90deg, #6DBE5B, #2F6B3A); transition: width 1.4s cubic-bezier(.2,.8,.2,1); }
      .feature-visual.in .dbar-track span { width: var(--w); }

      .pl-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
      .pl-tile { position: relative; margin: 0; border-radius: 14px; overflow: hidden; aspect-ratio: 1 / 1; background: #EEF3EC; }
      .pl-tile img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .6s ease; }
      .pl-tile:hover img { transform: scale(1.08); }
      .pl-tile figcaption { position: absolute; left: 0; right: 0; bottom: 0; padding: 22px 12px 10px; display: flex; justify-content: space-between; align-items: center; background: linear-gradient(0deg, rgba(20,45,28,.78), transparent); color: #fff; font-size: 14px; }
      .pl-tile figcaption span { font-size: 11.5px; background: rgba(255,255,255,.22); padding: 2px 9px; border-radius: 999px; }

      .yo { display: flex; gap: 14px; align-items: center; margin-bottom: 12px; }
      .yo > div { min-width: 0; }
      .vis .yo-img { width: 96px; height: 96px; flex: 0 0 auto; object-fit: contain; background: #F3F7F1; border-radius: 16px; padding: 8px; animation: bob 5s ease-in-out infinite; }
      .yo-name { margin: 0 0 4px; font-size: 18px; color: #1F3D2A; } .yo-name b { font-family: var(--font-serif); } .yo-name span { font-size: 13.5px; color: #6F6F62; margin-left: 4px; }
      .yo-steps { margin: 0; padding-left: 20px; font-size: 14px; line-height: 1.7; color: #3D3D33; } .yo-steps li::marker { color: #3A8244; font-weight: 700; }

      .th-title { margin: 0 0 10px; font-family: var(--font-serif); font-size: 19px; color: #1F3D2A; }
      .th-list { margin: 0; } .th-list div { padding: 9px 0; border-top: 1px solid #F0EEE6; display: grid; grid-template-columns: 110px minmax(0, 1fr); gap: 10px; }
      .th-list dt { font-size: 12.5px; font-weight: 700; color: #3A8244; } .th-list dd { margin: 0; font-size: 14px; line-height: 1.6; color: #3D3D33; }
      .ho-top { display: flex; justify-content: space-between; align-items: center; } .ho-top .th-title { margin: 0; } .ho-src { margin: 2px 0 10px; font-size: 13.5px; color: #8A8A7C; font-style: italic; }

      .map { position: relative; border-radius: 14px; overflow: hidden; height: 170px; }
      .map svg { width: 100%; height: 100%; display: block; }
      .pin { position: absolute; width: 18px; height: 18px; border-radius: 50% 50% 50% 0; background: #C9764A; transform: rotate(-45deg); box-shadow: 0 3px 6px rgba(0,0,0,.25); }
      .pin::after { content: ""; position: absolute; inset: 5px; border-radius: 50%; background: #fff; }
      .pin::before { content: ""; position: absolute; inset: -6px; border-radius: 50%; border: 2px solid rgba(201,118,74,.55); animation: ping 2.4s ease-out infinite; }
      .p1 { left: 24%; top: 34%; } .p2 { left: 62%; top: 24%; } .p2::before { animation-delay: .8s; } .p3 { left: 76%; top: 62%; } .p3::before { animation-delay: 1.6s; }
      .you { position: absolute; left: 46%; top: 56%; width: 14px; height: 14px; border-radius: 50%; background: #2F7BE0; border: 3px solid #fff; box-shadow: 0 0 0 6px rgba(47,123,224,.25); }
      @keyframes ping { 0% { transform: scale(.6); opacity: 1; } 100% { transform: scale(2.2); opacity: 0; } }
      .st-list { margin-top: 10px; } .st-list div { display: flex; justify-content: space-between; padding: 9px 2px; border-top: 1px solid #F0EEE6; font-size: 14px; } .st-list em { font-style: normal; color: #3A8244; font-weight: 700; }

      .hist-row { display: flex; align-items: center; gap: 12px; padding: 11px 2px; border-top: 1px solid #F0EEE6; } .hist-row:first-child { border-top: none; }
      .hist-dot { width: 10px; height: 10px; border-radius: 50%; background: #6DBE5B; box-shadow: 0 0 0 4px #E3F3DC; flex: 0 0 auto; }
      .hist-row div { flex: 1; min-width: 0; } .hist-row b { display: block; font-size: 14px; color: #2B2B24; } .hist-row span { font-size: 13px; color: #6F6F62; }
      .hist-row em { font-style: normal; font-size: 12px; color: #8A8A7C; }

      .cta { padding: clamp(28px, 5vw, 56px) 20px clamp(40px, 6vw, 72px); }
      .cta-inner { max-width: 1080px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 24px; flex-wrap: wrap; padding: clamp(26px, 4vw, 44px); border-radius: 26px; color: #fff; position: relative; overflow: hidden; background: linear-gradient(135deg, #2F5D3A 0%, #1F3D2A 60%, #2B6B3B 100%); box-shadow: 0 24px 60px rgba(31,61,42,.3); }
      .cta-inner::before { content: ""; position: absolute; width: 320px; height: 320px; right: -80px; top: -120px; border-radius: 50%; background: radial-gradient(circle, rgba(109,190,91,.45), transparent 70%); }
      .cta-inner > * { position: relative; }
      .cta h2 { font-size: clamp(24px, 3.2vw, 34px); margin: 0 0 8px; color: #fff; } .cta p { margin: 0; max-width: 460px; line-height: 1.65; color: #D5E6D0; font-size: 16px; }
      .cta-btns { display: flex; gap: 12px; flex-wrap: wrap; }
      .cta-primary, .cta-ghost { display: inline-block; padding: 14px 26px; border-radius: 999px; text-decoration: none; font-weight: 700; font-size: 15.5px; }
      .cta-primary { background: #fff; color: #1F3D2A; box-shadow: 0 8px 20px rgba(0,0,0,.2); } .cta-primary:hover { transform: translateY(-2px); }
      .cta-ghost { border: 1.5px solid rgba(255,255,255,.7); color: #fff; } .cta-ghost:hover { background: rgba(255,255,255,.14); }

      @media (max-width: 900px) { .how-steps { grid-template-columns: minmax(0, 1fr); } .how-steps::before { display: none; } .hero-device { max-width: 340px; } }
      @media (max-width: 420px) { .cta-primary, .cta-ghost { width: 100%; text-align: center; } .th-list div { grid-template-columns: 1fr; gap: 2px; } .float-card { font-size: 12.5px; padding: 7px 11px; } .fc2 { left: 0; } }
      @media (prefers-reduced-motion: reduce) { .scanline, .sd-chip, .dev-bar span, .rep-row, .pin::before, .float-card, .yo-img, .hd-glow, .caret { animation: none !important; } .sd-chip { opacity: 1; } .dbar-track span { width: var(--w); transition: none; } .sym-results { opacity: 1; transform: none; } }
    `}</style>
  );
}
