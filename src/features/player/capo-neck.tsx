/** A longer neck with the capo in its fret. */
export function CapoNeck({ fret }: { fret: number }) {
	const row = 30;
	const frets = Math.max(5, fret + 1);
	const height = frets * row + 24;
	return (
		<svg
			viewBox={`0 0 200 ${height}`}
			className="mx-auto h-56 max-h-[36dvh] w-full"
			role="img"
			aria-label={`La cejilla, en el traste ${fret}`}
		>
			<path d={`M40,10h120l5,${frets * row + 14}H35z`} fill="#5B3550" />
			<path d="M38,6h124v9H38z" fill="#FFF3E0" />
			{Array.from({ length: frets }, (_, i) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: frets are numbered
				<g key={i}>
					<path d={`M38,${15 + (i + 1) * row}h124`} stroke="#D9C2A8" strokeWidth="3" />
					<text
						x="24"
						y={15 + i * row + row * 0.66}
						textAnchor="middle"
						className={`text-[13px] font-bold ${i + 1 === fret ? "fill-sun" : "fill-dim"}`}
					>
						{i + 1}
					</text>
				</g>
			))}
			{[0, 1, 2, 3, 4, 5].map((i) => (
				<path
					key={i}
					d={`M${50 + i * 20},8V${height}`}
					stroke="#FFF7E6"
					strokeWidth={2.6 - i * 0.25}
				/>
			))}
			<rect x="30" y={15 + fret * row - 19} width="146" height="15" rx="7" fill="#FFC36B" />
			<path
				d={`M172,${15 + fret * row - 11}q18,2 14,20`}
				stroke="#D3933C"
				strokeWidth="7"
				fill="none"
				strokeLinecap="round"
			/>
		</svg>
	);
}
