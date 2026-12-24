import type { ReactNode } from "react";

const INK = "#241646";
/** Record sleeves, drawn. A song gets one when it is added. */
const ART: Record<string, { color: string; drawing: ReactNode }> = {
	umbrella: {
		color: "#3FA07A",
		drawing: (
			<>
				<path
					d="M10,52a40,36 0 0 1 80,0q-10,-9 -20,0q-10,-9 -20,0q-10,-9 -20,0q-10,-9 -20,0z"
					fill="#FF7F87"
				/>
				<path
					d="M50,48v34q0,8 -9,7"
					stroke={INK}
					strokeWidth="5"
					fill="none"
					strokeLinecap="round"
				/>
				<circle cx="80" cy="20" r="9" fill="#FFE7AE" />
			</>
		),
	},
	rain: {
		color: "#5B4BD0",
		drawing: (
			<>
				<path d="M4,20Q50,34 96,20" stroke="#D5CAF5" strokeWidth="3" fill="none" />
				<path d="M34,26h32l12,12 -8,7 -4,-4v32H34V41l-4,4 -8,-7z" fill="#FFC36B" />
				<path
					d="M14,50v10M24,72v10M82,56v10M74,80v10M50,82v10"
					stroke="#6DB6FF"
					strokeWidth="4"
					strokeLinecap="round"
				/>
			</>
		),
	},
	moon: {
		color: "#2B2A78",
		drawing: (
			<>
				<rect x="12" y="30" width="76" height="48" rx="6" fill="#D5CAF5" />
				<rect x="18" y="36" width="50" height="36" rx="3" fill={INK} />
				<circle cx="43" cy="54" r="13" fill="#FFE7AE" />
				<circle cx="49" cy="50" r="11" fill={INK} />
				<circle cx="78" cy="44" r="4" fill="#FF7F87" />
				<path d="M73,58h10M73,66h10" stroke={INK} strokeWidth="3" />
			</>
		),
	},
	cat: {
		color: "#FF9F4A",
		drawing: (
			<>
				<path d="M24,92V46L20,22l16,10h20L72,22l-4,24q16,10 14,46z" fill={INK} />
				<circle cx="38" cy="50" r="5" fill="#8BD468" />
				<circle cx="55" cy="50" r="5" fill="#8BD468" />
				<path d="M42,62q4,4 9,0" stroke="#FF8FA3" strokeWidth="3" fill="none" />
			</>
		),
	},
};
export const SLEEVES = Object.keys(ART);

export function Sleeve({ art }: { art: string }) {
	const { color, drawing } = (Object.hasOwn(ART, art) ? ART[art] : ART.moon) ?? {};
	return (
		<svg viewBox="0 0 100 100" className="size-16 shrink-0" aria-hidden="true">
			<rect width="100" height="100" rx="4" fill={color} />
			{drawing}
		</svg>
	);
}
