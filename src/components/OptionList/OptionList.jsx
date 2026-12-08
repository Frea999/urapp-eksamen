import { useState } from "react";
import Sheet from "../Sheet/Sheet";
import styles from "./OptionList.module.css";
import { stopPreview } from "../../sound";

// Valget gælder først, når brugeren trykker på fluebenet (onSelect). Krydset lukker uden at gemme
// customPlaceholder gør, at brugeren selv kan skrive en værdi
// removable er de valgmuligheder, der kan slettes med onRemove (skal give true, når den er slettet)
// onPick kaldes, når brugeren trykker på en valgmulighed. footer kan være en funktion, der får pick
export default function OptionList({
  title,
  options,
  selected,
  onSelect,
  onPick,
  onClose,
  customPlaceholder,
  removable = [],
  onRemove,
  footer,
}) {
  const [picked, setPicked] = useState(selected);
  const isCustom = Boolean(customPlaceholder) && !options.includes(picked);
  const [text, setText] = useState(isCustom ? selected : "");

  function pick(option) {
    setPicked(option);
    if (onPick) onPick(option);
  }

  async function remove(option) {
    if (!(await onRemove(option))) return;
    setPicked((current) => (current === option ? options.find((o) => o !== option) : current));
  }

  function save() {
    stopPreview();
    onSelect(picked);
    onClose();
  }

  function close() {
    stopPreview();
    onClose();
  }

  return (
    <Sheet title={title} onClose={close} onSave={save}>
      <div className={styles.list}>
        {options.map((option) => (
          <div key={option} className={option === picked ? styles.selected : styles.option}>
            <button className={styles.pick} onClick={() => pick(option)}>
              {option}
            </button>
            {removable.includes(option) && (
              <button className={styles.remove} onClick={() => remove(option)} aria-label={`Slet ${option}`}>
                ×
              </button>
            )}
          </div>
        ))}
        {typeof footer === "function" ? footer(pick) : footer}
        {customPlaceholder && (
          <div className={isCustom ? styles.customSelected : styles.custom}>
            <input
              className={styles.input}
              value={text}
              onChange={(event) => {
                setText(event.target.value);
                if (event.target.value.trim()) setPicked(event.target.value.trim());
              }}
              placeholder={customPlaceholder}
              maxLength={30}
              aria-label={customPlaceholder}
            />
          </div>
        )}
      </div>
    </Sheet>
  );
}
