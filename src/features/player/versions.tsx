import { tv } from "tailwind-variants";
import type { Version } from "@/music/versions";
import { Stars } from "@/shared/ui/stars";

export const VERSIONS = { 1: "Básica", 2: "Intermedia", 3: "Original" } as const;

const pick = tv({
	slots: {
		group: "grid grid-cols-3 gap-2",
		option:
			"grid min-h-19 content-center justify-items-center gap-1 rounded-[18px] bg-pit font-bold text-dim transition-colors aria-checked:bg-soft aria-checked:text-white short:min-h-13 max-[350px]:text-[14.5px]",
	},
});

export function PickVersion({
	value,
	onChange,
}: {
	value: Version;
	onChange: (version: Version) => void;
}) {
	const { group, option } = pick();
	return (
		<div className={group()} role="radiogroup" aria-label="Dificultad">
			{([1, 2, 3] as const).map((version) => (
				// biome-ignore lint/a11y/useSemanticElements: three cards, one of them on
				<button
					key={version}
					type="button"
					role="radio"
					aria-checked={version === value}
					className={option()}
					onClick={() => onChange(version)}
				>
					<Stars lit={version} />
					{VERSIONS[version]}
				</button>
			))}
		</div>
	);
}
