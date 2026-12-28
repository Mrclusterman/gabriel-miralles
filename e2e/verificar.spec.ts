import { expect, test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Looks at the real built site at four widths: a full-page screenshot of each and a report in verificacion/<width>/.
// Fails on console errors, horizontal overflow, things sticking out of their box, tap targets under 44 px, broken
// section links and images that do not load or come from another site. Run with `npm run verificar`, then look at the screenshots.

const WIDTHS = [320, 375, 768, 1280];
const OUT = join(process.cwd(), "verificacion/"); // Playwright runs from the repo root
const MIN_TARGET = 44; // px: Apple 44 pt, Material 48 dp, WCAG 2.5.5 (AAA) 44 px

function inspect(min: number): string[] {
	const visible = (el: Element) => {
		const r = el.getBoundingClientRect();
		return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden";
	};
	const name = (el: Element) => (el.getAttribute("aria-label") || el.textContent || el.tagName).trim().replace(/\s+/g, " ").slice(0, 50);
	const found: string[] = [];
	const doc = document.documentElement;
	if (doc.scrollWidth > doc.clientWidth) found.push(`page overflows: ${doc.scrollWidth} px of content in ${doc.clientWidth} px`);
	const out = [...document.querySelectorAll("body *")].filter((el) => {
		if (!visible(el) || !el.textContent?.trim() || el instanceof SVGElement) return false;
		const s = getComputedStyle(el);
		return !["auto", "scroll", "hidden", "clip"].includes(s.overflowX) && s.display !== "inline" && el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1;
	});
	for (const el of out) if (!out.some((o) => o !== el && el.contains(o))) found.push(`sticks out: ${name(el)}`);
	for (const el of document.querySelectorAll("button, a[href], input, select, textarea, summary, [role=button]")) {
		if (!visible(el) || (el.parentElement?.tagName === "P" && el.matches("a"))) continue; // links inside a sentence are exempt
		const r = el.getBoundingClientRect();
		if (r.width < min || r.height < min) found.push(`small target: ${name(el)} (${Math.round(r.width)}×${Math.round(r.height)})`);
	}
	for (const a of document.querySelectorAll<HTMLAnchorElement>('a[href*="#"]')) {
		const id = new URL(a.href).hash.slice(1);
		if (new URL(a.href).pathname === location.pathname && id && !document.getElementById(id)) found.push(`broken section link: ${a.href}`);
	}
	for (const img of document.querySelectorAll("img")) {
		if (img.complete && img.naturalWidth === 0) found.push(`image does not load: ${img.src}`);
		if (new URL(img.src).origin !== location.origin) found.push(`image from another site: ${img.src}`);
	}
	return found;
}

for (const width of WIDTHS) {
	test(`home page at ${width} px`, async ({ page }) => {
		const errors: string[] = [];
		page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
		page.on("pageerror", (e) => errors.push(String(e)));
		await page.setViewportSize({ width, height: 900 });
		await page.goto("./");
		// Lazy images: scroll through the page so every one loads before the screenshot
		await page.evaluate(async () => {
			for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 50)); }
			window.scrollTo(0, 0);
			await document.fonts.ready;
		});
		await page.waitForLoadState("networkidle");
		const folder = `${OUT}${width}/`;
		mkdirSync(folder, { recursive: true });
		await page.screenshot({ path: `${folder}inicio.png`, fullPage: true });
		const found = await page.evaluate(inspect, MIN_TARGET);
		writeFileSync(`${folder}informe.md`, [`# Home page at ${width} px`, "", ...(found.length ? found.map((f) => `- ${f}`) : ["- nothing found"])].join("\n") + "\n");
		expect(errors, "console errors").toEqual([]);
		expect(found, `problems at ${width} px (screenshot in verificacion/${width}/)`).toEqual([]);
	});
}
