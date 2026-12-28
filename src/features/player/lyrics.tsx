import { useEffect, useRef } from "react";
import { tv } from "tailwind-variants";
import type { Bar, Sheet } from "@/music/versions";
import { ChordChip } from "@/shared/ui/chord";

const lyrics = tv({
	slots: {
		// Room below, so the last line can go up to where the eyes are.
		root: "relative min-h-0 overflow-y-auto overscroll-contain rounded-t-[28px] bg-deep px-4.5 pt-4 after:block after:h-[40dvh] desk:rounded-[28px] desk:p-8 desk:after:h-[60dvh] short:desk:p-4",
		title: "mb-1 text-base text-lilac",
		line: "block min-h-11 w-full py-1.5 text-left leading-snug text-lilac transition-opacity",
		segment: "relative inline-block max-w-full min-w-4 pr-px align-bottom whitespace-pre-wrap",
		chip: "mb-0.5 block h-7 origin-bottom-left transition-transform",
		now: "absolute bottom-0 left-0 h-0.75 rounded-full bg-sun transition-[width] duration-200 ease-linear",
	},
	variants: {
		size: {
			0: { root: "text-xl desk:text-[27px] short:desk:text-xl" },
			1: { root: "text-[25px] desk:text-[33px] short:desk:text-2xl" },
			2: { root: "text-[31px] desk:text-[40px] short:desk:text-[28px]" },
		},
		current: { true: { line: "text-white" } },
		past: { true: { line: "opacity-50" } },
		on: { true: { chip: "scale-115" } },
	},
});
export type Size = 0 | 1 | 2;

/** The words with their chords. The line being played stays near the top; a tap goes to another. */
export function Lyrics({
	sections,
	chordOf,
	bar,
	done,
	size,
	onLine,
}: {
	sections: Sheet["sections"];
	chordOf: (chord: string) => string;
	bar: Bar | undefined;
	/** How much of the current chord has gone by, from 0 to 1. */
	done: number;
	size: Size;
	onLine: (line: number) => void;
}) {
	const root = useRef<HTMLDivElement>(null);
	const line = bar?.line ?? 0;
	// biome-ignore lint/correctness/useExhaustiveDependencies: a new size moves the line too
	useEffect(() => {
		const box = root.current;
		const now = box?.querySelector<HTMLElement>(`[data-line="${line}"]`);
		if (!box || !now) return;
		const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
		box.scrollTo({
			top: line ? now.offsetTop - box.clientHeight * 0.27 : 0,
			behavior: still ? "auto" : "smooth",
		});
	}, [line, size]);

	const { root: rootStyle, title } = lyrics({ size });
	let n = -1;
	return (
		<div ref={root} className={rootStyle()}>
			{sections.map(({ name, repeats, lines }, s) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: the order of a song does not change here
				<section key={s} className="not-first:mt-5">
					<h2 className={title()}>
						{name}
						{repeats > 1 && ` ×${repeats}`}
					</h2>
					{lines.map(({ segments }, l) => {
						const at = ++n;
						const current = at === line;
						return (
							<button
								// biome-ignore lint/suspicious/noArrayIndexKey: as above
								key={l}
								type="button"
								data-line={at}
								aria-current={current || undefined}
								className={lyrics({ current, past: at < line }).line()}
								onClick={() => onLine(at)}
							>
								{segments.map(({ chord, text }, i) => {
									const on = current && bar?.segment === i;
									return (
										// biome-ignore lint/suspicious/noArrayIndexKey: as above
										<span key={i} className={lyrics().segment()}>
											{segments.some((each) => each.chord) && (
												<span className={lyrics({ on }).chip()}>
													{chord && <ChordChip chord={chordOf(chord)} />}
												</span>
											)}
											{text.trim() ? text : "\u00a0"}
											{on && (
												<span className={lyrics().now()} style={{ width: `${done * 100}%` }} />
											)}
										</span>
									);
								})}
							</button>
						);
					})}
				</section>
			))}
		</div>
	);
}
