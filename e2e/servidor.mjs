// Serves the static export (out/) under the GitHub Pages base path, like Pages does. Only for the browser checks.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const BASE = "/gabriel-miralles";
const ROOT = new URL("../out/", import.meta.url).pathname;
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml",
	".jpg": "image/jpeg", ".png": "image/png", ".woff2": "font/woff2", ".pdf": "application/pdf", ".xml": "application/xml" };

createServer(async (req, res) => {
	const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
	if (!path.startsWith(BASE)) return res.writeHead(404).end();
	let file = normalize(join(ROOT, path.slice(BASE.length)));
	if (!file.startsWith(ROOT)) return res.writeHead(403).end();  // no ../ outside out/
	if (file.endsWith("/")) file += "index.html";
	for (const candidate of [file, `${file}.html`]) {
		try {
			const body = await readFile(candidate);
			return res.writeHead(200, { "content-type": TYPES[extname(candidate)] ?? "application/octet-stream" }).end(body);
		} catch {}
	}
	res.writeHead(404).end();
}).listen(Number(process.env.PORT ?? 4174), "127.0.0.1");
