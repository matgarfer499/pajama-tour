import { tv } from "tailwind-variants";
import { type Chord, stringsOf } from "@/music/chords";
import { useNamer } from "@/shared/data/learner";

/** One colour per chord, always next to its name. */
export const CHORD_COLOR: Record<Chord, string> = {
	Em: "#A99BFF",
	Am: "#6DB6FF",
	A: "#FF7F87",
	D: "#FF9F4A",
	E: "#3CCBB3",
	C: "#FFD24D",
};

/** The diagram in ink, 60 wide, for a poster. */
export function MiniChord({ chord }: { chord: Chord }) {
	const strings = stringsOf(chord);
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
			<path d="M-1,0H61" strokeWidth="5" />
			{strings
				.filter(({ fret }) => fret)
				.map(({ string, fret }) => (
					<circle
						key={string}
						cx={x(string)}
						cy={(fret - 0.4) * 18}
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

export function ChordChip({ chord }: { chord: Chord }) {
	const name = useNamer();
	return (
		<span className={chip()} style={{ background: CHORD_COLOR[chord] }}>
			{name(chord)}
		</span>
	);
}

const poster = tv({
	base: "w-19 rounded-lg px-2.5 pt-2 pb-2 text-center font-display text-lg leading-tight font-extrabold text-ink odd:-rotate-2 even:rotate-2",
});

export function ChordPoster({ chord }: { chord: Chord }) {
	const name = useNamer();
	return (
		<div className={poster()} style={{ background: CHORD_COLOR[chord] }}>
			{name(chord)}
			<svg viewBox="-5 -15 70 79" className="mt-1 w-full" aria-hidden="true">
				<MiniChord chord={chord} />
			</svg>
		</div>
	);
}
