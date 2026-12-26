import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { ProjectKey } from "../../backend-jsonrpc/dist";
import { Biome, Distribution } from "../dist";

describe("Biome WebAssembly lintContent", () => {
	const inputCode = `
	debugger;
	const b = /   /;
	`;

	let biome: Biome;
	let projectKey: ProjectKey;
	beforeEach(async () => {
		biome = await Biome.create({
			distribution: Distribution.NODE,
		});
		const result = biome.openProject();
		projectKey = result.projectKey;
	});

	afterEach(() => {
		biome.shutdown();
	});

	it("should emit diagnostics when the linter is enabled", () => {
		biome.applyConfiguration(projectKey, { linter: { enabled: true } });

		const result = biome.lintContent(projectKey, inputCode, {
			filePath: "example.js",
		});
		const categories = result.diagnostics.map((d) => d.category);
		expect(categories).toMatchObject([
			"lint/suspicious/noDebugger",
			"lint/complexity/noAdjacentSpacesInRegex",
			"lint/correctness/noUnusedVariables",
		]);
	});

	it("should skip diagnostics when the linter is disabled", () => {
		biome.applyConfiguration(projectKey, { linter: { enabled: false } });

		const result = biome.lintContent(projectKey, inputCode, {
			filePath: "example.js",
		});

		expect(result).toEqual({ content: inputCode, diagnostics: [] });
	});

	it("should skip fixes and diagnostics when the language linter is disabled", () => {
		biome.applyConfiguration(projectKey, {
			javascript: { linter: { enabled: false } },
		});

		const result = biome.lintContent(projectKey, inputCode, {
			filePath: "example.js",
			fixFileMode: "safeFixes",
		});

		expect(result).toEqual({ content: inputCode, diagnostics: [] });
	});

	it("should skip linting only for the disabled language", () => {
		biome.applyConfiguration(projectKey, {
			css: { linter: { enabled: false } },
		});

		const cssResult = biome.lintContent(projectKey, "a { font-color: red }", {
			filePath: "example.css",
		});
		expect(cssResult).toEqual({
			content: "a { font-color: red }",
			diagnostics: [],
		});

		const jsResult = biome.lintContent(projectKey, inputCode, {
			filePath: "example.js",
		});
		expect(jsResult.diagnostics.length).toBeGreaterThan(0);
	});

	it("should skip linting protected lockfiles when the linter is disabled", () => {
		biome.applyConfiguration(projectKey, { linter: { enabled: false } });
		const content = '{"foo":true,}';

		expect(
			biome.lintContent(projectKey, content, {
				filePath: "package-lock.json",
			}),
		).toEqual({ content, diagnostics: [] });
	});

	it("should skip linting protected lockfiles when the JSON linter is disabled", () => {
		biome.applyConfiguration(projectKey, {
			json: { linter: { enabled: false } },
		});
		const content = '{"foo":true,}';

		expect(
			biome.lintContent(projectKey, content, {
				filePath: "package-lock.json",
			}),
		).toEqual({ content, diagnostics: [] });
		expect(
			biome.lintContent(projectKey, inputCode, { filePath: "example.js" })
				.diagnostics.length,
		).toBeGreaterThan(0);
	});

	it("should skip linting protected lockfiles when the linter is enabled", () => {
		biome.applyConfiguration(projectKey, { linter: { enabled: true } });
		const content = '{"foo":true,}';

		expect(
			biome.lintContent(projectKey, content, {
				filePath: "package-lock.json",
			}),
		).toEqual({ content, diagnostics: [] });
		expect(
			biome.lintContent(projectKey, content, { filePath: "example.json" })
				.diagnostics.length,
		).toBeGreaterThan(0);
	});

	describe("fixFileMode is undefined/omitted", () => {
		it("should emit diagnostics", () => {
			const result = biome.lintContent(projectKey, inputCode, {
				filePath: "example.js",
			});
			const categories = result.diagnostics.map((d) => d.category);
			expect(categories).toMatchObject([
				"lint/suspicious/noDebugger",
				"lint/complexity/noAdjacentSpacesInRegex",
				"lint/correctness/noUnusedVariables",
			]);
		});
		it("should not fix the code", () => {
			const result = biome.lintContent(projectKey, inputCode, {
				filePath: "example.js",
			});
			expect(result.content).toMatchSnapshot();
		});
	});

	describe("fixFileMode is SafeFixes", () => {
		it("should emit diagnostics", () => {
			const result = biome.lintContent(projectKey, inputCode, {
				filePath: "example.js",
				fixFileMode: "safeFixes",
			});
			const categories = result.diagnostics.map((d) => d.category);
			expect(categories).toMatchObject([
				"lint/suspicious/noDebugger",
				"lint/correctness/noUnusedVariables",
			]);
		});
		it("should fix the SafeFixes only", () => {
			const result = biome.lintContent(projectKey, inputCode, {
				filePath: "example.js",
				fixFileMode: "safeFixes",
			});
			expect(result.content).toMatchSnapshot();
		});
	});

	describe("fixFileMode is SafeAndUnsafeFixes", () => {
		it("should emit diagnostics", () => {
			const result = biome.lintContent(projectKey, inputCode, {
				filePath: "example.js",
				fixFileMode: "safeAndUnsafeFixes",
			});
			expect(result.diagnostics).toHaveLength(0);
		});
		it("should fix the code", () => {
			const result = biome.lintContent(projectKey, inputCode, {
				filePath: "example.js",
				fixFileMode: "safeAndUnsafeFixes",
			});
			expect(result.content).toMatchSnapshot();
		});
	});
});
