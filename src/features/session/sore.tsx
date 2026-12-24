import { useState } from "react";
import { Button } from "@/shared/ui/button";
import { Sheet } from "@/shared/ui/sheet";

/** "Me duelen los dedos": sore fingertips rest, anything else stops the day. */
export function SoreSheet({
	onClose,
	onSore,
	onPain,
}: {
	onClose: () => void;
	onSore: () => void;
	onPain: () => void;
}) {
	const [pain, setPain] = useState(false);
	if (pain)
		return (
			<Sheet title="Hoy no toques más" onClose={onClose}>
				<p>
					Deja descansar la mano. Si mañana sigue igual, consúltalo con un médico antes de volver a
					tocar. Si pierdes la sensibilidad o no puedes mover la mano, no esperes a mañana.
				</p>
				<Button onClick={onPain}>Terminar por hoy</Button>
			</Sheet>
		);
	return (
		<Sheet title="¿Qué notas?" onClose={onClose}>
			<Button onClick={onSore}>Me escuecen las yemas</Button>
			<Button look="second" className="py-2" onClick={() => setPain(true)}>
				Hormigueo, hinchazón o dolor de muñeca
			</Button>
			<p className="text-lilac">
				Con las yemas doloridas, hoy no pisas cuerdas. Lo otro es señal de parar.
			</p>
		</Sheet>
	);
}
