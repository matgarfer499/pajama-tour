import { Icon } from "./icon";

/** Three stars, one per version of a song played whole. */
export function Stars({ lit, size = 18, label }: { lit: number; size?: number; label?: string }) {
	return (
		<span
			className="flex text-[#6E5BB5]"
			{...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
		>
			{[1, 2, 3].map((star) => (
				<span key={star} className={star <= lit ? "text-sun" : undefined}>
					<Icon name="star" size={size} />
				</span>
			))}
		</span>
	);
}
