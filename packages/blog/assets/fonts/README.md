# OG image fonts

Build-time fonts for the per-article OGP images. They are never shipped to the
browser and are only read by `src/og/image.tsx`.

- **M PLUS 1p** Japanese/Latin subsets, weights 400 and 700
- Source: `@fontsource/m-plus-1p` 5.3.1
- License: SIL Open Font License 1.1 (see `OFL.txt`)

The Japanese subset is about 600 KB per weight, which keeps the generated PNGs
small without embedding the font in them.
