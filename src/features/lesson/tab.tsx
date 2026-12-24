/** Six lines, the thinnest string on top, and one number: the fret. */
export function Tab({ string, fret, names }: { string: number; fret: number; names?: boolean }) {
	const y = (n: number) => 20 + n * 24;
	return (
		<svg
			viewBox="0 0 300 190"
			className="size-full max-h-70"
			role="img"
			aria-label={`Tablatura: un ${fret} en la línea ${string} contando desde arriba`}
		>
			{[1, 2, 3, 4, 5, 6].map((n) => (
				<g key={n}>
					<path d={`M44,${y(n)}H288`} className="stroke-line" strokeWidth={1 + n * 0.35} />
					{names && (n === 1 || n === 6) && (
						<text x="34" y={y(n) + 5} textAnchor="end" className="fill-dim text-[15px] font-bold">
							{n}ª
						</text>
					)}
				</g>
			))}
			<rect x="146" y={y(string) - 13} width="28" height="26" rx="6" className="fill-night" />
			<text
				x="160"
				y={y(string) + 8}
				textAnchor="middle"
				className="fill-glow font-display text-[24px] font-extrabold"
			>
				{fret}
			</text>
		</svg>
	);
}
