/* should not generate diagnostics */
import { expect, it, test } from "vitest";

const isWindows = process.platform === "win32";

it.skipIf(isWindows).each([1, 2])("it.skipIf.each %i", (n) => {
	expect(n).toBeGreaterThan(0);
});

test.runIf(isWindows).each([1, 2])("test.runIf.each %i", (n) => {
	expect(n).toBeGreaterThan(0);
});

it.runIf(isWindows).for([1, 2])("it.runIf.for %i", (n) => {
	expect(n).toBeGreaterThan(0);
});

it.skipIf(isWindows).each`
	n
	${1}
	${2}
`("it.skipIf.each tagged $n", ({ n }) => {
	expect(n).toBeGreaterThan(0);
});

test.skipIf(isWindows).concurrent.each([1, 2])("chained each %i", (n) => {
	expect(n).toBeGreaterThan(0);
});

it.each([1, 2]).skipIf(isWindows)("it.each.skipIf %i", (n) => {
	expect(n).toBeGreaterThan(0);
});
