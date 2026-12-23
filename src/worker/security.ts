const ALLOWED_HOST_SUFFIXES = ["supjav.com", "supremejav.com", "pixibay.cc", "vidhide.com", "vidhidepro.com", "filemoon.sx", "streamtape.com"];
const PRIVATE_IP_RE = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|0\.0\.0\.0|\[::1\])/i;

export function isAllowedUrl(rawUrl: string, extraHosts: string[] = []): boolean {
	try {
		const u = new URL(rawUrl);
		if (u.protocol !== "https:" && u.protocol !== "http:") return false;
		const host = u.hostname.toLowerCase();
		if (PRIVATE_IP_RE.test(host)) return false;
		const list = [...ALLOWED_HOST_SUFFIXES, ...extraHosts.map((h) => h.toLowerCase())];
		return list.some((s) => host === s || host.endsWith("." + s));
	} catch { return false; }
}

export function isAuthorizedAdmin(req: Request, adminSecret?: string): boolean {
	if (!adminSecret) return true;
	const provided = req.headers.get("X-Admin-Key") || new URL(req.url).searchParams.get("key") || "";
	return provided === adminSecret;
}
