import { useState } from "react";
import NavBar from "../components/NavBar";
import { doshaQuestions } from "../data/doshaQuestions";
import wellnessPlans from "../data/dosha_wellness_plans.json";
import { saveHistory } from "../lib/supabaseClient";

const DOSHAS = ["Vata", "Pitta", "Kapha"];

export default function DoshaAssessment() {
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0); // question index
  // Each entry is either a dosha string ("Vata"/"Pitta"/"Kapha") or
  // { other: "free text" } for a question answered via "Other".
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const [showOtherInput, setShowOtherInput] = useState(false);
  const [otherText, setOtherText] = useState("");

  const totalQuestions = doshaQuestions.length;
  const currentQuestion = doshaQuestions[step];
  const progressPercent = Math.round((step / totalQuestions) * 100);

  // Records the given answer and moves to the next question (or finishes).
  // This is the ONLY place that advances `step` -- always forward, never
  // back, regardless of which option (including "Other") was chosen.
  function recordAnswerAndAdvance(answerValue) {
    const updatedAnswers = [...answers, answerValue];
    setAnswers(updatedAnswers);
    setShowOtherInput(false);
    setOtherText("");

    if (step + 1 < totalQuestions) {
      setStep(step + 1);
    } else {
      const finalResult = calculateResult(updatedAnswers);
      setResult(finalResult);

      // Fire-and-forget: save to the signed-in user's history.
      if (!finalResult.noScoreableAnswers) {
        const label = finalResult.isTridoshic
          ? "Tridoshic"
          : finalResult.secondary
          ? `${finalResult.primary}-${finalResult.secondary}`
          : finalResult.primary;
        saveHistory(
          "dosha_assessment",
          `Assessment result: ${label}`,
          finalResult
        ).catch((e) => console.error("Failed to save dosha assessment history:", e));
      }
    }
  }

  function handleOptionClick(option) {
    if (option.dosha === null) {
      // "Other" selected -- show the free-text box instead of advancing
      // immediately, so the person can actually type their answer first.
      setShowOtherInput(true);
      return;
    }
    recordAnswerAndAdvance(option.dosha);
  }

  function handleOtherSubmit(e) {
    e.preventDefault();
    recordAnswerAndAdvance({ other: otherText.trim() || "(no detail given)" });
  }

  function handleBack() {
    if (step > 0) {
      setAnswers(answers.slice(0, -1));
      setStep(step - 1);
      setShowOtherInput(false);
      setOtherText("");
    }
  }

  function calculateResult(allAnswers) {
    // Only answers that are an actual dosha string count toward scoring --
    // "Other" answers are stored as notes but excluded from the tally,
    // since free text doesn't map cleanly to Vata/Pitta/Kapha.
    const scored = allAnswers.filter((a) => typeof a === "string");
    const otherNotes = allAnswers.filter((a) => typeof a === "object");

    const counts = { Vata: 0, Pitta: 0, Kapha: 0 };
    scored.forEach((d) => {
      counts[d] += 1;
    });

    const total = scored.length;

    if (total === 0) {
      // Everyone picked "Other" -- nothing to score. Rare, but handle it
      // rather than dividing by zero.
      return {
        percentages: DOSHAS.map((d) => ({ dosha: d, percent: 0 })),
        primary: null,
        secondary: null,
        isTridoshic: false,
        noScoreableAnswers: true,
        otherNotes,
      };
    }

    const percentages = DOSHAS.map((d) => ({
      dosha: d,
      percent: Math.round((counts[d] / total) * 100),
    })).sort((a, b) => b.percent - a.percent);

    const [first, second] = percentages;
    const isDualDosha = first.percent - second.percent <= 15;
    const isTridoshic =
      percentages[0].percent - percentages[2].percent <= 10;

    return {
      percentages,
      primary: first.dosha,
      secondary: isDualDosha ? second.dosha : null,
      isTridoshic,
      noScoreableAnswers: false,
      otherNotes,
    };
  }

  function restart() {
    setStep(0);
    setAnswers([]);
    setResult(null);
    setShowOtherInput(false);
    setOtherText("");
  }

  // --- Intro screen ---
  if (!started) {
    return (
      <div style={styles.container}>
        <NavBar />
        <h1 style={styles.heading}>Discover Your Dosha</h1>
        <p style={styles.subtext}>
          Answer {totalQuestions} quick questions about your body, mind, and
          lifestyle to uncover your unique Ayurvedic constitution (Prakriti),
          and get a wellness plan tailored to you. If none of the options
          quite fit, you can describe your own answer instead.
        </p>
        <button style={styles.primaryButton} onClick={() => setStarted(true)}>
          Start Assessment
        </button>
      </div>
    );
  }

  // --- Results screen ---
  if (result) {
    const planKey = result.noScoreableAnswers || result.isTridoshic ? null : result.primary;
    const plan = planKey ? wellnessPlans[planKey] : null;

    return (
      <div style={styles.container}>
        <NavBar />
        <h1 style={styles.heading}>Your Constitution</h1>

        {result.noScoreableAnswers ? (
          <p style={styles.resultHeadline}>
            You described every answer in your own words, so there isn't
            enough to calculate a dosha breakdown from. Your notes are saved
            below — consider retaking the assessment using the standard
            options for at least a few questions to get a wellness plan.
          </p>
        ) : result.isTridoshic ? (
          <p style={styles.resultHeadline}>You are Tridoshic — a balanced mix of all three doshas.</p>
        ) : (
          <p style={styles.resultHeadline}>
            You are primarily <strong>{result.primary}</strong>
            {result.secondary ? ` with a secondary ${result.secondary} influence` : ""}.
          </p>
        )}

        {!result.noScoreableAnswers && (
          <div style={styles.barChart}>
            {result.percentages.map(({ dosha, percent }) => (
              <div key={dosha} style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>{dosha}</span>
                  <span>{percent}%</span>
                </div>
                <div style={styles.barTrack}>
                  <div style={{ ...styles.barFill, width: `${percent}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {result.otherNotes && result.otherNotes.length > 0 && (
          <div style={styles.otherNotesBox}>
            <h3 style={styles.smallHeading}>Your Own Notes</h3>
            {result.otherNotes.map((note, i) => (
              <p key={i} style={styles.otherNoteItem}>
                "{note.other}"
              </p>
            ))}
          </div>
        )}

        {plan && (
          <div style={styles.planSection}>
            <h2 style={styles.subheading}>Your Personalized Wellness Plan</h2>
            <p>{plan.summary}</p>

            <h3 style={styles.smallHeading}>Diet — Favor</h3>
            <ul>{plan.diet.favor.map((item) => <li key={item}>{item}</li>)}</ul>

            <h3 style={styles.smallHeading}>Diet — Reduce</h3>
            <ul>{plan.diet.reduce.map((item) => <li key={item}>{item}</li>)}</ul>

            <h3 style={styles.smallHeading}>Daily Routine</h3>
            <p>Wake: {plan.daily_routine.wake_time} &middot; Sleep: {plan.daily_routine.sleep_time}</p>
            <p>{plan.daily_routine.notes}</p>

            <h3 style={styles.smallHeading}>Recommended Exercise</h3>
            <p>{plan.exercise.type}: {plan.exercise.examples.join(", ")}</p>
            <p>{plan.exercise.notes}</p>

            <h3 style={styles.smallHeading}>Seasonal Note</h3>
            <p>{plan.seasonal_note}</p>
          </div>
        )}

        {!result.noScoreableAnswers && result.isTridoshic && (
          <p style={styles.subtext}>
            Since your constitution is balanced across all three doshas, focus
            on maintaining overall routine consistency and observe which
            imbalances arise seasonally rather than following a single
            dosha-specific plan.
          </p>
        )}

        <button style={styles.secondaryButton} onClick={restart}>
          Retake Assessment
        </button>
      </div>
    );
  }

  // --- Question screen ---
  return (
    <div style={styles.container}>
      <NavBar />
      <div style={styles.progressTrack}>
        <div style={{ ...styles.progressFill, width: `${progressPercent}%` }} />
      </div>
      <p style={styles.questionCount}>
        Question {step + 1} of {totalQuestions}
      </p>
      <h2 style={styles.heading}>{currentQuestion.question}</h2>

      <div style={styles.optionsList}>
        {currentQuestion.options.map((option, idx) => (
          <button
            key={`${step}-${idx}`}
            style={styles.optionButton}
            onClick={() => handleOptionClick(option)}
          >
            {option.text}
          </button>
        ))}
      </div>

      {showOtherInput && (
        <form onSubmit={handleOtherSubmit} style={styles.otherForm}>
          <textarea
            autoFocus
            value={otherText}
            onChange={(e) => setOtherText(e.target.value)}
            placeholder="Describe your answer in your own words..."
            style={styles.otherTextarea}
            rows={3}
          />
          <button type="submit" style={styles.primaryButtonSmall}>
            Continue
          </button>
        </form>
      )}

      {step > 0 && (
        <button style={styles.backButton} onClick={handleBack}>
          Back
        </button>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: 600,
    margin: "60px auto",
    padding: "0 24px",
    fontFamily: "var(--font-serif)",
  },
  heading: { fontSize: 28, marginBottom: 12 },
  subheading: { fontSize: 22, marginTop: 24, marginBottom: 8 },
  smallHeading: { fontSize: 16, marginTop: 16, marginBottom: 4 },
  subtext: { fontSize: 15, color: "#555", marginBottom: 24, lineHeight: 1.5 },
  questionCount: { fontSize: 13, color: "#888", marginBottom: 8 },
  resultHeadline: { fontSize: 18, marginBottom: 24 },
  primaryButton: {
    padding: "14px 28px",
    backgroundColor: "#2d5a3d",
    color: "#fff",
    border: "none",
    borderRadius: 999,
    fontSize: 16,
    cursor: "pointer",
  },
  primaryButtonSmall: {
    padding: "10px 20px",
    backgroundColor: "#2d5a3d",
    color: "#fff",
    border: "none",
    borderRadius: 999,
    fontSize: 14,
    cursor: "pointer",
    marginTop: 8,
  },
  secondaryButton: {
    padding: "12px 24px",
    backgroundColor: "transparent",
    color: "#2d5a3d",
    border: "1px solid #2d5a3d",
    borderRadius: 999,
    fontSize: 15,
    cursor: "pointer",
    marginTop: 24,
  },
  backButton: {
    marginTop: 16,
    background: "none",
    border: "none",
    color: "#888",
    cursor: "pointer",
    fontSize: 14,
    textDecoration: "underline",
  },
  optionsList: { display: "flex", flexDirection: "column", gap: 12, marginTop: 20 },
  optionButton: {
    padding: "16px 20px",
    textAlign: "left",
    border: "1px solid #ddd",
    borderRadius: 12,
    backgroundColor: "#fafafa",
    fontSize: 15,
    cursor: "pointer",
    boxSizing: "border-box",
    width: "100%",
  },
  otherForm: { marginTop: 16 },
  otherTextarea: {
    width: "100%",
    padding: 14,
    borderRadius: 12,
    border: "1px solid #ddd",
    fontSize: 15,
    fontFamily: "inherit",
    boxSizing: "border-box",
    resize: "vertical",
  },
  otherNotesBox: {
    marginTop: 16,
    padding: 16,
    backgroundColor: "#f6f4ee",
    borderRadius: 12,
  },
  otherNoteItem: { fontStyle: "italic", color: "#555", marginBottom: 6 },
  progressTrack: {
    height: 6,
    backgroundColor: "#eee",
    borderRadius: 999,
    overflow: "hidden",
    marginBottom: 12,
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#2d5a3d",
    transition: "width 0.3s ease",
  },
  barChart: { marginTop: 20, marginBottom: 20 },
  barTrack: {
    height: 10,
    backgroundColor: "#eee",
    borderRadius: 999,
    overflow: "hidden",
    marginTop: 4,
  },
  barFill: {
    height: "100%",
    backgroundColor: "#2d5a3d",
  },
  planSection: {
    marginTop: 24,
    padding: 20,
    backgroundColor: "#f6f4ee",
    borderRadius: 16,
  },
};
