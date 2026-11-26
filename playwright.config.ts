import { defineConfig } from "@playwright/test";

// Browser checks on the built site (`npm run build` first). See e2e/verificar.spec.ts.
export default defineConfig({
	testDir: "e2e",
	timeout: 60_000,
	reporter: process.env.CI ? [["list"]] : "list",
	// Reduced motion: the scroll-reveal sections are visible at once, so the full-page screenshot shows them
	use: { baseURL: "http://127.0.0.1:4174/gabriel-miralles/", reducedMotion: "reduce" },
	webServer: { command: "node e2e/servidor.mjs", url: "http://127.0.0.1:4174/gabriel-miralles/", reuseExistingServer: !process.env.CI },
});
