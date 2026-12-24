/** A hanging stage lamp, pointing down. */
export function Lamp({ lit }: { lit: boolean }) {
	return (
		<g transform="rotate(180)" strokeWidth="2">
			<path d="M-13,14V6H13V14" fill="none" stroke="#8D79CF" />
			<path
				d="M-9,-7L-7,9H7L9,-7Z"
				fill={lit ? "#FF9E7A" : "#2C2055"}
				stroke={lit ? "#FFD0A0" : "#8D79CF"}
			/>
			<ellipse
				cy="-7"
				rx="9"
				ry="3.6"
				fill={lit ? "#FFF3CF" : "#4A3A84"}
				stroke={lit ? "#fff" : "#8D79CF"}
			/>
		</g>
	);
}
