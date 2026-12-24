import { CHORDS } from "@/music/chords";
import { pluck, strum } from "@/shared/audio/output";

export type Question = {
	id: string;
	title: string;
	how: string;
	options: string[];
	/** Something to hear before answering. */
	play?: { name: string; sound: () => void };
	/** Keeps the mic open while it plays. */
	withMic?: boolean;
};

const tone = () => {
	pluck(57, { volume: 0.8 });
	pluck(57, { volume: 0.8, delay: 1 });
};
const LOUD = ["Se oye bien", "Se oye flojo", "No se oye"];

/** What only the owner can tell. */
export const QUESTIONS: Question[] = [
	{
		id: "silencio",
		title: "Con el móvil en silencio",
		how: "Pon el interruptor lateral en silencio, sube el volumen y escucha.",
		play: { name: "Escuchar", sound: tone },
		options: LOUD,
	},
	{
		id: "silencio-con-micro",
		title: "En silencio y escuchando",
		how: "Igual que antes, pero con el micro abierto a la vez.",
		play: { name: "Escuchar", sound: tone },
		withMic: true,
		options: LOUD,
	},
	{
		id: "guitarra",
		title: "¿Suena a guitarra?",
		how: "Son seis acordes: Em, Am, A, D, E y C.",
		play: {
			name: "Escuchar los seis",
			sound: () =>
				CHORDS.forEach((chord, i) => {
					setTimeout(() => strum(chord), i * 1400);
				}),
		},
		options: ["Sí", "Más o menos", "No"],
	},
	{
		id: "vuelve",
		title: "¿Vuelve el sonido?",
		how: "Bloquea el móvil, desbloquéalo, pasa por otra app y vuelve. Después, escucha.",
		play: { name: "Escuchar", sound: tone },
		options: ["Sí, a la primera", "Al segundo toque", "No vuelve"],
	},
	{
		id: "permisos",
		title: "Permiso del micro",
		how: "Cierra la app del todo y ábrela cinco veces, entrando en el afinador. ¿Cuántas te ha preguntado?",
		options: ["0", "1", "2", "3", "4", "5"],
	},
	{
		id: "sin-conexion",
		title: "Sin conexión",
		how: "Modo avión, cierra la app, ábrela y afina una cuerda.",
		options: ["Funciona", "Abre, pero no afina", "No abre"],
	},
];
