import { useMemo, useSyncExternalStore } from "react";
import christmas from "./assets/sounds/christmas.mp3";
import forest from "./assets/sounds/forest.mp3";
import piano from "./assets/sounds/piano.mp3";
import sun from "./assets/sounds/sun.mp3";

const files = { Jul: christmas, Skov: forest, Klaver: piano, Sol: sun };

export const builtInSoundNames = Object.keys(files);
export const defaultSound = "Klaver";

// Brugerens egne lyde: { navn: { id, path, url } }. Gemmes under navnet, ligesom de indbyggede lyde
let custom = {};
const listeners = new Set();

function setCustom(next) {
  custom = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setCustomSounds(sounds) {
  Object.values(custom).forEach((sound) => URL.revokeObjectURL(sound.url));
  setCustom(sounds);
}

export function addCustomSound(name, sound) {
  setCustom({ ...custom, [name]: sound });
}

export function removeCustomSound(name) {
  const { [name]: removed, ...rest } = custom;
  if (removed) URL.revokeObjectURL(removed.url);
  setCustom(rest);
}

export function getCustomSounds() {
  return custom;
}

export function useCustomSounds() {
  return useSyncExternalStore(subscribe, getCustomSounds);
}

export function useSoundNames() {
  const sounds = useCustomSounds();
  return useMemo(() => [...builtInSoundNames, ...Object.keys(sounds)], [sounds]);
}

function urlFor(name) {
  if (files[name]) return files[name];
  return custom[name] ? custom[name].url : null;
}

const PREVIEW_TIME = 4000;
let preview = null;

export function stopPreview() {
  if (!preview) return;
  clearTimeout(preview.timeout);
  preview.audio.pause();
  preview = null;
}

export function startRinging(name) {
  const url = urlFor(name);
  if (!url) return () => {};
  stopPreview();

  const audio = new Audio(url);
  audio.loop = true;
  audio.play().catch(() => {});

  return () => audio.pause();
}

export function previewSound(name) {
  stopPreview();
  const url = urlFor(name);
  if (!url) return;

  const audio = new Audio(url);
  audio.play().catch(() => {});
  preview = { audio, timeout: setTimeout(stopPreview, PREVIEW_TIME) };
}
