// Builds docs/moult/viewer.html from the algorithmic-art viewer template and
// the site's own engine (docs/moult/engine.js), so the viewer and
// the live cover always render identical seeds.
//   node docs/moult/build-viewer.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const template = readFileSync(join(here, "viewer.template.html"), "utf8").replace(/\r\n/g, "\n");
const engine = readFileSync(join(here, "engine.js"), "utf8").replace(
	/^export\s+/gm,
	""
);

const SLIDERS = [
	["rings", "Rings in the shell", 12, 70, 1],
	["resolution", "Samples per ring", 60, 360, 10],
	["curve", "Core crowding", 0.8, 2.2, 0.05],
	["warp", "Organic warp", 0, 0.4, 0.01],
	["pleats", "Collar pleats", 0, 40, 1],
	["pleatDepth", "Pleat depth", 0, 0.12, 0.002],
	["flare", "Collar flare", 0, 0.8, 0.02],
	["growth", "Growth (rings / s)", 0.03, 0.6, 0.01],
	["skins", "Skins aloft", 1, 6, 1],
	["drift", "Skin drift", 0, 2, 0.05],
	["rain", "Rain", 0, 400, 10],
	["parallax", "Pointer parallax", 0, 0.5, 0.01],
];
const COLORS = [
	["ground", "Ground"],
	["ink", "Ink"],
	["lacquer", "Lacquer"],
];

const sliderHtml = SLIDERS.map(
	([id, label, min, max, step]) => `
                <div class="control-group">
                    <label>${label}</label>
                    <div class="slider-container">
                        <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" oninput="updateParam('${id}', this.value)">
                        <span class="value-display" id="${id}-value"></span>
                    </div>
                </div>`
).join("");

const colorHtml = COLORS.map(
	([id, label]) => `
                <div class="color-group">
                    <label>${label}</label>
                    <div class="color-picker-container">
                        <input type="color" id="${id}" onchange="updateColor('${id}', this.value)">
                        <span class="color-value" id="${id}-value"></span>
                    </div>
                </div>`
).join("");

