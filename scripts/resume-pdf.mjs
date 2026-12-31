/*
 * Prints /resume to public/Mayank-Singh-Resume.pdf.
 * Usage: npm run build && npm run resume   (needs Playwright's Chromium)
 */
import { createReadStream, existsSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { extname, join } from "node:path";

const { chromium } = createRequire(import.meta.url)("playwright");
const OUT = "public/Mayank-Singh-Resume.pdf";
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".woff2": "font/woff2" };

if (!existsSync("out/resume.html")) throw new Error("Run `npm run build` first.");

const server = createServer((req, res) => {
	const path = join("out", decodeURIComponent(new URL(req.url, "http://x").pathname));
	const file = existsSync(path) && extname(path) ? path : `${path}.html`;
	if (!existsSync(file)) return res.writeHead(404).end();
	res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
	createReadStream(file).pipe(res);
}).listen(0, "127.0.0.1");
await new Promise((r) => server.once("listening", r));

const browser = await chromium.launch();
try {
	const page = await browser.newPage();
	await page.goto(`http://127.0.0.1:${server.address().port}/resume`, { waitUntil: "networkidle" });
	await page.evaluate(() => document.fonts.ready);
	await page.pdf({ path: OUT, preferCSSPageSize: true, printBackground: true, tagged: true });
	console.log(`Wrote ${OUT}`);
} finally {
	await browser.close();
	server.close();
}
