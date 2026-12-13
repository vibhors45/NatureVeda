import { useEffect, useState } from "react";
import "../styles/globals.css";
import Head from "next/head";
import { useRouter } from "next/router";
import AuthEffects from "../components/AuthEffects";
import Floaters from "../components/Floaters";
import BackdropFader from "../components/BackdropFader";
import BranchEdges from "../components/BranchEdges";
import ScrollUI from "../components/ScrollUI";
import Footer from "../components/Footer";
import SiteNav from "../components/SiteNav";

export default function App({ Component, pageProps }) {
  const router = useRouter();
  // Brief splash screen on first load: visible, then fades out, then
  // unmounts entirely so it doesn't sit in the DOM (or block clicks)
  // after it's done.
  const [splashPhase, setSplashPhase] = useState("visible");

  useEffect(() => {
    const fadeTimer = setTimeout(() => setSplashPhase("fading"), 1100);
    const removeTimer = setTimeout(() => setSplashPhase("gone"), 1500);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  return (
    <>
      <Head>
        {/* Required for responsive scaling to actually work on mobile browsers */}
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=5"
        />
        <title>NatureVeda: plant ID, symptoms, reports, dosha</title>
        <meta
          name="description"
          content="Identify medicinal plants, understand symptoms and lab reports, and find your dosha, with Ayurveda, homeopathy and yoga guidance."
        />
      </Head>

      {splashPhase !== "gone" && (
        <div
          className={
            "splash-screen" +
            (splashPhase === "fading" ? " splash-fade-out" : "")
          }
        >
          {/* Swap /logo.png for the real logo file once it's added to
              apps/web/public/ -- this just hides itself if missing so
              it never shows a broken-image icon in the meantime. */}
          <img
            src="/logo.png"
            alt="NatureVeda"
            className="splash-logo"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
          <p className="splash-title">NatureVeda</p>
        </div>
      )}

      {/* Shared ambient layers: fading nature photos, then floating botanicals on top */}
      <BackdropFader />
      <BranchEdges />
      <Floaters />
      <ScrollUI />

      <SiteNav />
      <div key={router.pathname} className="page-fade">
        <Component {...pageProps} />
      </div>
      <Footer />
      <AuthEffects />
    </>
  );
}