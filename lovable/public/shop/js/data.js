// Demo product dataset — 20 products with Unsplash imagery.
const u = (id, w=1000) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

export const CATEGORIES = [
  { slug: "audio", name: "Audio", img: u("1505740420928-5e560c06d30e", 800) },
  { slug: "wearables", name: "Wearables", img: u("1523275335684-37898b6baf30", 800) },
  { slug: "home", name: "Home", img: u("1493663284031-b7e3aefcae8e", 800) },
  { slug: "lighting", name: "Lighting", img: u("1513506003901-1e6a229e2d15", 800) },
  { slug: "desk", name: "Desk", img: u("1517336714731-489689fd1ca8", 800) },
  { slug: "kitchen", name: "Kitchen", img: u("1556909114-f6e7ad7d3136", 800) },
];

export const PRODUCTS = [
  { id: "p1",  name: "Aura Wireless Headphones", cat: "audio",     price: 349, old: 419, rating: 4.8, stock: 12, colors: ["#1f2937","#c6a26b","#efece5"], sizes: ["One Size"], img: "1505740420928-5e560c06d30e", desc: "Studio-grade over-ear headphones with adaptive ANC, hybrid drivers and 40h battery." },
  { id: "p2",  name: "Lumen Pro Earbuds",        cat: "audio",     price: 199, old: 0,   rating: 4.7, stock: 30, colors: ["#0b0b0d","#f3f0ea"], sizes: ["One Size"], img: "1606220588913-b3aacb4d2f46", desc: "Compact earbuds with spatial audio, dual mic and seamless multi-point pairing." },
  { id: "p3",  name: "Orbit Smart Watch",        cat: "wearables", price: 429, old: 489, rating: 4.6, stock: 8,  colors: ["#15161a","#c6a26b"], sizes: ["40mm","44mm"], img: "1523275335684-37898b6baf30", desc: "Titanium smart watch with always-on AMOLED, health sensors and 7-day battery." },
  { id: "p4",  name: "Field Leather Strap",      cat: "wearables", price: 89,  old: 0,   rating: 4.5, stock: 50, colors: ["#5a3a22","#1f2937"], sizes: ["S","M","L"], img: "1524805444758-089113d48a6d", desc: "Hand-stitched full-grain leather strap with quick-release pins." },
  { id: "p5",  name: "Cloud Linen Throw",        cat: "home",      price: 129, old: 159, rating: 4.9, stock: 24, colors: ["#efece5","#c6a26b","#3a3b40"], sizes: ["130×170","180×220"], img: "1493663284031-b7e3aefcae8e", desc: "Stonewashed European linen — breathable, soft, naturally textured." },
  { id: "p6",  name: "Stone Ceramic Vase",       cat: "home",      price: 79,  old: 0,   rating: 4.4, stock: 40, colors: ["#dcd6c8","#1f2937"], sizes: ["S","M","L"], img: "1493663284031-b7e3aefcae8e", desc: "Wheel-thrown stoneware vase glazed in matte porcelain stone." },
  { id: "p7",  name: "Halo Pendant Light",       cat: "lighting",  price: 289, old: 0,   rating: 4.8, stock: 9,  colors: ["#1f2937","#c6a26b"], sizes: ["Ø30","Ø45"], img: "1513506003901-1e6a229e2d15", desc: "Hand-spun brass pendant with diffused LED for warm ambient lighting." },
  { id: "p8",  name: "Field Floor Lamp",         cat: "lighting",  price: 459, old: 540, rating: 4.7, stock: 6,  colors: ["#0b0b0d","#efece5"], sizes: ["One Size"], img: "1507473885765-e6ed057f782c", desc: "Architectural floor lamp with dimmable warm-white LED head." },
  { id: "p9",  name: "Form Walnut Desk",         cat: "desk",      price: 1190,old: 0,   rating: 4.9, stock: 4,  colors: ["#5a3a22","#1f2937"], sizes: ["140cm","160cm","180cm"], img: "1517336714731-489689fd1ca8", desc: "Solid walnut desk with cable-managed steel frame. Built to last decades." },
  { id: "p10", name: "Quill Mechanical Keyboard",cat: "desk",      price: 219, old: 269, rating: 4.6, stock: 18, colors: ["#15161a","#efece5","#c6a26b"], sizes: ["TKL","Full"], img: "1587829741301-dc798b83add3", desc: "Low-profile aluminium mechanical keyboard with hot-swappable switches." },
  { id: "p11", name: "Mist Pour-Over Kettle",    cat: "kitchen",   price: 139, old: 0,   rating: 4.7, stock: 22, colors: ["#0b0b0d","#dcd6c8"], sizes: ["0.8L","1.0L"], img: "1556909114-f6e7ad7d3136", desc: "Precision goose-neck kettle with temperature control for slow brewing." },
  { id: "p12", name: "Grove Cutting Board",      cat: "kitchen",   price: 89,  old: 110, rating: 4.6, stock: 35, colors: ["#5a3a22","#3a3b40"], sizes: ["M","L","XL"], img: "1593612242086-3f1a40d68d4b", desc: "End-grain walnut chopping board with juice channel and brass feet." },
  { id: "p13", name: "Drift Sneakers",           cat: "wearables", price: 245, old: 0,   rating: 4.5, stock: 28, colors: ["#efece5","#15161a"], sizes: ["40","41","42","43","44","45"], img: "1542291026-7eec264c27ff", desc: "Italian leather sneakers on a cushioned EVA sole — quietly modern." },
  { id: "p14", name: "Stone Tumbler — Set of 2", cat: "home",      price: 69,  old: 0,   rating: 4.8, stock: 60, colors: ["#dcd6c8","#3a3b40"], sizes: ["One Size"], img: "1547592180-85f173990554", desc: "Hand-blown smoke glass tumblers for everyday rituals." },
  { id: "p15", name: "Cocoon Lounge Chair",      cat: "home",      price: 1490,old: 1690,rating: 4.9, stock: 3,  colors: ["#3a3b40","#dcd6c8"], sizes: ["Standard"], img: "1567538096630-e0c55bd6374c", desc: "Sculpted lounge chair upholstered in bouclé wool, on solid oak base." },
  { id: "p16", name: "Atlas Travel Backpack",    cat: "wearables", price: 229, old: 0,   rating: 4.7, stock: 26, colors: ["#15161a","#5a3a22"], sizes: ["20L","30L"], img: "1553062407-98eeb64c6a62", desc: "Weather-sealed 28L pack in recycled ripstop with internal laptop sleeve." },
  { id: "p17", name: "Solar Desk Lamp",          cat: "lighting",  price: 169, old: 199, rating: 4.4, stock: 16, colors: ["#efece5","#15161a"], sizes: ["One Size"], img: "1513506003901-1e6a229e2d15", desc: "Articulating desk lamp with stepless dimming and USB-C passthrough." },
  { id: "p18", name: "Camp Cast Iron Pan",       cat: "kitchen",   price: 119, old: 0,   rating: 4.8, stock: 18, colors: ["#15161a"], sizes: ["10\"","12\""], img: "1556909114-f6e7ad7d3136", desc: "Pre-seasoned cast iron pan — the only pan you'll need this decade." },
  { id: "p19", name: "Form Bookshelf",           cat: "desk",      price: 689, old: 0,   rating: 4.7, stock: 5,  colors: ["#5a3a22","#dcd6c8"], sizes: ["120cm","180cm"], img: "1493663284031-b7e3aefcae8e", desc: "Modular oak bookshelf with steel reinforcements — expand as you grow." },
  { id: "p20", name: "Slate Wool Throw",         cat: "home",      price: 159, old: 0,   rating: 4.6, stock: 33, colors: ["#3a3b40","#c6a26b","#efece5"], sizes: ["140×200"], img: "1505693416388-ac5ce068fe85", desc: "Heavyweight merino throw woven in Portugal — for cold mornings." },
];

export const imgUrl = (id, w=900) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

export const PROMOS = [
  { code: "WELCOME10", off: 0.10, label: "10% off your first order" },
  { code: "LUMEN20",   off: 0.20, label: "20% off limited time" },
];
