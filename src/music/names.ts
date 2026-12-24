/** Chords are kept as C, D, E. Do, Re, Mi is only a way to show them. */
export type Names = "letters" | "syllables";

const SYLLABLE: Record<string, string> = {
	C: "Do",
	D: "Re",
	E: "Mi",
	F: "Fa",
	G: "Sol",
	A: "La",
	B: "Si",
};

/** `Am` as it is, or `Lam`; `G/B` as `Sol/Si`. */
export const nameOf = (chord: string, names: Names) =>
	names === "letters"
		? chord
		: chord.replace(/(^|\/)([A-G])/g, (_, before, letter) => before + (SYLLABLE[letter] ?? letter));
