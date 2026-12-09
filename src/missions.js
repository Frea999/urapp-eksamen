// Opgaver, der skal klares, før en alarm kan snoozes
export const missionTypes = ["Ingen", "Matematik", "Memory"];
export const difficulties = ["Let", "Mellem", "Svær"];
export const missionCounts = [1, 3, 5, 10];

export function defaultMission(type) {
  return { type, difficulty: "Mellem", count: 3 };
}

// Ældre alarmer gemte matematik-opgaven som alarm.math
export function getMission(alarm) {
  if (!alarm) return null;
  if (alarm.mission) return alarm.mission;
  if (alarm.math) return { type: "Matematik", ...alarm.math };
  return null;
}

export function countLabel(mission) {
  return mission.type === "Memory" ? "Antal runder" : "Antal regnestykker";
}

export function missionHint(mission) {
  const n = mission.count;
  if (mission.type === "Memory") return `Klar ${n === 1 ? "en memory-runde" : `${n} memory-runder`} for at snooze`;
  return `Løs ${n === 1 ? "et regnestykke" : `${n} regnestykker`} for at snooze`;
}
