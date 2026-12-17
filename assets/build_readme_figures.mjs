/**
 * Draw the profile README project cards at 2x resolution via headless Edge,
 * matching the Plus Jakarta Sans light/dark visual system of the flagship repos.
 *
 * Usage:
 *   node assets/build_readme_figures.mjs
 */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import zlib from "node:zlib";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "assets", "figures");
const WIDTH = { desktop: 880, phone: 390 };

const CSS = `
@import url("https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap");
* { box-sizing: border-box; margin: 0; }
html, body { background: transparent; }
body {
  font-family: "Plus Jakarta Sans", "Segoe UI", sans-serif;
  line-height: 1.35;
  color: var(--text);
  width: var(--w);
  -webkit-font-smoothing: antialiased;
}
.light {
  --text: #1B1D21;
  --muted: #5A5F68;
  --panel: #E7ECF3;
  --card: #FFFFFF;
  --line: #D3DAE4;
  --track: #E6EAF0;
  --accent: #2A78D6;
  --accent-text: #1B5FB0;
  --warm: #E5632B;
  --warm-text: #B0420F;
  --ink: #17202E;
  --edge: transparent;
  --bar: #B4BCC8;
  --pill-bg: rgba(229, 99, 43, 0.12);
  --pill-accent-bg: rgba(42, 120, 214, 0.12);
}
.dark {
  --text: #F2F3F5;
  --muted: #A9B1BD;
  --panel: #151A22;
  --card: #1F2630;
  --line: #394352;
  --track: #323C4A;
  --accent: #5B9FEF;
  --accent-text: #93C1F8;
  --warm: #F58A5C;
  --warm-text: #FFB08E;
  --ink: #2A3442;
  --edge: #2A3442;
  --bar: #76818F;
  --pill-bg: rgba(245, 138, 92, 0.16);
  --pill-accent-bg: rgba(91, 159, 239, 0.16);
}

.panel {
  background: var(--panel);
  border: 1px solid var(--edge);
  border-radius: 22px;
  padding: 14px;
  display: grid;
  grid-template-columns: 1.05fr 1fr;
  gap: 14px;
  align-items: stretch;
}
.phone .panel {
  grid-template-columns: 1fr;
  border-radius: 20px;
  padding: 12px;
  gap: 10px;
}

.card {
  background: var(--card);
  border-radius: 16px;
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
}
.phone .card {
  padding: 16px;
  border-radius: 14px;
}

.meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.kicker {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--accent-text);
}
.kicker.warm { color: var(--warm-text); }

.pill {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  padding: 3px 8px;
  border-radius: 999px;
  white-space: nowrap;
}
.pill.warm { background: var(--pill-bg); color: var(--warm-text); }
.pill.accent { background: var(--pill-accent-bg); color: var(--accent-text); }

h2 {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.025em;
  line-height: 1.2;
  margin-top: 8px;
}
.phone h2 { font-size: 18px; }

.hero-stat {
  display: flex;
  align-items: baseline;
  gap: 4px 10px;
  margin-top: 14px;
  margin-bottom: 14px;
  flex-wrap: wrap;
}
.hero-stat b {
  font-size: 32px;
  font-weight: 800;
  letter-spacing: -0.035em;
  line-height: 1.05;
  color: var(--accent);
}
.hero-stat.warm b { color: var(--warm); }
.hero-stat span {
  font-size: 13.5px;
  color: var(--muted);
  font-weight: 500;
}
.phone .hero-stat b { font-size: 28px; }

.scope {
  margin-top: auto;
  padding-top: 14px;
  border-top: 1px solid var(--line);
  font-size: 12px;
  color: var(--muted);
  font-weight: 500;
}
.phone .scope {
  margin-top: 14px;
  padding-top: 10px;
  font-size: 11.5px;
}

.chart-title {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: var(--text);
}
.bars {
  display: grid;
  gap: 10px;
  margin-top: 12px;
}
.bar-row {
  display: grid;
  grid-template-columns: 142px 1fr 48px;
  gap: 10px;
  align-items: center;
  font-size: 12.5px;
}
.phone .bar-row {
  grid-template-columns: 122px 1fr 46px;
  gap: 8px;
  font-size: 12px;
}
.bar-row .lbl { color: var(--muted); font-weight: 500; }
.bar-row.hi .lbl, .bar-row.hi b { color: var(--text); font-weight: 700; }
.bar-row .track {
  height: 10px;
  border-radius: 5px;
  background: var(--track);
  overflow: hidden;
}
.bar-row .fill {
  height: 100%;
  border-radius: 5px;
  background: var(--bar);
}
.bar-row.warm .fill { background: var(--warm); }
.bar-row.accent .fill { background: var(--accent); }
.bar-row b { text-align: right; font-weight: 600; font-variant-numeric: tabular-nums; }

.split-group {
  display: grid;
  gap: 10px;
  margin-top: 12px;
}
.split-item .split-head {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  margin-bottom: 5px;
}
.split-item .split-head span { color: var(--muted); font-weight: 500; }
.split-item .split-head b { color: var(--text); font-weight: 700; font-variant-numeric: tabular-nums; }
.split-track {
  display: flex;
  height: 12px;
  border-radius: 6px;
  overflow: hidden;
  background: var(--track);
  gap: 2px;
}
.split-seg.london-base { background: var(--accent); }
.split-seg.london-warm { background: var(--warm); }
.split-seg.rest { background: var(--bar); }

.legend {
  display: flex;
  gap: 14px;
  font-size: 11.5px;
  color: var(--muted);
  margin-top: 2px;
}
.legend span { display: inline-flex; align-items: center; gap: 5px; }
.legend i { width: 8px; height: 8px; border-radius: 99px; display: inline-block; background: var(--bar); }
.legend i.a { background: var(--accent); }
.legend i.w { background: var(--warm); }

.note {
  margin-top: auto;
  padding-top: 12px;
  font-size: 12px;
  color: var(--muted);
  line-height: 1.35;
}
.phone .note { padding-top: 10px; font-size: 11.5px; }
.note strong { color: var(--text); font-weight: 600; }
`;

