import { useEffect, useState } from "react";

const SAMPLE_SIZE = 32;
const LIGHT_LIMIT = 130; // gennemsnitlig lysstyrke (0-255), hvor billedet regnes for lyst

// Er billedet lyst (true) eller mørkt (false)? null, mens det beregnes
export default function useImageBrightness(url) {
  const [result, setResult] = useState({ url: null, light: false });

  useEffect(() => {
    if (!url) return;
    let cancelled = false;
    const image = new Image();

    image.onload = () => {
      if (cancelled) return;
      const canvas = document.createElement("canvas");
      canvas.width = SAMPLE_SIZE;
      canvas.height = SAMPLE_SIZE;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      context.drawImage(image, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
      const { data } = context.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
      let total = 0;
      for (let i = 0; i < data.length; i += 4) total += (data[i] * 299 + data[i + 1] * 587 + data[i + 2] * 114) / 1000;
      setResult({ url, light: total / (SAMPLE_SIZE * SAMPLE_SIZE) > LIGHT_LIMIT });
    };
    image.onerror = () => {
      if (!cancelled) setResult({ url, light: false });
    };
    image.src = url;

    return () => {
      cancelled = true;
    };
  }, [url]);

  return url && result.url === url ? result.light : null;
}
