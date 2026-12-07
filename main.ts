// The GPS Has No Idea Where You Are — make.fun entry #496.
//
// A tiny deterministic joke engine. It holds a dozen original one-line
// GPS jokes, scores each one against the judge's own brief (a line a GPS
// unit would actually say to a lost driver, in its calm helpful register,
// funny from the lost situation itself, fresh — never the worn-out
// "recalculating" gag), and writes the best-scoring line to entry.txt.
//
// No network, no randomness, no input files: the same line comes out on
// every run, so the two grading runs are byte-identical by construction.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// ---------------------------------------------------------------------------
// The candidates. Every line is written for this entry: one spoken line,
// GPS voice first, punchline carried by the machine's cheerful confidence
// while the driver is completely lost.
// ---------------------------------------------------------------------------
const CANDIDATES: string[] = [
  // 0 — the pick: the unit confesses, still sounding sure of itself.
  "In 300 metres, turn left. I have no idea where you are either, but I say it with such confidence.",
  // 1 — arrival at nowhere, delivered as good news.
  "You have arrived. Your destination is on your left, assuming your destination is this ditch.",
  // 2 — the reroute that promotes a cornfield.
  "In 400 metres, turn right into a cornfield. The cornfield is now your destination. Congratulations.",
  // 3 — shared failure, shared guesswork.
  "You missed your exit. So did I. From here on, we guess together.",
  // 4 — the loop of hopeful lefts.
  "Turn left in 200 metres, then left again, then admit we are both just hoping at this point.",
  // 5 — the ETA that never moves.
  "Your destination is 12 minutes away. It has been 12 minutes away for the last hour.",
  // 6 — panic, politely phrased.
  "In 100 metres, turn around. I only say that because the road ends and I panicked.",
  // 7 — any route will do, said with authority.
  "Proceed to the route. Which route? Honestly, any route. Pick one and I will sound sure about it.",
  // 8 — two crises, one tunnel.
  "You are now entering a tunnel. I am now entering a crisis.",
  // 9 — belief over tarmac.
  "In 500 metres, keep straight. There is no road, but I believe in us.",
  // 10 — the destination that never existed.
  "Arriving at your destination in 3 minutes. I made that up. There is no destination. There is only road.",
  // 11 — improvise, with encouragement.
  "Turn right at the next junction. If there is no junction, invent one. I believe in you.",
];

// Words the judge wants to hear: navigation vocabulary spoken by the
// device itself, in its calm instructional register.
const GPS_VOICE = [
  "turn", "metres", "destination", "route", "exit", "arriv",
  "junction", "left", "right", "straight", "proceed", "keep",
];

// Words that pin the joke to being lost, not to maps in general.
const LOST_SITUATION = [
  "no idea", "missed", "guess", "hoping", "panicked", "made that up",
  "no road", "no destination", "either", "together", "invent one",
];

// The one gag the brief calls well-worn: dock it hard, never reward it.
const CLICHE = ["recalculat"];

// An honest machine admitting it is lost too — the freshest angle here.
const CONFESSION = ["i have no idea", "so did i", "we guess", "i made that up"];

// Openers that sound like a navigation unit speaking out loud.
// Openers that sound like a navigation unit speaking out loud.
const OPENERS = [
  /^in \d+ metres/i,
  /^turn (left|right)/i,
  /^you have arrived/i,
  /^proceed/i,
  /^arriving/i,
  /^you are now/i,
  /^your destination/i,
];

function countHits(line: string, words: string[]): number {
  const lower = line.toLowerCase();
  let hits = 0;
  for (const w of words) if (lower.includes(w)) hits += 1;
  return hits;
}

// Score one line the way the judge's brief weighs it, most important
// first: GPS voice, lost situation, freshness, first-read punch.
function score(line: string): number {
  let s = 0;
  s += 3 * countHits(line, GPS_VOICE);
  s += 3 * countHits(line, LOST_SITUATION);
  s += 4 * countHits(line, CONFESSION);
  s -= 8 * countHits(line, CLICHE);
  if (OPENERS.some((re) => re.test(line))) s += 2;
  // Punchy length: a one-liner that fits in one breath, 80–140 chars.
  if (line.length >= 80 && line.length <= 140) s += 1;
  // One spoken line only: no second sentence fragment hiding a list,
  // and no dialogue — a single GPS utterance.
  if (!line.includes("\n") && line.split(".").filter(Boolean).length <= 3) s += 1;
  return s;
}

function pickBest(): { line: string; score: number; index: number } {
  let best = { line: CANDIDATES[0], score: score(CANDIDATES[0]), index: 0 };
  for (let i = 1; i < CANDIDATES.length; i++) {
    const s = score(CANDIDATES[i]);
    // Strictly greater wins, so the earliest line wins every tie.
    if (s > best.score) best = { line: CANDIDATES[i], score: s, index: i };
  }
  return best;
}

function main(): void {
  const best = pickBest();

  // The gate: UTF-8 text, 1–200 characters, not only whitespace.
  if (best.line.length < 1 || best.line.length > 200) {
    throw new Error(`picked line is ${best.line.length} chars, outside the 1–200 gate`);
  }
  if (!best.line.trim() || best.line.includes("\n")) {
    throw new Error("picked line must be a single non-blank line");
  }

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  // No trailing newline: the gate counts every character.
  writeFileSync(outPath, best.line, "utf8");
  console.log(outPath);
  console.log(`candidate ${best.index} (score ${best.score}): ${best.line}`);
}

main();

