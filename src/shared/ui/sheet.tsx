import { type ReactNode, useEffect, useRef } from "react";
import { tv } from "tailwind-variants";

const sheet = tv({
	slots: {
		dialog:
			"m-0 mt-auto max-h-[86dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-[28px] bg-deep text-white backdrop:bg-[#150C33B3] open:animate-rise desk:mx-auto desk:mb-auto desk:max-w-115 desk:rounded-[28px]",
		body: "grid grid-cols-[minmax(0,1fr)] gap-3.5 px-5 pb-[calc(22px+env(safe-area-inset-bottom))] desk:py-6",
		grab: "grid h-7 w-full cursor-grab touch-none place-items-center after:h-1.25 after:w-11.5 after:rounded-full after:bg-line desk:hidden",
		title: "text-[21px]",
	},
});

/** How far down the handle has to go to close it. */
const FAR = 70;

type Props = { title: string; onClose: () => void; children: ReactNode };

/** Rises from the bottom, over the screen. Render it only while it is open. */
export function Sheet({ title, onClose, children }: Props) {
	const { dialog, body, grab, title: titleStyle } = sheet();
	const ref = useRef<HTMLDialogElement>(null);
	const from = useRef<number | null>(null);
	useEffect(() => {
		const element = ref.current;
		element?.showModal();
		return () => element?.close();
	}, []);
	const drag = (down: number | null) => {
		if (!ref.current) return;
		ref.current.style.transform = down === null ? "" : `translateY(${Math.max(0, down)}px)`;
		ref.current.style.transition = down === null ? "transform .25s var(--ease-stage)" : "none";
	};
	return (
		// biome-ignore lint/a11y/useKeyWithClickEvents: Escape already closes a dialog
		<dialog
			ref={ref}
			className={dialog()}
			aria-label={title}
			onCancel={(event) => {
				event.preventDefault();
				onClose();
			}}
			onClick={(event) => {
				if (event.target === ref.current) onClose();
			}}
		>
			<div
				className={grab()}
				onPointerDown={(event) => {
					from.current = event.clientY;
					event.currentTarget.setPointerCapture(event.pointerId);
				}}
				onPointerMove={(event) => {
					if (from.current !== null) drag(event.clientY - from.current);
				}}
				onPointerUp={(event) => {
					const down = from.current === null ? 0 : event.clientY - from.current;
					from.current = null;
					if (down > FAR) onClose();
					else drag(null);
				}}
				onPointerCancel={() => {
					from.current = null;
					drag(null);
				}}
			/>
			<div className={body()}>
				<h2 className={titleStyle()}>{title}</h2>
				{children}
			</div>
		</dialog>
	);
}
