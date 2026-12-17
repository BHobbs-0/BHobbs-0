/**
 * Build the profile README visual assets:
 *  - 8 framed real-artifact PNGs in assets/figures/ (light & dark)
 *  - 26 vector SVG icon pills in assets/badges/ (13 tools x light & dark)
 *
 * Usage:
 *   node assets/build_profile_assets.mjs [--source-dir <path>]
 */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import zlib from "node:zlib";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FIG_OUT = path.join(ROOT, "assets", "figures");
const BADGE_OUT = path.join(ROOT, "assets", "badges");

const SOURCES = {
  "pressure-overview.png":
    "https://raw.githubusercontent.com/BHobbs-0/social-housing-pressure/main/docs/images/01-overview.png",
  "damp-findings-desktop-light.png":
    "https://raw.githubusercontent.com/BHobbs-0/damp-risk/main/reports/figures/readme/findings-desktop-light.png",
  "damp-findings-desktop-dark.png":
    "https://raw.githubusercontent.com/BHobbs-0/damp-risk/main/reports/figures/readme/findings-desktop-dark.png",
  "energy-light.png":
    "https://raw.githubusercontent.com/BHobbs-0/social-housing-energy-risk/main/reports/figures/readme/hero-desktop-light.png",
  "energy-dark.png":
    "https://raw.githubusercontent.com/BHobbs-0/social-housing-energy-risk/main/reports/figures/readme/hero-desktop-dark.png",
  "tsm-light.png":
    "https://raw.githubusercontent.com/BHobbs-0/tsm-sector-analysis/main/charts/readme/hero-desktop-light.png",
  "tsm-dark.png":
    "https://raw.githubusercontent.com/BHobbs-0/tsm-sector-analysis/main/charts/readme/hero-desktop-dark.png",
};

// --- Minimal pure-Node RGBA PNG decoder/encoder & cropper ---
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

function decodePng(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error("Not a PNG");
  let pos = 8;
  let width = 0, height = 0, bitDepth = 0, colorType = 0;
  const idats = [];
  let palette = null;
  let trns = null;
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
    } else if (type === "PLTE") {
      palette = data;
    } else if (type === "tRNS") {
      trns = data;
    } else if (type === "IDAT") {
      idats.push(data);
    } else if (type === "IEND") {
      break;
    }
  }
  if (bitDepth !== 8) throw new Error(`Unsupported bitDepth=${bitDepth}`);
  const bpp = colorType === 6 ? 4 : colorType === 2 ? 3 : colorType === 3 ? 1 : 0;
  if (!bpp) throw new Error(`Unsupported colorType=${colorType}`);
  const raw = zlib.inflateSync(Buffer.concat(idats));
  const stride = width * bpp;
  const pixels = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y++) {
    const inRow = y * (stride + 1);
    const filter = raw[inRow];
    const outRow = y * stride;
    for (let x = 0; x < stride; x++) {
      const val = raw[inRow + 1 + x];
      const a = x >= bpp ? pixels[outRow + x - bpp] : 0;
      const b = y > 0 ? pixels[outRow - stride + x] : 0;
      const c = y > 0 && x >= bpp ? pixels[outRow - stride + x - bpp] : 0;
      let recon = val;
      if (filter === 1) recon = (val + a) & 0xff;
      else if (filter === 2) recon = (val + b) & 0xff;
      else if (filter === 3) recon = (val + ((a + b) >> 1)) & 0xff;
      else if (filter === 4) recon = (val + paeth(a, b, c)) & 0xff;
      pixels[outRow + x] = recon;
    }
  }
  const rgba = Buffer.alloc(width * height * 4);
  if (colorType === 6) {
    pixels.copy(rgba);
  } else if (colorType === 2) {
    for (let i = 0, j = 0; i < pixels.length; i += 3, j += 4) {
      rgba[j] = pixels[i];
      rgba[j + 1] = pixels[i + 1];
      rgba[j + 2] = pixels[i + 2];
      rgba[j + 3] = 255;
    }
  } else if (colorType === 3) {
    for (let i = 0, j = 0; i < pixels.length; i++, j += 4) {
      const idx = pixels[i];
      rgba[j] = palette[idx * 3];
      rgba[j + 1] = palette[idx * 3 + 1];
      rgba[j + 2] = palette[idx * 3 + 2];
      rgba[j + 3] = trns && idx < trns.length ? trns[idx] : 255;
    }
  }
  return { width, height, rgba };
}

