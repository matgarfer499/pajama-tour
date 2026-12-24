/** The neck seen from the front, the nut on top, the thickest string on the left. */
import type { ReactNode } from "react";
import { tv } from "tailwind-variants";
import { shapeOf } from "@/music/chords";
import { useNamer } from "@/shared/data/learner";
import { colorOf } from "./chord";

const X0 = 46;
const DX = 29;
const Y0 = 54;
const FRET = 62;
const WIDTH = X0 * 2 + DX * 5;
export const NECK = {
	x: (string: number) => X0 + (6 - string) * DX,
	y0: Y0,
	fret: FRET,
	width: WIDTH,
};
const STRINGS = [6, 5, 4, 3, 2, 1];
const THICK = [0, 1.8, 2.1, 2.5, 2.4, 2.7, 3];

export type StringLook = "plain" | "ask" | "good" | "dim";

const neck = tv({
	slots: {
		dot: "transition-[transform,opacity] duration-300 ease-stage",
		wire: "fill-none",
		mark: "fill-none",
	},
	variants: {
		hidden: { true: { dot: "opacity-0" } },
		look: {
			plain: { wire: "" },
			ask: { wire: "stroke-glow" },
			good: { wire: "stroke-ok" },
			dim: { wire: "opacity-40" },
		},
		faded: { true: { dot: "opacity-25", mark: "opacity-25" } },
	},
});

type Props = {
	/** Without one, the strings are open. */
	chord?: string;
	/** Which fingers are already placed; all of them when absent. */
	fingers?: readonly number[];
	frets?: number;
	looks?: Partial<Record<number, StringLook>>;
	/** With a capo, it takes the place of the nut. */
	capo?: boolean;
	/** Writes 6ª and 1ª over the outer strings. */
	edges?: boolean;
	/** Leaves only one kind of mark lit, to explain it. */
	only?: "dots" | "open" | "mute" | "edges" | undefined;
	onString?: (string: number) => void;
	label?: string;
	className?: string;
	children?: ReactNode;
};

export function Neck({
	chord,
	fingers,
	frets: least = 3,
	looks = {},
	capo = false,
	edges = false,
	only,
	onString,
	label,
	className = "size-full",
	children,
}: Props) {
	const name = useNamer();
	const shape = chord ? shapeOf(chord) : null;
	const strings = shape?.strings;
	const base = shape?.base ?? 1;
	const bar = shape?.bar;
	// Down to the last finger, for the few chords that reach a fourth fret.
	const frets = Math.max(least, ...(strings ?? []).map(({ fret }) => fret - base + 1));
	const row = (fret: number) => Y0 + (fret - base + 0.64) * FRET;
	const bottom = Y0 + FRET * frets + 18;
	const { mark } = neck();
	return (
		<svg
			viewBox={`6 ${edges ? 0 : 12} ${WIDTH - 12} ${bottom - (edges ? 0 : 12)}`}
			className={className}
			role="img"
			aria-label={
				label ?? (chord ? `Dibujo del acorde ${name(chord)}` : "Las seis cuerdas al aire")
			}
		>
			<path
				d={`M${X0 - 19},${Y0}h${DX * 5 + 38}l5,${FRET * frets + 18}h${-(DX * 5 + 48)}z`}
				fill="#2A1A3E"
			/>
			<path
				d={`M${X0 - 17},${Y0}h${DX * 5 + 34}l4,${FRET * frets + 18}h${-(DX * 5 + 42)}z`}
				fill="#5B3550"
			/>
			{capo ? (
				<rect x={X0 - 25} y={Y0 - 15} width={DX * 5 + 50} height="21" rx="9" fill="#FFC36B" />
			) : (
				<path
					d={`M${X0 - 19},${Y0 - 9}h${DX * 5 + 38}v11h${-(DX * 5 + 38)}z`}
					fill="#FFF3E0"
					opacity={base > 1 ? 0.15 : 1}
				/>
			)}
			{base > 1 && (
				<text
					x="17"
					y={Y0 + FRET * 0.6}
					textAnchor="middle"
					className="fill-glow text-[17px] font-bold"
				>
					{base}º
				</text>
			)}
			{Array.from({ length: frets }, (_, i) => (
				<path
					// biome-ignore lint/suspicious/noArrayIndexKey: frets are numbered
					key={i}
					d={`M${X0 - 18},${Y0 + FRET * (i + 1)}h${DX * 5 + 36}`}
					stroke="#D9C2A8"
					strokeWidth="3.5"
				/>
			))}
			{edges && (
				<g
					className={mark({
						faded: only !== undefined && only !== "edges",
						class: "fill-dim text-[15px] font-bold",
					})}
					textAnchor="middle"
				>
					<text x={NECK.x(6)} y="14">
						6ª
					</text>
					<text x={NECK.x(1)} y="14">
						1ª
					</text>
				</g>
			)}
			{STRINGS.map((string) => {
				const played = strings?.find((each) => each.string === string);
				const x = NECK.x(string);
				const kind = strings && !played ? "mute" : played?.fret ? null : "open";
				const look = looks[string] ?? "plain";
				return (
					<g key={string}>
						<path
							className={neck({ look }).wire()}
							d={`M${x},${Y0 - 9}V${bottom}`}
							stroke={
								look === "ask" || look === "good" ? undefined : string > 3 ? "#E9D7C3" : "#FFFDF5"
							}
							strokeWidth={look === "ask" ? 5 : THICK[string]}
						/>
						{kind === "open" && (
							<circle
								cx={x}
								cy={Y0 - 25}
								r="6.5"
								className={mark({ faded: only !== undefined && only !== "open" })}
								stroke="#fff"
								strokeWidth="2.4"
							/>
						)}
						{kind === "mute" && (
							<path
								d={`M${x - 5},${Y0 - 30}l10,10m0,-10l-10,10`}
								className={mark({ faded: only !== undefined && only !== "mute" })}
								stroke="#FF9E7A"
								strokeWidth="3"
								strokeLinecap="round"
							/>
						)}
						{onString && (
							// biome-ignore lint/a11y/noStaticElementInteractions: a shortcut; the button below does the same
							<path
								d={`M${x},${Y0 - 9}V${bottom}`}
								stroke="transparent"
								strokeWidth="27"
								className="cursor-pointer"
								onClick={() => onString(string)}
							/>
						)}
					</g>
				);
			})}
			{bar && chord && (
				<rect
					x={NECK.x(bar.from) - 14}
					y={row(bar.fret) - 14}
					width={(bar.from - bar.to) * DX + 28}
					height="28"
					rx="14"
					fill={colorOf(chord)}
				/>
			)}
			{[1, 2, 3, 4].map((finger) => {
				const played = strings?.find((each) => each.finger === finger);
				const placed = played && (!fingers || fingers.includes(finger));
				return (
					<g
						key={finger}
						className={neck({
							hidden: !placed,
							faded: Boolean(placed) && only !== undefined && only !== "dots",
						}).dot({ class: "pointer-events-none" })}
						style={{
							transform: played
								? `translate(${NECK.x(played.string)}px,${row(played.fret)}px)`
								: `translate(${NECK.x(3)}px,${Y0 + FRET}px)`,
						}}
					>
						<circle r="15.5" fill={chord ? colorOf(chord) : "#fff"} />
						<text
							y="6.5"
							textAnchor="middle"
							className="fill-ink font-display text-lg font-extrabold"
						>
							{finger}
						</text>
					</g>
				);
			})}
			{children}
		</svg>
	);
}
