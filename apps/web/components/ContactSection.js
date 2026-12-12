import { useState } from "react";
import { CONTACT_DETAILS } from "../data/contactDetails";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://127.0.0.1:8000";
const SUBJECTS = [
  "General enquiry",
  "Feedback or bug report",
  "Collaboration",
  "Correction to remedy data",
  "Other",
];

export default function ContactSection() {
  const d = CONTACT_DETAILS;
  const [form, setForm] = useState({ name: "", email: "", subject: SUBJECTS[0], message: "", website: "" });
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [error, setError] = useState("");

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const hasDetails = Boolean(
    d.email || d.phone || d.address || d.hours || (d.socials || []).some((x) => x.url)
  );

  async function submit(e) {
    e.preventDefault();
    setStatus("sending");
    setError("");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 60000);
    try {
      const res = await fetch(`${API_BASE}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!res.ok) {
        let msg = "Something went wrong. Please try again.";
        try {
          const j = await res.json();
          if (typeof j.detail === "string") msg = j.detail;
        } catch (err) {}
        throw new Error(msg);
      }
      setStatus("sent");
      setForm({ name: "", email: "", subject: SUBJECTS[0], message: "", website: "" });
    } catch (err) {
      clearTimeout(timer);
      setStatus("error");
      setError(
        err.name === "AbortError"
          ? "The server is waking up. Please wait a moment and try again."
          : err.message || "Couldn't send your message. Please try again."
      );
    }
  }

  return (
    <section id="contact" className="contact">
      <div className="contact-inner">
        <div className="contact-info">
          <h2>Contact Us</h2>
          <p className="contact-lead">Questions, feedback, or a correction to our remedy data? Send us a message.</p>

          {hasDetails && (
            <ul className="contact-list">
              {d.email && <li><span>Email</span><a href={`mailto:${d.email}`}>{d.email}</a></li>}
              {d.phone && <li><span>Phone</span><a href={`tel:${d.phone.replace(/\s+/g, "")}`}>{d.phone}</a></li>}
              {d.address && <li><span>Address</span>{d.address}</li>}
              {d.hours && <li><span>Hours</span>{d.hours}</li>}
              {(d.socials || []).filter((x) => x.url).map((x) => (
                <li key={x.label}><span>{x.label}</span><a href={x.url} target="_blank" rel="noopener noreferrer">{x.url.replace(/^https?:\/\/(www\.)?/, "")}</a></li>
              ))}
            </ul>
          )}
        </div>

        <form className="contact-form" onSubmit={submit}>
          {status === "sent" ? (
            <div className="contact-ok" role="status">
              <strong>Message sent.</strong>
              <p>Thanks for reaching out. We emailed you a copy and will reply soon.</p>
              <button type="button" className="contact-btn ghost" onClick={() => setStatus("idle")}>Send another</button>
            </div>
          ) : (
            <>
              <label>Your name
                <input value={form.name} onChange={set("name")} required minLength={2} maxLength={100} autoComplete="name" />
              </label>
              <label>Email
                <input type="email" value={form.email} onChange={set("email")} required maxLength={254} autoComplete="email" />
              </label>
              <label>Topic
                <select value={form.subject} onChange={set("subject")}>
                  {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
                </select>
              </label>
              <label>Message
                <textarea value={form.message} onChange={set("message")} required minLength={5} maxLength={2000} rows={5} />
              </label>
              {/* honeypot: hidden from people, bots fill it in */}
              <input
                value={form.website} onChange={set("website")} tabIndex={-1} autoComplete="off" aria-hidden="true"
                style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
              />
              {status === "error" && <p className="contact-err" role="alert">{error}</p>}
              <button type="submit" className="contact-btn" disabled={status === "sending"}>
                {status === "sending" ? "Sending..." : "Send message"}
              </button>
            </>
          )}
        </form>
      </div>

      <style jsx global>{`
        .contact { scroll-margin-top: 72px; background: rgba(228, 238, 225, 0.5); border-top: 1px solid rgba(207,224,203,.6); padding: clamp(44px, 7vw, 88px) 20px; font-family: var(--font-sans); color: #2B2B24; }
        .contact-inner { max-width: 1080px; margin: 0 auto; display: grid; grid-template-columns: 1fr 1fr; gap: clamp(28px, 5vw, 64px); align-items: start; }
        .contact h2 { font-family: var(--font-serif); font-size: clamp(28px, 4vw, 40px); margin: 0; }
        .contact-lead { font-size: 16px; color: #55554A; line-height: 1.6; margin: 12px 0 22px; max-width: 460px; }
        .contact-list { list-style: none; margin: 0; padding: 0; }
        .contact-list li { padding: 10px 0; border-bottom: 1px solid #E4E0D5; font-size: 15px; line-height: 1.5; }
        .contact-list span { display: block; font-size: 12.5px; color: #6F6F62; margin-bottom: 2px; }
        .contact-list a { color: #3B6340; word-break: break-word; }
        .contact-form { background: #fff; border: 1px solid #E4E0D5; border-radius: 18px; padding: 24px; box-shadow: 0 10px 30px rgba(43,43,36,.07); position: relative; }
        .contact-form label { display: block; font-size: 13.5px; color: #3D3D33; margin-bottom: 14px; }
        .contact-form input, .contact-form select, .contact-form textarea {
          display: block; width: 100%; box-sizing: border-box; margin-top: 6px; padding: 12px 14px;
          border: 1px solid #D5D2C6; border-radius: 10px; font-size: 15px; font-family: inherit; background: #fff; color: #2B2B24;
        }
        .contact-form textarea { resize: vertical; }
        .contact-form input:focus, .contact-form select:focus, .contact-form textarea:focus { outline: 2px solid #4B7A51; outline-offset: 1px; border-color: #4B7A51; }
        .contact-btn { padding: 13px 24px; border-radius: 10px; border: none; background: #4B7A51; color: #fff; font-size: 15px; cursor: pointer; }
        .contact-btn:hover:not(:disabled) { background: #3B6340; }
        .contact-btn:disabled { opacity: .6; cursor: default; }
        .contact-btn.ghost { background: transparent; color: #3B6340; border: 1px solid #4B7A51; }
        .contact-err { color: #A33A3A; background: #FDECEC; padding: 10px 12px; border-radius: 8px; font-size: 14px; margin: 0 0 14px; }
        .contact-ok { text-align: center; padding: 18px 4px; }
        .contact-ok strong { font-family: var(--font-serif); font-size: 20px; color: #3B6340; }
        .contact-ok p { color: #55554A; line-height: 1.6; margin: 10px 0 18px; }
        @media (max-width: 820px) { .contact-inner { grid-template-columns: minmax(0, 1fr); } }
        .contact-inner > * { min-width: 0; }
        @media (max-width: 420px) { .contact-btn { width: 100%; } }
      `}</style>
    </section>
  );
}
