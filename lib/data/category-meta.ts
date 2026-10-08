import {
  Droplets,
  Eye,
  Leaf,
  PersonStanding,
  Smile,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

/**
 * Shared per-category icon map — single source of truth so the Home page
 * grid, the /services index, and /services/[category] all stay in sync.
 */
export const categoryIcons: Record<string, LucideIcon> = {
  face: Sparkles,
  body: PersonStanding,
  dental: Smile,
  hair: Droplets,
  skin: Leaf,
  lips: Smile,
  "brows-lashes": Eye,
};

export function getCategoryIcon(slug: string): LucideIcon {
  return categoryIcons[slug] ?? Sparkles;
}
