import { Lamp } from "@/shared/ui/lamp";
import { Player } from "@/shared/ui/player";

/** Half the stage, in drawing units: where the light goes when the string is 49 cents off or more. */
const REACH = 132;

/**
 * The stage light finds the player when the string is in tune: left of them it is slack, right of
 * them it is tight. `cents` is null while nothing sounds, and the lamp is off.
 */
export function Spotlight({ cents, found }: { cents: number | null; found: boolean }) {
	const off = cents === null ? 0 : Math.max(-REACH, Math.min(REACH, cents * 2.7));
	const lit = cents !== null || found;
	return (
		<svg
			viewBox="0 0 360 138"
			className="mx-auto w-full max-w-110 overflow-visible short:h-20"
			aria-hidden="true"
		>
			<defs>
				<linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#FFE7AE" stopOpacity=".9" />
					<stop offset="1" stopColor="#FFE7AE" stopOpacity=".12" />
				</linearGradient>
			</defs>
			<path d="M10,118L180,96L350,118L180,140Z" fill="#46357C" />
			<g
				className="transition-[transform,opacity] duration-150 ease-linear"
				style={{ transform: `translateX(${off}px)`, opacity: lit ? 1 : 0 }}
			>
				<ellipse cx="180" cy="118" rx="42" ry="11" fill="#FFE7AE" opacity=".55" />
			</g>
			<g
				className="transition-opacity duration-300"
				opacity={found ? 1 : 0.45}
				transform="translate(133,22) scale(.41)"
			>
				<Player />
			</g>
			<g
				className="origin-[180px_4px] transition-[transform,opacity] duration-150 ease-linear"
				style={{
					transform: `rotate(${(-Math.atan(off / 114) * 180) / Math.PI}deg) scaleY(${Math.hypot(off, 114) / 114})`,
					opacity: lit ? 1 : 0,
				}}
			>
				<path d="M172,8L140,118H220L188,8Z" fill="url(#beam)" opacity=".55" />
			</g>
			<g transform="translate(180,3) scale(.95)">
				<Lamp lit={lit} />
			</g>
			<g className="fill-dim text-[14px] font-bold">
				<text x="14" y="104">
					Floja
				</text>
				<text x="346" y="104" textAnchor="end">
					Tensa
				</text>
			</g>
		</svg>
	);
}