const script = `
        // ═══════════════════════════════════════════════════════════════════════
        // ECDYSIS ENGINE — inlined verbatim from docs/moult/engine.js
        // ═══════════════════════════════════════════════════════════════════════
${engine}

        // ═══════════════════════════════════════════════════════════════════════
        // PARAMETERS
        // ═══════════════════════════════════════════════════════════════════════

        const SLIDERS = ${JSON.stringify(SLIDERS.map((s) => s[0]))};
        const COLORS = ${JSON.stringify(COLORS.map((c) => c[0]))};
        let params = { ...MOULT_DEFAULTS };
        const defaultParams = { ...MOULT_DEFAULTS };
        let system;

        // ═══════════════════════════════════════════════════════════════════════
        // P5.JS HOST — p5 owns the canvas and clock; the engine owns the art
        // ═══════════════════════════════════════════════════════════════════════

        function setup() {
            const canvas = createCanvas(1200, 1200);
            canvas.parent('canvas-container');
            pixelDensity(Math.min(2, window.devicePixelRatio || 1));
            document.querySelector('.loading').style.display = 'none';
            syncControls();
            initializeSystem();
        }

        function initializeSystem() {
            system = createMoultSystem({ ...params });
            system.resize(width, height);
            system.prewarm(14);
        }

        function draw() {
            if (mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height && (mouseX || mouseY)) {
                system.setPointer((mouseX / width) * 2 - 1, (mouseY / height) * 2 - 1);
            } else {
                system.releasePointer();
            }
            system.update(deltaTime / 1000);
            system.draw(drawingContext);
        }

        // ═══════════════════════════════════════════════════════════════════════
        // UI CONTROL HANDLERS
        // ═══════════════════════════════════════════════════════════════════════

        function syncControls() {
            for (const id of SLIDERS) {
                document.getElementById(id).value = params[id];
                document.getElementById(id + '-value').textContent = params[id];
            }
            for (const id of COLORS) {
                document.getElementById(id).value = params[id];
                document.getElementById(id + '-value').textContent = params[id];
            }
        }

        // Shape parameters restart the moult; live ones (colour, drift, parallax) apply in place.
        const LIVE = new Set(['drift', 'parallax', 'growth']);

        function updateParam(paramName, value) {
            params[paramName] = parseFloat(value);
            document.getElementById(paramName + '-value').textContent = value;
            if (LIVE.has(paramName)) system.set({ [paramName]: params[paramName] });
            else initializeSystem();
        }

        function updateColor(colorId, value) {
            params[colorId] = value;
            document.getElementById(colorId + '-value').textContent = value;
            system.set({ [colorId]: value });
        }

        function downloadPNG() {
            saveCanvas('ecdysis-seed-' + params.seed, 'png');
        }

        // ═══════════════════════════════════════════════════════════════════════
        // SEED CONTROL FUNCTIONS - ALWAYS KEEP THESE
        // ═══════════════════════════════════════════════════════════════════════

        function updateSeedDisplay() {
            document.getElementById('seed-input').value = params.seed;
        }

        function updateSeed() {
            let input = document.getElementById('seed-input');
            let newSeed = parseInt(input.value);
            if (newSeed && newSeed > 0) {
                params.seed = newSeed;
                initializeSystem();
            } else {
                updateSeedDisplay();
            }
        }

        function previousSeed() {
            params.seed = Math.max(1, params.seed - 1);
            updateSeedDisplay();
            initializeSystem();
        }

        function nextSeed() {
            params.seed = params.seed + 1;
            updateSeedDisplay();
            initializeSystem();
        }

        function randomSeedAndUpdate() {
            params.seed = Math.floor(Math.random() * 999999) + 1;
            updateSeedDisplay();
            initializeSystem();
        }

        function resetParameters() {
            params = { ...defaultParams };
            syncControls();
            updateSeedDisplay();
            initializeSystem();
        }

        window.addEventListener('load', function() {
            updateSeedDisplay();
        });
    `;

let html = template
	.replace(/<!--[\s\S]*?-->\s*<html/, "<html")
	.replace("<title>Generative Art Viewer</title>", "<title>Ecdysis — Moult Viewer</title>")
	.replace("<h1>TITLE - EDIT</h1>", "<h1>Ecdysis</h1>")
	.replace(
		'<div class="subtitle">SUBHEADER - EDIT</div>',
		'<div class="subtitle">A carapace of contour rings grows from its core and sheds its outer skin. Move the pointer over the canvas to turn it.</div>'
	)
	.replace('value="12345" onchange="updateSeed()"', 'value="2026" onchange="updateSeed()"')
	.replace(
		/(<h3>Parameters<\/h3>)[\s\S]*?(\n            <\/div>\s*<!-- Colors Section)/,
		(_, a, b) => a + sliderHtml + b
	)
	.replace(/(<h3>Colors<\/h3>)[\s\S]*?(\n            <\/div>\s*<!-- Actions Section)/, (_, a, b) => a + colorHtml + b)
	.replace(
		'<button class="button" onclick="resetParameters()">Reset</button>',
		`<button class="button" onclick="initializeSystem()">Regenerate</button>
                    <button class="button secondary" onclick="resetParameters()">Reset</button>
                </div>
                <div class="button-row" style="margin-top: 8px">
                    <button class="button tertiary" onclick="downloadPNG()">Download PNG</button>`
	)
	// function replacements: the engine source contains "$&", which a string
	// replacement would expand into the matched text
	.replace(/<script>\n[\s\S]*<\/script>\n<\/body>/, () => `<script>${script}</script>\n</body>`);

for (const marker of ["TITLE - EDIT", "particleCount", "fill this in"]) {
	if (html.includes(marker)) throw new Error(`template marker left behind: ${marker}`);
}
writeFileSync(join(here, "viewer.html"), html);
console.log("wrote docs/moult/viewer.html", html.length, "bytes");
