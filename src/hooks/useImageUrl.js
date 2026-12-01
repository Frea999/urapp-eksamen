import { useEffect, useState } from "react";
import { downloadBackground } from "../images";
import { useAuth } from "./useAuth";

const MAX_RETRIES = 4;

export default function useImageUrl(path) {
  const [loaded, setLoaded] = useState({ path: null, url: null });
  const { user } = useAuth();
  const userId = user ? user.id : null;

  useEffect(() => {
    if (!path) return;
    let cancelled = false;
    let objectUrl = null;
    let timer = null;

    // Hentningen prøves igen, hvis nettet eller login ikke var klar første gang
    function load(attempt) {
      downloadBackground(path)
        .then((blob) => {
          if (cancelled) return;
          objectUrl = URL.createObjectURL(blob);
          setLoaded({ path, url: objectUrl });
        })
        .catch(() => {
          if (!cancelled && attempt < MAX_RETRIES) timer = setTimeout(() => load(attempt + 1), 1500 * (attempt + 1));
        });
    }
    load(0);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [path, userId]);

  return loaded.path === path ? loaded.url : null;
}
