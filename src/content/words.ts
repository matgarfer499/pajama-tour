/** The words of the lessons. What they claim is backed in docs/sources.md. */
import type { Need } from "@/progress/progress";
import type { StepId } from "@/progress/session";

export const FINGER = ["", "índice", "corazón", "anular", "meñique"];

type Naming = { short: string; title: string };
type Namer = (chord: string) => string;

const STEP: Record<Exclude<StepId, `chord-${string}`>, Naming> = {
	parts: { short: "Conócela", title: "Hoy conoces tu guitarra" },
	tune: { short: "Afinar", title: "Hoy, a afinar" },
	"open-strings": { short: "Las seis cuerdas", title: "Hoy suenan las seis cuerdas" },
	diagrams: { short: "Leer dibujos", title: "Hoy lees los dibujos" },
	strum: { short: "Rasguear", title: "Hoy el pulgar lleva el pulso" },
	"in-time": { short: "Cambiar a tiempo", title: "Hoy, cambios a tiempo" },
	changes: { short: "Cambios", title: "Hoy, a cambiar de acorde" },
	backing: { short: "Tocar conmigo", title: "Hoy, a tocar" },
	song: { short: "Una canción", title: "Hoy, una canción entera" },
	pulse: { short: "Al aire", title: "Hoy, a tocar al aire" },
	rhythm: { short: "Ritmo sin pisar", title: "Hoy descansan los dedos" },
	rest: { short: "Descanso", title: "Un descanso" },
};

export function stepName(id: StepId, name: Namer, known = false): Naming {
	if (!id.startsWith("chord-")) return STEP[id as keyof typeof STEP];
	const chord = name(id.slice("chord-".length));
	return known
		? { short: `Repasar ${chord}`, title: `Hoy repasas ${chord}` }
		: { short: `Nuevo: ${chord}`, title: `Hoy estrenas el acorde ${chord}` };
}

const NEED: Record<Exclude<Need["name"], `chord-${string}`>, string> = {
	parts: "conocer la guitarra",
	tune: "afinar las seis cuerdas",
	"open-strings": "que suene cada cuerda al aire",
	diagrams: "leer 9 de 10 dibujos",
	strum: "rasguear con el pulgar al pulso",
	"in-time": "cambiar a tiempo un minuto",
	song: "tocar una canción entera",
};
export const needName = (id: Need["name"], name: Namer): string =>
	id.startsWith("chord-")
		? `tocar ${name(id.slice("chord-".length))}`
		: NEED[id as keyof typeof NEED];

/** The posture page: each part, and where it is in the drawing of the player. */
export const PARTS = [
	{ name: "Pala", text: "Aquí están las clavijas: tensan y aflojan las cuerdas.", x: 214, y: 66 },
	{
		name: "Mástil",
		text: "Aquí pisa la mano izquierda. Las barritas de metal lo dividen en trastes.",
		x: 172,
		y: 95,
	},
	{
		name: "Boca",
		text: "La mano derecha toca las cuerdas aquí, con el pulgar o los dedos.",
		x: 119,
		y: 130,
	},
	{
		name: "Apoyo del pie",
		text: "El pie izquierdo va en alto, unos 15 centímetros. Sirven unos libros.",
		x: 156,
		y: 238,
	},
] as const;

/** The marks of a chord diagram. */
export const MARKS = [
	{ mark: "dots", name: "Punto", text: "Pon ahí el dedo con ese número." },
	{ mark: "open", name: "Círculo", text: "La cuerda suena sin pisarla: va al aire." },
	{ mark: "mute", name: "Aspa", text: "Esa cuerda no se toca." },
	{
		mark: "edges",
		name: "6ª y 1ª",
		text: "La 6ª es la más gruesa y queda arriba al tocar. La 1ª es la más fina.",
	},
] as const;

export const CAUSES = [
	["Zumba", "acerca el dedo a la barrita de metal, sin ponerlo encima."],
	["Suena apagada", "otro dedo la está rozando. Ponlo más de punta."],
	["Casi no suena", "aprieta un poco más, solo con la yema."],
] as const;

export const TERMS = {
	traste: {
		name: "Traste",
		text: "El espacio entre dos barritas de metal del mástil. El 1 es el que está más cerca de las clavijas.",
	},
	aire: {
		name: "Cuerda al aire",
		text: "Una cuerda que suena sin que la pise ningún dedo. En el dibujo lleva un círculo encima.",
	},
	pulso: {
		name: "Pulso",
		text: "El golpe regular que marcas con el pie cuando suena una canción. A 60 por minuto, uno cada segundo.",
	},
	rasguear: {
		name: "Rasguear",
		text: "Pasar el pulgar o los dedos por varias cuerdas seguidas, para que suenen juntas.",
	},
	cejilla: {
		name: "Cejilla",
		text: "Una pinza que pisa las seis cuerdas a la vez. Sube el tono sin cambiar los dibujos de los acordes.",
	},
} as const;
export type Term = keyof typeof TERMS;
