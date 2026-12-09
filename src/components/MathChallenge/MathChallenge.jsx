import { useCallback, useEffect, useState } from "react";
import { makeProblem } from "../../mathProblems";
import styles from "./MathChallenge.module.css";

const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "slet", "0", "ok"];

// Viser regnestykker et ad gangen. onDone kaldes, når alle er løst rigtigt
export default function MathChallenge({ difficulty, count, onDone }) {
  const [problem, setProblem] = useState(() => makeProblem(difficulty));
  const [solved, setSolved] = useState(0);
  const [input, setInput] = useState("");
  const [wrong, setWrong] = useState(0);

  const press = useCallback(
    (key) => {
      if (key === "slet") {
        setInput((text) => text.slice(0, -1));
        return;
      }
      if (key === "ok") {
        if (!input) return;
        if (Number(input) === problem.answer) {
          if (solved + 1 >= count) {
            onDone();
            return;
          }
          setSolved(solved + 1);
          setProblem(makeProblem(difficulty));
        } else {
          // Tæller op, så rystet starter forfra ved hvert forkert svar
          setWrong((n) => n + 1);
        }
        setInput("");
        return;
      }
      setInput((text) => (text.length < 5 ? text + key : text));
    },
    [input, problem, solved, count, difficulty, onDone]
  );

  // Gør det muligt at svare med tastaturet på en computer
  useEffect(() => {
    function onKey(event) {
      if (/^[0-9]$/.test(event.key)) press(event.key);
      else if (event.key === "Backspace") press("slet");
      else if (event.key === "Enter") press("ok");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [press]);

  return (
    <div className={styles.challenge}>
      <div className={styles.progress} aria-label={`Opgave ${solved + 1} af ${count}`}>
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className={i < solved ? styles.dotDone : i === solved ? styles.dotNow : styles.dot} />
        ))}
      </div>

      <p className={styles.problem}>{problem.text} =</p>
      <p key={wrong} className={`${styles.answer} ${wrong > 0 && !input ? styles.shake : ""}`} aria-live="polite">
        {input || (wrong > 0 ? "Prøv igen" : "?")}
      </p>

      <div className={styles.keypad}>
        {keys.map((key) => (
          <button
            key={key}
            className={key === "ok" ? styles.ok : key === "slet" ? styles.erase : styles.key}
            onClick={() => press(key)}
            aria-label={key === "slet" ? "Slet" : key === "ok" ? "Svar" : key}
          >
            {key === "slet" ? "⌫" : key === "ok" ? "✓" : key}
          </button>
        ))}
      </div>
    </div>
  );
}
