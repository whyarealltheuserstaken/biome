/* should not generate diagnostics */
import { describe, expect, it, test } from "vitest";

const isWindows = process.platform === "win32";

it.skipIf(isWindows)("it.skipIf", () => {
	expect(1 + 1).toBe(2);
});

it.runIf(isWindows)("it.runIf", () => {
	expect(1 + 1).toBe(2);
});

test.skipIf(isWindows)("test.skipIf", () => {
	expect(1 + 1).toBe(2);
});

test.runIf(isWindows)("test.runIf", () => {
	expect(1 + 1).toBe(2);
});

it.concurrent.skipIf(isWindows)("it.concurrent.skipIf", () => {
	expect(1 + 1).toBe(2);
});

test.only.runIf(isWindows)("test.only.runIf", () => {
	expect(1 + 1).toBe(2);
});

it.skipIf(isWindows).concurrent("it.skipIf.concurrent", () => {
	expect(1 + 1).toBe(2);
});

it.skipIf(isWindows)("options", { retry: 1 }, () => {
	expect(1 + 1).toBe(2);
});

it.skipIf(isWindows)(
	"timeout",
	() => {
		expect(1 + 1).toBe(2);
	},
	1000,
);

it.skipIf(isWindows)("wrapped callback", withServer(() => {
	expect(1 + 1).toBe(2);
}));

describe.skipIf(isWindows)("describe.skipIf", () => {
	it("nested it", () => {
		expect(1 + 1).toBe(2);
	});
});

describe.runIf(isWindows)("describe.runIf", () => {
	test("nested test", () => {
		expect(1 + 1).toBe(2);
	});
});
