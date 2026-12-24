import { createFileRoute, Link } from "@tanstack/react-router";
import { button } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";
import { Lamp } from "@/shared/ui/lamp";
import { Player } from "@/shared/ui/player";
import { Screen } from "@/shared/ui/screen";

export const Route = createFileRoute("/_tabs/")({ component: Today });

function Today() {
	return (
		<Screen
			title="Hoy, a afinar"
			note="Todo empieza con la guitarra afinada."
			action={
				<Link to="/ajustes" className={button({ look: "icon" })} aria-label="Ajustes">
					<Icon name="machine" />
				</Link>
			}
		>
			<div className="min-h-0 flex-1 p-4">
				<svg
					viewBox="-17 -52 256 308"
					className="size-full"
					role="img"
					aria-label="Alguien en pijama toca la guitarra"
				>
					<defs>
						<linearGradient id="lamp" x1="0" y1="0" x2="0" y2="1">
							<stop offset="0" stopColor="#FFE7AE" stopOpacity=".55" />
							<stop offset="1" stopColor="#FFE7AE" stopOpacity="0" />
						</linearGradient>
					</defs>
					<path d="M99,-34L10,246H214L123,-34Z" fill="url(#lamp)" />
					<ellipse cx="111" cy="240" rx="88" ry="13" fill="#FFB35C" />
					<g transform="translate(111,-38) scale(1.35)">
						<Lamp lit />
					</g>
					<Player />
				</svg>
			</div>
			<div className="mx-auto w-full max-w-110 shrink-0 px-4.5 pb-4">
				<Link to="/afinador" className={button()}>
					Afinar la guitarra
				</Link>
			</div>
		</Screen>
	);
}
