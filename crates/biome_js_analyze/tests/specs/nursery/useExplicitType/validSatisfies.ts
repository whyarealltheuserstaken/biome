/* should not generate diagnostics */
type Options = { m?: number; t?: number; dynamic?: string };
type Labels = readonly string[];

export const plain = { m: 19_456, t: 2 } as const;
export const checked = { m: 19_456, t: 2 } as const satisfies Options;
export const satisfiedLiteral = { m: 19_456, t: 2 } satisfies Options;
export const labels = ["a", "b"] as const satisfies Labels;
export const parenthesizedAsConst = ({ m: 1, t: 2 } as const) satisfies Options;
export const nestedParens = ((({ m: 1, t: 2 } as const))) satisfies Options;
export const satisfiesThenAsConst = { m: 1, t: 2 } satisfies Options as const;
export const chainedSatisfies = { m: 1, t: 2 } as const satisfies Options satisfies Options;
export const parenthesizedSatisfies = ({ m: 1, t: 2 } as const satisfies Options);
export const nestedSatisfiesParens = (({ m: 1, t: 2 })) as const satisfies Options;
export const angleConst = <const>{ m: 1, t: 2 } satisfies Options;
export const callSatisfies = Math.random() satisfies number;
export const assertionSatisfies = someFunc() as string satisfies string;
export const objectWithCallSatisfies = { dynamic: someFunc() } satisfies Options;
export const asConstHidesInner = { dynamic: someValue } as const satisfies Options;

const objectLiteral = { nested: { m: 1 } satisfies Options };
const arrayLiteral = [{ m: 1 } as const satisfies Options];

function typedReturn(): Options {
	return { m: 1, t: 2 } as const satisfies Options;
}

const typedArrow = (): Options => ({ m: 1, t: 2 } as const satisfies Options);
const constArrow = (value: number) => ({ foo: "bar", value }) as const satisfies Options;
const constArrowParens = () => (({ m: 1, t: 2 } as const) satisfies Options);
const constArrowNested = () => ((({ m: 1, t: 2 })) as const satisfies Options);
const constArrowSatisfiesThenConst = () => ({ m: 1, t: 2 } satisfies Options as const);
const constArrowChained = () =>
	({ m: 1, t: 2 }) as const satisfies Options satisfies Options;

class Holder {
	method(): Options {
		return { m: 1, t: 2 } as const satisfies Options;
	}
}
