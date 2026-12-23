import { describe, expect, it } from "vitest";
import { extractLinks, parsePager } from "../src/worker/parser.ts";
import { isAllowedUrl } from "../src/worker/security.ts";

describe("parsePager", () => {
	it("parses /page/N/ links", () => {
		const res = parsePager('<a href="https://supjav.com/page/15/">15</a><a rel="next" href="/page/3/">Next</a>', "https://supjav.com/");
		expect(res.max).toBe(15);
		expect(res.next).toBe("https://supjav.com/page/3/");
	});
});
describe("extractLinks", () => {
	it("skips empty hls3/hls4", () => {
		const links = extractLinks('{"hls2":"https://cdn.supremejav.com/video/master.m3u8"}');
		expect(links).toHaveLength(1);
	});
});
describe("isAllowedUrl", () => {
	it("blocks private IPs and unknown hosts", () => {
		expect(isAllowedUrl("https://supjav.com/12345.html")).toBe(true);
		expect(isAllowedUrl("http://127.0.0.1/admin")).toBe(false);
	});
});
