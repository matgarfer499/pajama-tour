import type { ReactNode } from "react";

/** A screen that is not built yet says what it will hold. */
export function Coming({
	drawing,
	title,
	children,
}: {
	drawing: ReactNode;
	title: string;
	children: ReactNode;
}) {
	return (
		<div className="grid flex-1 place-content-center justify-items-center gap-3 px-8 pb-8 text-center">
			{drawing}
			<h2 className="text-xl">{title}</h2>
			<p className="max-w-80 text-lilac">{children}</p>
		</div>
	);
}
