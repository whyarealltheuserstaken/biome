/* should generate diagnostics */
import { describe, expect, it, test } from "vitest";

const isWindows = process.platform === "win32";

describe.skipIf(isWindows)("describe.skipIf", () => {
	expect(1 + 1).toBe(2);
});

describe.runIf(isWindows)("describe.runIf", () => {
	expect(1 + 1).toBe(2);
});

it.skipIf(expect(isWindows).toBeTruthy())("condition", () => {});

test.runIf(expect(isWindows).toBeFalsy())("condition", () => {});

it.skipIf(isWindows).each([expect(1).toBe(1)])("table", () => {});

function helper() {
	expect(1 + 1).toBe(2);
}

expect(1 + 1).toBe(2);
