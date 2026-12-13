import { parse, type Font } from "opentype.js";
import { contoursFromCommands, type Glyph, type PathCommand } from "./engine";

export type { Font };

export function parseFont(buffer: ArrayBuffer): Font {
  return parse(buffer);
}

/** A character's outline at 1000 units per em, or null when the font has no glyph for it. */
export function glyphFromFont(font: Font, char: string): Glyph | null {
  const glyph = font.charToGlyph(char);
  if (!glyph || glyph.index === 0) return null;
  const commands = glyph.getPath(0, 0, 1000).commands as PathCommand[];
  return {
    contours: contoursFromCommands(commands, true),
    advance: ((glyph.advanceWidth ?? font.unitsPerEm) * 1000) / font.unitsPerEm,
  };
}

type NameTable = Record<string, Record<string, string> | undefined>;

// opentype.js 2 groups names by platform; version 1 kept them flat.
function nameOf(font: Font, key: string): string {
  const names = font.names as unknown as NameTable & Record<string, NameTable | undefined>;
  for (const table of [names.windows, names.unicode, names.macintosh, names] as (NameTable | undefined)[]) {
    const entry = table?.[key];
    const value = entry?.en ?? Object.values(entry ?? {})[0];
    if (typeof value === "string" && value) return value;
  }
  return "";
}

export function fontName(font: Font): string {
  return nameOf(font, "fullName") || nameOf(font, "fontFamily") || "Untitled";
}

/** Licence text recorded inside the font file, used to tell open fonts from restricted ones. */
export function fontLicence(font: Font): string {
  return `${nameOf(font, "license")} ${nameOf(font, "licenseURL")}`.trim();
}

export function isOpenLicence(licence: string): boolean {
  return /open font license|scripts\.sil\.org\/OFL|openfontlicense\.org|apache license|creativecommons\.org\/publicdomain/i.test(licence);
}
