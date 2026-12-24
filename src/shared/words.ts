export const plural = (n: number, one: string, many: string) => `${n}\u00a0${n === 1 ? one : many}`;
/** "a, b y c" */
export const list = new Intl.ListFormat("es", { type: "conjunction" });
