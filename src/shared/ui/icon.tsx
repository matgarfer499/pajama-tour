/** Icons drawn from the guitar's own parts, from the approved prototype. */
import type { ReactNode } from "react";

/** The shape that fills a little, and more when its tab is the current one. */
const fill = { className: "fill-current", fillOpacity: "var(--icon-fill, 0.2)" };

const DRAWINGS = {
	/** The guitar itself: today's session. */
	guitar: (
		<g transform="rotate(42 12 12)">
			<path
				{...fill}
				d="M12,22.5C7.5,22.5 5.8,20 6.2,17.2C6.5,15.2 8.2,15 8.2,13.6C8.2,12.6 7.3,12 7.7,10.7C8.2,9 10,8.6 12,8.6S15.8,9 16.3,10.7C16.7,12 15.8,12.6 15.8,13.6C15.8,15 17.5,15.2 17.8,17.2C18.2,20 16.5,22.5 12,22.5Z"
			/>
			<path d="M12,8.6V1M10.3,1.2h3.4M10.2,19h3.6" />
			<circle cx="12" cy="14" r="1.5" />
		</g>
	),
	/** Its case, with a sticker: the tour. */
	case: (
		<>
			<path
				{...fill}
				d="M9.5,2.5h5l.6,6c2.7,.7 3.2,2.7 2.3,4.5c2.6,1.5 2.4,8.5 -5.4,8.5s-8,-7 -5.4,-8.5c-.9,-1.8 -.4,-3.8 2.3,-4.5z"
			/>
			<path d="M17.9,12.2h2.3v3.6h-1.4M12,13.7l.9,1.9 2,.2 -1.5,1.4 .4,2 -1.8,-1 -1.8,1 .4,-2 -1.5,-1.4 2,-.2z" />
		</>
	),
	/** A chord sheet: the songs. */
	sheet: (
		<>
			<path {...fill} d="M4.5,3h11l4,4v14h-15z" />
			<path d="M8,11.3h8M8,17.5h8" />
			<circle cx="9" cy="8.4" r="1.3" fill="currentColor" />
			<circle cx="14" cy="14.7" r="1.3" fill="currentColor" />
		</>
	),
	/** The slotted headstock: the tuner. */
	headstock: (
		<>
			<path {...fill} d="M8.5,22.5V18L7,4.5Q12,1.5 17,4.5L15.5,18V22.5" />
			<path d="M10.3,7v7M13.7,7v7M7.2,6.5H3.5M7.6,10.5H3.5M8,14.5H3.5M16.8,6.5h3.7M16.4,10.5h4.1M16,14.5h4.5M8.5,18h7" />
		</>
	),
	/** A tuning machine's gear and peg: the settings. */
	machine: (
		<>
			<circle {...fill} cx="9.5" cy="12" r="5" />
			<circle cx="9.5" cy="12" r="1.3" />
			<path d="M9.5,4.5v2.5M9.5,17v2.5M2,12h2.5M4.2,6.7l1.8,1.8M4.2,17.3l1.8,-1.8M14.5,12h3" />
			<rect {...fill} x="17.5" y="8" width="4" height="8" rx="2" />
		</>
	),
	mic: (
		<>
			<rect {...fill} x="9" y="3" width="6" height="11" rx="3" />
			<path d="M5.5,11.5a6.5,6.5 0 0 0 13,0M12,18v3.5" />
		</>
	),
	ear: (
		<path d="M7,10a5.5,5.5 0 1 1 10,3c-1.5,2 -2.5,2.5 -2.5,4.5a3,3 0 0 1 -5.5,1.5M10,10a2.5,2.5 0 1 1 3.5,2.3" />
	),
	sound: (
		<>
			<path {...fill} d="M4,9.5h3.5L12,5.5v13l-4.5,-4H4z" />
			<path d="M15.5,9a4.5,4.5 0 0 1 0,6M18,6.5a8,8 0 0 1 0,11" />
		</>
	),
	back: <path d="M15,5l-7,7 7,7" />,
	close: <path d="M6,6l12,12M18,6L6,18" />,
	plus: <path d="M12,5v14M5,12h14" />,
	minus: <path d="M5,12h14" />,
	check: <path d="M5,12.5l4.5,4.5L19,7" />,
	play: <path d="M8,4.5v15l11.5,-7.5z" fill="currentColor" />,
	pause: <path d="M8,5v14M16,5v14" strokeWidth="4" />,
	loop: (
		<path d="M5,10a7,6 0 0 1 12.5,-2.5M19,14a7,6 0 0 1 -12.5,2.5M18,3.5v4.5h-4.5M6,20.5v-4.5h4.5" />
	),
	/** Opens another page. */
	link: <path d="M9,5H5v14h14v-4M13,4h7v7M20,4l-9,9" />,
	star: (
		<path
			d="M12,2.5l2.9,6.1 6.6,.9 -4.8,4.6 1.2,6.6L12,17.5l-5.9,3.2 1.2,-6.6L2.5,9.5l6.6,-.9z"
			fill="currentColor"
		/>
	),
	/** A capo across the strings. */
	capo: (
		<>
			<path d="M7,2v20M11,2v20M15,2v20" opacity=".55" strokeWidth="1.5" />
			<path {...fill} d="M3.5,9.5h17v5h-17z" />
			<path d="M20.5,12h2" />
		</>
	),
	metronome: (
		<>
			<path {...fill} d="M8.5,3h7l3.5,18h-14z" />
			<path d="M12,17L18,6M7,17h10" />
		</>
	),
	/** A fingertip marked by the strings. */
	fingertip: (
		<>
			<path {...fill} d="M8,22V9a4,4 0 0 1 8,0V22" />
			<path d="M7,12l10,-3.5M7.5,16.5l9.5,-3.5M10.5,7.5q1.5,-1.2 3,0" />
		</>
	),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof DRAWINGS;

export function Icon({
	name,
	size = 24,
	className,
}: {
	name: IconName;
	size?: number;
	className?: string;
}) {
	return (
		<svg
			viewBox="0 0 24 24"
			width={size}
			height={size}
			aria-hidden="true"
			className={`shrink-0 overflow-visible ${className ?? ""}`}
			fill="none"
			stroke="currentColor"
			strokeWidth={size > 48 ? 1.2 : 1.9}
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			{DRAWINGS[name]}
		</svg>
	);
}
