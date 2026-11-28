// ─────────────────────────────────────────────────────────────
//  Sunrise Shop — product catalog (single source of truth)
//  Mirrors the `products` table seeded by database/schema.sql.
//  Used as a graceful fallback if the MySQL database is offline.
// ─────────────────────────────────────────────────────────────

export type ProductCategory = "play" | "learn" | "mealtime" | "wear";

export type Product = {
  id: number;
  slug: string;
  nameEn: string;
  nameHi: string;
  descriptionEn: string;
  descriptionHi: string;
  category: ProductCategory;
  priceInr: number; // whole rupees
  stock: number;
  image: string;
  badgeEn: string | null;
  badgeHi: string | null;
};

export const PRODUCTS: Product[] = [
  {
    id: 1, slug: "wooden-train-set",
    nameEn: "Wooden Train Set", nameHi: "लकड़ी की ट्रेन सेट",
    descriptionEn: "Chunky lacquered engines and wagons for little hands ages 2+.",
    descriptionHi: "2+ साल की छोटी हथेलियों के लिए रंगीन लकड़ी की ट्रेन और डिब्बे।",
    category: "play", priceInr: 1299, stock: 40, image: "/images/train.jpg",
    badgeEn: "Weekend Favourite", badgeHi: "वीकएंड फेवरेट",
  },
  {
    id: 2, slug: "colourful-building-blocks",
    nameEn: "Colourful Building Blocks — 150 pc", nameHi: "रंग-बिरंगे बिल्डिंग ब्लॉक्स — 150 पीस",
    descriptionEn: "A big tub of creative construction — towers, houses, zoos and more.",
    descriptionHi: "रचनात्मकता का बड़ा टब — टॉवर, घर, चिड़ियाघर और बहुत कुछ बनाएं।",
    category: "play", priceInr: 899, stock: 60, image: "/images/product-blocks.jpg",
    badgeEn: null, badgeHi: null,
  },
  {
    id: 3, slug: "little-artist-paint-set",
    nameEn: "Little Artist Paint Set", nameHi: "छोटे चित्रकार का पेंट सेट",
    descriptionEn: "Washable tempera, fat brushes and thick paper — mess encouraged.",
    descriptionHi: "धुलने लायक टेम्परा, मोटे ब्रश और मोटा पेपर — गंदगी करना मना नहीं!",
    category: "play", priceInr: 749, stock: 45, image: "/images/product-paint.jpg",
    badgeEn: null, badgeHi: null,
  },
  {
    id: 4, slug: "story-literacy-bundle",
    nameEn: "Story & Literacy Bundle", nameHi: "कहानी और Literacy बंडल",
    descriptionEn: "Picture book, apple and ABC blocks — the perfect read-aloud gift.",
    descriptionHi: "चित्र-पुस्तक, सेब और ABC ब्लॉक्स — पढ़ने की आदत का परफेक्ट तोहफा।",
    category: "learn", priceInr: 1499, stock: 25, image: "/images/blocks-apple.jpg",
    badgeEn: "Best Seller", badgeHi: "बेस्ट सेलर",
  },
  {
    id: 5, slug: "montessori-toy-collection",
    nameEn: "Montessori Toy Collection", nameHi: "मोंटेसरी टॉय संग्रह",
    descriptionEn: "Plush friends, wooden puzzles and stacking rings — open-ended play.",
    descriptionHi: "मुलायम दोस्त, लकड़ी की पहेलियां और स्टैकिंग रिंग — खेलते-खेलते सीखें।",
    category: "learn", priceInr: 599, stock: 80, image: "/images/hero-play.jpg",
    badgeEn: null, badgeHi: null,
  },
  {
    id: 6, slug: "fable-sipper-bottle",
    nameEn: "Sunrise Sipper Bottle — 350 ml", nameHi: "सनराइज़ सिपर बोतल — 350 ml",
    descriptionEn: "Leak-proof, BPA-free and dishwasher safe — in forest green.",
    descriptionHi: "लीक-प्रूफ, BPA-मुक्त और डिशवॉशर सेफ — फारेस्ट ग्रीन में।",
    category: "mealtime", priceInr: 349, stock: 120, image: "/images/product-bottle.jpg",
    badgeEn: null, badgeHi: null,
  },
  {
    id: 7, slug: "fable-trail-backpack",
    nameEn: "Sunrise Trail Backpack", nameHi: "सनराइज़ ट्रेल बैकपैक",
    descriptionEn: "Canvas, leather-trim, fits a water bottle, tiffin and one secret rock.",
    descriptionHi: "कैनवस और लेदर ट्रिम — बोतल, टिफिन और एक छुपा हुआ पत्थर, सब समा जाए।",
    category: "wear", priceInr: 1799, stock: 30, image: "/images/product-backpack.jpg",
    badgeEn: "New", badgeHi: "नया",
  },
  {
    id: 8, slug: "crayon-splasher-set",
    nameEn: "Crayon Splasher Set", nameHi: "क्रेयॉन स्प्लैशर सेट",
    descriptionEn: "Extra-fat triangular crayons in 24 happy, washable colours.",
    descriptionHi: "24 खुशमिजाज, धुलने वाले रंगों में एक्स्ट्रा-मोटे ट्राएंगुलर क्रेयॉन।",
    category: "play", priceInr: 649, stock: 55, image: "/images/hero-paint.jpg",
    badgeEn: null, badgeHi: null,
  },
];

export const PRODUCT_CATEGORIES: ProductCategory[] = ["play", "learn", "mealtime", "wear"];

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
