import { type ReactNode, useState } from "react";
import { TERMS, type Term as TermId } from "@/content/words";
import { Button } from "@/shared/ui/button";
import { NECK, Neck } from "@/shared/ui/neck";
import { Sheet } from "@/shared/ui/sheet";

const DRAWING: Partial<Record<TermId, ReactNode>> = {
	traste: (
		<rect
			x={NECK.x(6) - 17}
			y={NECK.y0}
			width={NECK.x(1) - NECK.x(6) + 34}
			height={NECK.fret}
			className="fill-sun/55"
		/>
	),
	aire: (
		<circle
			cx={NECK.x(1)}
			cy={NECK.y0 - 25}
			r="11"
			className="fill-none stroke-sun"
			strokeWidth="5"
		/>
	),
};

/** A word of the guitar, explained on tap. */
export function Term({ id, children }: { id: TermId; children: ReactNode }) {
	const [open, setOpen] = useState(false);
	const { name, text } = TERMS[id];
	return (
		<>
			{/* The words around it stay close; the finger gets its 44 px from the margins. */}
			<button
				type="button"
				className="-mx-1 -my-3 inline-block min-h-11 px-1 py-2.5 font-bold text-glow underline decoration-dotted underline-offset-4"
				onClick={() => setOpen(true)}
			>
				{children}
			</button>
			{open && (
				<Sheet title={name} onClose={() => setOpen(false)}>
					{DRAWING[id] && (
						<div className="h-52 short:h-36">
							<Neck label={text}>{DRAWING[id]}</Neck>
						</div>
					)}
					<p>{text}</p>
					<Button look="second" onClick={() => setOpen(false)}>
						Entendido
					</Button>
				</Sheet>
			)}
		</>
	);
}
