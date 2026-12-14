/** @jsxRuntime automatic */
/** @jsxImportSource satori/jsx */

import { readFileSync } from "node:fs";
import path from "node:path";
import satori, { type Font } from "satori";
import sharp from "sharp";

declare const BLOG_OG_FONT_DIR: string | undefined;

const FONT_DIR =
  typeof BLOG_OG_FONT_DIR === "string"
    ? BLOG_OG_FONT_DIR
    : path.join(import.meta.dirname, "../../assets/fonts");

const FONT_FAMILY = "'M PLUS 1p JP', 'M PLUS 1p Latin'";

const COLORS = {
  bgFrom: "#17161f",
  bgTo: "#242238",
  fg: "#faf8f3",
  muted: "#c6c0d3",
  subtle: "#777287",
  accent: "#b04e52",
  gold: "#e7d8b5",
  border: "#48445c",
} as const;

let fonts: Font[] | undefined;

function loadFonts(): Font[] {
  fonts ??= [
    {
      name: "M PLUS 1p JP",
      data: readFileSync(path.join(FONT_DIR, "m-plus-1p-japanese-400-normal.woff2")),
      weight: 400,
      style: "normal",
    },
    {
      name: "M PLUS 1p JP",
      data: readFileSync(path.join(FONT_DIR, "m-plus-1p-japanese-700-normal.woff2")),
      weight: 700,
      style: "normal",
    },
    {
      name: "M PLUS 1p Latin",
      data: readFileSync(path.join(FONT_DIR, "m-plus-1p-latin-400-normal.woff2")),
      weight: 400,
      style: "normal",
    },
    {
      name: "M PLUS 1p Latin",
      data: readFileSync(path.join(FONT_DIR, "m-plus-1p-latin-700-normal.woff2")),
      weight: 700,
      style: "normal",
    },
  ];
  return fonts;
}

export interface OgImageInput {
  title: string;
  description?: string;
  category: string;
  date: string;
  tags?: string[];
  siteName?: string;
  siteUrl?: string;
}

function pickTags(tags: string[]): string[] {
  const picked: string[] = [];
  let chars = 0;
  for (const tag of tags) {
    if (picked.length === 4) break;
    const label = tag.length > 20 ? `${tag.slice(0, 19)}…` : tag;
    if (picked.length > 0 && chars + label.length > 50) break;
    picked.push(label);
    chars += label.length;
  }
  return picked;
}

export async function renderOgImage({
  title,
  description,
  category,
  date,
  tags = [],
  siteName = "mijime",
  siteUrl = "https://mijime.github.io",
}: OgImageInput): Promise<Buffer> {
  const siteHost = siteUrl.replace(/^https?:\/\//u, "").replace(/\/$/u, "");
  const visibleTags = pickTags(tags);
  const svg = await satori(
    <div
      style={{
        width: "1200px",
        height: "630px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        boxSizing: "border-box",
        padding: "64px 72px",
        fontFamily: FONT_FAMILY,
        background: `linear-gradient(135deg, ${COLORS.bgFrom} 0%, ${COLORS.bgTo} 100%)`,
        color: COLORS.fg,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: "28px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "16px",
              height: "16px",
              borderRadius: "8px",
              background: COLORS.accent,
            }}
          />
          <span style={{ color: COLORS.gold, fontWeight: 700 }}>{siteName}</span>
          <span style={{ color: "#6f6b83" }}>/</span>
          <span style={{ color: "#b9b4c9" }}>{category}</span>
        </div>
        <span style={{ color: COLORS.subtle }}>{date}</span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
        <div
          style={{
            display: "block",
            lineClamp: 3,
            overflow: "hidden",
            fontSize: "58px",
            fontWeight: 700,
            lineHeight: 1.32,
            letterSpacing: "-0.01em",
          }}
        >
          {title}
        </div>
        {description && (
          <div
            style={{
              display: "block",
              lineClamp: 2,
              overflow: "hidden",
              fontSize: "28px",
              fontWeight: 400,
              lineHeight: 1.55,
              color: COLORS.muted,
            }}
          >
            {description}
          </div>
        )}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", gap: "12px" }}>
          {visibleTags.map((tag) => (
            <span
              style={{
                border: `1px solid ${COLORS.border}`,
                borderRadius: "999px",
                padding: "6px 18px",
                fontSize: "22px",
                color: COLORS.muted,
                whiteSpace: "nowrap",
              }}
            >
              #{tag}
            </span>
          ))}
        </div>
        <span style={{ fontSize: "22px", color: COLORS.subtle }}>{siteHost}</span>
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: loadFonts(),
    },
  );

  return sharp(Buffer.from(svg))
    .png({
      compressionLevel: 9,
      palette: true,
      quality: 90,
      effort: 8,
      dither: 0,
    })
    .toBuffer();
}
