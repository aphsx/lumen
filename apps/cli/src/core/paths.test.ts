import { describe, expect, it } from "vitest";
import { isWithin } from "./paths.js";

describe("isWithin", () => {
	it("treats a directory as inside itself, with or without a trailing slash", () => {
		expect(isWithin("/srv/lumen", "/srv/lumen")).toBe(true);
		expect(isWithin("/srv/lumen", "/srv/lumen/")).toBe(true);
		expect(isWithin("/srv/lumen/", "/srv/lumen")).toBe(true);
	});

	it("accepts anything below the directory, however deep", () => {
		expect(isWithin("/srv/lumen", "/srv/lumen/reports")).toBe(true);
		expect(isWithin("/srv/lumen", "/srv/lumen/reports/2026/audit.html")).toBe(true);
	});

	it("treats everything as inside the filesystem root", () => {
		expect(isWithin("/", "/srv")).toBe(true);
	});

	it("rejects parents and unrelated paths", () => {
		expect(isWithin("/srv/lumen", "/srv")).toBe(false);
		expect(isWithin("/srv/lumen", "/")).toBe(false);
		expect(isWithin("/srv/lumen", "/srv/other")).toBe(false);
	});

	it("rejects a sibling that shares the parent's name as a prefix", () => {
		expect(isWithin("/srv/lumen", "/srv/lumen-backup")).toBe(false);
		expect(isWithin("/srv/lumen", "/srv/lumen2/file")).toBe(false);
	});

	it("resolves dot-dot segments before deciding", () => {
		expect(isWithin("/srv/lumen", "/srv/lumen/reports/../config.json")).toBe(true);
		expect(isWithin("/srv/lumen", "/srv/lumen/../other")).toBe(false);
		expect(isWithin("/srv/lumen", "/srv/lumen/reports/../../etc/passwd")).toBe(false);
	});
});
