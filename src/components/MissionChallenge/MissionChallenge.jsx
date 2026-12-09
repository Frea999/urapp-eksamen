import MathChallenge from "../MathChallenge/MathChallenge";
import MemoryChallenge from "../MemoryChallenge/MemoryChallenge";

// Viser den opgave, alarmen er sat op med
export default function MissionChallenge({ mission, onDone }) {
  const Challenge = mission.type === "Memory" ? MemoryChallenge : MathChallenge;
  return <Challenge difficulty={mission.difficulty} count={mission.count} onDone={onDone} />;
}
