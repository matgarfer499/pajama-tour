/** Draws the isometric models: x grows to the lower right, y to the lower left, z up. */
import { createElement, type ReactElement, type ReactNode } from "react";
import { Player } from "@/shared/ui/player";

type Point = readonly [x: number, y: number, z?: number];

const channels = (hex: string) =>
	[16, 8, 0].map((bit) => (Number.parseInt(hex.slice(1), 16) >> bit) & 255);
const toHex = (values: number[]) =>
	`#${values
		.map((v) =>
			Math.max(0, Math.min(255, Math.round(v)))
				.toString(16)
				.padStart(2, "0"),
		)
		.join("")}`;
const shade = (hex: string, by: number) => toHex(channels(hex).map((v) => v * by));
/** A model with its lights off keeps its shapes and loses its colour. */
const unlit = (hex: string) => {
	const [r = 0, g = 0, b = 0] = channels(hex);
	const light = (r * 0.3 + g * 0.6 + b * 0.1) / 255;
	return toHex([52 + light * 62, 38 + light * 52, 104 + light * 82]);
};

/** Pieces in the order they are painted. They never move, so they need no keys. */
export const group = (...pieces: ReactNode[]): ReactElement => createElement("g", null, ...pieces);

const PAJAMAS = ["#5C9DF0", "#FF8FA3", "#46B5B0", "#FFC36B", "#B58CFF"];
const SKINS = ["#E8A77C", "#C98259", "#F3C29B", "#8E5A3C"];
const HAIR = ["#3B2230", "#5B3A22", "#1F1830", "#A5622E", "#2C1F57"];
const pick = (from: string[], i: number) => from[i % from.length] ?? "#ffffff";

export function pen(u: number, ox: number, oy: number, lit = true) {
	const c = (hex: string) => (lit ? hex : unlit(hex));
	const at = ([x, y, z = 0]: Point): [number, number] => [
		ox + (x - y) * 0.866 * u,
		oy + (x + y) * 0.5 * u - z * u,
	];
	const poly = (points: Point[], fill: string) => (
		<path
			d={`M${points
				.map((p) =>
					at(p)
						.map((v) => v.toFixed(1))
						.join(),
				)
				.join("L")}Z`}
			fill={fill}
		/>
	);
	const box = (
		x: number,
		y: number,
		z: number,
		a: number,
		b: number,
		h: number,
		colour: string,
	) => {
		const k = c(colour);
		const top = z + h;
		return group(
			poly(
				[
					[x, y + b, z],
					[x + a, y + b, z],
					[x + a, y + b, top],
					[x, y + b, top],
				],
				shade(k, 0.87),
			),
			poly(
				[
					[x + a, y, z],
					[x + a, y + b, z],
					[x + a, y + b, top],
					[x + a, y, top],
				],
				shade(k, 0.7),
			),
			poly(
				[
					[x, y, top],
					[x + a, y, top],
					[x + a, y + b, top],
					[x, y + b, top],
				],
				k,
			),
		);
	};
	/** On the right wall and on the left one. */
	const right = (x: number, z: number, a: number, h: number, f: string) =>
		poly(
			[
				[x, 0, z],
				[x + a, 0, z],
				[x + a, 0, z + h],
				[x, 0, z + h],
			],
			c(f),
		);
	const left = (y: number, z: number, b: number, h: number, f: string) =>
		poly(
			[
				[0, y, z],
				[0, y + b, z],
				[0, y + b, z + h],
				[0, y, z + h],
			],
			c(f),
		);
	const flat = (x: number, y: number, a: number, b: number, f: string, z = 0) =>
		poly(
			[
				[x, y, z],
				[x + a, y, z],
				[x + a, y + b, z],
				[x, y + b, z],
			],
			c(f),
		);
	const disc = (x: number, y: number, z: number, r: number, f: string) => {
		const [cx, cy] = at([x, y, z]);
		return (
			<ellipse cx={cx} cy={cy} rx={r * Math.sqrt(1.5) * u} ry={r * Math.SQRT1_2 * u} fill={c(f)} />
		);
	};
	const cylinder = (x: number, y: number, z: number, r: number, h: number, f: string) => {
		const [a, b] = at([x, y, z]);
		const rx = r * Math.sqrt(1.5) * u;
		const ry = r * Math.SQRT1_2 * u;
		return group(
			<path
				d={`M${a - rx},${b}v${-h * u}h${2 * rx}v${h * u}a${rx},${ry} 0 0 1 ${-2 * rx},0z`}
				fill={shade(c(f), 0.8)}
			/>,
			disc(x, y, z + h, r, f),
		);
	};
	const planks = (a: string, b: string) =>
		group(...Array.from({ length: 10 }, (_, i) => flat(0, i, 10, 1, i % 2 ? a : b)));
	const walls = (l: string, r: string, trim: string, h = 6.5) =>
		group(
			right(0, 0, 10, h, r),
			left(0, 0, 10, h, l),
			box(-0.4, -0.4, h, 10.4, 0.4, 0.25, trim),
			box(-0.4, 0, h, 0.4, 10, 0.25, trim),
		);
	const lamp = (x: number, y: number, z: number, k = 1) => {
		const [a, b] = at([x, y, z]);
		const s = (u / 18.5) * k;
		return group(
			lit && <circle cx={a} cy={b - 24 * s} r={74 * s} fill="url(#glow)" />,
			<path d={`M${a},${b}v${-18 * s}`} stroke={c("#ffffff")} strokeWidth={4 * s} />,
			<path
				d={`M${a - 15 * s},${b - 15 * s}l${6 * s},${-23 * s}h${18 * s}l${6 * s},${23 * s}q${-15 * s},${7 * s} ${-30 * s},0z`}
				fill={c("#FFD27A")}
			/>,
		);
	};
	/** Someone of the household, in pajamas. */
	const listener = (x: number, y: number, z: number, i: number, k = 1) => {
		if (!lit) return null;
		const [a, b] = at([x, y, z]);
		const s = u * k;
		return (
			<g transform={`translate(${a.toFixed(1)},${b.toFixed(1)}) scale(${s})`}>
				<path d="M-.5,0V-.95a.5,.45 0 0 1 1,0V0a.5,.22 0 0 1 -1,0Z" fill={pick(PAJAMAS, i)} />
				<path d="M-.16,-1.35V.1M.2,-1.3V.1" stroke="#fff" strokeOpacity=".35" strokeWidth=".12" />
				<circle cy="-1.72" r=".46" fill={pick(SKINS, i)} />
				<path d="M-.48,-1.7a.48,.5 0 0 1 .96,0q-.48,-.3 -.96,0Z" fill={pick(HAIR, i)} />
			</g>
		);
	};
	const musician = (x: number, y: number, k: number) => {
		if (!lit) return null;
		const [a, b] = at([x, y]);
		const s = (u / 18.5) * k;
		return (
			<g transform={`translate(${a - 103 * s},${b - 236 * s}) scale(${s})`}>
				<Player />
			</g>
		);
	};
	/** Something painted on a wall. */
	const onWall = (side: "left" | "right", point: Point, inner: ReactNode) => {
		const [a, b] = at(point);
		return (
			<g
				transform={`matrix(.866,${side === "left" ? -0.5 : 0.5},0,1,${a},${b}) scale(${u / 18.5})`}
			>
				{inner}
			</g>
		);
	};
	return {
		at,
		box,
		right,
		left,
		flat,
		disc,
		cylinder,
		planks,
		walls,
		lamp,
		listener,
		musician,
		onWall,
		c,
		group,
	};
}
