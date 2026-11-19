import type { DietaryTag } from '../data/menu';
import { DIETARY_ICONS } from '../lib/dietary-icons';

const META: Record<DietaryTag, string> = {
  VEG: 'Vegetarian',
  VEGAN: 'Vegan',
  GF: 'Contains gluten',
  NUTS: 'Contains nuts',
  SPICY: 'Spicy',
};

function Badge({ tag }: { tag: DietaryTag }) {
  return (
    <span className="diet-tag" title={META[tag]}>
      <img
        className="diet-tag__icon"
        src={DIETARY_ICONS[tag]}
        alt=""
        width={22}
        height={22}
        loading="lazy"
        decoding="async"
      />
      <span className="sr-only">{META[tag]}</span>
    </span>
  );
}

export function DietaryLegend() {
  return (
    <ul className="diet-legend" aria-label="Dietary icons">
      {(Object.keys(META) as DietaryTag[]).map((tag) => (
        <li key={tag}>
          <Badge tag={tag} /> {META[tag]}
        </li>
      ))}
    </ul>
  );
}

export function DietaryTags({ tags }: { tags: DietaryTag[] }) {
  if (!tags.length) return null;
  const unique = [...new Set(tags)];
  return (
    <span className="diet-tags" aria-label={unique.map((tag) => META[tag]).join(', ')}>
      {unique.map((tag) => (
        <Badge key={tag} tag={tag} />
      ))}
    </span>
  );
}