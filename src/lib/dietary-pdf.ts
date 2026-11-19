import fs from 'node:fs';
import path from 'node:path';
import type { PDFDocument, PDFImage, PDFPage } from 'pdf-lib';
import type { DietaryTag } from '../data/menu';
import { DIETARY_ICONS } from './dietary-icons';

const ICON_SIZE = 8;
const ICON_GAP = 2.5;

export async function loadDietaryIconImages(doc: PDFDocument) {
  const publicRoot = path.join(process.cwd(), 'public');
  const entries = await Promise.all(
    (Object.keys(DIETARY_ICONS) as DietaryTag[]).map(async (tag) => {
      const rel = DIETARY_ICONS[tag].replace(/^\//, '');
      const bytes = fs.readFileSync(path.join(publicRoot, rel));
      const image = await doc.embedPng(bytes);
      return [tag, image] as const;
    }),
  );
  return Object.fromEntries(entries) as Record<DietaryTag, PDFImage>;
}

export function drawDietaryIcons(
  page: PDFPage,
  x: number,
  y: number,
  tags: DietaryTag[],
  images: Record<DietaryTag, PDFImage>,
) {
  let cursor = x;
  for (const tag of [...new Set(tags)]) {
    page.drawImage(images[tag], {
      x: cursor,
      y: y - 1,
      width: ICON_SIZE,
      height: ICON_SIZE,
    });
    cursor += ICON_SIZE + ICON_GAP;
  }
  return cursor;
}

export function dietaryIconWidth(tags: DietaryTag[]) {
  const unique = [...new Set(tags)];
  if (!unique.length) return 0;
  return unique.length * ICON_SIZE + (unique.length - 1) * ICON_GAP;
}