import type { ComponentProps } from "react";
import { tv, type VariantProps } from "tailwind-variants";

export const button = tv({
	base: "flex items-center justify-center gap-2.5 text-center transition-transform duration-150 ease-stage active:scale-[0.97] disabled:opacity-60",
	variants: {
		look: {
			main: "min-h-15 w-full rounded-[18px] bg-peach px-5 font-display text-lg leading-tight font-[780] text-[#3a1420] shadow-[inset_0_-4px_0_#0000001f]",
			second:
				"min-h-15 w-full rounded-[18px] bg-soft px-5 font-display text-lg leading-tight font-[780] text-white shadow-[inset_0_-4px_0_#0000001f]",
			small: "min-h-11 min-w-11 rounded-xl bg-soft px-4 font-bold text-white",
			icon: "size-11.5 shrink-0 rounded-[15px] bg-deep text-lilac",
			link: "min-h-11 px-3 font-bold text-lilac underline decoration-dotted underline-offset-4",
		},
	},
	defaultVariants: { look: "main" },
});

type Props = ComponentProps<"button"> & VariantProps<typeof button>;

export function Button({ look, className, ...props }: Props) {
	return <button type="button" className={button({ look, className })} {...props} />;
}
