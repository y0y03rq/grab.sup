export interface HandoffItem { id: string; title: string; url: string; referer?: string; }
const DEFAULT_REFERER = "https://lk1.supremejav.com/";

export function sanitizeFilename(name: string): string {
	return String(name || "video").replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 100);
}

export function build1DMIntentUrl(item: HandoffItem): string {
	const referer = item.referer || DEFAULT_REFERER;
	const filename = sanitizeFilename(item.title || item.id) + ".mp4";
	const cleanUrl = item.url.replace(/^https?:\/\//i, "");
	const scheme = item.url.startsWith("http://") ? "http" : "https";
	return `intent://${cleanUrl}#Intent;scheme=${scheme};package=idm.internet.download.manager;S.title=${encodeURIComponent(filename)};S.referer=${encodeURIComponent(referer)};end`;
}

export function buildYtDlpCommand(item: HandoffItem): string {
	const referer = item.referer || DEFAULT_REFERER;
	const safeTitle = sanitizeFilename(item.title || item.id).replace(/'/g, "'\\''");
	const safeUrl = item.url.replace(/'/g, "'\\''");
	return `yt-dlp -N 8 --referer '${referer}' -o '${safeTitle}.%(ext)s' '${safeUrl}'`;
}

export function buildBatchYtDlpCommand(items: HandoffItem[]): string {
	return items.filter((i) => i.url).map(buildYtDlpCommand).join(" && \\\n");
}
