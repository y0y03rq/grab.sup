export interface ParsedLink { quality: string; label: string; url: string; via: string; }
export interface PagerResult { pages: number[]; max: number; next: string; }
const re1 = (s: string, re: RegExp) => String(s).match(re)?.[1] || "";

export function parsePager(html: string, base: string): PagerResult {
	const nums: number[] = [];
	const re = /<a[^>]+href="([^"]+)"[^>]*>/gi;
	let m: RegExpExecArray | null;
	while ((m = re.exec(html))) {
		const href = m[1];
		if (!/(?:page|paged)=\d+|\/page\/\d+/i.test(href)) continue;
		const pm = href.match(/(?:page|paged)=(\d+)|\/page\/(\d+)/i);
		const n = parseInt((pm && (pm[1] || pm[2])) || "0", 10);
		if (n > 0) nums.push(n);
	}
	const nextHref = re1(html, /<a[^>]+rel="next"[^>]+href="([^"]+)"/i);
	let next = "";
	if (nextHref) { try { next = new URL(nextHref, base).toString(); } catch { next = nextHref; } }
	return { pages: nums, max: nums.length ? Math.max(...nums) : 0, next };
}

export function extractLinks(unpacked: string, lkBase = "https://lk1.supremejav.com"): ParsedLink[] {
	const g = (re: RegExp) => re1(unpacked, re);
	const links: ParsedLink[] = [];
	const push = (quality: string, label: string, url: string, via: string) => {
		if (!url) return;
		const u = String(url).trim();
		if (!/^https?:\/\//i.test(u) || links.some((x) => x.url === u)) return;
		links.push({ quality, label, url: u, via });
	};
	const hls2 = g(/"hls2"\s*:\s*"([^"]+)"/) || g(/'hls2'\s*:\s*'([^']+)'/);
	const hls3 = g(/"hls3"\s*:\s*"([^"]+)"/) || g(/'hls3'\s*:\s*'([^']+)'/);
	const hls4 = g(/"hls4"\s*:\s*"([^"]+)"/) || g(/'hls4'\s*:\s*'([^']+)'/);
	if (hls2) push("auto", "CDN hls2", hls2, "direct");
	if (hls3) push("auto", "CDN hls3", hls3.startsWith("http") ? hls3 : lkBase + hls3, "direct");
	if (hls4) push("auto", "stream hls4", hls4.startsWith("http") ? hls4 : lkBase + hls4, "same-origin");
	const reGeneric = /https?:\/\/[^"'\s\\<>]+\.(?:m3u8|mp4)[^"'\s\\<>]*/gi;
	let m: RegExpExecArray | null;
	while ((m = reGeneric.exec(unpacked))) push("auto", m[0].includes(".m3u8") ? "HLS" : "MP4", m[0], "sweep");
	return links;
}
