import type { ReactNode } from "react";
import { tv } from "tailwind-variants";

/** What every step of a session is given. */
export type StepProps = {
	minutes: number;
	onDone: () => void;
};

const step = tv({
	slots: {
		root: "grid min-h-0 flex-1 grid-rows-[auto_minmax(0,1fr)_auto] desk:grid-cols-[minmax(0,1fr)_420px] desk:grid-rows-[auto_minmax(0,1fr)] short:desk:grid-cols-[minmax(0,1fr)_310px]",
		head: "px-5 pt-3 desk:col-span-2 desk:px-10 short:pt-1 short:desk:col-start-2 short:desk:col-span-1 short:desk:px-4",
		title: "text-[25px] desk:text-[34px] short:text-xl",
		note: "text-[15px] text-lilac short:hidden",
		scene:
			"grid min-h-0 place-items-center overflow-hidden px-5 py-2 desk:px-10 short:py-1 short:desk:row-span-2 short:desk:row-start-1 short:desk:px-4",
		dock: "grid min-h-0 [align-content:safe_center] gap-3 px-4.5 pt-3 pb-[max(env(safe-area-inset-bottom),16px)] desk:mr-10 desk:max-h-full desk:self-center desk:overflow-y-auto desk:rounded-[28px] desk:bg-deep desk:p-6 short:gap-1.5 short:pt-1.5 short:pb-2 short:desk:mr-3 short:desk:p-3",
	},
});

/** The picture, and under it (or beside it) what to do now. */
export function StepScreen({
	title,
	note,
	scene,
	children,
}: {
	title: string;
	note?: string | undefined;
	scene: ReactNode;
	children: ReactNode;
}) {
	const { root, head, title: titleStyle, note: noteStyle, scene: sceneStyle, dock } = step();
	return (
		<div className={root()}>
			<header className={head()}>
				<h1 className={titleStyle()}>{title}</h1>
				{note && <p className={noteStyle()}>{note}</p>}
			</header>
			<div className={sceneStyle()}>{scene}</div>
			<div className={dock()}>{children}</div>
		</div>
	);
}

const say = tv({
	slots: {
		root: "min-h-24 short:min-h-0",
		title: "text-[21px] short:text-lg",
		text: "mt-0.5 text-lilac short:text-[15px] short:leading-snug",
	},
});

export function Say({ title, children }: { title: string; children?: ReactNode }) {
	const { root, title: titleStyle, text } = say();
	return (
		<div className={root()} aria-live="polite">
			<h2 className={titleStyle()}>{title}</h2>
			{children && <p className={text()}>{children}</p>}
		</div>
	);
}

/** Two answers side by side. */
export const Two = ({ children }: { children: ReactNode }) => (
	<div className="grid grid-cols-2 gap-2.5">{children}</div>
);
