import { useEffect, useState } from "react";
import { Bedroom, VENUE_BOX } from "@/shared/stage/venues";
import { Button } from "@/shared/ui/button";
import { Lights } from "@/shared/ui/lights";
import { type StepProps, StepScreen } from "./step";

const LIGHTS = 6;

export function Rest({ minutes, onDone }: StepProps) {
	const all = minutes * 60;
	const [left, setLeft] = useState(all);
	useEffect(() => {
		const end = Date.now() + all * 1000;
		const timer = setInterval(
			() => setLeft(Math.max(0, Math.round((end - Date.now()) / 1000))),
			500,
		);
		return () => clearInterval(timer);
	}, [all]);
	return (
		<StepScreen
			title="Descansa las manos"
			scene={
				<svg
					viewBox={`0 0 ${VENUE_BOX.width} ${VENUE_BOX.height}`}
					className="size-full"
					aria-hidden="true"
				>
					<Bedroom known={[]} lit={left === 0} />
				</svg>
			}
		>
			<Lights
				of={LIGHTS}
				lit={(i) => left > (i * all) / LIGHTS}
				label={left ? `Quedan ${left} segundos` : "Descanso terminado"}
			/>
			<p className="text-lilac">
				Suelta la guitarra. Sacude las manos, baja los hombros y estira los dedos con suavidad.
			</p>
			<Button look={left ? "second" : "main"} onClick={onDone}>
				{left ? "Ya he descansado" : "Seguir"}
			</Button>
		</StepScreen>
	);
}
