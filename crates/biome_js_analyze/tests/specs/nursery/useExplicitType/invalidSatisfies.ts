/* should generate diagnostics */
type Options = { m?: number; dynamic?: string };

const identifier = someValue;
const identifierSatisfies = someValue satisfies Options;
const objectWithIdentifier = { dynamic: someValue };
const objectWithIdentifierSatisfies = { dynamic: someValue } satisfies Options;
const parenthesizedIdentifierSatisfies = (someValue) satisfies Options;

let nullSatisfies = null satisfies Options;
let undefinedSatisfies = undefined satisfies Options;

const untypedArrow = () => ({ m: 1 }) satisfies Options;
const untypedArrowNoConst = () => ({ m: 1, t: 2 });
const asAnySatisfies = (value: number) => ({ type: "X", value }) as any satisfies Options;

function missingReturn() {
	return { m: 1 } as const satisfies Options;
}

class Holder {
	method() {
		return { m: 1 } as const satisfies Options;
	}
}
