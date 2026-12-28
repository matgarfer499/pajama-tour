import { Link } from "@tanstack/react-router";
import { tv } from "tailwind-variants";
import { Icon, type IconName } from "./icon";

const bar = tv({
	slots: {
		nav: "flex shrink-0 justify-around bg-pit px-2.5 pt-1.5 pb-[max(env(safe-area-inset-bottom),10px)] desk:order-first desk:w-28 short:desk:w-22 desk:flex-col desk:justify-center desk:gap-7 desk:px-0",
		tab: "group grid h-14 w-21 content-center justify-items-center gap-0.5 rounded-2xl text-[12.5px] font-semibold text-dim transition-transform duration-150 active:scale-95 aria-[current=page]:text-sun aria-[current=page]:[--icon-fill:0.42] desk:mx-auto",
		icon: "group-aria-[current=page]:animate-nod",
	},
});

const TABS: { to: "/" | "/gira" | "/canciones" | "/afinador"; icon: IconName; name: string }[] = [
	{ to: "/", icon: "guitar", name: "Hoy" },
	{ to: "/gira", icon: "case", name: "Gira" },
	{ to: "/canciones", icon: "sheet", name: "Canciones" },
	{ to: "/afinador", icon: "headstock", name: "Afinador" },
];

export function TabBar() {
	const { nav, tab, icon } = bar();
	return (
		<nav className={nav()} aria-label="Principal">
			{TABS.map(({ to, icon: name, name: label }) => (
				<Link
					key={to}
					to={to}
					activeOptions={{ exact: true, includeSearch: false }}
					className={tab()}
				>
					<Icon name={name} className={icon()} />
					{label}
				</Link>
			))}
		</nav>
	);
}