function encodeRgbaPng(rgba, width, height) {
  const scanlines = Buffer.alloc(height * (width * 4 + 1));
  for (let y = 0; y < height; y++) {
    const dst = y * (width * 4 + 1);
    scanlines[dst] = 0;
    const srcStart = y * width * 4;
    rgba.copy(scanlines, dst + 1, srcStart, srcStart + width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([
    sig,
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", zlib.deflateSync(scanlines, { level: 9 })),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

function cropPng(srcPath, dstPath, x, y, w, h) {
  const { width, height, rgba } = decodePng(fs.readFileSync(srcPath));
  const cx = Math.max(0, x);
  const cy = Math.max(0, y);
  const cw = Math.min(w, width - cx);
  const ch = Math.min(h, height - cy);
  const outRgba = Buffer.alloc(cw * ch * 4);
  for (let row = 0; row < ch; row++) {
    const srcStart = ((cy + row) * width + cx) * 4;
    rgba.copy(outRgba, row * cw * 4, srcStart, srcStart + cw * 4);
  }
  fs.writeFileSync(dstPath, encodeRgbaPng(outRgba, cw, ch));
}

function trimAlphaPng(buf) {
  const { width, height, rgba } = decodePng(buf);
  let minX = width, minY = height, maxX = -1, maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (rgba[(y * width + x) * 4 + 3] > 0) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX || maxY < minY) throw new Error("Empty screenshot");
  const outW = maxX - minX + 1;
  const outH = maxY - minY + 1;
  const outRgba = Buffer.alloc(outW * outH * 4);
  for (let y = 0; y < outH; y++) {
    const srcStart = ((minY + y) * width + minX) * 4;
    rgba.copy(outRgba, y * outW * 4, srcStart, srcStart + outW * 4);
  }
  return { out: encodeRgbaPng(outRgba, outW, outH), outW, outH };
}

function findBrowser() {
  const roots = [
    process.env["PROGRAMFILES(X86)"],
    process.env["PROGRAMFILES"],
    process.env["LOCALAPPDATA"],
  ].filter(Boolean);
  for (const r of roots) {
    for (const rel of [
      path.join("Microsoft", "Edge", "Application", "msedge.exe"),
      path.join("Google", "Chrome", "Application", "chrome.exe"),
    ]) {
      const c = path.join(r, rel);
      if (fs.existsSync(c)) return c;
    }
  }
  throw new Error("Microsoft Edge or Chrome is required.");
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
  throw new Error(`Timed out waiting for ${filePath}`);
}

function renderFrame(browser, outName, cssWidth, htmlBody) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "bhobbs-frame-"));
  try {
    const htmlPath = path.join(tmpDir, "page.html");
    const shotPath = path.join(tmpDir, "shot.png");
    const profileDir = path.join(tmpDir, "profile");
    const doc = `<!doctype html><meta charset="utf-8"><style>
      * { box-sizing: border-box; margin: 0; }
      html, body { background: transparent; }
      body { width: ${cssWidth}px; }
    </style><body>${htmlBody}</body>`;
    fs.writeFileSync(htmlPath, doc, "utf8");
    execFileSync(
      browser,
      [
        "--headless=new",
        "--hide-scrollbars",
        "--no-first-run",
        `--user-data-dir=${profileDir}`,
        "--force-device-scale-factor=2",
        "--window-size=1000,1000",
        "--default-background-color=00000000",
        "--virtual-time-budget=4000",
        `--screenshot=${shotPath}`,
        pathToFileURL(htmlPath).href,
      ],
      { stdio: "pipe", timeout: 90000 }
    );
    const { out, outW, outH } = trimAlphaPng(waitForValidPng(shotPath));
    const outPath = path.join(FIG_OUT, outName);
    fs.writeFileSync(outPath, out);
    console.log(`${path.relative(ROOT, outPath)}  ${outW}x${outH}  ${Math.round(out.length / 1024)} KB`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

// --- 13 Tool SVG Icon Pills (100% vector icon coverage, light & dark) ---
const TOOLS = [
  {
    slug: "sql",
    label: "SQL",
    tone: "bi",
    w: 68,
    icon: `<g fill="none" stroke="COLOR" stroke-width="1.45"><ellipse cx="14.5" cy="10.2" rx="4.5" ry="1.6"/><path d="M10 10.2v7.6c0 .9 2 1.6 4.5 1.6s4.5-.7 4.5-1.6v-7.6"/><path d="M10 14c0 .9 2 1.6 4.5 1.6s4.5-.7 4.5-1.6"/></g>`,
  },
  {
    slug: "power-bi",
    label: "Power BI",
    tone: "bi",
    w: 96,
    icon: `<g fill="COLOR"><rect x="9.5" y="14.5" width="2.6" height="4.5" rx="0.7"/><rect x="13.2" y="11.5" width="2.6" height="7.5" rx="0.7"/><rect x="16.9" y="8.5" width="2.6" height="10.5" rx="0.7"/></g>`,
  },
  {
    slug: "dax",
    label: "DAX",
    tone: "bi",
    w: 70,
    icon: `<g fill="none" stroke="COLOR" stroke-width="1.45" stroke-linecap="round"><path d="M10 18.5c.9 0 1.5-.6 1.8-2.1l.8-4.8c.3-1.5.9-2.1 1.8-2.1"/><path d="M10 13.6h4"/><path d="M15.2 14.2l2.9 3.8M18.1 14.2l-2.9 3.8"/></g>`,
  },
  {
    slug: "power-query",
    label: "Power Query",
    tone: "bi",
    w: 118,
    icon: `<path d="M9.5 9.2h10l-3.7 4.5v3.8l-2.6 1.2v-5z" fill="none" stroke="COLOR" stroke-width="1.45" stroke-linejoin="round"/>`,
  },
  {
    slug: "excel",
    label: "Excel",
    tone: "bi",
    w: 76,
    icon: `<g fill="none" stroke="COLOR" stroke-width="1.35"><rect x="9.5" y="9" width="10" height="9.6" rx="1.4"/><path d="M9.5 12.2h10M9.5 15.4h10M13.3 12.2v6.4"/></g>`,
  },
  {
    slug: "python",
    label: "Python",
    tone: "py",
    w: 86,
    icon: `<g fill="COLOR"><path d="M14.4 8.2c-2.3 0-2.2 1-2.2 1v1.1h2.3v.3h-3.2s-1.6-.2-1.6 2.3 1.4 2.3 1.4 2.3h.9v-1.1s0-1.4 1.3-1.4h2.4s1.2 0 1.2-1.2V9.4s.2-1.2-2.5-1.2zm-1.2.7a.45.45 0 110 .9.45.45 0 010-.9z"/><path d="M14.6 19.8c2.3 0 2.2-1 2.2-1v-1.1h-2.3v-.3h3.2s1.6.2 1.6-2.3-1.4-2.3-1.4-2.3h-.9v1.1s0 1.4-1.3 1.4h-2.4s-1.2 0-1.2 1.2v2.1s-.2 1.2 2.5 1.2zm1.2-.7a.45.45 0 110-.9.45.45 0 010 .9z"/></g>`,
  },
  {
    slug: "pandas",
    label: "pandas",
    tone: "py",
    w: 86,
    icon: `<g fill="COLOR"><rect x="10.2" y="8.5" width="1.8" height="4" rx="0.5"/><rect x="10.2" y="15.2" width="1.8" height="4" rx="0.5"/><rect x="13.4" y="10.8" width="1.8" height="6.2" rx="0.5"/><rect x="16.6" y="8.5" width="1.8" height="10.7" rx="0.5"/></g>`,
  },
  {
    slug: "scikit-learn",
    label: "scikit-learn",
    tone: "py",
    w: 112,
    icon: `<g fill="none" stroke="COLOR" stroke-width="1.45"><circle cx="14.5" cy="14" r="4.8"/><path d="M12 15.6l1.7-1.7 1.4 1.2 2.2-2.6" stroke-linecap="round" stroke-linejoin="round"/></g>`,
  },
  {
    slug: "statsmodels",
    label: "statsmodels",
    tone: "py",
    w: 116,
    icon: `<g><path d="M9.6 18.4h9.8M10.4 17l7.9-6.1" fill="none" stroke="COLOR" stroke-width="1.4" stroke-linecap="round"/><circle cx="11.7" cy="14.3" r="0.95" fill="COLOR"/><circle cx="14.6" cy="14.8" r="0.95" fill="COLOR"/><circle cx="17.1" cy="10.9" r="0.95" fill="COLOR"/></g>`,
  },
  {
    slug: "scipy",
    label: "SciPy",
    tone: "py",
    w: 78,
    icon: `<path d="M9.6 16.6c1.8-4.4 3.1-5.2 4.9-2.6s3.1 1.8 4.9-2.6" fill="none" stroke="COLOR" stroke-width="1.5" stroke-linecap="round"/>`,
  },
  {
    slug: "matplotlib",
    label: "Matplotlib",
    tone: "py",
    w: 106,
    icon: `<g fill="none" stroke="COLOR" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="M9.8 9.2v9.6h9.6"/><path d="M11.6 16.2l2.6-3.1 2 1.8 2.8-3.7"/></g>`,
  },
  {
    slug: "jupyter",
    label: "Jupyter",
    tone: "py",
    w: 88,
    icon: `<g><ellipse cx="14.5" cy="14" rx="5.2" ry="2.2" transform="rotate(-24 14.5 14)" fill="none" stroke="COLOR" stroke-width="1.35"/><circle cx="18.4" cy="10.1" r="1" fill="COLOR"/><circle cx="10.6" cy="17.9" r="0.95" fill="COLOR"/></g>`,
  },
  {
    slug: "github-actions",
    label: "GitHub Actions",
    tone: "py",
    w: 132,
    icon: `<polygon points="15.3,8.5 10.6,14.8 14.4,14.8 13.6,19.5 18.4,13.2 14.6,13.2" fill="none" stroke="COLOR" stroke-width="1.4" stroke-linejoin="round"/>`,
  },
];

function buildSvgBadges() {
  fs.mkdirSync(BADGE_OUT, { recursive: true });
  const themes = {
    light: { bg: "#f6f8fa", stroke: "#d0d7de", text: "#1f2328", bi: "#b45309", py: "#0969da" },
    dark: { bg: "#161b22", stroke: "#30363d", text: "#e6edf3", bi: "#f59e0b", py: "#58a6ff" },
  };
  for (const t of TOOLS) {
    for (const [themeName, pal] of Object.entries(themes)) {
      const iconColor = t.tone === "bi" ? pal.bi : pal.py;
      const iconSvg = t.icon.replaceAll("COLOR", iconColor);
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${t.w}" height="28" viewBox="0 0 ${t.w} 28" role="img" aria-label="${t.label}">
  <rect x="0.5" y="0.5" width="${t.w - 1}" height="27" rx="6" fill="${pal.bg}" stroke="${pal.stroke}"/>
  ${iconSvg}
  <text x="26" y="18.2" fill="${pal.text}" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif" font-size="12" font-weight="600">${t.label}</text>
</svg>
`;
      fs.writeFileSync(path.join(BADGE_OUT, `${t.slug}-${themeName}.svg`), svg, "utf8");
    }
  }
  console.log(`Generated ${TOOLS.length * 2} SVG badges in assets/badges/`);
}

async function resolveSourceDir() {
  const argIdx = process.argv.indexOf("--source-dir");
  if (argIdx !== -1 && process.argv[argIdx + 1]) {
    return { dir: path.resolve(process.argv[argIdx + 1]), cleanup: false };
  }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bhobbs-src-"));
  for (const [name, url] of Object.entries(SOURCES)) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`);
    fs.writeFileSync(path.join(dir, name), Buffer.from(await res.arrayBuffer()));
  }
  return { dir, cleanup: true };
}

function sampleCornerHex(pngPath) {
  const { rgba } = decodePng(fs.readFileSync(pngPath));
  const hex = (n) => n.toString(16).padStart(2, "0");
  return `#${hex(rgba[0])}${hex(rgba[1])}${hex(rgba[2])}`;
}

async function main() {
  fs.mkdirSync(FIG_OUT, { recursive: true });
  buildSvgBadges();

  const { dir: srcDir, cleanup } = await resolveSourceDir();
  const cropDir = fs.mkdtempSync(path.join(os.tmpdir(), "bhobbs-crops-"));
  const browser = findBrowser();

  try {
    // 1. Clean inner crops (no rounded corners / double borders)
    const dampLightCrop = path.join(cropDir, "damp-light.png");
    const dampDarkCrop = path.join(cropDir, "damp-dark.png");
    cropPng(path.join(srcDir, "damp-findings-desktop-light.png"), dampLightCrop, 56, 52, 918, 618);
    cropPng(path.join(srcDir, "damp-findings-desktop-dark.png"), dampDarkCrop, 56, 52, 918, 618);

    const energyLightCrop = path.join(cropDir, "energy-light.png");
    const energyDarkCrop = path.join(cropDir, "energy-dark.png");
    cropPng(path.join(srcDir, "energy-light.png"), energyLightCrop, 884, 52, 824, 680);
    cropPng(path.join(srcDir, "energy-dark.png"), energyDarkCrop, 884, 52, 824, 680);

    const tsmLightCrop = path.join(cropDir, "tsm-light.png");
    const tsmDarkCrop = path.join(cropDir, "tsm-dark.png");
    cropPng(path.join(srcDir, "tsm-light.png"), tsmLightCrop, 924, 52, 784, 846);
    cropPng(path.join(srcDir, "tsm-dark.png"), tsmDarkCrop, 924, 52, 784, 846);

    const pbiOverview = path.join(srcDir, "pressure-overview.png");

    // Transparent 840x1 spacer so Table 2's right text column matches Table 1's 840px image width on GitHub
    const spacerPath = path.join(FIG_OUT, "spacer.png");
    fs.writeFileSync(spacerPath, encodeRgbaPng(Buffer.alloc(840 * 4), 840, 1));
    console.log(`${path.relative(ROOT, spacerPath)}  840x1  1 KB`);

    // 2. Render 8 framed figures with single 1px GitHub-matched border & 12px radius
    for (const [theme, border, cardBg] of [
      ["light", "#d0d7de", "#ffffff"],
      ["dark", "#30363d", "#1f2630"],
    ]) {
      // Full-width 16:9 Power BI overview (830x467 CSS -> 1660x934 @2x)
      renderFrame(
        browser,
        `pressure-${theme}.png`,
        830,
        `<div style="width:830px;height:467px;border:1px solid ${border};border-radius:12px;overflow:hidden;background:#ffffff;">
          <img src="${pathToFileURL(pbiOverview).href}" style="width:100%;height:100%;object-fit:cover;display:block;">
        </div>`
      );

      // Equal-height 420x340 CSS (840x680 @2x) Diptych Pair: Damp Risk + Energy Risk
      const dampSrc = theme === "light" ? dampLightCrop : dampDarkCrop;
      renderFrame(
        browser,
        `damp-risk-${theme}.png`,
        420,
        `<div style="width:420px;height:340px;border:1px solid ${border};border-radius:12px;overflow:hidden;background:${sampleCornerHex(dampSrc)};padding:14px;display:flex;align-items:center;justify-content:center;">
          <img src="${pathToFileURL(dampSrc).href}" style="max-width:100%;max-height:100%;object-fit:contain;display:block;">
        </div>`
      );

      const energySrc = theme === "light" ? energyLightCrop : energyDarkCrop;
      renderFrame(
        browser,
        `energy-risk-${theme}.png`,
        420,
        `<div style="width:420px;height:340px;border:1px solid ${border};border-radius:12px;overflow:hidden;background:${sampleCornerHex(energySrc)};padding:14px;display:flex;align-items:center;justify-content:center;">
          <img src="${pathToFileURL(energySrc).href}" style="max-width:100%;max-height:100%;object-fit:contain;display:block;">
        </div>`
      );

      // TSM 9-measure correlation strip matched to exact 420x340 CSS (840x680 @2x) card size
      const tsmSrc = theme === "light" ? tsmLightCrop : tsmDarkCrop;
      renderFrame(
        browser,
        `tsm-${theme}.png`,
        420,
        `<div style="width:420px;height:340px;border:1px solid ${border};border-radius:12px;overflow:hidden;background:${sampleCornerHex(tsmSrc)};padding:14px;display:flex;align-items:center;justify-content:center;">
          <img src="${pathToFileURL(tsmSrc).href}" style="max-width:100%;max-height:100%;object-fit:contain;display:block;">
        </div>`
      );
    }
  } finally {
    fs.rmSync(cropDir, { recursive: true, force: true });
    if (cleanup) fs.rmSync(srcDir, { recursive: true, force: true });
  }
}

main();
