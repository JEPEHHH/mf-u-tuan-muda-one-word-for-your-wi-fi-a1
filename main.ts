// One Word for Your Wi-Fi — entrypoint.
//
// The contest wants exactly one word: a single token that describes the entrant's Wi-Fi in a way that is
// both funny at first read and plainly true of a home router. The program holds a shortlist of candidate
// words with a weight each, picks the heaviest one a few hard rules still allow, and writes it to
// <output>/entry.txt inside the writable output directory the grader hands in MAKEFUN_OUTPUT_DIR (or /output).
//
// No network, no npm, no randomness: the same build always prints the same word.

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

/** One candidate word, with how strongly the shortlist rates it and a note on why. */
interface Candidate {
  readonly word: string;
  readonly weight: number;
  readonly why: string;
}

/** Where the grader's sandbox keeps the writable output tree. `||` too: an empty variable is no path,
 * which the assignment `const ROOT = process.env.X ?? '/output'` would otherwise happily join under. */
const OUTPUT_ROOT = process.env.MAKEFUN_OUTPUT_DIR || '/output';

/** Set in MAIN_FILE, under the output root. */
const MAIN_FILE = 'entry.txt';

/** The hard ceiling of the gate, counted in characters. */
const MAX_CHARS = 20;

/** The candidate words, best first once sorted by weight. */
const SHORTLIST: readonly Candidate[] = [
  { word: 'dialup', weight: 97, why: 'everyone remembers the handshake; instantly funny and instantly true' },
  { word: 'buffering', weight: 93, why: 'the pause everyone knows, and a word nobody offers as a name' },
  { word: 'spotty', weight: 90, why: 'both the signal and the acne, short and honest' },
  { word: 'flaky', weight: 88, why: 'true of the router, familiar as a joke' },
  { word: 'passthrough', weight: 86, why: 'a real router setting, reads as a joke by accident' },
  { word: 'overloaded', weight: 84, why: 'accurate about the household, a little long' },
  { word: 'unreliable', weight: 82, why: 'clear but the safe, flat choice' },
  { word: 'loadbearing', weight: 80, why: 'funny compound, needs the reader to know the phrase' },
  { word: 'suspicious', weight: 78, why: 'describes the household more than the signal' },
  { word: 'nostalgic', weight: 76, why: 'a joke that needs a beat to land' },
  { word: 'decorative', weight: 74, why: 'good angle, weak as a description of speed' },
];

/** The words that lean on the verb doing the work rather than the word alone. */
const VERB_DRIVEN = new Set<string>(['buffering', 'passthrough']);

/**
 * Whether a word may be written: not blank, inside the gate's character cap, and a single token the
 * reader gets without a space (a hyphen or a space would read as two words to a strict eye).
 */
function fitsGate(word: string): boolean {
  const trimmed = word.trim();
  if (trimmed.length === 0) return false;
  if ([...trimmed].length > MAX_CHARS) return false;
  return !/\s/.test(trimmed);
}

/** A copy of the shortlist in descending weight, anything the gate would refuse dropped. */
function rank(list: readonly Candidate[]): Candidate[] {
  return list
    .filter((c) => fitsGate(c.word))
    .sort((a, b) => b.weight - a.weight || a.word.length - b.word.length)
    .slice();
}

/**
 * The pick. A verb-driven word is a whole joke already complete in one token, so it is taken whenever it
 * ranks first; a noun-led word only wins when it outranks every verb-driven one on the shortlist.
 */
function choose(list: readonly Candidate[]): Candidate | null {
  const ranked = rank(list);
  const first = ranked[0];
  if (first === undefined) return null;
  if (VERB_DRIVEN.has(first.word)) return first;
  const quieter = ranked.find((c) => VERB_DRIVEN.has(c.word));
  if (quieter !== undefined && quieter.weight >= first.weight) return quieter;
  return first;
}

/** An override from the environment, when one names a word a run can actually use: the sponsor's own
 * favourite, or a quick A/B while entries are open. An unusable override is said on stderr and ignored. */
function override(): string | null {
  const raw = process.env.ENTRY_WORD?.trim();
  if (raw === undefined || raw === '') return null;
  if (fitsGate(raw)) return raw;
  process.stderr.write(`ENTRY_WORD ${JSON.stringify(raw)} does not fit the gate at ${MAX_CHARS} characters\n`);
  return null;
}

/** Create the output directory if the grader's sandbox has not yet, and hand back the file path. */
function outputFile(root: string): string {
  const file = join(root, MAIN_FILE);
  mkdirSync(dirname(file), { recursive: true });
  return file;
}

/** What a run decided: the word to write, and the sentence to say about it. */
interface Decision {
  readonly word: string;
  readonly note: string;
}

/** Decide the entry: an override when one is given and usable, else the shortlist's own pick. */
function decide(): Decision | null {
  const forced = override();
  if (forced !== null) return { word: forced, note: 'ENTRY_WORD override' };
  const picked = choose(SHORTLIST);
  if (picked === null) return null;
  return { word: picked.word, note: `${picked.why} (weight ${picked.weight})` };
}

/** Write the chosen word with the single newline the gate reads past, then report it on stdout. */
function main(): number {
  const decision = decide();
  if (decision === null) {
    process.stderr.write('the shortlist produced no usable word\n');
    return 1;
  }
  writeFileSync(outputFile(OUTPUT_ROOT), `${decision.word}\n`, { encoding: 'utf8' });
  process.stdout.write(`${decision.word} — ${decision.note}\n`);
  return 0;
}

process.exitCode = main();
