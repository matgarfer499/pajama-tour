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
	lift: {
		color: "#46B5B0",
		drawing: (
			<>
				<rect x="26" y="16" width="48" height="70" fill="#FFF3EA" />
				<path d="M50,0v86" stroke={INK} strokeWidth="3" />
				<path d="M38,45l5,-8 5,8zM52,53l5,8 5,-8z" fill="#FF7F87" />
				<path d="M14,96q6,-14 16,-8l16,4v6H14z" fill="#FFC36B" />
			</>
		),
	},
	fridge: {
		color: "#6DB6FF",
		drawing: (
			<>
				<rect x="28" y="12" width="44" height="78" rx="8" fill="#FFF3EA" />
				<g stroke={INK} fill="none" strokeLinecap="round">
					<path d="M28,40h44M80,22v18M80,22l9,-3v17" strokeWidth="3" />
					<path d="M36,22v10M36,48v16" strokeWidth="4" />
					<path d="M50,60q5,6 11,0M50,52v1M61,52v1" strokeWidth="3.5" />
				</g>
			</>
		),
	},
	sock: {
		color: "#FFC36B",
		drawing: (
			<>
				<path d="M22,12h22v42l18,14q8,10 -2,17t-20,-3L22,64z" fill="#E8596B" />
				<path d="M22,24h22M22,36h22M22,48h22" stroke="#FFF3EA" strokeWidth="5" />
				<path d="M58,8h20v34l14,12q8,9 -1,15t-17,-3L58,52z" fill="#3E8E8C" />
				<circle cx="68" cy="22" r="4" fill="#FFE7AE" />
				<circle cx="68" cy="38" r="4" fill="#FFE7AE" />
			</>
		),
	},
	clock: {
		color: "#E8596B",
		drawing: (
			<>
				<circle cx="50" cy="54" r="32" fill="#FFF3EA" />
				<path d="M50,54V34M50,54l14,8" stroke={INK} strokeWidth="5" strokeLinecap="round" />
				<path d="M18,30a12,12 0 0 1 18,-14zM82,30a12,12 0 0 0 -18,-14z" fill={INK} />
				<path d="M28,80l-7,10M72,80l7,10" stroke={INK} strokeWidth="6" strokeLinecap="round" />
			</>
		),
	},
};
export const SLEEVES = Object.keys(ART);

export function Sleeve({ art, className = "size-16" }: { art: string; className?: string }) {
	const { color, drawing } = (Object.hasOwn(ART, art) ? ART[art] : ART.moon) ?? {};
	return (
		<svg viewBox="0 0 100 100" className={`shrink-0 ${className}`} aria-hidden="true">
			<rect width="100" height="100" rx="4" fill={color} />
			{drawing}
		</svg>
	);
}
