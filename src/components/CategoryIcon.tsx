// Line icons from the design, keyed by category slug.
const PATHS: Record<string, React.ReactNode> = {
  "real-estate": <><path d="M4 11l8-7 8 7" /><path d="M6 10v9h12v-9" /><path d="M10 19v-5h4v5" /></>,
  automotive: <><path d="M5 16v-4l2-5h10l2 5v4" /><path d="M3 16h18" /><circle cx="8" cy="17.5" r="1.6" /><circle cx="16" cy="17.5" r="1.6" /></>,
  fashion: <path d="M8 4L3 7l2 4 3-1v10h8V10l3 1 2-4-5-3a4 4 0 0 1-8 0z" />,
  electronics: <><rect x="3" y="5" width="18" height="12" rx="2" /><path d="M8 21h8M12 17v4" /></>,
  "home-and-living": <><path d="M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3" /><path d="M3 12a2 2 0 0 1 4 0v3h10v-3a2 2 0 0 1 4 0v5H3z" /><path d="M6 17v2M18 17v2" /></>,
  "beauty-and-health": <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />,
  "sports-and-outdoors": <><circle cx="12" cy="12" r="8" /><path d="M12 4v16M4 12h16" /></>,
  "toys-and-kids": <><circle cx="12" cy="12" r="8" /><path d="M9 10h.01M15 10h.01" /><path d="M8.5 14a4.5 4.5 0 0 0 7 0" /></>,
  "groceries-and-gourmet": <><path d="M4 9h16l-1.5 9a2 2 0 0 1-2 1.7h-9a2 2 0 0 1-2-1.7z" /><path d="M8 9l3-5M16 9l-3-5" /></>,
  "books-and-media": <><path d="M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2z" /><path d="M4 20a2 2 0 0 0 2 2h13" /></>,
};

export function CategoryIcon({ slug }: { slug: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--color-blue-light)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="flex-none">
      {PATHS[slug] ?? <circle cx="12" cy="12" r="8" />}
    </svg>
  );
}
