import type { ReactNode } from "react";

/** A stage light on the floor, looking up. */
export function Can({ lit }: { lit: boolean }) {
	return (
		<g strokeWidth="2">
			<path d="M-9,14V5M9,14V5M-11,15h22" stroke="#8D79CF" strokeWidth="3" strokeLinecap="round" />
			<path
				d="M-8,-4L-6,10Q0,14 6,10L8,-4Z"
				fill={lit ? "#FF9E7A" : "#2C2055"}
				stroke={lit ? "#FFD0A0" : "#8D79CF"}
			/>
			<ellipse
				cy="-4"
				rx="8.5"
				ry="4"
				fill={lit ? "#FFF3CF" : "#4A3A84"}
				stroke={lit ? "#fff" : "#8D79CF"}
			/>
		</g>
	);
}

/** A row of lights that says how many, or which one. `under` writes below each. */
export function Lights({
	of,
	lit,
	size = 38,
	label,
	under,
}: {
	of: number;
	lit: (i: number) => boolean;
	size?: number;
	label: string;
	under?: (i: number) => ReactNode;
}) {
	return (
		<div className="flex justify-center gap-1" role="img" aria-label={label}>
			{Array.from({ length: of }, (_, i) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: a light is its place in the row
				<span key={i} className="grid justify-items-center gap-0.5 text-sun">
					<svg viewBox="-13 -11 26 28" width={size} height={size * 1.08} aria-hidden="true">
						<Can lit={lit(i)} />
					</svg>
					{under?.(i)}
				</span>
			))}
		</div>
	);
}

/** Thirty bulbs on three strings: the changes in a minute. */
export function Garland({ lit, className = "w-full" }: { lit: number; className?: string }) {
	const wires: ReactNode[] = [];
	const bulbs: ReactNode[] = [];
	for (let row = 0; row < 3; row++) {
		const y = 6 + row * 40;
		const dip = [26, 34, 30][row] ?? 30;
		for (let half = 0; half < 2; half++) {
			const x0 = half * 196.5 + (half ? 0 : -8);
			const x1 = (half + 1) * 196.5 + (half ? 8 : 0);
			const middle = (x0 + x1) / 2;
			wires.push(
				<path key={`${row}${half}`} d={`M${x0},${y}Q${middle},${y + dip * 2} ${x1},${y}`} />,
			);
			for (let i = 0; i < 5; i++) {
				const t = (i + 0.5) / 5;
				const n = row * 10 + half * 5 + i;
				const cx = (1 - t) ** 2 * x0 + 2 * t * (1 - t) * middle + t * t * x1;
				const cy = (1 - t) ** 2 * y + 2 * t * (1 - t) * (y + dip * 2) + t * t * y + 9;
				const on = n < lit;
				bulbs.push(
					<g key={n}>
						{on && <circle cx={cx} cy={cy} r="17" fill="#FFC36B" opacity=".28" />}
						<circle
							cx={cx}
							cy={cy}
							r="7.5"
							fill={on ? "#FFE7AE" : "#4A3A84"}
							stroke={on ? "#FFC36B" : "#8D79CF"}
							strokeWidth="2"
						/>
					</g>,
				);
			}
		}
	}
	return (
		<svg
			viewBox="0 0 393 134"
			className={className}
			role="img"
			aria-label={`${Math.min(30, lit)} de 30 luces`}
		>
			<g stroke="#8D79CF" strokeWidth="2" fill="none">
				{wires}
			</g>
			{bulbs}
		</svg>
	);
}
