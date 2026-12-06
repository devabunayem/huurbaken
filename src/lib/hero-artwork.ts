import fs from "node:fs";
import path from "node:path";

export type HeroArtworkMode = "layered" | "single" | "placeholder";

export interface HeroLayerAsset {
  id: string;
  src: string;
  mobileSrc?: string;
  depth: number;
  preload: boolean;
  isGlow?: boolean;
}

export interface HeroArtworkConfig {
  mode: HeroArtworkMode;
  layers: HeroLayerAsset[];
  singleSrc?: string;
  singleMobileSrc?: string;
  totalKb: number;
  exceedsBudget: boolean;
  missingAssets: string[];
}

const LAYER_DEFS = [
  { id: "sky", file: "01-sky.webp", depth: 0.2, preload: true, isGlow: false },
  { id: "far", file: "02-far.png", depth: 0.4, preload: true, isGlow: false },
  { id: "mid", file: "03-mid.png", depth: 0.7, preload: false, isGlow: false },
  { id: "near", file: "04-near.png", depth: 1, preload: false, isGlow: false },
  { id: "water", file: "05-water.png", depth: 1, preload: false, isGlow: false },
  { id: "glow", file: "06-glow.png", depth: 1, preload: false, isGlow: true },
] as const;

function fileSizeBytes(absPath: string): number {
  try {
    return fs.statSync(absPath).size;
  } catch {
    return 0;
  }
}

export function detectHeroArtwork(): HeroArtworkConfig {
  const publicDir = path.join(process.cwd(), "public");
  const layersDir = path.join(publicDir, "images", "hero-layers");

  // Mode B: layered artwork in /public/images/hero-layers/
  if (fs.existsSync(layersDir)) {
    const layers: HeroLayerAsset[] = [];
    const missingAssets: string[] = [];
    let totalBytes = 0;

    for (const def of LAYER_DEFS) {
      const abs = path.join(layersDir, def.file);
      if (fs.existsSync(abs)) {
        totalBytes += fileSizeBytes(abs);
        const ext = path.extname(def.file);
        const base = path.basename(def.file, ext);
        const mobileFile = `${base}-mobile${ext}`;
        const mobileAbs = path.join(layersDir, mobileFile);
        const hasMobile = fs.existsSync(mobileAbs);

        layers.push({
          id: def.id,
          src: `/images/hero-layers/${def.file}`,
          mobileSrc: hasMobile
            ? `/images/hero-layers/${mobileFile}`
            : undefined,
          depth: def.depth,
          preload: def.preload,
          isGlow: def.isGlow,
        });
      } else {
        missingAssets.push(`/images/hero-layers/${def.file}`);
      }
    }

    if (layers.length > 0) {
      const totalKb = Math.round((totalBytes / 1024) * 10) / 10;
      return {
        mode: "layered",
        layers,
        totalKb,
        exceedsBudget: totalKb > 900,
        missingAssets,
      };
    }
  }

  // Mode A: single image /public/images/hero-v2.webp or hero.webp (+ mobile variant)
  const heroV2Abs = path.join(publicDir, "images", "hero-v2.webp");
  const heroAbs = fs.existsSync(heroV2Abs)
    ? heroV2Abs
    : path.join(publicDir, "images", "hero.webp");
  const heroUrl = fs.existsSync(heroV2Abs)
    ? "/images/hero-v2.webp"
    : "/images/hero.webp";

  const heroMobileV2Abs = path.join(publicDir, "images", "hero-mobile-v2.webp");
  const heroMobileAbs = fs.existsSync(heroMobileV2Abs)
    ? heroMobileV2Abs
    : path.join(publicDir, "images", "hero-mobile.webp");
  const heroMobileUrl = fs.existsSync(heroMobileV2Abs)
    ? "/images/hero-mobile-v2.webp"
    : "/images/hero-mobile.webp";

  if (fs.existsSync(heroAbs)) {
    const totalBytes =
      fileSizeBytes(heroAbs) +
      (fs.existsSync(heroMobileAbs) ? fileSizeBytes(heroMobileAbs) : 0);
    const totalKb = Math.round((totalBytes / 1024) * 10) / 10;

    return {
      mode: "single",
      layers: [],
      singleSrc: heroUrl,
      singleMobileSrc: fs.existsSync(heroMobileAbs) ? heroMobileUrl : undefined,
      totalKb,
      exceedsBudget: totalKb > 900,
      missingAssets: fs.existsSync(heroMobileAbs)
        ? []
        : ["/images/hero-mobile.webp"],
    };
  }

  // Mode C: twilight gradient placeholder
  return {
    mode: "placeholder",
    layers: [],
    totalKb: 0,
    exceedsBudget: false,
    missingAssets: ["/images/hero.webp", "/images/hero-layers/01-sky.webp"],
  };
}