function renderBarRows(rows) {
  return rows
    .map(
      (r) => `
      <div class="bar-row ${r.tone || ""} ${r.hi ? "hi" : ""}">
        <span class="lbl">${r.label}</span>
        <div class="track"><div class="fill" style="width:${r.pct}%"></div></div>
        <b>${r.value}</b>
      </div>`
    )
    .join("");
}

const FIGURES = {
  "damp-risk": () => `
    <div class="panel">
      <div class="card">
        <div class="meta-row">
          <span class="kicker warm">Condition &amp; Targeting</span>
          <span class="pill warm">Live Web Atlas</span>
        </div>
        <h2>Damp Risk Atlas</h2>
        <div class="hero-stat warm">
          <b>1 in 14</b>
          <span>social homes estimated to have damp (~203,000)</span>
        </div>
        <div class="scope">2.86m EPCs · English Housing Survey · 6,856 neighbourhoods · 296 councils</div>
      </div>
      <div class="card">
        <div class="chart-title">Damp cases found when inspecting 10% of stock</div>
        <div class="bars">
          ${renderBarRows([
            { label: "Riskiest homes", pct: 92, value: "23%", tone: "warm", hi: true },
            { label: "Riskiest areas", pct: 52, value: "13%", tone: "accent" },
            { label: "Random sample", pct: 40, value: "10%", tone: "" },
          ])}
        </div>
        <div class="note"><strong>3.9× higher odds</strong> in pre-1919 homes (vs post-1990) and EPC E–G homes (vs A–C).</div>
      </div>
    </div>`,

  "social-housing-pressure": () => `
    <div class="panel">
      <div class="card">
        <div class="meta-row">
          <span class="kicker">Supply &amp; Homelessness</span>
          <span class="pill accent">Power BI + Python</span>
        </div>
        <h2>Social Housing Pressure</h2>
        <div class="hero-stat">
          <b>135,580</b>
          <span>households in temporary accommodation</span>
        </div>
        <div class="scope">29 official spreadsheets · DAX star schema · 296 English councils</div>
      </div>
      <div class="card">
        <div class="chart-title">London vs rest of England (end of March 2026)</div>
        <div class="split-group">
          <div class="split-item">
            <div class="split-head"><span>All households</span><b>15% London</b></div>
            <div class="split-track">
              <div class="split-seg london-base" style="width:15%"></div>
              <div class="split-seg rest" style="width:85%"></div>
            </div>
          </div>
          <div class="split-item">
            <div class="split-head"><span>Temporary accommodation</span><b>56% London</b></div>
            <div class="split-track">
              <div class="split-seg london-warm" style="width:56%"></div>
              <div class="split-seg rest" style="width:44%"></div>
            </div>
          </div>
          <div class="legend">
            <span><i class="w"></i>London (TA)</span>
            <span><i class="a"></i>London (all homes)</span>
            <span><i></i>Rest of England</span>
          </div>
        </div>
        <div class="note"><strong>177,530 children</strong> in temporary accommodation; 9 of the 10 most pressured councils are in London.</div>
      </div>
    </div>`,

  "social-housing-energy-risk": () => `
    <div class="panel">
      <div class="card">
        <div class="meta-row">
          <span class="kicker warm">2030 EPC C Forecast</span>
          <span class="pill warm">Gradient Boosting</span>
        </div>
        <h2>Social Housing Energy Risk</h2>
        <div class="hero-stat warm">
          <b>10%–22%</b>
          <span>projected below EPC C in April 2030</span>
        </div>
        <div class="scope">3.03m homes scored · 4.1m EPCs · scikit-learn · 296 councils</div>
      </div>
      <div class="card">
        <div class="chart-title">Estimated share of social homes below EPC band C</div>
        <div class="bars">
          ${renderBarRows([
            { label: "Latest certificate", pct: 85, value: "34%", tone: "" },
            { label: "Reassessed today", pct: 50, value: "20%", tone: "accent", hi: true },
            { label: "2030 if unchanged", pct: 55, value: "22%", tone: "warm", hi: true },
            { label: "2030 on 2019+ trend", pct: 25, value: "10%", tone: "accent" },
          ])}
        </div>
        <div class="note"><strong>Uninsulated walls</strong> carry a 67% modelled chance below C, vs 23% for insulated walls.</div>
      </div>
    </div>`,

  "tsm-sector-analysis": () => `
    <div class="panel">
      <div class="card">
        <div class="meta-row">
          <span class="kicker">Tenant Satisfaction</span>
          <span class="pill accent">Dominance Analysis</span>
        </div>
        <h2>Drivers of Tenant Satisfaction</h2>
        <div class="hero-stat">
          <b>r = −0.65</b>
          <span>escalated complaints link (−3.9 pts)</span>
        </div>
        <div class="scope">353 landlords · 195 HA models · RSH TSMs, SDR &amp; IMD 2025</div>
      </div>
      <div class="card">
        <div class="chart-title">Negative correlation with satisfaction (Spearman r)</div>
        <div class="bars">
          ${renderBarRows([
            { label: "Stage 2 complaints", pct: 65, value: "−0.65", tone: "warm", hi: true },
            { label: "Stage 1 complaints", pct: 46, value: "−0.46", tone: "accent" },
            { label: "Non-decent homes", pct: 39, value: "−0.39", tone: "accent" },
          ])}
        </div>
        <div class="note"><strong>Survey-mode bias:</strong> landlord staff interviews scored +3.9 pts above model predictions.</div>
      </div>
    </div>`,
};

