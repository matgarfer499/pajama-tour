/** The learner's own calendar day, `YYYY-MM-DD`: at 00:30 it is already tomorrow for them. */
export const localDay = (now = new Date()) =>
	[now.getFullYear(), now.getMonth() + 1, now.getDate()]
		.map((part) => String(part).padStart(2, "0"))
		.join("-");
