import { defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "grabsup",
		compatibilityDate: "2026-01-01",
		entrypoint: "./src/worker/index.ts",
		workersDev: true,
		previewUrls: true,
		logpush: false,
		observability: {
			enabled: true,
			headSamplingRate: 1,
			redactQueryString: true,
			logs: { enabled: true, headSamplingRate: 1, invocationLogs: true, persist: true, destinations: [] },
			traces: { enabled: false, headSamplingRate: 1, persist: true, destinations: [] },
		},
	},
});
