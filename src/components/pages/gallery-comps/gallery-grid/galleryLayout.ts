import type { GalleryCategory, GalleryImage } from "../../../../types";

/**
 * feature: one large photo, two stacked beside it
 * row: photos side by side with captions below
 * story: a photo, its caption in a panel, then any others
 * strip: small photos (use it for low-resolution ones)
 */
type BlockKind = "feature" | "row" | "story" | "strip";
export type LayoutName = "all" | GalleryCategory;

/** Which photo (by id in galleryData.ts) goes where. */
const LAYOUTS: Partial<Record<LayoutName, [BlockKind, string[]][]>> = {
  all: [
    ["feature", ["1", "2", "9"]],
    ["row", ["13", "11", "10", "15"]],
    ["story", ["12"]],
    ["strip", ["5", "3", "4", "7", "8"]],
    ["row", ["16", "6", "14"]],
  ],
  Events: [
    ["feature", ["1", "2", "9"]],
    ["strip", ["5", "3", "4", "7"]],
    ["story", ["6", "8"]],
  ],
  "Campus Life": [
    ["story", ["12", "14"]],
    ["row", ["13", "11", "16", "15"]],
  ],
};

export interface Block {
  kind: BlockKind;
  photos: GalleryImage[];
}

/** Puts photos in their blocks. Photos not named in LAYOUTS, such as new ones, follow in rows of four. */
export function arrange(images: GalleryImage[], layout: LayoutName): Block[] {
  const left = new Map(images.map((image) => [image.id, image]));
  const blocks: Block[] = [];
  for (const [kind, ids] of LAYOUTS[layout] ?? []) {
    const photos = ids.flatMap((id) => left.get(id) ?? []);
    ids.forEach((id) => left.delete(id));
    // A block that has lost a photo falls back to a plain row.
    if (photos.length) blocks.push({ kind: photos.length === ids.length ? kind : "row", photos });
  }
  const rest = [...left.values()];
  for (let i = 0; i < rest.length; i += 4) blocks.push({ kind: "row", photos: rest.slice(i, i + 4) });
  return blocks;
}
