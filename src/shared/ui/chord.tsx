import { tv } from "tailwind-variants";
import { shapeOf } from "@/music/chords";
import { plain } from "@/music/versions";
import { useNamer } from "@/shared/data/learner";

/** One colour per chord, always next to its name. A seventh has the one of its plain chord. */
const COLOR: Record<string, string> = {
	Em: "#A99BFF",
	Am: "#6DB6FF",
	A: "#FF7F87",
	D: "#FF9F4A",
	E: "#3CCBB3",
	C: "#FFD24D",
	G: "#8BD468",
	Dm: "#D59BF2",
	F: "#F78BC4",
	Bm: "#A9B7D6",
};
export const colorOf = (chord: string) => COLOR[plain(chord)] ?? "#D9CDF6";

/** The diagram in ink, 60 wide, for a poster. */
export function MiniChord({ chord }: { chord: string }) {
	const { strings, base, bar } = shapeOf(chord) ?? { strings: [], base: 1 };
	const x = (string: number) => (6 - string) * 12;
	return (
		<g className="stroke-ink" fill="none" strokeWidth="1.8">
			{[6, 5, 4, 3, 2, 1].map((string) => {
				const played = strings.find((each) => each.string === string);
				if (!played) return <path key={string} d={`M${x(string) - 2.5},-10l5,5m0,-5l-5,5`} />;
				return played.fret ? null : <circle key={string} cx={x(string)} cy="-7.5" r="2.5" />;
			})}
			<path
				d={`${[0, 12, 24, 36, 48, 60].map((at) => `M${at},0V61`).join("")}M0,18H60M0,36H60M0,54H60`}
				opacity=".75"
			/>
			<path d="M-1,0H61" strokeWidth={base > 1 ? 1.8 : 5} />
			{bar && (
				<path
					d={`M${x(bar.from)},${(bar.fret - base + 0.6) * 18}H${x(bar.to)}`}
					strokeWidth="11"
					strokeLinecap="round"
				/>
			)}
			{strings
				.filter(({ fret }) => fret)
				.map(({ string, fret }) => (
					<circle
						key={string}
						cx={x(string)}
						cy={(fret - base + 0.6) * 18}
						r="6.3"
						className="fill-ink"
						stroke="none"
					/>
				))}
		</g>
	);
}

const chip = tv({
	base: "inline-grid h-7 min-w-8 place-items-center rounded-[9px] px-2 font-display text-base leading-none font-[780] whitespace-nowrap text-ink",
});

export function ChordChip({ chord }: { chord: string }) {
	const name = useNamer();
	return (
		<span className={chip()} style={{ background: colorOf(chord) }}>
			{name(chord)}
		</span>
	);
}

const poster = tv({
	base: "relative w-19 rounded-lg px-2.5 pt-2 pb-2 text-center font-display text-lg leading-tight font-extrabold text-ink odd:-rotate-2 even:rotate-2",
});

export function ChordPoster({ chord, isNew = false }: { chord: string; isNew?: boolean }) {
	const name = useNamer();
	return (
		<div className={poster()} style={{ background: colorOf(chord) }}>
			{name(chord)}
			<svg viewBox="-5 -15 70 79" className="mt-1 w-full" aria-hidden="true">
				<MiniChord chord={chord} />
			</svg>
			{isNew && (
				<span className="absolute -top-2.5 -right-2 rounded-[7px] bg-white px-1.5 py-0.5 font-sans text-xs font-bold text-ink">
					nuevo
				</span>
			)}
		</div>
	);
}