function findBrowser() {
  const roots = [
    process.env["PROGRAMFILES(X86)"],
    process.env["PROGRAMFILES"],
    process.env["LOCALAPPDATA"],
  ].filter(Boolean);
  const rels = [
    path.join("Microsoft", "Edge", "Application", "msedge.exe"),
    path.join("Google", "Chrome", "Application", "chrome.exe"),
  ];
  for (const r of roots) {
    for (const rel of rels) {
      const candidate = path.join(r, rel);
      if (fs.existsSync(candidate)) return candidate;
    }
  }
  throw new Error("Microsoft Edge or Chrome is required to render README figures.");
}

// --- Minimal pure-Node RGBA PNG decoder & alpha-trimmer ---
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function decodePngRgba(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error("Not a PNG");
  let pos = 8;
  let width = 0, height = 0, bitDepth = 0, colorType = 0;
  const idats = [];
  while (pos < buf.length) {
    const length = buf.readUInt32BE(pos);
    const type = buf.toString("ascii", pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + length);
    pos += 12 + length;
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
      if (bitDepth !== 8 || colorType !== 6) {
        throw new Error(`Expected 8-bit RGBA PNG, got bitDepth=${bitDepth}, colorType=${colorType}`);
      }
    } else if (type === "IDAT") {
      idats.push(data);
    } else if (type === "IEND") {
      break;
    }
  }
  const raw = zlib.inflateSync(Buffer.concat(idats));
  const bpp = 4;
  const stride = width * bpp;
  const rgba = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y++) {
    const inRow = y * (stride + 1);
    const filter = raw[inRow];
    const outRow = y * stride;
    for (let x = 0; x < stride; x++) {
      const val = raw[inRow + 1 + x];
      const a = x >= bpp ? rgba[outRow + x - bpp] : 0;
      const b = y > 0 ? rgba[outRow - stride + x] : 0;
      const c = y > 0 && x >= bpp ? rgba[outRow - stride + x - bpp] : 0;
      let recon = val;
      if (filter === 1) recon = (val + a) & 0xff;
      else if (filter === 2) recon = (val + b) & 0xff;
      else if (filter === 3) recon = (val + ((a + b) >> 1)) & 0xff;
      else if (filter === 4) recon = (val + paeth(a, b, c)) & 0xff;
      rgba[outRow + x] = recon;
    }
  }
  return { width, height, rgba };
}

