import { useCanGoBack, useRouter } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { tv } from "tailwind-variants";
import { Button } from "./button";
import { Icon } from "./icon";

const screen = tv({
	slots: {
		root: "flex min-h-0 flex-1 flex-col",
		head: "flex shrink-0 items-start gap-3 px-5 pt-[max(env(safe-area-inset-top),16px)] desk:px-10 desk:pt-7",
		title: "text-[25px] desk:text-[34px]",
		note: "mt-0.5 text-[15px] text-lilac",
		body: "flex min-h-0 flex-1 flex-col",
	},
	variants: { scroll: { true: { body: "overflow-y-auto overscroll-contain" } } },
});

type Props = {
	title: string;
	note?: ReactNode;
	/** Something at the right of the title. */
	action?: ReactNode;
	back?: boolean;
	scroll?: boolean;
	children: ReactNode;
};

export function Screen({ title, note, action, back, scroll, children }: Props) {
	const { root, head, title: titleStyle, note: noteStyle, body } = screen({ scroll });
	const router = useRouter();
	const canGoBack = useCanGoBack();
	return (
		<main className={root()}>
			<header className={head()}>
				{back && (
					<Button
						look="icon"
						aria-label="Volver"
						onClick={() => (canGoBack ? router.history.back() : void router.navigate({ to: "/" }))}
					>
						<Icon name="back" />
					</Button>
				)}
				<div className="min-w-0 flex-1">
					<h1 className={titleStyle()}>{title}</h1>
					{note && <p className={noteStyle()}>{note}</p>}
				</div>
				{action}
			</header>
			<div className={body()}>{children}</div>
		</main>
	);
}
