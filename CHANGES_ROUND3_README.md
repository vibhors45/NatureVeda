# NatureVeda — Dosha Assessment Fixes

```
cd ~
cp -r naturveda-round3-update/* NatureVeda/
cd NatureVeda
git status
git add .
git commit -m "Trim dosha assessment to 14 questions, add Other option, fix perceived back-navigation"
git push
```

## What was actually wrong vs. what was requested

**"Click goes to previous question" bug:** I re-checked this carefully —
the real issue was Q12 ("When stressed"), where before my earlier fix, all
3 options showed the exact same text (" you tend to"). Clicking any of
them DID advance to the next question correctly, but since all 3 buttons
looked identical, it visually appeared like nothing happened / like it
went backward. That was already fixed in the previous push. I re-verified
the fix is live and re-checked all 14 remaining questions for any other
duplicate option text — none found, confirmed programmatically.

I also hardened the button `key` (now `${step}-${idx}` instead of
`option.text`) as a defensive safety measure, even though no actual key
collision existed.

**If you still see this behavior after deploying**, it's worth a hard
refresh (Cmd+Shift+R) or testing in a private/incognito window — could be
a stale cached bundle from before this fix.

## 1. Trimmed 20 → 14 questions

Removed genuine redundancies rather than cutting randomly:
- "Under pressure at work/deadlines" — duplicated "When stressed"
- "Which weather bothers you most" — duplicated "temperature preference"
  (merged into one combined question)
- "How is your hair?" / "How would you describe your eyes?" — dropped as
  the least reliable self-assessment markers compared to skin/frame/joints
- "How is your thirst level?" — dropped as a minor/less distinguishing
  marker
- "Appetite" and "digestion" — merged into a single combined question
  since they're closely related physiologically

Final breakdown: 3 Physical, 4 Physiological, 4 Mental, 3 Lifestyle = 14.

## 2. "Other" free-text option on every question

Each question now has a 4th option: "Other (describe in your own words)".
Selecting it shows a text box instead of advancing immediately — you type
your answer, hit Continue, and it moves to the next question.

**Scoring:** "Other" answers are NOT counted toward Vata/Pitta/Kapha (free
text doesn't map cleanly to a dosha) — they're saved as notes and shown
back to you on the results page under "Your Own Notes" instead. The
percentage math only divides by the number of scoreable (non-Other)
answers, so picking "Other" a few times doesn't skew your real result.

**Edge case handled:** if someone picks "Other" for literally every
question, there's nothing to score — the results page shows a clear
message about that instead of crashing or showing a fake 0%/0%/0% result,
and still displays their notes.

## Testing performed before packaging

- Programmatically verified all 14 questions have exactly 4 options, no
  duplicate text within a question, and the Other option correctly has
  `dosha: null` on every single question.
- Ran the scoring logic against 4 scenarios: all-one-dosha, a realistic
  mix including 2 "Other" answers, all-"Other" (the zero-division edge
  case), and a balanced/tridoshic case — all returned correct, sane
  results.
- Both files pass an esbuild syntax bundle check.
