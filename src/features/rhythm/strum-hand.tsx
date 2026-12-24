/** The strings as the learner sees them, and the thumb going down once per beat. */
export function StrumHand({ beat = null }: { beat?: number | null }) {
	return (
		<svg
			viewBox="0 0 240 170"
			className="size-full"
			role="img"
			aria-label="El pulgar baja por las cuerdas"
		>
			<rect width="240" height="170" rx="16" fill="#E9A94B" />
			<circle cx="104" cy="85" r="64" fill="#5B4BD0" />
			<circle cx="104" cy="85" r="54" fill="#3A2018" />
			{[4, 3.4, 2.8, 2.6, 2.2, 1.8].map((width, i) => (
				<path key={width} d={`M0,${40 + i * 18}H240`} stroke="#FFF7E6" strokeWidth={width} />
			))}
			<g className="fill-[#3A2018] text-[13px] font-bold" textAnchor="end">
				<text x="232" y="34">
					6ª
				</text>
				<text x="232" y="147">
					1ª
				</text>
			</g>
			<g
				key={beat}
				className={beat === null ? undefined : "animate-strum"}
				style={{ transform: "translateY(16px)" }}
			>
				<path
					d="M96,-34C126,-46 176,-38 186,-14C192,6 176,26 150,26C128,26 116,16 108,10L84,28Q74,34 70,26Q68,20 76,12Z"
					fill="#E8A77C"
				/>
				<path
					d="M140,24q6,-14 0,-26M156,24q6,-14 0,-26M170,18q5,-10 0,-22"
					stroke="#C98259"
					strokeWidth="3"
					fill="none"
					strokeLinecap="round"
				/>
				<path d="M184,-26L240,-52V-4L188,0Z" fill="#5C9DF0" />
			</g>
		</svg>
	);
}
