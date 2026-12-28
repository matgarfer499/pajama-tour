import { CHORDS, type Chord, type Played, stringsOf } from "../../music/chords.ts";

export type Question = {
	show: { chord: Chord } | { string: number; fret: number };
	ask: string;
	options: string[];
	right: string;
	/** Said after answering. */
	why: string;
};

export const QUESTIONS = 10;
export const ENOUGH = 9;

type Random = () => number;
/** The chords of the first year, simplest first. */
const FIRST = CHORDS.slice(0, 6);
const pick = <T>(from: readonly T[], random: Random): T =>
	from[Math.floor(random() * from.length)] as T;

const string = (n: number) => `${n}ª`;
const fret = (n: number) => `Traste ${n}`;
const finger = (n: number) => `Dedo ${n}`;
const PLAYED = { open: "Al aire", mute: "No se toca", pressed: "Pisada" };

function read(chord: Chord, kind: number, random: Random): Question {
	const strings = stringsOf(chord);
	const one: Played = pick(
		strings.filter((each) => each.finger),
		random,
	);
	const show = { chord };
	if (kind === 0)
		return {
			show,
			ask: `¿Qué dedo pisa la ${string(one.string)} cuerda?`,
			options: [1, 2, 3, 4].map(finger),
			right: finger(one.finger),
			why: `El punto sobre la ${string(one.string)} cuerda lleva un ${one.finger}.`,
		};
	if (kind === 1)
		return {
			show,
			ask: `¿En qué traste va el dedo ${one.finger}?`,
			options: [1, 2, 3].map(fret),
			right: fret(one.fret),
			why: `Se cuentan desde la barra blanca de arriba: el ${one.finger} está en el ${one.fret}.`,
		};
	if (kind === 2)
		return {
			show,
			ask: `¿Qué cuerda pisa el dedo ${one.finger}?`,
			options: [6, 5, 4, 3, 2, 1].map(string),
			right: string(one.string),
			why: `De izquierda a derecha van de la 6ª a la 1ª: el ${one.finger} está en la ${string(one.string)}.`,
		};
	const any = 1 + Math.floor(random() * 6);
	const played = strings.find((each) => each.string === any);
	const right = !played ? PLAYED.mute : played.fret ? PLAYED.pressed : PLAYED.open;
	return {
		show,
		ask: `¿Cómo va la ${string(any)} cuerda?`,
		options: Object.values(PLAYED),
		right,
		why: {
			[PLAYED.mute]: "Lleva un aspa encima.",
			[PLAYED.open]: "Lleva un círculo encima.",
			[PLAYED.pressed]: "Lleva un punto con el número de un dedo.",
		}[right] as string,
	};
}

function readTab(asksString: boolean, random: Random): Question {
	const show = { string: 1 + Math.floor(random() * 6), fret: 1 + Math.floor(random() * 3) };
	return asksString
		? {
				show,
				ask: "¿En qué cuerda suena esta nota?",
				options: [1, 2, 3, 4, 5, 6].map(string),
				right: string(show.string),
				why: `La línea de arriba es la 1ª: esta es la ${string(show.string)}.`,
			}
		: {
				show,
				ask: "¿Dónde pisas en esta nota?",
				options: [1, 2, 3].map(fret),
				right: fret(show.fret),
				why: `El número es el traste: el ${show.fret}.`,
			};
}

/** Ten questions, all different: eight on chord diagrams and two on a tab. */
export function quiz(random: Random = Math.random): Question[] {
	const questions: Question[] = [];
	while (questions.length < QUESTIONS) {
		const n = questions.length;
		const next =
			n % 5 === 4 ? readTab(n > 5, random) : read(pick(FIRST, random), (n % 5) % 4, random);
		const same = (each: Question) =>
			each.ask === next.ask && JSON.stringify(each.show) === JSON.stringify(next.show);
		if (!questions.some(same)) questions.push(next);
	}
	return questions;
}
