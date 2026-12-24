import { tv } from "tailwind-variants";
import { Icon, type IconName } from "./icon";

const choice = tv({
	slots: {
		group: "flex flex-wrap gap-1.5 rounded-[17px] bg-pit p-1.5",
		option:
			"flex min-h-11.5 min-w-11 flex-1 items-center justify-center gap-1.5 rounded-[13px] text-[14.5px] font-bold text-dim transition-colors aria-pressed:bg-soft aria-pressed:text-white max-[350px]:text-[13.5px] short:text-[13.5px] short:whitespace-nowrap",
	},
});

type Props<T extends string> = {
	label: string;
	value: T;
	options: { value: T; name: string; icon?: IconName }[];
	onChange: (value: T) => void;
	disabled?: boolean;
};

/** A few options side by side, one of them on. */
export function Choice<T extends string>({ label, value, options, onChange, disabled }: Props<T>) {
	const { group, option } = choice();
	return (
		<fieldset className={group()} aria-label={label} disabled={disabled}>
			{options.map((each) => (
				<button
					key={each.value}
					type="button"
					className={option()}
					aria-pressed={each.value === value}
					onClick={() => onChange(each.value)}
				>
					{each.icon && (
						<Icon name={each.icon} size={18} className="max-[350px]:hidden short:hidden" />
					)}
					{each.name}
				</button>
			))}
		</fieldset>
	);
}
