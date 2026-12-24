/** The slotted headstock of a classical guitar. Its six pegs choose the string. */
import { tv } from "tailwind-variants";
import { useNamer } from "@/shared/data/learner";
import { LETTER, type StringNumber } from "./tuning";

const PEGS: { s: StringNumber; x: -1 | 1; y: number }[] = [
	{ s: 6, x: -1, y: 232 },
	{ s: 5, x: -1, y: 166 },
	{ s: 4, x: -1, y: 100 },
	{ s: 3, x: 1, y: 100 },
	{ s: 2, x: 1, y: 166 },
	{ s: 1, x: 1, y: 232 },
];
const NUT = [-31, -19, -7, 7, 19, 31];
const WIDTH: Record<StringNumber, number> = { 1: 1.8, 2: 2.1, 3: 2.5, 4: 2.5, 5: 2.9, 6: 3.4 };
const HEAD = "M-52,300L-72,60Q-70,38 -40,34Q0,14 40,34Q70,38 72,60L52,300Z";

const styles = tv({
	slots: {
		peg: "group cursor-pointer outline-offset-[-4px]",
		knob: "fill-[#F6EBD8] stroke-[#C8B48F] stroke-2 transition-colors",
		string: "fill-none stroke-[#F7ECDD] opacity-55 [stroke-linejoin:round]",
		arrows: "fill-none stroke-glow opacity-0 transition-opacity",
	},
	variants: {
		now: { true: { knob: "fill-sun", string: "stroke-glow opacity-100" } },
		done: { true: { knob: "fill-ok", string: "stroke-[#A9EBC0] opacity-95" } },
		ringing: { true: { string: "animate-ring" } },
		tight: { true: { string: "stroke-alarm" } },
		turn: { true: { arrows: "opacity-100" } },
	},
	compoundVariants: [{ now: true, done: true, class: { knob: "fill-ok" } }],
});

type Props = {
	current: StringNumber | null;
	done: readonly StringNumber[];
	ringing: boolean;
	tight: boolean;
	turn: boolean;
	onPick: (string: StringNumber) => void;
};

export function Headstock({ current, done, ringing, tight, turn, onPick }: Props) {
	const name = useNamer();
	const of = (s: StringNumber) => {
		const now = s === current;
		return styles({
			now,
			done: done.includes(s),
			ringing: now && ringing,
			tight: now && tight,
			turn: now && turn,
		});
	};
	return (
		<svg viewBox="-176 8 352 372" className="size-full overflow-visible short:-mt-4 short:h-60">
			<title>La pala de la guitarra con sus seis clavijas</title>
			<path d={HEAD} fill="#6E3A2A" transform="translate(7,6)" />
			<path d={HEAD} fill="#B96F43" />
			<path
				d="M-26,40Q0,28 26,40"
				stroke="#D99762"
				strokeWidth="5"
				fill="none"
				strokeLinecap="round"
			/>
			<rect x="-50" y="68" width="32" height="196" rx="16" fill="#3A1D2C" />
			<rect x="18" y="68" width="32" height="196" rx="16" fill="#3A1D2C" />
			<path d="M-46,320h92v1200h-92z" fill="#5B3550" />
			{PEGS.map(({ s, x, y }) => {
				const { peg, knob, arrows } = of(s);
				return (
					// biome-ignore lint/a11y/useSemanticElements: an SVG group cannot be a <button>
					<g
						key={s}
						className={peg()}
						role="button"
						tabIndex={0}
						aria-pressed={s === current}
						aria-label={`${s}ª cuerda, ${name(LETTER[s])}${done.includes(s) ? ", afinada" : ""}`}
						onClick={() => onPick(s)}
						onKeyDown={(event) => {
							if (event.key !== "Enter" && event.key !== " ") return;
							event.preventDefault();
							onPick(s);
						}}
					>
						<path d={`M${x * 18},${y}H${x * 84}`} stroke="#F0E2C8" strokeWidth="13" />
						<path d={`M${x * 58},${y}H${x * 92}`} stroke="#D3B36C" strokeWidth="7" />
						<circle cx={x * 74} cy={y} r="9" fill="#D3B36C" />
						<path
							d={`M${x * 74 - 5},${y - 5}l10,10m0,-10l-10,10`}
							stroke="#8F6F35"
							strokeWidth="2"
						/>
						<rect className={knob()} x={x * 108 - 18} y={y - 19} width="36" height="38" rx="15" />
						<text
							x={x * 108}
							y={y + 6.5}
							textAnchor="middle"
							className="fill-[#3A1D2C] font-display text-[18px] font-extrabold"
						>
							{name(LETTER[s])}
						</text>
						<text
							x={x * 146}
							y={y + 5}
							textAnchor="middle"
							className="fill-dim text-[16px] font-bold"
						>
							{s}ª
						</text>
						<g
							className={arrows()}
							transform={`translate(${x * 108},${y})`}
							strokeWidth="3.5"
							strokeLinecap="round"
						>
							<path d="M-21,-25q21,-15 42,0M-21,25q21,15 42,0" />
							<path d="M21,-25l-9,-1M21,-25l-2,-9M-21,25l9,1M-21,25l2,9" />
						</g>
						<rect x={x < 0 ? -160 : 20} y={y - 33} width="140" height="66" fill="transparent" />
					</g>
				);
			})}
			<g className="pointer-events-none">
				{PEGS.map(({ s, x, y }) => {
					const nut = NUT[6 - s] ?? 0;
					const post = x * (34 + (y === 232 ? -7 : y === 100 ? 7 : 0));
					return (
						<path
							key={s}
							className={of(s).string()}
							d={`M${nut},1520V310L${post},${y}`}
							strokeWidth={WIDTH[s]}
						/>
					);
				})}
				<rect x="-49" y="304" width="98" height="15" fill="#FFF3E0" />
			</g>
		</svg>
	);
}
