import type { MicState } from "@/shared/audio/mic";
import type { Advice, Mode, StringNumber } from "./tuning";

type Situation = {
	mode: Mode;
	mic: MicState;
	what: Advice;
	string: StringNumber;
	/** What the learner calls that string: E, or Mi. */
	name: string;
	finished: boolean;
};

/** What the tuner tells the learner. */
export function words({ mode, mic, what, string, name, finished }: Situation): {
	title: string;
	note: string;
} {
	const which = `la ${string}ª cuerda (${name})`;
	const thick = string === 6 ? "Es la más gruesa. " : string === 1 ? "Es la más fina. " : "";
	if (finished) return { title: "Las seis cuerdas suenan bien", note: "Ya puedes tocar." };
	if (mode === "ear")
		return what === "ok"
			? { title: "Ahí está", note: "Vamos con la siguiente." }
			: {
					title: `Haz que ${which} suene como esta`,
					note: "Gira su clavija hasta que no notes diferencia.",
				};
	if (mic === "denied")
		return {
			title: "No puedo escuchar",
			note: "Da permiso al micrófono y prueba otra vez, o afina de oído.",
		};
	if (mic === "missing")
		return { title: "No encuentro el micrófono", note: "Puedes afinar de oído." };
	if (mic !== "listening")
		return {
			title: "Te escucho y te digo",
			note: "Safari te pedirá permiso para el micrófono. El sonido no sale del móvil.",
		};

	switch (what) {
		case "play":
			return { title: `Toca ${which}`, note: `${thick}Déjala sonar, te escucho.` };
		case "deaf":
			return {
				title: "Todavía no te oigo",
				note: `Acerca el móvil a la guitarra y toca ${which} un poco más fuerte.`,
			};
		case "another":
			return {
				title: `¿Es ${which}?`,
				note: `${thick}Suena muy lejos de su nota. Mira qué clavija está encendida.`,
			};
		case "too-tight":
			return {
				title: "Para. Está demasiado tensa",
				note: "Afloja antes de seguir: así no se rompe la cuerda.",
			};
		case "hold":
			return { title: "Quieta ahí", note: "Que siga sonando un momento." };
		case "ok":
			return {
				title: "Ahí está",
				note:
					mode === "one"
						? "Toca otra clavija para cambiar de cuerda."
						: "Sigue con la siguiente cuerda.",
			};
		case "tighten":
			return {
				title: `Aprieta ${which}`,
				note: "Gira su clavija un poco. Si suena más grave, gira al otro lado.",
			};
		case "loosen":
			return {
				title: `Afloja ${which}`,
				note: "Gira su clavija un poco. Si suena más aguda, gira al otro lado.",
			};
	}
}
