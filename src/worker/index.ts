import { isAllowedUrl, isAuthorizedAdmin } from "./security.ts";

export interface Env { ASSETS?: Fetcher; SUPJAV_KV?: KVNamespace; UPSTREAM_PROXY?: string; ADMIN_SECRET?: string; ALLOWED_HOSTS?: string; }
const VERSION = "4.0.0-ts-pwa";
const SITE = "https://supjav.com";
const LK = "https://lk1.supremejav.com";
const CORS: Record<string, string> = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,HEAD,POST,OPTIONS", "Access-Control-Allow-Headers": "Content-Type,X-Admin-Key" };
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data, null, 2), { status, headers: { ...CORS, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
const extraHosts = (env: Env) => (env.ALLOWED_HOSTS || "").split(",").map((s) => s.trim()).filter(Boolean);

export default {
	async fetch(req: Request, env: Env): Promise<Response> {
		if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
		const u = new URL(req.url);
		const p = u.pathname.replace(/\/+$/, "") || "/";
		if (p === "/api/health") return json({ ok: true, service: "supjav-grabber-th", version: VERSION, target: SITE, player: LK, kv: env.SUPJAV_KV ? "bound" : "none", time: new Date().toISOString() });
		if (p === "/api/store/clear") {
			if (req.method !== "POST") return json({ ok: false, error: "Method Not Allowed (use POST)" }, 405);
			if (!isAuthorizedAdmin(req, env.ADMIN_SECRET)) return json({ ok: false, error: "Unauthorized" }, 401);
			if (env.SUPJAV_KV) await env.SUPJAV_KV.put("db", JSON.stringify({ items: [], updated: new Date().toISOString() }));
			return json({ ok: true, cleared: true, version: VERSION });
		}
		if (p === "/api/raw" || p === "/api/diag") {
			if (!isAuthorizedAdmin(req, env.ADMIN_SECRET)) return json({ ok: false, error: "Unauthorized" }, 401);
			const target = u.searchParams.get("url") || SITE + "/";
			if (!isAllowedUrl(target, extraHosts(env))) return json({ ok: false, error: "Blocked by SSRF Allowlist" }, 403);
			const r = await fetch(target, { signal: AbortSignal.timeout(8000) });
			const text = await r.text();
			return json({ ok: r.ok, status: r.status, bytes: text.length, head: text.slice(0, 2000) });
		}
		if (p === "/api/download" || p === "/api/play") {
			const target = u.searchParams.get("u") || u.searchParams.get("url") || "";
			if (!target) return json({ ok: false, error: "Missing ?u=" }, 400);
			if (!isAllowedUrl(target, extraHosts(env))) return json({ ok: false, error: "Target domain not in Allowlist" }, 403);
			const r = await fetch(target, { redirect: "follow", signal: AbortSignal.timeout(15000), headers: { Referer: LK + "/", Accept: "*/*" } });
			const h = new Headers(CORS);
			h.set("Content-Type", r.headers.get("Content-Type") || "application/octet-stream");
			const name = u.searchParams.get("name");
			if (name) h.set("Content-Disposition", `attachment; filename*=UTF-8''${encodeURIComponent(name)}`);
			return new Response(r.body, { status: r.status, headers: h });
		}
		if (env.ASSETS) return env.ASSETS.fetch(req);
		return json({ ok: false, error: "not found", path: p, version: VERSION }, 404);
	},
};
