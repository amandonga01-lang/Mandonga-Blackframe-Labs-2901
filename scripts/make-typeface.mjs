#!/usr/bin/env node
// Converts a TTF/OTF into a three.js typeface JSON (the facetype.js format read by three's FontLoader and
// drei's <Text3D>), keeping only the glyphs the site needs so the file stays small.
//
// Usage: node scripts/make-typeface.mjs <input.ttf> [output.json] [chars]
//   output defaults to public/fonts/league-gothic.typeface.json
//   chars defaults to A-Z, space and period
//
// Glyph outlines are read in raw font units (y-up, unlike opentype's getPath which flips y), so the output uses
// resolution = unitsPerEm and three scales them by size / resolution. Facetype order quirk: for curves the end
// point comes BEFORE the control points ("q x y cpx cpy", "b x y cp1x cp1y cp2x cp2y").
import fs from "node:fs";
import path from "node:path";
import opentype from "opentype.js";

const [input, output = "public/fonts/league-gothic.typeface.json", chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ ."] =
  process.argv.slice(2);
if (!input) {
  console.error("Usage: node scripts/make-typeface.mjs <input.ttf> [output.json] [chars]");
  process.exit(1);
}

const buf = fs.readFileSync(input);
const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
const r = (n) => Math.round(n);

const glyphs = {};
let xMin = Infinity, xMax = -Infinity, yMin = Infinity, yMax = -Infinity;

for (const ch of new Set(chars)) {
  const glyph = font.charToGlyph(ch);
  if (!glyph || glyph.index === 0) {
    console.warn(`missing glyph for ${JSON.stringify(ch)}, skipped`);
    continue;
  }
  let o = "";
  for (const c of glyph.path.commands) {
    switch (c.type) {
      case "M": o += `m ${r(c.x)} ${r(c.y)} `; break;
      case "L": o += `l ${r(c.x)} ${r(c.y)} `; break;
      case "Q": o += `q ${r(c.x)} ${r(c.y)} ${r(c.x1)} ${r(c.y1)} `; break;
      case "C": o += `b ${r(c.x)} ${r(c.y)} ${r(c.x1)} ${r(c.y1)} ${r(c.x2)} ${r(c.y2)} `; break;
      case "Z": o += "z "; break;
    }
  }
  const bb = glyph.getBoundingBox();
  glyphs[ch] = { ha: r(glyph.advanceWidth), x_min: r(bb.x1), x_max: r(bb.x2), o: o.trim() };
  if (glyph.path.commands.length) {
    xMin = Math.min(xMin, bb.x1); xMax = Math.max(xMax, bb.x2);
    yMin = Math.min(yMin, bb.y1); yMax = Math.max(yMax, bb.y2);
  }
}

const names = font.names;
const name = (k) => names[k]?.en ?? "";
const post = font.tables.post ?? {};
const data = {
  glyphs,
  familyName: name("fontFamily"),
  ascender: r(font.ascender),
  descender: r(font.descender),
  underlinePosition: r(post.underlinePosition ?? -100),
  underlineThickness: r(post.underlineThickness ?? 50),
  boundingBox: { xMin: r(xMin), xMax: r(xMax), yMin: r(yMin), yMax: r(yMax) },
  resolution: font.unitsPerEm,
  original_font_information: {
    format: 0,
    fontFamily: name("fontFamily"),
    fontSubfamily: name("fontSubfamily"),
    fullName: name("fullName"),
    version: name("version"),
    copyright: name("copyright"),
    license: name("license"),
    licenseURL: name("licenseURL"),
  },
  cssFontWeight: "normal",
  cssFontStyle: "normal",
};

fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, JSON.stringify(data));
console.log(`${Object.keys(glyphs).length} glyphs -> ${output} (${(fs.statSync(output).size / 1024).toFixed(1)} KB)`);
