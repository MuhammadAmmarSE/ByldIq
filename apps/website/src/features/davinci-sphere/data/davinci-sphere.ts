/**
 * Davinci Sphere, Byld IQ's own product. Every line here restates what
 * https://davincisphere.com says publicly, and the screens are its own
 * (a demo store) — no client names, no figures about results.
 */
export const DAVINCI_SPHERE = {
  name: "Davinci Sphere",
  url: "https://davincisphere.com",
  path: "/work/davinci-sphere",
  summary:
    "An AI powered retail platform. Register, stock, online store, and mobile app, all on one live record.",
} as const;

export interface DavinciSphereScreen {
  id: string;
  label: string;
  description: string;
  image: string;
  alt: string;
  width: number;
  height: number;
}

export const DAVINCI_SPHERE_SCREENS: DavinciSphereScreen[] = [
  {
    id: "register",
    label: "Register",
    description: "Ring up a sale. Deals apply as you scan.",
    image: "/work/davinci-sphere/pos.webp",
    alt: "The Davinci Sphere register with three items in the cart, deal hints, and the product grid.",
    width: 1600,
    height: 1000,
  },
  {
    id: "stock",
    label: "Stock",
    description: "Every store and warehouse, counted to the unit.",
    image: "/work/davinci-sphere/inventory.webp",
    alt: "The Davinci Sphere inventory screen with stock levels, inventory value, and out of stock items.",
    width: 1600,
    height: 1000,
  },
  {
    id: "assistant",
    label: "AI assistant",
    description: "Ask in plain language. You approve every change.",
    image: "/work/davinci-sphere/assistant.webp",
    alt: "The Davinci Sphere assistant answering a sales question next to the dashboard.",
    width: 1600,
    height: 1000,
  },
  {
    id: "online-store",
    label: "Online store",
    description: "Pick a theme and preview every change live.",
    image: "/work/davinci-sphere/design.webp",
    alt: "The Davinci Sphere website design screen with theme presets and a live preview.",
    width: 1600,
    height: 1000,
  },
  {
    id: "mobile-app",
    label: "Mobile app",
    description: "Today's sales and what needs attention.",
    image: "/work/davinci-sphere/m-today.webp",
    alt: "The Davinci Sphere phone app showing today's sales, orders, and what needs attention.",
    width: 585,
    height: 1266,
  },
];

/** What the platform does, one part at a time, for its page under `/work`. */
export const DAVINCI_SPHERE_PARTS: { title: string; description: string }[] = [
  {
    title: "A register that keeps the drawer honest",
    description:
      "Scan or tap, take payment, done. Every sale updates stock at that store, and every shift ends with a cash count.",
  },
  {
    title: "Stock across stores and warehouses",
    description:
      "Each location keeps its own count, with transfers, purchase orders, and a map of the shelves.",
  },
  {
    title: "An AI assistant with limits",
    description:
      "Ask about sales, stock, or orders in everyday language. It answers from the store's own data, and people approve every change.",
  },
  {
    title: "An online store that matches the shop",
    description:
      "Owners pick a theme, set their colors, and build the homepage from ready-made sections. Same products, same stock.",
  },
  {
    title: "Quick Order from a phone",
    description:
      "Customers scan a QR code, build their order, and send it to the counter. No app to install.",
  },
  {
    title: "Roles and permissions",
    description:
      "Each person sees only what their job needs, down to hiding cost and profit from the register.",
  },
];
