import { useEffect, useRef, useState } from "react";
import styles from "./MemoryChallenge.module.css";

const levels = {
  Let: { size: 3, tiles: 3, showMs: 2500 },
  Mellem: { size: 4, tiles: 5, showMs: 2500 },
  Svær: { size: 5, tiles: 7, showMs: 3000 },
};

// Pause efter et rigtigt eller forkert svar, før næste runde starter
const RIGHT_PAUSE = 700;
const WRONG_PAUSE = 1400;

function makePattern(size, tiles) {
  const all = Array.from({ length: size * size }, (_, i) => i);
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all.slice(0, tiles);
}

// Nogle felter lyser kort op og skal derefter trykkes på igen. onDone kaldes, når alle runder er klaret
export default function MemoryChallenge({ difficulty, count, onDone }) {
  const level = levels[difficulty] || levels.Mellem;
  const [pattern, setPattern] = useState(() => makePattern(level.size, level.tiles));
  const [picked, setPicked] = useState([]);
  const [wrongTile, setWrongTile] = useState(null);
  const [phase, setPhase] = useState("show"); // show, guess, right, wrong
  const [solved, setSolved] = useState(0);

  // onDone kan skifte ved hver gengivelse, så den gemmes i en ref og ikke nulstiller nedtællingerne
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    if (phase === "guess") return;

    function newRound() {
      setPattern(makePattern(level.size, level.tiles));
      setPicked([]);
      setWrongTile(null);
      setPhase("show");
    }

    const wait = phase === "show" ? level.showMs : phase === "right" ? RIGHT_PAUSE : WRONG_PAUSE;
    const timeout = setTimeout(() => {
      if (phase === "show") setPhase("guess");
      else if (phase === "wrong") newRound();
      else if (solved + 1 >= count) onDoneRef.current();
      else {
        setSolved(solved + 1);
        newRound();
      }
    }, wait);
    return () => clearTimeout(timeout);
  }, [phase, solved, count, level]);

  function tap(index) {
    if (phase !== "guess" || picked.includes(index)) return;
    if (!pattern.includes(index)) {
      setWrongTile(index);
      setPhase("wrong");
      return;
    }
    const next = [...picked, index];
    setPicked(next);
    if (next.length === pattern.length) setPhase("right");
  }

  function tileClass(index) {
    if (index === wrongTile) return styles.wrong;
    if (phase === "show" || phase === "wrong") return pattern.includes(index) ? styles.lit : styles.tile;
    if (phase === "right") return styles.right;
    return picked.includes(index) ? styles.lit : styles.tile;
  }

  let status = "Husk de lyse felter";
  if (phase === "guess") status = `Tryk på felterne (${picked.length}/${pattern.length})`;
  if (phase === "right") status = "Rigtigt!";
  if (phase === "wrong") status = "Forkert – ny runde";

  return (
    <div className={styles.challenge}>
      <div className={styles.progress} aria-label={`Runde ${solved + 1} af ${count}`}>
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className={i < solved ? styles.dotDone : i === solved ? styles.dotNow : styles.dot} />
        ))}
      </div>

      <p className={styles.status} aria-live="polite">
        {status}
      </p>

      <div className={styles.grid} style={{ gridTemplateColumns: `repeat(${level.size}, 1fr)` }}>
        {Array.from({ length: level.size * level.size }, (_, i) => (
          <button
            key={i}
            className={tileClass(i)}
            onClick={() => tap(i)}
            disabled={phase !== "guess"}
            aria-label={`Felt ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
