import { useRef, useState } from "react";
import OptionList from "../OptionList/OptionList";
import styles from "./SoundList.module.css";
import { useAuth } from "../../hooks/useAuth";
import { defaultSound, previewSound, useCustomSounds, useSoundNames } from "../../sound";
import { deleteSound, uploadSound } from "../../customSounds";

export default function SoundList({ selected, onSelect, onClose }) {
  const { user } = useAuth();
  const names = useSoundNames();
  const customNames = Object.keys(useCustomSounds());
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function upload(event, pick) {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file || !user) return;

    setError("");
    setBusy(true);
    try {
      const name = await uploadSound(user.id, file);
      pick(name);
      previewSound(name);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(name) {
    setError("");
    try {
      await deleteSound(name);
      if (name === selected) onSelect(defaultSound);
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    }
  }

  return (
    <OptionList
      title="Lyd"
      options={names}
      selected={selected}
      onSelect={onSelect}
      onPick={previewSound}
      removable={customNames}
      onRemove={remove}
      onClose={onClose}
      footer={(pick) => (
        <div className={styles.upload}>
          <input ref={input} type="file" accept="audio/*" hidden onChange={(event) => upload(event, pick)} />
          <button className={styles.button} onClick={() => input.current.click()} disabled={busy}>
            {busy ? "Uploader…" : "Upload egen lyd"}
          </button>
          {error && <p className={styles.error}>{error}</p>}
        </div>
      )}
    />
  );
}
