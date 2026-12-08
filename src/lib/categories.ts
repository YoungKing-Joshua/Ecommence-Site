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

export const categoryName = (slug: string) =>
  CATEGORIES.find((c) => c.slug === slug)?.name ?? slug;
