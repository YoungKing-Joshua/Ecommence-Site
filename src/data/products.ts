// Seed catalogue. Prices are whole GHS. `query` is the Pixabay search used by
// `npm run images` to fetch a temporary placeholder photo for the product.
export type SeedProduct = {
  slug: string;
  name: string;
  category: string;
  price: number;
  compareAt?: number;
  tag?: "New" | "Deal";
  sizes?: string[];
  stock: number;
  description: string;
  query: string;
};

const SHOE = ["40", "41", "42", "43", "44"];
const CLOTHES = ["S", "M", "L", "XL"];

export const SEED_PRODUCTS: SeedProduct[] = [
  // Real estate
  { slug: "two-bedroom-house", name: "Two bedroom house", category: "real-estate", price: 640000, tag: "New", stock: 1, description: "Modern two bedroom house in a gated community with a small garden, parking and 24-hour water supply.", query: "modern house exterior" },
  { slug: "three-storey-apartment-block", name: "Three storey apartment block", category: "real-estate", price: 1850000, stock: 1, description: "Income-producing apartment block with six self-contained units and secure parking.", query: "apartment building" },
  { slug: "serviced-office-space", name: "Serviced office space", category: "real-estate", price: 420000, compareAt: 465000, tag: "Deal", stock: 2, description: "Ready-to-use office floor in a central business district with reception, backup power and fibre internet.", query: "office building glass" },
  { slug: "residential-plot", name: "Residential plot, half acre", category: "real-estate", price: 120000, stock: 3, description: "Fully documented half acre residential plot on a motorable road, ready for building.", query: "green land field" },
  // Automotive
  { slug: "compact-family-sedan", name: "Compact family sedan", category: "automotive", price: 95000, tag: "New", stock: 2, description: "Fuel-efficient four door sedan with air conditioning, reverse camera and a full service history.", query: "silver sedan car" },
  { slug: "family-suv", name: "Seven seat family SUV", category: "automotive", price: 185000, stock: 1, description: "Spacious seven seat SUV with leather interior, automatic gearbox and roof rails.", query: "suv car" },
  { slug: "commuter-motorbike", name: "Commuter motorbike 150cc", category: "automotive", price: 12500, compareAt: 14000, tag: "Deal", stock: 6, description: "Reliable 150cc motorbike, low running costs and easy to maintain. Helmet included.", query: "motorcycle" },
  { slug: "all-season-tyres", name: "All season tyres, set of four", category: "automotive", price: 1800, stock: 20, description: "Durable all season tyres with good wet grip, sold as a set of four.", query: "car tyre" },
  // Fashion
  { slug: "court-classic-sneakers", name: "Court classic sneakers", category: "fashion", price: 420, compareAt: 520, tag: "New", sizes: SHOE, stock: 40, description: "Lightweight suede sneakers with a cushioned insole and grippy rubber sole. Built for everyday wear in Accra heat.", query: "sneakers shoes" },
  { slug: "everyday-low-top-trainers", name: "Everyday low-top trainers", category: "fashion", price: 380, tag: "Deal", sizes: SHOE, stock: 35, description: "Breathable low-top trainers that go with everything, from jeans to shorts.", query: "white trainers" },
  { slug: "cotton-polo-shirt", name: "Cotton polo shirt", category: "fashion", price: 150, sizes: CLOTHES, stock: 60, description: "Soft pique cotton polo with a relaxed fit and reinforced collar.", query: "polo shirt" },
  { slug: "slim-fit-chinos", name: "Slim fit chinos", category: "fashion", price: 220, sizes: CLOTHES, stock: 45, description: "Stretch cotton chinos with a tapered leg, smart enough for the office.", query: "folded trousers" },
  { slug: "ankara-print-dress", name: "Ankara print dress", category: "fashion", price: 310, tag: "New", sizes: CLOTHES, stock: 25, description: "Vibrant Ankara print dress, tailored fit with a flattering waistline.", query: "african print fabric" },
  { slug: "leather-handbag", name: "Leather handbag", category: "fashion", price: 260, compareAt: 320, tag: "Deal", stock: 18, description: "Structured faux leather handbag with an inner zip pocket and adjustable strap.", query: "leather handbag" },
  { slug: "running-shorts", name: "Quick-dry running shorts", category: "fashion", price: 90, sizes: CLOTHES, stock: 50, description: "Light quick-dry shorts with a zip pocket for your keys.", query: "sports shorts clothing" },
  // Electronics
  { slug: "55-inch-smart-tv", name: "55 inch smart TV", category: "electronics", price: 3850, compareAt: 4300, tag: "Deal", stock: 12, description: "4K smart TV with built-in streaming apps, three HDMI ports and a slim bezel.", query: "television living room" },
  { slug: "wireless-headphones", name: "Wireless headphones", category: "electronics", price: 450, tag: "New", stock: 30, description: "Over-ear Bluetooth headphones with noise reduction and 30 hours of battery life.", query: "headphones" },
  { slug: "android-smartphone", name: "Android smartphone 128GB", category: "electronics", price: 2400, stock: 22, description: "6.5 inch display, 128GB storage, dual SIM and a two-day battery.", query: "smartphone" },
  { slug: "everyday-laptop", name: "Everyday laptop 15 inch", category: "electronics", price: 5200, stock: 9, description: "15 inch laptop with 8GB memory and a 512GB solid state drive for work and study.", query: "laptop computer" },
  { slug: "bluetooth-speaker", name: "Portable Bluetooth speaker", category: "electronics", price: 280, stock: 40, description: "Water-resistant speaker with rich bass and 12 hours of playtime.", query: "bluetooth speaker" },
  // Home and living
  { slug: "split-air-conditioner", name: "Split air conditioner 1.5 HP", category: "home-and-living", price: 2900, compareAt: 3300, tag: "Deal", stock: 10, description: "Energy-saving 1.5 HP split unit with fast cooling and a quiet indoor fan.", query: "air conditioner" },
  { slug: "three-seater-sofa", name: "Three seater sofa", category: "home-and-living", price: 3200, stock: 5, description: "Comfortable fabric sofa with a solid wood frame and removable cushion covers.", query: "grey sofa" },
  { slug: "countertop-blender", name: "Countertop blender", category: "home-and-living", price: 240, tag: "New", stock: 28, description: "Powerful 1.5 litre blender for smoothies, soups and sauces.", query: "kitchen blender" },
  { slug: "ceramic-table-lamp", name: "Ceramic table lamp", category: "home-and-living", price: 130, stock: 24, description: "Warm-light table lamp with a ceramic base and linen shade.", query: "table lamp" },
  // Beauty and health
  { slug: "shea-butter-body-cream", name: "Shea butter body cream", category: "beauty-and-health", price: 85, tag: "New", stock: 80, description: "Rich, unrefined shea butter body cream that locks in moisture all day.", query: "shea butter" },
  { slug: "eau-de-parfum", name: "Eau de parfum 100ml", category: "beauty-and-health", price: 320, compareAt: 380, tag: "Deal", stock: 26, description: "Long-lasting fragrance with notes of citrus, amber and sandalwood.", query: "perfume bottle" },
  { slug: "ionic-hair-dryer", name: "Ionic hair dryer", category: "beauty-and-health", price: 190, stock: 32, description: "2000W ionic dryer with three heat settings and a concentrator nozzle.", query: "hair dryer" },
  // Sports and outdoors
  { slug: "match-football", name: "Match football, size 5", category: "sports-and-outdoors", price: 120, stock: 45, description: "Machine-stitched size 5 football with a durable outer for grass and artificial turf.", query: "soccer ball" },
  { slug: "non-slip-yoga-mat", name: "Non-slip yoga mat", category: "sports-and-outdoors", price: 110, tag: "New", stock: 38, description: "6mm cushioned mat with a textured non-slip surface and carry strap.", query: "yoga mat" },
  { slug: "adjustable-dumbbell-set", name: "Adjustable dumbbell set", category: "sports-and-outdoors", price: 260, stock: 15, description: "Pair of adjustable dumbbells, 2 to 10kg each, with a secure locking collar.", query: "dumbbells" },
  // Toys and kids
  { slug: "building-blocks-set", name: "Building blocks set, 500 pieces", category: "toys-and-kids", price: 140, tag: "New", stock: 40, description: "500 colourful interlocking blocks that build creativity and fine motor skills.", query: "building blocks toy" },
  { slug: "plush-teddy-bear", name: "Plush teddy bear", category: "toys-and-kids", price: 90, stock: 55, description: "Super-soft 40cm teddy bear, safe for babies and machine washable.", query: "teddy bear" },
  { slug: "kids-bicycle", name: "Kids bicycle 16 inch", category: "toys-and-kids", price: 650, compareAt: 720, tag: "Deal", stock: 11, description: "Sturdy 16 inch bicycle with stabilisers, a chain guard and puncture-resistant tyres.", query: "kids bicycle" },
  // Groceries and gourmet
  { slug: "roasted-coffee-beans", name: "Roasted coffee beans, 500g", category: "groceries-and-gourmet", price: 75, stock: 70, description: "Medium roast arabica beans with a smooth chocolatey finish.", query: "coffee beans" },
  { slug: "raw-forest-honey", name: "Raw forest honey, 500g", category: "groceries-and-gourmet", price: 60, tag: "New", stock: 65, description: "Unfiltered honey harvested from forest hives, nothing added.", query: "honey jar" },
  { slug: "extra-virgin-olive-oil", name: "Extra virgin olive oil, 1L", category: "groceries-and-gourmet", price: 95, stock: 50, description: "Cold-pressed extra virgin olive oil for dressings and cooking.", query: "olive oil bottle" },
  // Books and media
  { slug: "bestselling-novel-collection", name: "Bestselling novel collection", category: "books-and-media", price: 140, stock: 30, description: "A boxed collection of five bestselling paperback novels.", query: "stack of books" },
  { slug: "hardcover-journal", name: "Hardcover journal", category: "books-and-media", price: 45, tag: "New", stock: 90, description: "A5 hardcover journal with 200 lined pages and a ribbon bookmark.", query: "notebook journal" },
  { slug: "vinyl-record-classics", name: "Vinyl record classics", category: "books-and-media", price: 160, compareAt: 190, tag: "Deal", stock: 14, description: "Reissued classic album pressed on 180g vinyl.", query: "vinyl record" },
];
