/** The learner in pajamas, seated as a classical guitarist: left foot on a stool, neck up. */

const GUITAR_BODY =
	"M0,0C-27,0-39,-14-39,-33C-39,-51-26,-53-26,-65C-26,-74-30,-77-30,-85C-30,-96-16,-101 0,-101C16,-101 30,-96 30,-85C30,-77 26,-74 26,-65C26,-53 39,-51 39,-33C39,-14 27,0 0,0Z";

/** Standing up, its lower end at 0,0 and its head at 0,-196. */
export function Guitar() {
	return (
		<>
			<g strokeLinejoin="round" stroke="none">
				{[-168, -176, -184].map((y) => (
					<path
						key={y}
						d={`M-13,${y}h-5M13,${y}h5`}
						stroke="#F6EBD8"
						strokeWidth="3"
						strokeLinecap="round"
					/>
				))}
				<path d={GUITAR_BODY} fill="#B8692B" transform="translate(2.5,2.5)" />
				<path d={GUITAR_BODY} fill="#E9A94B" />
				<circle cy="-64" r="15" fill="#5B4BD0" />
				<circle cy="-64" r="11.5" fill="#3A2018" />
				<path d="M-7,-73L-6,-161H6L7,-73Z" fill="#3A2018" />
				<path d="M-9,-161L-12,-193Q0,-199 12,-193L9,-161Z" fill="#B8692B" />
				<path
					d="M-6,-167L-7,-188M6,-167L7,-188"
					stroke="#3A2018"
					strokeWidth="4"
					strokeLinecap="round"
				/>
				<path d="M-17,-29h34v7h-34z" fill="#3A2018" />
			</g>
			{[-84, -95, -108, -121, -134, -147].map((y) => (
				<path key={y} d={`M-6.4,${y}H6.4`} stroke="#D9C9A8" strokeWidth=".9" />
			))}
			{[-4, -2.4, -0.8, 0.8, 2.4, 4].map((x) => (
				<path
					key={x}
					d={`M${x * 1.3},-27L${x},-160`}
					stroke="#FFF7E6"
					strokeWidth=".6"
					opacity=".9"
				/>
			))}
		</>
	);
}

const PAJAMA = "#5C9DF0";
const PAJAMA_SHADE = "#437FD0";
const SKIN = "#E8A77C";
const HAIR = "#3B2230";
const SLIPPER = "#FF6F7D";
const STOOL = "#6B3B78";

/** Draws in a box of about 210 by 250. */
export function Player() {
	return (
		<g fill="none" strokeLinecap="round" strokeLinejoin="round">
			<path
				d="M66,176h68v14H66zM74,190l-6,54M126,190l6,54"
				fill={STOOL}
				stroke={STOOL}
				strokeWidth="7"
			/>
			<path d="M136,232h38v13h-38z" fill={STOOL} />
			<path d="M84,164C64,168 54,176 50,186L48,228" stroke={PAJAMA_SHADE} strokeWidth="25" />
			<path d="M116,164C136,160 150,166 154,176L155,214" stroke={PAJAMA} strokeWidth="25" />
			<path d="M34,246q-2,-15 14,-15q14,0 15,15z" fill={SLIPPER} />
			<path d="M142,232q-1,-15 13,-15q20,2 21,15z" fill={SLIPPER} />
			<path d="M66,96Q70,80 88,78H112Q130,80 134,96L130,172H70Z" fill={PAJAMA} />
			<path d="M88,78L100,96L112,78Z" fill={SKIN} />
			<path d="M86,76L92,96L100,95ZM114,76L108,96L100,95Z" fill="#fff" />
			<path d="M92,62v18h16v-18z" fill={SKIN} />
			<path d="M76,40C76,18 124,18 124,42C124,64 114,74 100,74C86,74 76,62 76,40Z" fill={SKIN} />
			<path
				d="M73,46C66,26 78,8 98,10C108,2 134,10 130,34Q130,42 125,46Q124,32 112,28Q96,36 82,30Q76,36 76,48Z"
				fill={HAIR}
			/>
			<path
				d="M86,48q4,3.5 8,0M107,48q4,3.5 8,0M95,60q6,5 12,-1"
				stroke="#3B1F22"
				strokeWidth="2.4"
			/>
			<path d="M83,55h5M113,55h5" stroke="#E4572E" strokeWidth="4" opacity=".35" />
			<path d="M128,98C150,112 164,128 166,124L171,104" stroke={PAJAMA} strokeWidth="21" />
			<g transform="translate(66,166) rotate(56)">
				<Guitar />
			</g>
			<path
				d="M72,98C48,112 34,126 40,138C48,146 70,140 84,136"
				stroke={PAJAMA_SHADE}
				strokeWidth="21"
			/>
			<path d="M88,136q10,-7 18,-2M88,138q11,-2 17,5" stroke={SKIN} strokeWidth="7" />
			<path d="M166,98l5,-8M171,100l6,-7M175,103l6,-6" stroke={SKIN} strokeWidth="5.5" />
		</g>
	);
}
