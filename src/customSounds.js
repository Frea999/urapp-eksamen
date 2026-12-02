import { supabase } from "./supabase";
import { addCustomSound, builtInSoundNames, getCustomSounds, removeCustomSound } from "./sound";

const BUCKET = "user-sounds";
const TABLE = "user_sounds";
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_SOUNDS = 10;
const MAX_NAME_LENGTH = 30;

// Filnavnene er unikke og ændres aldrig, så lyden gemmes i browserens cache og kan ringe uden at vente på nettet
const CACHE_NAME = "ur-sounds";

async function openCache() {
  try {
    return "caches" in window ? await caches.open(CACHE_NAME) : null;
  } catch {
    return null;
  }
}

function cacheKey(path) {
  return `${window.location.origin}/__sounds/${path}`;
}

async function download(path) {
  const cache = await openCache();
  const cached = cache && (await cache.match(cacheKey(path)));
  if (cached) return cached.blob();

  const { data, error } = await supabase.storage.from(BUCKET).download(path);
  if (error) throw error;
  if (cache) cache.put(cacheKey(path), new Response(data)).catch(() => {});
  return data;
}

async function forget(path) {
  const cache = await openCache();
  if (cache) cache.delete(cacheKey(path));
}

export async function loadCustomSounds() {
  if (!supabase) return {};
  const { data, error } = await supabase.from(TABLE).select("id, name, path").order("created_at");
  if (error) return {};

  const sounds = {};
  await Promise.all(
    data.map(async (row) => {
      try {
        const blob = await download(row.path);
        sounds[row.name] = { id: row.id, path: row.path, url: URL.createObjectURL(blob) };
      } catch {
        // Lyden springes over og hentes igen næste gang
      }
    })
  );

  return sounds;
}

function uniqueName(file) {
  const base = file.name.replace(/\.[^.]+$/, "").trim().slice(0, MAX_NAME_LENGTH) || "Min lyd";
  const taken = new Set([...builtInSoundNames, "Ingen", ...Object.keys(getCustomSounds())]);
  let name = base;
  for (let n = 2; taken.has(name); n++) {
    const suffix = ` ${n}`;
    name = base.slice(0, MAX_NAME_LENGTH - suffix.length) + suffix;
  }
  return name;
}

export async function uploadSound(userId, file) {
  if (!supabase) throw new Error("Supabase er ikke sat op");
  if (!file.type.startsWith("audio/")) throw new Error("Vælg en lydfil");
  if (file.size > MAX_FILE_SIZE) throw new Error("Lyden er for stor (højst 5 MB)");
  if (Object.keys(getCustomSounds()).length >= MAX_SOUNDS) {
    throw new Error(`Du kan højst have ${MAX_SOUNDS} egne lyde`);
  }

  const extension = (file.name.match(/\.([a-z0-9]{1,5})$/i) || [])[1] || "audio";
  const path = `${userId}/${crypto.randomUUID()}.${extension.toLowerCase()}`;
  const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type });
  if (uploadError) throw new Error("Upload mislykkedes: " + uploadError.message);

  const name = uniqueName(file);
  const { data, error } = await supabase.from(TABLE).insert({ name, path }).select("id").single();
  if (error) {
    await supabase.storage.from(BUCKET).remove([path]);
    throw new Error("Upload mislykkedes: " + error.message);
  }

  addCustomSound(name, { id: data.id, path, url: URL.createObjectURL(file) });
  return name;
}

export async function deleteSound(name) {
  const sound = getCustomSounds()[name];
  if (!supabase || !sound) return;

  const { error } = await supabase.from(TABLE).delete().eq("id", sound.id);
  if (error) throw new Error("Kunne ikke slette lyden");
  removeCustomSound(name);
  await supabase.storage.from(BUCKET).remove([sound.path]);
  await forget(sound.path);
}
