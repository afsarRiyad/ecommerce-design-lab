export interface WardrobeItem {
  id: string;
  slug: string;
  label: string;
  color: string;
  price: number;
  wasPrice?: number;
  image: string;
  note: string;
}

/** Real garments that hang inside the animated wardrobe. Each one maps to a product. */
export const wardrobeItems: WardrobeItem[] = [
  {
    id: "bomber-navy",
    slug: "drift-bomber-jacket",
    label: "Drift Bomber",
    color: "Navy",
    price: 148,
    wasPrice: 180,
    image: "/images/garment-jacket.png",
    note: "Ripstop shell, ribbed collar, packs down small.",
  },
  {
    id: "tee-black",
    slug: "core-tee-black",
    label: "Core Tee",
    color: "Black",
    price: 32,
    wasPrice: 40,
    image: "/images/garment-tee.png",
    note: "240 gsm combed cotton, boxy fit.",
  },
  {
    id: "joggers",
    slug: "taper-joggers",
    label: "Taper Joggers",
    color: "Black",
    price: 68,
    image: "/images/garment-joggers.png",
    note: "Four-way stretch, zip back pocket.",
  },
  {
    id: "puffer",
    slug: "alpine-puffer-jacket",
    label: "Alpine Puffer",
    color: "Frost",
    price: 168,
    wasPrice: 198,
    image: "/images/garment-puffer.png",
    note: "700-fill down, stowable hood.",
  },
  {
    id: "bomber-rust",
    slug: "drift-bomber-jacket",
    label: "Drift Bomber",
    color: "Rust",
    price: 148,
    wasPrice: 180,
    image: "/images/garment-bomber.png",
    note: "Water-repellent finish, two zip pockets.",
  },
  {
    id: "leather",
    slug: "night-shift-leather-jacket",
    label: "Night Shift",
    color: "Onyx",
    price: 248,
    wasPrice: 290,
    image: "/images/garment-leather.png",
    note: "Full-grain leather, quilted lining.",
  },
];
