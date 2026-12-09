function random(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function plusOrMinus(min, max) {
  const a = random(min, max);
  const b = random(min, max);
  if (Math.random() < 0.5) return { text: `${a} + ${b}`, answer: a + b };
  return { text: `${Math.max(a, b)} − ${Math.min(a, b)}`, answer: Math.abs(a - b) };
}

// Laver et regnestykke, hvor svaret altid er et helt tal på 0 eller derover
export function makeProblem(difficulty) {
  if (difficulty === "Let") return plusOrMinus(1, 10);

  if (difficulty === "Svær") {
    const a = random(2, 9);
    const b = random(2, 9);
    const c = random(1, 20);
    if (Math.random() < 0.5) return { text: `${a} × ${b} + ${c}`, answer: a * b + c };
    const d = random(1, Math.min(c, a * b));
    return { text: `${a} × ${b} − ${d}`, answer: a * b - d };
  }

  // Mellem
  if (Math.random() < 0.4) {
    const a = random(2, 10);
    const b = random(2, 10);
    return { text: `${a} × ${b}`, answer: a * b };
  }
  return plusOrMinus(5, 50);
}
