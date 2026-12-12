import Link from "next/link";
import { CONTACT_DETAILS } from "../data/contactDetails";

const COLS = [
  {
    title: "Tools",
    links: [
      ["Plant Scanner", "/scanner"],
      ["Symptom Checker", "/symptom-checker"],
      ["Report Scanner", "/report-scanner"],
      ["Dosha Assessment", "/dosha-assessment"],
    ],
  },
  {
    title: "Learn",
    links: [
      ["Explore Plants", "/plants"],
      ["Yoga", "/yoga"],
      ["Therapies", "/therapies"],
      ["Homeopathy", "/homeopathy"],
    ],
  },
  {
    title: "Your account",
    links: [
      ["Sign in", "/signin"],
      ["Dashboard", "/dashboard"],
      ["My Garden", "/my-garden"],
      ["Nearby Stores", "/nearby-stores"],
    ],
  },
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="ft-inner">
        <div className="ft-brand">
          <p className="ft-logo">NatureVeda</p>
          <p className="ft-tag">
            Ayurveda, homeopathy and naturopathy, explained clearly and backed by modern tools.
          </p>
          {CONTACT_DETAILS.email && (
            <a className="ft-mail" href={`mailto:${CONTACT_DETAILS.email}`}>{CONTACT_DETAILS.email}</a>
          )}
        </div>
        {COLS.map((col) => (
          <nav key={col.title} aria-label={col.title} className="ft-col">
            <p className="ft-h">{col.title}</p>
            {col.links.map(([label, href]) => (
              <Link key={href} href={href} className="ft-link">{label}</Link>
            ))}
          </nav>
        ))}
      </div>
      <div className="ft-base">
        <p>
          NatureVeda shares traditional wellness information. It is not medical advice, diagnosis or
          treatment. For emergencies, contact a doctor or your local emergency number.
        </p>
        <p>© {new Date().getFullYear()} NatureVeda · Team Abhedya, SRMCEM Lucknow</p>
      </div>

      <style jsx global>{`
        .site-footer { margin-top: 40px; flex-shrink: 0; border-top: 3px solid #6DBE5B; background: #1F3D2A; color: #D9E6D5; font-family: var(--font-sans); }
        .ft-inner {
          max-width: 1080px; margin: 0 auto; padding: 48px 20px 28px;
          display: grid; grid-template-columns: 1.5fr 1fr 1fr 1fr; gap: 32px;
        }
        .ft-logo { font-family: var(--font-serif); font-size: 24px; color: #fff; margin: 0 0 8px; }
        .ft-tag { margin: 0 0 12px; font-size: 14.5px; line-height: 1.65; color: #B9CFB4; max-width: 300px; }
        .ft-mail { color: #F0D9A0; font-size: 14.5px; word-break: break-all; }
        .ft-h { margin: 0 0 12px; font-size: 13px; letter-spacing: .08em; text-transform: uppercase; color: #8FD27D; }
        .ft-col { display: flex; flex-direction: column; }
        .ft-link { color: #E5EFE1; text-decoration: none; font-size: 14.5px; padding: 5px 0; width: fit-content; }
        .ft-link:hover { color: #fff; text-decoration: underline; text-underline-offset: 3px; }
        .ft-base {
          max-width: 1080px; margin: 0 auto; padding: 18px 20px 28px;
          border-top: 1px solid rgba(255,255,255,.12); font-size: 12.5px; line-height: 1.65; color: #9DBA98;
          display: flex; justify-content: space-between; gap: 24px; flex-wrap: wrap;
        }
        .ft-base p { margin: 0; max-width: 620px; }
        @media (max-width: 820px) { .ft-inner { grid-template-columns: 1fr 1fr; } .ft-brand { grid-column: 1 / -1; } }
        @media (max-width: 420px) { .ft-inner { grid-template-columns: 1fr; padding-top: 36px; } }
      `}</style>
    </footer>
  );
}
