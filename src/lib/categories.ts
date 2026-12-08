export type Category = { slug: string; name: string };

export const CATEGORIES: Category[] = [
  { slug: "real-estate", name: "Real estate" },
  { slug: "automotive", name: "Automotive" },
  { slug: "fashion", name: "Fashion" },
  { slug: "electronics", name: "Electronics" },
  { slug: "home-and-living", name: "Home and living" },
  { slug: "beauty-and-health", name: "Beauty and health" },
  { slug: "sports-and-outdoors", name: "Sports and outdoors" },
  { slug: "toys-and-kids", name: "Toys and kids" },
  { slug: "groceries-and-gourmet", name: "Groceries and gourmet" },
  { slug: "books-and-media", name: "Books and media" },
];

/** Shown in the header quick-link row (the design lists five). */
const QUICK = ["fashion", "electronics", "home-and-living", "beauty-and-health", "groceries-and-gourmet"];
export const QUICK_LINKS = QUICK.map((s) => CATEGORIES.find((c) => c.slug === s)!);

/** High-value listings are not bought through the cart: they get a "Make an enquiry" form instead. */
export const ENQUIRY_CATEGORIES = ["real-estate", "automotive"];
export const isEnquiry = (p: { category: string }) => ENQUIRY_CATEGORIES.includes(p.category);

export const categoryName = (slug: string) =>
  CATEGORIES.find((c) => c.slug === slug)?.name ?? slug;
