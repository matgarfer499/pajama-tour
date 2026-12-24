/** Both hands with their names. The left one uses numbers, the right one letters. */
const LEFT = [
	{ x: 78, y: 56, name: "1", color: "#A99BFF" },
	{ x: 111, y: 38, name: "2", color: "#3CCBB3" },
	{ x: 144, y: 50, name: "3", color: "#FF9F4A" },
	{ x: 176, y: 82, name: "4", color: "#FF7F87" },
];
const RIGHT = [
	{ x: 30, y: 164, name: "p", color: "#FFC36B" },
	{ x: 78, y: 56, name: "i", color: "#fff" },
	{ x: 111, y: 38, name: "m", color: "#fff" },
	{ x: 144, y: 50, name: "a", color: "#fff" },
];

/** Both seen from the back, as the learner sees them. The left one is the mirror of the right. */
export function Hand({ side }: { side: "left" | "right" }) {
	const at = (x: number) => (side === "left" ? 240 - x : x);
	return (
		<svg
			viewBox="0 0 240 270"
			className="size-full"
			role="img"
			aria-label={
				side === "left"
					? "Dorso de la mano izquierda, con los dedos numerados del 1 al 4"
					: "Dorso de la mano derecha, con las letras p, i, m y a"
			}
		>
			<g
				transform={side === "left" ? "translate(240) scale(-1,1)" : undefined}
				strokeLinecap="round"
				fill="none"
			>
				<path d="M62,262V150Q62,128 84,128H176Q198,128 198,150V262Z" fill="#E8A77C" />
				{LEFT.map(({ x, y }) => (
					<path key={x} d={`M${x},${y}V170`} stroke="#E8A77C" strokeWidth="29" />
				))}
				<path d="M72,220Q34,204 26,160" stroke="#E8A77C" strokeWidth="31" />
				<path d="M94,140v24M127,136v28M160,140v24" stroke="#C98259" strokeWidth="3" />
				<path d="M52,250h156v24H52z" fill="#5C9DF0" />
			</g>
			{(side === "left" ? LEFT : RIGHT).map(({ x, y, name, color }) => (
				<g key={name}>
					<circle cx={at(x)} cy={y} r="17" fill={color} />
					<text
						x={at(x)}
						y={y + 7}
						textAnchor="middle"
						className="fill-ink font-display text-[19px] font-extrabold"
					>
						{name}
					</text>
				</g>
			))}
		</svg>
	);
}