function cropAndEncodePng(buf) {
  const { width, height, rgba } = decodePngRgba(buf);
  let minX = width, minY = height, maxX = -1, maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const alpha = rgba[(y * width + x) * 4 + 3];
      if (alpha > 0) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX || maxY < minY) throw new Error("Captured PNG is completely transparent");
  const outW = maxX - minX + 1;
  const outH = maxY - minY + 1;
  const scanlines = Buffer.alloc(outH * (outW * 4 + 1));
  for (let y = 0; y < outH; y++) {
    const dst = y * (outW * 4 + 1);
    scanlines[dst] = 0; // filter None
    const srcStart = ((minY + y) * width + minX) * 4;
    rgba.copy(scanlines, dst + 1, srcStart, srcStart + outW * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(outW, 0);
  ihdr.writeUInt32BE(outH, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const out = Buffer.concat([
    sig,
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", zlib.deflateSync(scanlines, { level: 9 })),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
  return { out, outW, outH };
}

function waitForValidPng(filePath, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath);
      if (data.length > 64 && data.includes(Buffer.from("IEND"))) return data;
    }
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 150);
  }
  throw new Error(`Timed out waiting for valid screenshot at ${filePath}`);
}

function renderVariant(browserPath, name, bodyHtml, theme, size) {
  const w = WIDTH[size];
  const html = `<!doctype html><meta charset="utf-8"><style>${CSS}</style><body class="${theme} ${size}" style="--w:${w}px">${bodyHtml}</body>`;
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "bhobbs-fig-"));
  try {
    const htmlPath = path.join(tmpDir, "page.html");
    const shotPath = path.join(tmpDir, "shot.png");
    const profileDir = path.join(tmpDir, "profile");
    fs.writeFileSync(htmlPath, html, "utf8");
    execFileSync(
      browserPath,
      [
        "--headless=new",
        "--hide-scrollbars",
        "--no-first-run",
        `--user-data-dir=${profileDir}`,
        "--force-device-scale-factor=2",
        "--window-size=1000,1400",
        "--default-background-color=00000000",
        "--virtual-time-budget=8000",
        `--screenshot=${shotPath}`,
        pathToFileURL(htmlPath).href,
      ],
      { stdio: "pipe", timeout: 90000 }
    );
    const rawPng = waitForValidPng(shotPath);
    const { out, outW, outH } = cropAndEncodePng(rawPng);
    if (outW !== 2 * w) {
      throw new Error(`${name}-${size}-${theme}.png width is ${outW}px, expected ${2 * w}px`);
    }
    const outPath = path.join(OUT, `${name}-${size}-${theme}.png`);
    fs.writeFileSync(outPath, out);
    console.log(`${path.relative(ROOT, outPath)}  ${outW}x${outH}  ${Math.round(out.length / 1024)} KB`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const browserPath = findBrowser();
  for (const size of Object.keys(WIDTH)) {
    for (const [name, fn] of Object.entries(FIGURES)) {
      const bodyHtml = fn();
      for (const theme of ["light", "dark"]) {
        renderVariant(browserPath, name, bodyHtml, theme, size);
      }
    }
  }
}

main();
