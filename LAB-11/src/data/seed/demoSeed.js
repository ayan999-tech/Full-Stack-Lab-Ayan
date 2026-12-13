import { categoryImages } from "../../features/categories/categoryImages.js";

export const DEMO_USERS = [
  {
    id: "demo-customer",
    name: "Verdant Customer",
    email: "customer@example.test",
    role: "customer",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "demo-admin",
    name: "Verdant Administrator",
    email: "admin@example.test",
    role: "admin",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
];

export const DEMO_CATEGORIES = [
  ["workspace", "Workspace"],
  ["travel", "Travel"],
  ["home", "Home"],
  ["audio", "Audio"],
  ["apparel", "Apparel"],
  ["wellness", "Wellness"],
].map(([id, name]) => ({ id, name, imageUrl: categoryImages[id] }));

const image = (id, width = 700) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=84`;

export const DEMO_PRODUCTS = [
  {
    id: "studio-loop-headphones",
    name: "Studio Loop Headphones",
    categoryId: "audio",
    category: "Audio",
    price: 89,
    stock: 12,
    description: "Calm, immersive sound in a soft-touch finish.",
    imageUrl: image("photo-1505740420928-5e560c06d30e"),
    isFeatured: true,
    createdAt: "2026-12-01T10:00:00.000Z",
  },
  {
    id: "olive-daypack",
    name: "Olive Daypack",
    categoryId: "travel",
    category: "Travel",
    price: 74,
    stock: 8,
    description: "A durable everyday carry with room to breathe.",
    imageUrl: image("photo-1553062407-98eeb64c6a62"),
    isFeatured: true,
    createdAt: "2026-11-20T10:00:00.000Z",
  },
  {
    id: "morning-mug",
    name: "Morning Mug",
    categoryId: "home",
    category: "Home",
    price: 28,
    stock: 20,
    description: "Hand-finished stoneware for slower first sips.",
    imageUrl: image("photo-1514228742587-6b1558fcca3d"),
    isFeatured: false,
    createdAt: "2026-11-18T10:00:00.000Z",
  },
  {
    id: "arc-desk-lamp",
    name: "Arc Desk Lamp",
    categoryId: "workspace",
    category: "Workspace",
    price: 54,
    stock: 7,
    description: "Soft directional light for focused work.",
    imageUrl: image("photo-1507473885765-e6ed057f782c"),
    isFeatured: true,
    createdAt: "2026-12-03T10:00:00.000Z",
  },
  {
    id: "daily-overshirt",
    name: "Daily Overshirt",
    categoryId: "apparel",
    category: "Apparel",
    price: 62,
    stock: 9,
    description: "Easy layers in breathable brushed cotton.",
    imageUrl: image("photo-1521572163474-6864f9cf17ab"),
    isFeatured: false,
    createdAt: "2026-10-12T10:00:00.000Z",
  },
  {
    id: "clear-flow-bottle",
    name: "Clear Flow Bottle",
    categoryId: "wellness",
    category: "Wellness",
    price: 27,
    stock: 16,
    description: "Clean hydration with a satisfying glass weight.",
    imageUrl: image("photo-1602143407151-7111542de6e8"),
    isFeatured: false,
    createdAt: "2026-11-02T10:00:00.000Z",
  },
  {
    id: "field-notes-04",
    name: "Field Notes No. 04",
    categoryId: "workspace",
    category: "Workspace",
    price: 19,
    stock: 30,
    description: "Paper that invites the next good idea to land.",
    imageUrl: image("photo-1544816155-12df9643f363"),
    isFeatured: false,
    createdAt: "2026-11-27T10:00:00.000Z",
  },
  {
    id: "pack-smart-organizer",
    name: "Pack Smart Organizer",
    categoryId: "travel",
    category: "Travel",
    price: 39,
    stock: 14,
    description: "Small compartments for a calmer departure.",
    imageUrl: image("photo-1553531384-cc64ac80f931"),
    isFeatured: false,
    createdAt: "2026-09-16T10:00:00.000Z",
  },
];

export function createDemoSeed() {
  return {
    version: 1,
    products: DEMO_PRODUCTS.map((item) => ({ ...item })),
    categories: DEMO_CATEGORIES.map((item) => ({ ...item })),
    users: DEMO_USERS.map((item) => ({ ...item })),
    carts: {},
    orders: [],
  };
}
