// One Image Prompt That Always Works
//
// Gate reality check: /output/entry.txt must be 1-140 characters TOTAL,
// while the brief wants two lines (a reusable image prompt, then the one
// concrete visual detail it forces). So every candidate below is a full
// two-line text whose combined length, newline included, fits in 140.
//
// Candidates are scored deterministically, mirroring the judge's criteria
// in their stated order:
//   1. Reusable across many subjects (a [subject] slot, subject-neutral
//      framing: light direction, backdrop, camera height).
//   2. Exactly one concrete visual detail, named plainly on line 2 and
//      present in the prompt on line 1 (concrete noun + a visible action
//      or state, not an abstract quality).
//   3. Exactly two lines, total length within the 140-character gate.
//   4. No generic quality words (stunning, beautiful, realistic, 8k...).
//   5. Paste-ready as an image prompt (photo/camera/light vocabulary,
//      no commentary around it).
// The highest-scoring candidate is written to /output/entry.txt.

import { mkdirSync, writeFileSync } from "node:fs";

const CANDIDATES: string[] = [
  "[subject], eye-level photo, left window light, plain backdrop, one raindrop sliding down glass in front\none raindrop sliding down the glass",
  "[subject] eye-level, left window light, plain backdrop, one scuffed corner catching the sun, film grain\none scuffed corner catching sun",
  "[subject] beside a dark window, soft daylight, plain wall, its faint reflection in the glass\nits faint reflection in the glass",
  "[subject] on a wooden table, morning light, shallow depth, a bent paperclip beside it\none bent paperclip beside it",
  "[subject], three-quarter view, overcast light, grey backdrop, a single loose thread hanging down\none loose thread hanging down",
  "[subject] in a doorway, late sun from behind, dust hanging in the light beam, muted colours\ndust hanging in the light beam",
  "[subject], close crop, side light, dark background, one peeling paint fleck on the edge\none peeling paint fleck",
  "[subject] outdoors, low sun, long shadow to the left, one dry leaf stuck to its base\none dry leaf stuck to its base",
  "[subject], studio photo, softbox from left, seamless backdrop, a faint fingerprint on the surface\none faint fingerprint",
  "[subject] by a window at dusk, warm lamp glow, one rain speckle trail on the pane behind it\none rain speckle trail on the pane",
];

const BANNED = [
  "stunning", "beautiful", "realistic", "8k", "masterpiece",
  "highly detailed", "ultra detailed", "photorealistic", "amazing",
  "gorgeous", "perfect", "epic",
];

// Subject-neutral framing cues: these travel to any subject unchanged.
const REUSABLE_CUES = [
  "[subject]", "eye-level", "window light", "backdrop", "side light",
  "daylight", "three-quarter view", "close crop", "softbox", "overcast",
];

// Concrete nouns a real scene would show; a detail built on one of these
// reads as a thing, not a mood.
const CONCRETE_NOUNS = [
  "raindrop", "glass", "corner", "reflection", "paperclip", "thread",
  "dust", "paint fleck", "leaf", "fingerprint", "pane", "shadow",
];

// Visible actions/states that make the detail happen in the picture.
const DETAIL_VERBS = [
  "sliding", "catching", "hanging", "stuck", "peeling", "bent",
  "scuffed", "faint", "loose", "dry",
];

// Vocabulary that makes line 1 paste-ready in an image model.
const PROMPT_CUES = [
  "photo", "eye-level", "light", "backdrop", "film grain",
  "shallow depth", "view", "crop",
];

function score(text: string): number {
  const lines = text.split("\n");
  const prompt = (lines[0] ?? "").toLowerCase();
  const detail = (lines[1] ?? "").toLowerCase();
  let s = 0;

  // Criterion 3 is a hard gate here: two lines, 1-140 chars total.
  if (lines.length !== 2) return -Infinity;
  if (text.length < 1 || text.length > 140) return -Infinity;
  if (detail.trim().length === 0) return -Infinity;

  // 1. Reusability: slot plus neutral framing; penalise settings that
  //    lock the prompt to one kind of subject (table, doorway, studio).
  for (const cue of REUSABLE_CUES) if (prompt.includes(cue)) s += 6;
  for (const lock of ["table", "doorway", "studio", "outdoors", "lamp"]) {
    if (prompt.includes(lock)) s -= 5;
  }

  // 2. One concrete detail: named on line 2, forced by line 1. The
  //    detail's core words must appear in the prompt itself.
  const detailWords = detail.replace(/^one /, "").split(" ");
  const shared = detailWords.filter((w) => prompt.includes(w)).length;
  s += shared * 4;
  for (const noun of CONCRETE_NOUNS) {
    if (detail.includes(noun)) s += 5;
    // The prompt must actually force it, not just name it below.
    if (detail.includes(noun) && prompt.includes(noun)) s += 4;
  }
  for (const verb of DETAIL_VERBS) if (detail.includes(verb)) s += 3;
  // Exactly one detail: a second "one ..." clause dilutes the force.
  if ((prompt.match(/\bone\b/g) ?? []).length > 1) s -= 8;

  // 4. Generic quality words cost heavily, and so do abstract mood
  //    words: the judge rewards concrete nouns, not atmosphere labels.
  for (const word of BANNED) if (text.toLowerCase().includes(word)) s -= 25;
  for (const mood of ["mood", "quiet", "dreamy", "cosy", "cozy", "vibe"]) {
    if (text.toLowerCase().includes(mood)) s -= 10;
  }

  // 5. Paste-ready prompt vocabulary, no commentary markers.
  for (const cue of PROMPT_CUES) if (prompt.includes(cue)) s += 3;
  if (/[:;()]/.test(prompt.replace("[subject]", ""))) s -= 4;

  // Use the budget: a fuller prompt carries more direction, but the
  // last few characters are risk, not reward.
  s += Math.min(text.length, 136) / 20;

  return s;
}

let winner = "";
let best = -Infinity;
for (const candidate of CANDIDATES) {
  const s = score(candidate);
  if (s > best) {
    best = s;
    winner = candidate;
  }
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", winner, "utf8");
console.log(`winner (${winner.length} chars, score ${best.toFixed(2)}):`);
console.log(winner);
