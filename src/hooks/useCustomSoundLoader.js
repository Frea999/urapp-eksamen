import { useEffect } from "react";
import { loadCustomSounds } from "../customSounds";
import { setCustomSounds } from "../sound";
import { useAuth } from "./useAuth";

// Henter brugerens egne lyde, så de er klar, når en alarm eller timer ringer
export default function useCustomSoundLoader() {
  const { user } = useAuth();
  const userId = user ? user.id : null;

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    loadCustomSounds().then((sounds) => {
      if (cancelled) Object.values(sounds).forEach((sound) => URL.revokeObjectURL(sound.url));
      else setCustomSounds(sounds);
    });

    return () => {
      cancelled = true;
      setCustomSounds({});
    };
  }, [userId]);
}
