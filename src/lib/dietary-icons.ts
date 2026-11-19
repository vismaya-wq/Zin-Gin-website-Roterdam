import type { DietaryTag } from '../data/menu';

/** Client-supplied circular dietary icons (public). */
export const DIETARY_ICONS: Record<DietaryTag, string> = {
  VEG: '/images/dietary/vegetarian.png',
  VEGAN: '/images/dietary/vegan.png',
  GF: '/images/dietary/contains-gluten.png',
  NUTS: '/images/dietary/contains-nuts.png',
  SPICY: '/images/dietary/spicy.png',
};