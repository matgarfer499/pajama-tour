/** The rooms of the tour, as models. Each is drawn in a box 350 wide. */
import type { Chord } from "@/music/chords";
import { useNamer } from "@/shared/data/learner";
import { CHORD_COLOR, MiniChord } from "@/shared/ui/chord";
import { group, pen } from "./pen";

const U = 18.5;
const TOP = 6.9 * U + 8;
export const VENUE_BOX = { width: 350, height: Math.round(TOP + 11.3 * U + 4) };

const Glow = () => (
	<defs>
		<radialGradient id="glow">
			<stop stopColor="#FFE0A0" stopOpacity=".8" />
			<stop offset="1" stopColor="#FFE0A0" stopOpacity="0" />
		</radialGradient>
	</defs>
);

/** The learner's bedroom. The posters on its walls are their chords. */
export function Bedroom({
	known,
	fresh,
	lit = true,
}: {
	known: readonly Chord[];
	fresh?: Chord | undefined;
	lit?: boolean;
}) {
	const name = useNamer();
	const k = pen(U, 175, TOP, lit);
	const { box, left, right, flat, c } = k;
	const [moonX, moonY] = k.at([0, 7.55, 4.7]);
	const [discX, discY] = k.at([8.5, 2, 2.06]);
	const review = known.filter((chord) => chord !== fresh).slice(-2);
	return group(
		<Glow />,
		box(0, 0, -1.1, 10, 10, 1.1, "#D98B62"),
		k.planks("#E59B6E", "#DE9166"),
		k.walls("#D9728C", "#F59BA0", "#FFD0C4"),
		// The window and its moon.
		left(5.7, 2.9, 2.7, 2.9, "#FFE3D3"),
		left(5.95, 3.15, 2.2, 2.4, "#2B2A78"),
		left(6.95, 3.15, 0.22, 2.4, "#FFE3D3"),
		<circle cx={moonX} cy={moonY} r="6" fill={c("#FFF0BF")} />,
		// The board with the chords to review.
		left(1.5, 2.6, 3.1, 2.9, "#FFF3EA"),
		k.onWall(
			"left",
			[0, 4.45, 5.35],
			review.map((chord, i) => (
				<g key={chord} transform={`translate(${1 + i * 27},4)`}>
					<rect width="24" height="42" rx="3" fill={c(CHORD_COLOR[chord])} />
					<text
						x="12"
						y="27"
						textAnchor="middle"
						className="fill-ink font-display text-[12px] font-extrabold"
					>
						{name(chord)}
					</text>
				</g>
			)),
		),
		right(5, 2.5, 2.9, 3.4, fresh ? CHORD_COLOR[fresh] : "#FFF3EA"),
		fresh &&
			k.onWall(
				"right",
				[5.35, 0, 5.5],
				<g transform="scale(.66)">
					<MiniChord chord={fresh} />
				</g>,
			),
		// The bed.
		box(0.3, 5.2, 0, 4.4, 4.5, 0.9, "#8A4A86"),
		box(0.4, 5.3, 0.9, 4.2, 4.3, 0.6, "#FFF3EA"),
		box(1.9, 5.3, 1.5, 2.75, 4.35, 0.22, "#46B5B0"),
		box(0.6, 5.7, 1.5, 1.1, 3.3, 0.5, "#ffffff"),
		flat(1.9, 6.3, 2.75, 0.7, "#7BD3C6", 1.73),
		flat(1.9, 8, 2.75, 0.7, "#7BD3C6", 1.73),
		box(0.4, 0.5, 0, 1.9, 1.9, 1.9, "#8A4A86"),
		k.lamp(1.3, 1.4, 1.9),
		// The record player.
		box(7.4, 0.5, 0, 2.3, 3.2, 1.7, "#5E3FA0"),
		box(7.6, 0.8, 1.7, 1.9, 2.5, 0.35, "#FFD27A"),
		<g transform={`translate(${discX},${discY})`}>
			<ellipse rx="17" ry="9.8" fill={c("#2C1F57")} />
			<ellipse rx="6" ry="3.5" fill={c("#FF7E79")} />
			<path d="M20,-6l-10,8" stroke={c("#ffffff")} strokeWidth="2.5" />
		</g>,
		k.disc(6.3, 6, 0, 3.6, "#FFD27A"),
		k.disc(6.3, 6, 0, 2.9, "#FFB35C"),
		k.musician(6.3, 6.1, 0.6),
	);
}

export function LivingRoom({ lit = true }: { lit?: boolean }) {
	const k = pen(U, 175, TOP, lit);
	const { box, left, right, disc, cylinder } = k;
	return group(
		<Glow />,
		box(0, 0, -1.1, 10, 10, 1.1, "#8D6BB8"),
		k.planks("#C9A27C", "#BF9771"),
		k.walls("#3E8E8C", "#58ABA4", "#CDEBE2"),
		right(3.4, 2.8, 3.6, 2.8, "#FFE3D3"),
		right(3.65, 3.05, 3.1, 2.3, "#F7B267"),
		left(5.4, 2.7, 2.6, 3, "#FFE3D3"),
		left(5.65, 2.95, 2.1, 2.5, "#2B2A78"),
		// The sofa and who sits on it.
		box(0.5, 3, 0, 2.2, 5.6, 1.2, "#E8596B"),
		box(0.5, 3, 1.2, 0.8, 5.6, 1.5, "#F2707F"),
		box(0.5, 3, 1.2, 2.2, 0.7, 0.7, "#F2707F"),
		box(0.5, 7.9, 1.2, 2.2, 0.7, 0.7, "#F2707F"),
		k.listener(1.9, 4.6, 1.2, 1, 1.15),
		k.listener(1.9, 5.9, 1.2, 3, 1.15),
		k.listener(1.9, 7.1, 1.2, 2, 0.95),
		cylinder(1.1, 1.2, 0, 0.5, 0.3, "#5B4330"),
		k.lamp(1.1, 1.2, 0.3, 1.25),
		disc(6.3, 5.6, 0, 3, "#FFD9B0"),
		disc(6.3, 5.6, 0, 2.4, "#F2A46F"),
		// The plant.
		cylinder(8.9, 1.1, 0, 0.55, 1, "#F2F0E6"),
		...[
			[-0.3, 1],
			[0.25, 1.25],
			[0.1, 0.85],
		].map(([d = 0, h = 1]) => cylinder(8.9 + d, 1.1 - d, 1, 0.35, h, "#4FB06D")),
		k.musician(6.4, 5.8, 0.5),
	);
}
