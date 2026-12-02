import { useState } from "react";
import Sheet from "../Sheet/Sheet";
import styles from "./OptionList.module.css";

// customPlaceholder gør, at brugeren selv kan skrive en værdi
export default function OptionList({ title, options, selected, onSelect, onClose, customPlaceholder }) {
  const isCustom = Boolean(customPlaceholder) && !options.includes(selected);
  const [text, setText] = useState(isCustom ? selected : "");

  return (
    <Sheet title={title} onClose={onClose}>
      {(close) => (
        <div className={styles.list}>
          {options.map((option) => (
            <button
              key={option}
              className={option === selected ? styles.selected : styles.option}
              onClick={() => {
                onSelect(option);
                close();
              }}
            >
              {option}
            </button>
          ))}
          {customPlaceholder && (
            <form
              className={isCustom ? styles.customSelected : styles.custom}
              onSubmit={(event) => {
                event.preventDefault();
                if (!text.trim()) return;
                onSelect(text.trim());
                close();
              }}
            >
              <input
                className={styles.input}
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder={customPlaceholder}
                maxLength={30}
                aria-label={customPlaceholder}
              />
              <button className={styles.use} disabled={!text.trim()}>
                Brug
              </button>
            </form>
          )}
        </div>
      )}
    </Sheet>
  );
}
