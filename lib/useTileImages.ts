"use client";

import { useApp } from "@/lib/AppContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";

/** Stable keys for the tiles you can put a picture on (used by the /edit "Tile images" tab). */
export const tileKey = {
  tag: (name: string) => `tag:${name}`,
  stat: (label: string) => `stat:${label}`,
  contact: (label: string) => `contact:${label}`,
  skill: (id: string) => `skill:${id}`,
  exp: (role: string, org: string) => `exp:${role} · ${org}`,
};

/** Storage key: scope is "all" or a theme id. */
export const tileStoreKey = (scope: string, key: string) => `${scope}::${key}`;

/**
 * Looks up an optional picture for a tile. A picture set for the current theme wins,
 * then one set for "all themes". Returns undefined when you left the tile empty.
 */
export function useTileImages() {
  const { company } = useApp();
  const { data: { profile } } = usePortfolioData();
  const map = profile.tileImages ?? {};
  const tileImg = (key: string): string | undefined =>
    (company ? map[tileStoreKey(company, key)] : undefined) || map[tileStoreKey("all", key)] || undefined;
  return { tileImg };
}

/** CSS that fills a tile with just the picture (no dark overlay), e.g. a round story ring. */
export const tileCoverStyle = (src: string) => ({
  backgroundImage: `url("${src}")`,
  backgroundSize: "cover",
  backgroundPosition: "center",
});

/** CSS that lays a picture (darkened at the bottom for legible text) over a tile. */
export const tilePictureStyle = (src: string) => ({
  backgroundImage: `linear-gradient(to top, rgba(0,0,0,.75), rgba(0,0,0,.05)), url("${src}")`,
  backgroundSize: "cover",
  backgroundPosition: "center",
});
