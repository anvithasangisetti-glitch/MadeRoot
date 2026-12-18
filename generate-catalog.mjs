import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const NOW = '2026-12-01T09:00:00.000Z';

// Deterministic UUIDv5-like stable UUID generator from a string key
function stableUuid(seedStr) {
  let h1 = 0xdeadbeef ^ seedStr.length;
  let h2 = 0x41c6ce57 ^ seedStr.length;
  let h3 = 0x9e3779b9 ^ seedStr.length;
  let h4 = 0x85ebca6b ^ seedStr.length;
  for (let i = 0; i < seedStr.length; i++) {
    const ch = seedStr.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
    h3 = Math.imul(h3 ^ ch, 2246822519);
    h4 = Math.imul(h4 ^ ch, 3266489917);
  }
  const hex = (n) => (n >>> 0).toString(16).padStart(8, '0');
  const raw = `${hex(h1)}${hex(h2)}${hex(h3)}${hex(h4)}`;
  return `${raw.slice(0, 8)}-${raw.slice(8, 12)}-4${raw.slice(13, 16)}-8${raw.slice(17, 20)}-${raw.slice(20, 32)}`;
}

function slugify(str) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function sqlEsc(str) {
  return String(str ?? '').replace(/'/g, "''");
}

function sqlArr(arr) {
  if (!arr || arr.length === 0) return "'{}'::text[]";
  return `ARRAY[${arr.map((s) => `'${sqlEsc(s)}'`).join(', ')}]::text[]`;
}

// ============================================================================
// 1. 15 CURATED CRAFT CATEGORIES
// ============================================================================
const CATEGORIES = [
  {
    id: 'cat-pottery',
    name: 'Pottery and Ceramics',
    slug: 'pottery-and-ceramics',
    description: 'Wheel-thrown stoneware, hand-coiled terracotta, and mineral-glazed clay vessels.',
    imageUrl: '/images/product-ceramic-vase.jpg',
    shape: 'pottery',
  },
  {
    id: 'cat-textiles',
    name: 'Handloom Textiles and Woven Fabrics',
    slug: 'handloom-textiles-and-woven-fabrics',
    description: 'Pit-loom cotton, natural indigo dyeing, ikat weaves, and unbleached yardage.',
    imageUrl: '/images/product-handwoven-textile.jpg',
    shape: 'textile',
  },
  {
    id: 'cat-clothing',
    name: 'Clothing and Wearable Crafts',
    slug: 'clothing-and-wearable-crafts',
    description: 'Hand-spun stoles, natural-dyed wraps, block-printed kurtas, and woven shawls.',
    imageUrl: '/images/catalog/prod-009.svg',
    shape: 'wearable',
  },
  {
    id: 'cat-jewellery',
    name: 'Jewellery and Accessories',
    slug: 'jewellery-and-accessories',
    description: 'Hammered brass, terracotta beads, and small-batch handmade adornments.',
    imageUrl: '/images/product-jewellery.svg',
    shape: 'jewellery',
  },
  {
    id: 'cat-woodcraft',
    name: 'Woodwork and Wood Carving',
    slug: 'woodwork-and-wood-carving',
    description: 'Carved reclaimed teak bowls, turned timber trays, and hand-joinery boxes.',
    imageUrl: '/images/product-wooden-bowl.jpg',
    shape: 'wood',
  },
  {
    id: 'cat-paintings',
    name: 'Paintings and Folk Art',
    slug: 'paintings-and-folk-art',
    description: 'Natural mineral pigment studies, scroll paintings, and hand-painted rag-paper art.',
    imageUrl: '/images/product-painting.svg',
    shape: 'painting',
  },
  {
    id: 'cat-decor',
    name: 'Home Decor and Furnishings',
    slug: 'home-decor-and-furnishings',
    description: 'Block-printed cushion covers, woven runners, wall hangings, and ambient pieces.',
    imageUrl: '/images/product-home-decor.svg',
    shape: 'decor',
  },
  {
    id: 'cat-baskets',
    name: 'Baskets and Natural-Fibre Crafts',
    slug: 'baskets-and-natural-fibre-crafts',
    description: 'Handwoven river-cane baskets, bamboo organisers, and sabai grass storage.',
    imageUrl: '/images/product-woven-basket.jpg',
    shape: 'basket',
  },
  {
    id: 'cat-metalwork',
    name: 'Metalwork and Traditional Metal Crafts',
    slug: 'metalwork-and-traditional-metal-crafts',
    description: 'Lost-wax bell-metal casting, hammered brass lamps, and forged copper utilityware.',
    imageUrl: '/images/product-metalwork.jpg',
    shape: 'metal',
  },
  {
    id: 'cat-stonework',
    name: 'Stonework and Sculpture',
    slug: 'stonework-and-sculpture',
    description: 'Hand-chiselled soapstone mortars, sandstone relief tiles, and carved garden lamps.',
    imageUrl: '/images/catalog/prod-037.svg',
    shape: 'stone',
  },
  {
    id: 'cat-leather',
    name: 'Leather and Traditional Utility Crafts',
    slug: 'leather-and-traditional-utility-crafts',
    description: 'Vegetable-tanned leather satchels, stitched folios, and hand-tooled utility pouches.',
    imageUrl: '/images/catalog/prod-041.svg',
    shape: 'leather',
  },
  {
    id: 'cat-paper',
    name: 'Paper, Stationery and Handmade Books',
    slug: 'paper-stationery-and-handmade-books',
    description: 'Cotton-rag deckle-edge journals, botanical greeting cards, and stitched sketchbooks.',
    imageUrl: '/images/catalog/prod-045.svg',
    shape: 'paper',
  },
  {
    id: 'cat-toys',
    name: 'Toys, Dolls and Figurines',
    slug: 'toys-dolls-and-figurines',
    description: 'Turned wooden lacquerware toys, softwood folk figurines, and cloth storytelling dolls.',
    imageUrl: '/images/catalog/prod-049.svg',
    shape: 'toy',
  },
  {
    id: 'cat-embroidery',
    name: 'Embroidery, Needlework and Surface Decoration',
    slug: 'embroidery-needlework-and-surface-decoration',
    description: 'Hand-stitched kantha throws, mirror-work pouches, and sujani table textiles.',
    imageUrl: '/images/catalog/prod-053.svg',
    shape: 'embroidery',
  },
  {
    id: 'cat-gifts',
    name: 'Sustainable Handmade Gifts',
    slug: 'sustainable-handmade-gifts',
    description: 'Curated small-batch craft keepsakes, natural desk sets, and thoughtful gift bundles.',
    imageUrl: '/images/catalog/prod-057.svg',
    shape: 'gift',
  },
];

// ============================================================================
// 2. REGIONAL CRAFT CONTEXTS & COLOUR PALETTES
// ============================================================================
const PALETTES = [
  ['#BC7657', '#29483A', '#D8C5A5'],
  ['#29483A', '#8C5E3C', '#EAE0CE'],
  ['#3B526B', '#BC7657', '#F7F3EB'],
  ['#7D5A22', '#29483A', '#D8C5A5'],
  ['#8F4332', '#5A4634', '#EAE0CE'],
  ['#4A614D', '#B0843B', '#F7F3EB'],
  ['#6D4C3D', '#2F4858', '#D8C5A5'],
  ['#9F5E42', '#3A614F', '#EAE0CE'],
];

const REGIONS = [
  { city: 'Bhuj, Gujarat', tradition: 'Kutch earthen pottery, Ajrakh block-resist dyeing, and desert mirror-work embroidery.' },
  { city: 'Jaipur, Rajasthan', tradition: 'Quartz-based single-fired Jaipur Blue Pottery and Sanganeri woodblock prints.' },
  { city: 'Sanganer, Rajasthan', tradition: 'Kagzi tree-free cotton-rag papermaking and carved teak woodblock stamping.' },
  { city: 'Pochampally, Telangana', tradition: 'Geometric warp-and-weft resist-dyed Ikat handloom weaving.' },
  { city: 'Channapatna, Karnataka', tradition: 'Ivory-wood lathe turning finished with natural vegetable-dye lacquer.' },
  { city: 'Kondapalli, Andhra Pradesh', tradition: 'Lightweight Tella Poniki softwood carving painted with natural mineral and vegetable hues.' },
  { city: 'Kondagaon, Chhattisgarh', tradition: 'Bastar Dhokra lost-wax brass casting using palm-rolled beeswax threads over clay cores.' },
  { city: 'Sambalpur, Odisha', tradition: 'Baandha yarn-resist handloom weaving inspired by river, conch, and botanical motifs.' },
  { city: 'Madhubani, Bihar', tradition: 'Freehand Mithila mineral-pigment and natural ink brushwork on handmade paper.' },
  { city: 'Shantiniketan, West Bengal', tradition: 'Hand-stitched kantha running-stitch layering and vegetable-tanned leather embossing.' },
  { city: 'Bidar, Karnataka', tradition: 'Dark zinc-copper alloy metalwork inlaid with fine silver and brass wire.' },
  { city: 'Saharanpur, Uttar Pradesh', tradition: 'Seasoned shisham and teak wood carving with traditional floral lattice joinery.' },
  { city: 'Moradabad, Uttar Pradesh', tradition: 'Hand-hammered and chased brass tableware and courtyard lanterns.' },
  { city: 'Alleppey, Kerala', tradition: 'Braided coir, river reed, and screw-pine basketry woven for humid coastal homes.' },
  { city: 'Wayanad, Kerala', tradition: 'Split-bamboo harvesting and double-lashed natural cane utility weaving.' },
  { city: 'Kullu, Himachal Pradesh', tradition: 'Hand-loomed wool and cotton wraps patterned with crisp Himalayan geometric borders.' },
  { city: 'Raghurajpur, Odisha', tradition: 'Pattachitra natural-stone pigment painting and palm-leaf etching.' },
  { city: 'Kolhapur, Maharashtra', tradition: 'Bag-tanned leather stitching and hand-waxed utility strap making.' },
];

// ============================================================================
// 3. 54 ARTISAN DEFINITIONS (4 flagged as original core accounts, 50 new)
// ============================================================================
const STUDIO_NAMES = [
  ['Meera Kumhar — Terracotta & Stoneware Studio', 'Wheel-Thrown Terracotta & Stoneware', 'cat-pottery', 'user-artisan-1'],
  ['Raghavendra Handloom Workshop', 'Natural-Dyed Handloom & Block Print Textiles', 'cat-textiles', 'user-artisan-2'],
  ['Devika & Sohan Timbercraft', 'Hand-Carved Woodcraft & Cane Basketry', 'cat-woodcraft', 'user-artisan-3'],
  ['Karthik Bell-Metal & Pigment Guild', 'Lost-Wax Metalwork, Jewellery & Mineral Art', 'cat-metalwork', 'user-artisan-4'],
  ['Tarun Clay & Ash Kiln', 'Ash-Glazed Stoneware Tableware', 'cat-pottery'],
  ['Nandini Quartz & Cobalt Studio', 'Quartz Blue-Glaze Ceramic Vessels', 'cat-pottery'],
  ['Harish & Sons River Pottery', 'Burnished Red Earthenware', 'cat-pottery'],
  ['Savitri Hand-Coil Studio', 'Slow-Coiled Planters & Amphorae', 'cat-pottery'],
  ['Vasu Pit-Loom Collective', 'Unbleached Khadi & Indigo Yardage', 'cat-textiles'],
  ['Leela Baandha Weavers', 'Resist-Dyed Cotton & Tussar Weaves', 'cat-textiles'],
  ['Irfan Woodblock & Vat Studio', 'Madder & Indigo Block-Printed Yardage', 'cat-textiles'],
  ['Chitra Warp & Weft Guild', 'Extra-Weft Jamdani Cotton Fabrics', 'cat-textiles'],
  ['Anjali Natural-Dye Apparel', 'Handloom Cotton Tunics & Wraps', 'cat-clothing'],
  ['Kullu Loom Heritage Studio', 'Woven Wool-Cotton Shawls & Stoles', 'cat-clothing'],
  ['Bina Handspun Garments', 'Natural-Dyed Everyday Jackets & Scarves', 'cat-clothing'],
  ['Rituja Botanical Dye House', 'Eucalyptus & Indigo Printed Wraps', 'cat-clothing'],
  ['Zoya Hammered Brass Studio', 'Cold-Forged Brass & Terracotta Jewellery', 'cat-jewellery'],
  ['Pranav Silver & Wire Guild', 'Hand-Twisted Wire & Bead Adornments', 'cat-jewellery'],
  ['Mina Lac & Clay Ornaments', 'Kiln-Fired Clay & Brass Earrings', 'cat-jewellery'],
  ['Sagarika Shell & Thread Craft', 'Hand-Knotted Cord & Metal Neckpieces', 'cat-jewellery'],
  ['Arjun Shisham Joinery', 'Carved Hardwood Trays & Spice Boxes', 'cat-woodcraft'],
  ['Keshav Lathe & Wax Workshop', 'Turned Acacia & Neem Kitchenware', 'cat-woodcraft'],
  ['Ramesh Reclaimed Timber Guild', 'Salvaged Teak Serving Boards & Bowls', 'cat-woodcraft'],
  ['Pallavi Carved Relief Studio', 'Hand-Gouged Wooden Wall Panels', 'cat-woodcraft'],
  ['Suman Mineral Brush Studio', 'Natural Ochre & Indigo Folk Paintings', 'cat-paintings'],
  ['Gopal Palm & Cotton Scroll', 'Archival Cotton-Rag Narrative Art', 'cat-paintings'],
  ['Ragini Botanical Ink Studio', 'Freehand Line & Earth Pigment Studies', 'cat-paintings'],
  ['Deepak Terracotta Relief Art', 'Hand-Painted Clay & Paper Wall Pieces', 'cat-paintings'],
  ['Ira Woven Living Studio', 'Hand-Block Cushion Covers & Table Linen', 'cat-decor'],
  ['Nikhil Brass & Linen Accents', 'Artisanal Candle Holders & Linen Runners', 'cat-decor'],
  ['Tanvi Macrame & Loom Decor', 'Hand-Knotted Wall Hangings & Throws', 'cat-decor'],
  ['Farhan Stoneware Lamp Studio', 'Pierced Clay Lanterns & Diffusers', 'cat-decor'],
  ['Kaveri River-Reed Weavers', 'Braided Cane & Bamboo Storage Baskets', 'cat-baskets'],
  ['Manoj Sabai Grass Collective', 'Coiled Wild Grass & Cotton-Trimmed Bowls', 'cat-baskets'],
  ['Lakshmi Coir & Bamboo Studio', 'Coastal Woven Hampers & Bread Trays', 'cat-baskets'],
  ['Bimal Split-Cane Workshop', 'Double-Rim Picnic & Pantry Baskets', 'cat-baskets'],
  ['Mahesh Lost-Wax Casting', 'Traditional Bell-Metal Lamps & Figurines', 'cat-metalwork'],
  ['Salim Chased Brass Guild', 'Hand-Hammered Brass Urlis & Vessels', 'cat-metalwork'],
  ['Kavita Forged Copper Studio', 'Tin-Lined Copper Pitchers & Cups', 'cat-metalwork'],
  ['Rohan Inlay & Alloy Studio', 'Engraved Dark-Alloy & Wire Boxes', 'cat-metalwork'],
  ['Suresh Soapstone Carvers', 'Hand-Turned Stoneware Mortars & Bowls', 'cat-stonework'],
  ['Meenakshi Sandstone Studio', 'Chiselled Garden Tea-Light Holders', 'cat-stonework'],
  ['Balaji Granite & Slate Craft', 'Hand-Dressed Serving Platters & Coasters', 'cat-stonework'],
  ['Gaurav Vegetable-Tan Studio', 'Hand-Stitched Leather Satchels & Sleeves', 'cat-leather'],
  ['Imran Saddle-Stitch Guild', 'Waxed-Thread Folios & Travel Pouches', 'cat-leather'],
  ['Rekha Tooled Utility Craft', 'Natural-Tanned Bookmark & Card Cases', 'cat-leather'],
  ['Kagzi Cotton-Rag Mill', 'Tree-Free Deckle-Edge Paper & Journals', 'cat-paper'],
  ['Asha Marbled Paper Bindery', 'Hand-Sewn Coptic Sketchbooks & Cards', 'cat-paper'],
  ['Nitin Pressed-Flora Stationery', 'Botanical Inlay Handmade Paper Sets', 'cat-paper'],
  ['Raju Wood-Turned Toymakers', 'Natural Lacquer Wooden Spinning Toys', 'cat-toys'],
  ['Lata Softwood Doll Studio', 'Hand-Painted Rural Storytelling Figurines', 'cat-toys'],
  ['Shabana Kantha Stitch Guild', 'Layered Running-Stitch Cotton Throws', 'cat-embroidery'],
  ['Parvati Mirror & Thread Studio', 'Hand-Embroidered Cushion & Clutch Sets', 'cat-embroidery'],
  ['Vrinda Earth-Gift Collective', 'Zero-Plastic Curated Craft Gift Boxes', 'cat-gifts'],
];

// ============================================================================
// 4. PER-CATEGORY DISTINCT PRODUCT TEMPLATES (4 unique items per studio!)
// ============================================================================
const CATEGORY_ITEMS = {
  'cat-pottery': [
    { noun: 'Amphora Vase', shape: 'vase', basePrice: 2250, dims: '24 cm × 14 cm', weight: '950 g', materials: ['Terracotta clay', 'Stoneware grog', 'Wood-ash glaze'], tech: 'Kick-wheel throwing and stone burnishing', tags: ['decor', 'ceramic', 'contemporary'], care: 'Wipe with damp cloth; avoid dishwasher.' },
    { noun: 'Speckled Pour-Over Coffee Mug', shape: 'mug', basePrice: 480, dims: '9.5 cm × 8.5 cm', weight: '310 g', materials: ['Speckled stoneware clay', 'Food-safe mineral glaze'], tech: 'Wheel throwing and high-fire reduction', tags: ['everyday', 'tableware', 'gift'], care: 'Hand wash gently with mild soap.' },
    { noun: 'Fluted Terracotta Planter Bowl', shape: 'planter', basePrice: 1150, dims: '16 cm × 19 cm', weight: '1.1 kg', materials: ['Porous red terracotta', 'River sand temper'], tech: 'Hand-coiling and carved fluting', tags: ['home', 'garden', 'contemporary'], care: 'Rinse with clean water; includes drainage hole.' },
    { noun: 'Ash-Glazed Serving Platter', shape: 'bowl', basePrice: 1680, dims: '28 cm diameter × 4 cm', weight: '890 g', materials: ['Buff stoneware clay', 'Wood-ash glaze'], tech: 'Slab-draping and rim trimming', tags: ['tableware', 'everyday', 'gift'], care: 'Hand wash and dry upright.' },
    { noun: 'Pebble-Burnished Water Carafe', shape: 'vase', basePrice: 1850, dims: '26 cm × 12 cm', weight: '920 g', materials: ['Fine terracotta clay', 'Agate-burnished slip'], tech: 'Wheel throwing and dry pebble burnishing', tags: ['everyday', 'tableware', 'utility'], care: 'Clean with water and soft brush only.' },
  ],
  'cat-textiles': [
    { noun: 'Pit-Loom Indigo Cotton Stole', shape: 'textile', basePrice: 2950, dims: '210 cm × 65 cm', weight: '190 g', materials: ['Hand-spun organic cotton', 'Fermented indigo dye'], tech: 'Pit-loom weaving and natural vat dyeing', tags: ['textile', 'indigo', 'gift'], care: 'Cold hand wash separately; dry in shade.' },
    { noun: 'Ikat Geometric Table Runner', shape: 'runner', basePrice: 1450, dims: '180 cm × 36 cm', weight: '260 g', materials: ['Combed handloom cotton', 'Botanical dyes'], tech: 'Warp-resist ikat tying and handloom weaving', tags: ['everyday', 'tableware', 'gift'], care: 'Gentle cold wash with mild detergent.' },
    { noun: 'Unbleached Khadi Fabric Length (2.5m)', shape: 'textile', basePrice: 1890, dims: '250 cm × 112 cm', weight: '380 g', materials: ['Hand-spun desi cotton'], tech: 'Charkha spinning and wooden frame-loom weaving', tags: ['everyday', 'contemporary'], care: 'Soak gently in cold water before tailoring.' },
    { noun: 'Madder-Dyed Block-Print Yardage', shape: 'textile', basePrice: 2150, dims: '250 cm × 110 cm', weight: '340 g', materials: ['Unbleached cotton', 'Madder root pigment'], tech: 'Carved teak woodblock hand-stamping', tags: ['traditional', 'gift'], care: 'Cold hand wash; press on reverse.' },
  ],
  'cat-clothing': [
    { noun: 'Botanical-Dyed Handloom Wrap', shape: 'wearable', basePrice: 2450, dims: '205 cm × 70 cm', weight: '210 g', materials: ['Handloom cotton-linen', 'Pomegranate rind dye'], tech: 'Botanical bundle dyeing and hand-hemming', tags: ['gift', 'contemporary'], care: 'Cold hand wash in shade.' },
    { noun: 'Kullu Border Woven Wool-Cotton Shawl', shape: 'wearable', basePrice: 3650, dims: '215 cm × 95 cm', weight: '360 g', materials: ['Local sheep wool', 'Cotton warp'], tech: 'Extra-weft geometric border handloom weaving', tags: ['traditional', 'gift'], care: 'Air dry; gentle wool wash only.' },
    { noun: 'Natural Indigo Hand-Spun Tunic', shape: 'wearable', basePrice: 2850, dims: 'Medium / Relaxed Fit', weight: '290 g', materials: ['Hand-spun khadi cotton', 'Coconut-shell buttons'], tech: 'Handloom weaving and French-seam tailoring', tags: ['everyday', 'contemporary'], care: 'Cold wash separately for first three washes.' },
    { noun: 'Hand-Block Printed Cotton Scarf', shape: 'wearable', basePrice: 490, dims: '175 cm × 45 cm', weight: '110 g', materials: ['Mulmul cotton', 'Iron-jaggery black dye'], tech: 'Hand-carved block printing', tags: ['everyday', 'gift'], care: 'Gentle cold rinse; dry flat.' },
  ],
  'cat-jewellery': [
    { noun: 'Hammered Brass & Terracotta Pendant Set', shape: 'jewellery', basePrice: 1350, dims: '4.5 cm pendant; 4 cm drop', weight: '48 g', materials: ['Recycled hammered brass', 'Kiln-baked clay', 'Waxed cord'], tech: 'Cold-forged brass hammering and bead firing', tags: ['gift', 'contemporary'], care: 'Store dry in cotton pouch away from moisture.' },
    { noun: 'Twisted Brass Cuff Bracelet', shape: 'jewellery', basePrice: 780, dims: 'Adjustable 6.2 cm inner width', weight: '36 g', materials: ['Hand-drawn brass wire'], tech: 'Wire twisting and anvil planishing', tags: ['everyday', 'gift'], care: 'Buff with dry soft cloth.' },
    { noun: 'Kiln-Glazed Clay Bead Studs', shape: 'jewellery', basePrice: 390, dims: '1.8 cm diameter', weight: '14 g', materials: ['Stoneware clay', 'Hypoallergenic brass posts'], tech: 'Miniature bead sculpting and kiln glazing', tags: ['everyday', 'gift'], care: 'Keep dry; avoid perfume spray.' },
    { noun: 'Hand-Knotted Indigo Cord Necklace', shape: 'jewellery', basePrice: 640, dims: '46 cm adjustable drop', weight: '32 g', materials: ['Indigo-dyed cotton cord', 'Cast brass spacer beads'], tech: 'Macrame knotting and sand-cast bead threading', tags: ['contemporary', 'gift'], care: 'Spot clean cord gently.' },
  ],
  'cat-woodcraft': [
    { noun: 'Hand-Carved Reclaimed Teak Bowl', shape: 'woodbowl', basePrice: 2890, dims: '28 cm × 9 cm', weight: '850 g', materials: ['Reclaimed seasoned teak', 'Beeswax oil finish'], tech: 'Hand gouge hollowing and beeswax buffing', tags: ['tableware', 'contemporary'], care: 'Hand wash quickly; oil occasionally.' },
    { noun: 'Carved Shisham Spice & Tea Box', shape: 'woodbox', basePrice: 1750, dims: '20 cm × 14 cm × 7 cm', weight: '620 g', materials: ['Seasoned shisham wood', 'Brass clasp'], tech: 'Dovetail joinery and floral relief carving', tags: ['everyday', 'utility', 'gift'], care: 'Dust with dry cloth; keep away from heat.' },
    { noun: 'Turned Neem Wood Salad Spoons (Pair)', shape: 'woodspoon', basePrice: 460, dims: '29 cm length', weight: '130 g', materials: ['Neem wood', 'Cold-pressed coconut oil'], tech: 'Hand carving and natural oil seasoning', tags: ['everyday', 'tableware', 'utility'], care: 'Wipe dry after washing; never soak.' },
    { noun: 'Hand-Joinery Valet & Tea Tray', shape: 'woodtray', basePrice: 1580, dims: '36 cm × 24 cm × 4 cm', weight: '740 g', materials: ['Seasoned acacia timber', 'Plant wax'], tech: 'Mortise-and-tenon corner joinery', tags: ['everyday', 'tableware'], care: 'Wipe with lightly damp cloth.' },
  ],
  'cat-paintings': [
    { noun: 'Mineral Pigment Botanical Folk Study', shape: 'painting', basePrice: 3950, dims: '38 cm × 40 cm (framed)', weight: '1.1 kg', materials: ['Cotton rag paper', 'Stone-ground mineral pigments', 'Teak frame'], tech: 'Freehand natural pigment brushwork', tags: ['contemporary', 'gift'], care: 'Hang away from direct afternoon sunlight.' },
    { noun: 'Mithila Ink Village Motif Postcard Trio', shape: 'painting', basePrice: 450, dims: '15 cm × 10.5 cm each', weight: '65 g', materials: ['Handmade cotton paper', 'Lampblack & ochre ink'], tech: 'Bamboo-nib line drawing', tags: ['gift', 'stationery'], care: 'Keep flat in dry sleeve until framed.' },
    { noun: 'Pattachitra Folklore Scroll Panel', shape: 'painting', basePrice: 4800, dims: '52 cm × 34 cm', weight: '420 g', materials: ['Tamarind-primed cotton cloth', 'Mineral colours'], tech: 'Layered cloth priming and fine brush detailing', tags: ['traditional'], care: 'Frame behind UV-filtering glass.' },
    { noun: 'Ochre & Indigo Forest Study Print', shape: 'painting', basePrice: 1650, dims: '30 cm × 30 cm', weight: '220 g', materials: ['300 gsm cotton rag paper', 'Earth pigments'], tech: 'Hand-painted mineral wash', tags: ['contemporary', 'decor'], care: 'Handle by edges; frame dry.' },
  ],
  'cat-decor': [
    { noun: 'Block-Printed Botanical Cushion Cover', shape: 'cushion', basePrice: 1180, dims: '45 cm × 45 cm', weight: '240 g', materials: ['Unbleached slub cotton', 'Madder & iron pigments'], tech: 'Teak woodblock stamping and coconut buttons', tags: ['everyday', 'contemporary'], care: 'Cold hand wash inside out.' },
    { noun: 'Pierced Stoneware Tea-Light Lantern', shape: 'lantern', basePrice: 1320, dims: '17 cm × 12 cm', weight: '640 g', materials: ['Terracotta & stoneware clay'], tech: 'Wheel throwing and hand-pierced latticework', tags: ['gift', 'contemporary'], care: 'Dust gently; use with standard tea light.' },
    { noun: 'Hand-Knotted Cotton Wall Hanging', shape: 'decor', basePrice: 1850, dims: '65 cm × 42 cm', weight: '510 g', materials: ['Unbleached braided cotton cord', 'Seasoned driftwood rod'], tech: 'Freehand macrame knotting', tags: ['contemporary'], care: 'Shake gently or spot clean.' },
    { noun: 'Handloom Slub Linen Placemat Set (2 pcs)', shape: 'runner', basePrice: 890, dims: '45 cm × 32 cm each', weight: '210 g', materials: ['Handloom cotton-linen blend'], tech: 'Shuttle-loom weaving with fringed edge', tags: ['everyday', 'tableware'], care: 'Gentle cold wash; air dry.' },
  ],
  'cat-baskets': [
    { noun: 'Herringbone River-Cane Storage Basket', shape: 'basket', basePrice: 1650, dims: '32 cm × 18 cm', weight: '420 g', materials: ['Cured river cane', 'Seasoned bamboo splits'], tech: 'Split-cane herringbone plaiting', tags: ['everyday', 'utility'], care: 'Brush dry; keep in ventilated space.' },
    { noun: 'Coiled Sabai Grass Desk Catchall', shape: 'basket', basePrice: 440, dims: '18 cm diameter × 6 cm', weight: '180 g', materials: ['Sun-dried sabai grass', 'Dyed cotton binding'], tech: 'Coiled grass stitching', tags: ['everyday', 'utility', 'gift'], care: 'Wipe with dry cloth.' },
    { noun: 'Braided Coastal Reed Bread Tray', shape: 'basket', basePrice: 790, dims: '26 cm × 19 cm × 7 cm', weight: '260 g', materials: ['Natural screw-pine leaf', 'Cotton thread'], tech: 'Hand-braiding and rim binding', tags: ['tableware', 'everyday'], care: 'Shake crumbs; keep dry.' },
    { noun: 'Lidded Bamboo Laundry & Throw Hamper', shape: 'basket', basePrice: 3250, dims: '42 cm × 36 cm', weight: '1.35 kg', materials: ['Split hill bamboo', 'Cane rim'], tech: 'Double-lashed twill weaving', tags: ['utility', 'contemporary'], care: 'Keep away from standing water.' },
  ],
  'cat-metalwork': [
    { noun: 'Lost-Wax Bell-Metal Lantern & Vessel', shape: 'metal', basePrice: 4400, dims: '22 cm × 13 cm', weight: '1.35 kg', materials: ['Recycled brass & bell-metal', 'Clay core'], tech: 'Cire perdue lost-wax casting', tags: ['traditional', 'gift'], care: 'Dust dry; polish gently with tamarind paste.' },
    { noun: 'Hand-Hammered Brass Diya Pair', shape: 'metal', basePrice: 495, dims: '8 cm × 4 cm each', weight: '190 g', materials: ['Solid sheet brass'], tech: 'Sheet raising and planishing hammerwork', tags: ['traditional', 'gift'], care: 'Wipe oil residue with warm water and dry.' },
    { noun: 'Tin-Lined Forged Copper Water Tumbler', shape: 'mug', basePrice: 820, dims: '10.5 cm × 7.5 cm', weight: '220 g', materials: ['Pure copper sheet', 'Food-safe kalai tin lining'], tech: 'Hand raising and traditional tinning', tags: ['everyday', 'tableware', 'utility'], care: 'Clean outside with lemon-salt; soft sponge inside.' },
    { noun: 'Chased Brass Urli Tabletop Bowl', shape: 'bowl', basePrice: 3450, dims: '27 cm diameter × 9 cm', weight: '1.6 kg', materials: ['Heavy-gauge brass'], tech: 'Sand casting and hand chasing', tags: ['traditional', 'gift'], care: 'Empty standing water after display and dry.' },
  ],
  'cat-stonework': [
    { noun: 'Hand-Turned Soapstone Mortar & Pestle', shape: 'stone', basePrice: 1290, dims: '13 cm × 10 cm', weight: '1.45 kg', materials: ['Natural grey soapstone'], tech: 'Hand turning and interior honing', tags: ['everyday', 'tableware', 'utility'], care: 'Season with raw rice grinding before spice use.' },
    { noun: 'Chiselled Sandstone Lotus Tea-Light Base', shape: 'stone', basePrice: 680, dims: '12 cm × 12 cm × 5 cm', weight: '720 g', materials: ['Warm beige sandstone'], tech: 'Fine chisel relief carving', tags: ['gift', 'traditional'], care: 'Brush clean with dry soft bristle.' },
    { noun: 'Hand-Dressed Slate Cheese & Snack Board', shape: 'stone', basePrice: 1120, dims: '30 cm × 18 cm', weight: '1.15 kg', materials: ['Natural split slate', 'Beeswax edge seal'], tech: 'Hand splitting and bevel dressing', tags: ['tableware', 'contemporary'], care: 'Hand wash with mild soap and wipe dry.' },
    { noun: 'Carved Soapstone Incense & Ash Dish', shape: 'stone', basePrice: 430, dims: '11 cm × 11 cm', weight: '340 g', materials: ['Polished soapstone'], tech: 'Chisel hollowing and water sanding', tags: ['everyday', 'gift'], care: 'Rinse ash cleanly with water.' },
  ],
  'cat-leather': [
    { noun: 'Vegetable-Tanned Saddle-Stitched Satchel', shape: 'leather', basePrice: 4650, dims: '34 cm × 26 cm × 9 cm', weight: '840 g', materials: ['Vegetable-tanned leather', 'Waxed linen thread', 'Solid brass buckle'], tech: 'Hand saddle-stitching and edge burnishing', tags: ['everyday', 'contemporary'], care: 'Condition semi-annually with natural beeswax balm.' },
    { noun: 'Hand-Tooled Leather Bookmark & Card Sleeve', shape: 'leather', basePrice: 420, dims: '11 cm × 7.5 cm', weight: '55 g', materials: ['Full-grain vegetable leather', 'Waxed thread'], tech: 'Hand beveling and twin-needle stitching', tags: ['everyday', 'gift', 'stationery'], care: 'Keep away from prolonged rain.' },
    { noun: 'Shantiniketan Embossed Travel Pouch', shape: 'leather', basePrice: 1380, dims: '22 cm × 14 cm', weight: '210 g', materials: ['Vegetable-tanned goat leather', 'Cotton lining'], tech: 'Hand-embossed motif tooling and dyeing', tags: ['gift', 'utility'], care: 'Store in breathable cloth bag.' },
    { noun: 'Folded Leather Spectacle & Pen Case', shape: 'leather', basePrice: 890, dims: '17 cm × 8 cm', weight: '110 g', materials: ['Vegetable-tanned hide', 'Brass snap'], tech: 'Hand cutting and burnished edges', tags: ['everyday', 'utility'], care: 'Wipe with dry cloth.' },
  ],
  'cat-paper': [
    { noun: 'Coptic-Bound Cotton-Rag Sketchbook', shape: 'paper', basePrice: 690, dims: '21 cm × 15 cm (80 pages)', weight: '340 g', materials: ['Tree-free cotton rag paper', 'Linen thread', 'Indigo cloth board'], tech: 'Vat sheet forming and exposed Coptic spine stitching', tags: ['everyday', 'stationery', 'gift'], care: 'Store flat in dry place.' },
    { noun: 'Pressed-Botanical Handmade Card Set (6 pcs)', shape: 'paper', basePrice: 360, dims: '14 cm × 10 cm', weight: '120 g', materials: ['Recycled cotton pulp', 'Dried wildflower petals'], tech: 'Deckle-edge sheet couching and sun-drying', tags: ['stationery', 'gift'], care: 'Keep away from dampness.' },
    { noun: 'Marbled-Cover Writing Journal', shape: 'paper', basePrice: 540, dims: '19 cm × 13 cm (120 pages)', weight: '310 g', materials: ['150 gsm rag paper', 'Natural pigment marbled wrap'], tech: 'Hand-combed water marbling and thread binding', tags: ['everyday', 'stationery', 'gift'], care: 'Use fountain or gel ink comfortably.' },
    { noun: 'Origami & Craft Paper Folio (20 Sheets)', shape: 'paper', basePrice: 410, dims: '24 cm × 24 cm', weight: '220 g', materials: ['Unbleached cotton & banana fibre pulp'], tech: 'Hand screening and cold pressing', tags: ['stationery', 'everyday'], care: 'Keep flat.' },
  ],
  'cat-toys': [
    { noun: 'Natural Lacquer Spinning Top Trio', shape: 'toy', basePrice: 380, dims: '6 cm height each', weight: '140 g', materials: ['Seasoned ivory wood', 'Vegetable-dye lac'], tech: 'Lathe turning and friction-melted lac finishing', tags: ['gift', 'traditional'], care: 'Wipe with dry cloth; safe non-toxic finish.' },
    { noun: 'Hand-Painted Softwood Folk Cart & Oxen', shape: 'toy', basePrice: 1450, dims: '24 cm × 11 cm × 12 cm', weight: '420 g', materials: ['Tella Poniki softwood', 'Tamarind-sawdust paste', 'Natural pigments'], tech: 'Hand carving and natural brush painting', tags: ['traditional', 'gift'], care: 'Display indoors; keep dry.' },
    { noun: 'Turned Wooden Stacking Rings Tower', shape: 'toy', basePrice: 920, dims: '18 cm × 10 cm', weight: '380 g', materials: ['Aale Mara softwood', 'Turmeric & indigo lac'], tech: 'Precision wood turning and smooth beveling', tags: ['gift', 'everyday'], care: 'Wipe with damp cloth and dry immediately.' },
    { noun: 'Hand-Stitched Cotton Folk Storytelling Doll', shape: 'toy', basePrice: 860, dims: '26 cm tall', weight: '160 g', materials: ['Handloom cotton fabric', 'Raw cotton stuffing', 'Embroidery thread'], tech: 'Hand cutting and embroidered facial detailing', tags: ['gift', 'traditional'], care: 'Spot clean gently.' },
  ],
  'cat-embroidery': [
    { noun: 'Hand-Stitched Kantha Throw Blanket', shape: 'embroidery', basePrice: 4200, dims: '220 cm × 150 cm', weight: '780 g', materials: ['Layered vintage-style cotton', 'Perle embroidery thread'], tech: 'Fine running-stitch quilting across layered cotton', tags: ['traditional', 'contemporary'], care: 'Gentle cold hand wash; dry in shade.' },
    { noun: 'Kutch Mirror-Work Zippered Clutch', shape: 'embroidery', basePrice: 980, dims: '23 cm × 15 cm', weight: '140 g', materials: ['Handloom cotton', 'Glass mirrors', 'Cotton floss'], tech: 'Chain stitch and abhla mirror embroidery', tags: ['gift', 'traditional'], care: 'Spot clean gently around mirror stitches.' },
    { noun: 'Sujani Embroidered Table Mat Pair', shape: 'embroidery', basePrice: 740, dims: '42 cm × 30 cm each', weight: '190 g', materials: ['Unbleached cotton', 'Natural dyed threads'], tech: 'Hand-quilted narrative needlework', tags: ['everyday', 'tableware'], care: 'Cold gentle hand wash.' },
    { noun: 'Hand-Embroidered Bookmark Trio', shape: 'embroidery', basePrice: 320, dims: '16 cm × 4.5 cm', weight: '35 g', materials: ['Linen offcuts', 'Cotton embroidery floss'], tech: 'Cross and chain hand-stitching', tags: ['stationery', 'gift'], care: 'Keep dry.' },
  ],
  'cat-gifts': [
    { noun: 'Tea-Time Clay & Linen Gift Pair', shape: 'gift', basePrice: 1240, dims: 'Boxed 24 cm × 18 cm', weight: '620 g', materials: ['Two stoneware cups', 'Handloom cotton coasters', 'Recycled kraft box'], tech: 'Wheel throwing paired with handloom weaving', tags: ['gift', 'everyday', 'tableware'], care: 'Hand wash cups and cold rinse coasters.' },
    { noun: 'Botanical Desk & Journal Keep Box', shape: 'gift', basePrice: 950, dims: '22 cm × 16 cm', weight: '480 g', materials: ['Cotton-rag notebook', 'Carved neem pen', 'Pressed-leaf bookmark'], tech: 'Hand bookbinding and wood carving', tags: ['gift', 'stationery', 'everyday'], care: 'Keep paper items dry.' },
    { noun: 'Festive Brass & Terracotta Diya Set', shape: 'gift', basePrice: 480, dims: 'Boxed 16 cm × 16 cm', weight: '310 g', materials: ['Two hammered brass diyas', 'Beeswax tealights'], tech: 'Sheet brass hammering and hand-poured wax', tags: ['gift', 'traditional'], care: 'Wipe brass clean after use.' },
    { noun: 'Handloom Towel & Sabai Basket Trio', shape: 'gift', basePrice: 1580, dims: '26 cm basket + 2 cotton towels', weight: '540 g', materials: ['Woven sabai grass', 'Unbleached gamcha cotton'], tech: 'Coiled basketry and pit-loom weaving', tags: ['gift', 'everyday', 'utility'], care: 'Wash cotton towels cold; brush basket dry.' },
  ],
};

// ============================================================================
// 5. DETERMINISTIC DISTINCT SVG ILLUSTRATION GENERATOR
// ============================================================================
function renderProductSvg(shape, palette, title, variantIdx) {
  const [c1, c2, c3] = palette;
  const bg = variantIdx % 2 === 0 ? '#F7F3EB' : '#EAE0CE';
  const accentShift = (variantIdx % 5) * 6 - 12;

  let body = '';
  switch (shape) {
    case 'vase':
      body = `
        <path d="M315 475 C280 390, 268 300, 322 230 C342 200, 342 155, 332 135 L468 135 C458 155, 458 200, 478 230 C532 300, 520 390, 485 475 Z" fill="${c1}"/>
        <ellipse cx="400" cy="135" rx="68" ry="14" fill="${c2}"/>
        <path d="M300 295 Q400 ${320 + accentShift} 500 295" fill="none" stroke="${c3}" stroke-width="5" opacity="0.8"/>`;
      break;
    case 'mug':
      body = `
        <path d="M510 245 C565 245, 565 365, 505 365" fill="none" stroke="${c1}" stroke-width="24" stroke-linecap="round"/>
        <path d="M275 205 L515 205 L495 450 C490 475, 300 475, 295 450 Z" fill="${c1}"/>
        <ellipse cx="395" cy="205" rx="120" ry="20" fill="${c2}"/>
        <rect x="288" y="255" width="214" height="32" fill="${c3}" opacity="0.6"/>`;
      break;
    case 'planter':
      body = `
        <path d="M235 230 L565 230 L515 460 C505 480, 295 480, 285 460 Z" fill="${c1}"/>
        <ellipse cx="400" cy="230" rx="165" ry="24" fill="${c2}"/>
        <path d="M400 220 C360 175, 345 120, 385 100 C405 130, 405 180, 400 220 Z" fill="#29483A"/>
        <path d="M400 220 C435 168, 465 130, 430 98 C402 128, 402 180, 400 220 Z" fill="#3A614F"/>`;
      break;
    case 'bowl':
    case 'woodbowl':
      body = `
        <path d="M180 285 C180 415, 265 465, 400 465 C535 465, 620 415, 620 285 Z" fill="${c1}"/>
        <ellipse cx="400" cy="285" rx="220" ry="38" fill="${c3}"/>
        <ellipse cx="400" cy="285" rx="185" ry="26" fill="${c2}"/>`;
      break;
    case 'textile':
    case 'wearable':
      body = `
        <rect x="200" y="135" width="400" height="330" rx="16" fill="${c1}"/>
        <rect x="200" y="195" width="400" height="36" fill="${c2}"/>
        <rect x="200" y="370" width="400" height="28" fill="${c3}"/>
        <path d="M225 465 L225 505 M265 465 L265 505 M305 465 L305 505 M345 465 L345 505 M385 465 L385 505 M425 465 L425 505 M465 465 L465 505 M505 465 L505 505 M545 465 L545 505" stroke="${c2}" stroke-width="5" stroke-linecap="round"/>`;
      break;
    case 'runner':
      body = `
        <rect x="130" y="210" width="540" height="190" rx="10" fill="${c1}"/>
        <rect x="170" y="235" width="460" height="140" fill="none" stroke="${c3}" stroke-width="6" stroke-dasharray="14 8"/>
        <circle cx="400" cy="305" r="42" fill="${c2}"/>
        <circle cx="275" cy="305" r="24" fill="${c3}"/>
        <circle cx="525" cy="305" r="24" fill="${c3}"/>`;
      break;
    case 'jewellery':
      body = `
        <path d="M260 110 C260 270, 330 330, 400 330 C470 330, 540 270, 540 110" fill="none" stroke="${c2}" stroke-width="6"/>
        <circle cx="400" cy="355" r="56" fill="${c1}"/>
        <circle cx="400" cy="355" r="34" fill="${c3}"/>
        <ellipse cx="220" cy="310" rx="22" ry="32" fill="${c1}"/>
        <ellipse cx="580" cy="310" rx="22" ry="32" fill="${c1}"/>`;
      break;
    case 'woodbox':
      body = `
        <rect x="200" y="205" width="400" height="230" rx="12" fill="${c1}"/>
        <rect x="190" y="180" width="420" height="45" rx="8" fill="${c2}"/>
        <rect x="372" y="225" width="56" height="32" rx="6" fill="${c3}"/>`;
      break;
    case 'woodspoon':
      body = `
        <g transform="rotate(-22 400 300)">
          <ellipse cx="255" cy="285" rx="68" ry="42" fill="${c1}"/>
          <rect x="310" y="273" width="275" height="24" rx="12" fill="${c1}"/>
          <ellipse cx="255" cy="360" rx="64" ry="38" fill="${c2}"/>
          <rect x="308" y="348" width="275" height="24" rx="12" fill="${c2}"/>
        </g>`;
      break;
    case 'woodtray':
      body = `
        <rect x="150" y="185" width="500" height="250" rx="18" fill="${c1}"/>
        <rect x="178" y="213" width="444" height="194" rx="10" fill="${c3}" opacity="0.65"/>
        <rect x="135" y="275" width="25" height="70" rx="8" fill="${c2}"/>
        <rect x="640" y="275" width="25" height="70" rx="8" fill="${c2}"/>`;
      break;
    case 'painting':
      body = `
        <rect x="210" y="85" width="380" height="410" rx="6" fill="${c2}"/>
        <rect x="236" y="111" width="328" height="358" fill="#FBF8F2"/>
        <circle cx="400" cy="245" r="78" fill="${c1}" opacity="0.85"/>
        <path d="M400 410 L400 220" stroke="${c2}" stroke-width="5"/>
        <circle cx="400" cy="215" r="24" fill="${c3}"/>`;
      break;
    case 'cushion':
    case 'decor':
    case 'embroidery':
      body = `
        <path d="M210 135 Q400 112 590 135 Q614 300 590 465 Q400 488 210 465 Q186 300 210 135 Z" fill="${c1}"/>
        <rect x="248" y="172" width="304" height="256" rx="14" fill="none" stroke="${c3}" stroke-width="5" stroke-dasharray="10 7"/>
        <circle cx="400" cy="300" r="56" fill="${c2}"/>
        <circle cx="400" cy="300" r="22" fill="${c3}"/>`;
      break;
    case 'lantern':
    case 'metal':
      body = `
        <path d="M355 145 C355 110, 445 110, 445 145" fill="none" stroke="${c2}" stroke-width="10"/>
        <polygon points="300,205 500,205 535,430 265,430" fill="${c1}"/>
        <rect x="330" y="245" width="140" height="150" rx="70" fill="#F7F3EB"/>
        <path d="M400 280 C420 315, 420 355, 400 375 C380 355, 380 315, 400 280 Z" fill="${c2}"/>
        <rect x="240" y="430" width="320" height="28" rx="8" fill="${c2}"/>`;
      break;
    case 'basket':
      body = `
        <path d="M205 220 L595 220 L540 455 C525 480, 275 480, 260 455 Z" fill="${c1}"/>
        <ellipse cx="400" cy="220" rx="195" ry="28" fill="${c3}"/>
        <ellipse cx="400" cy="220" rx="165" ry="18" fill="${c2}"/>
        <path d="M225 290 L575 290 M240 350 L560 350 M255 410 L545 410" stroke="${c3}" stroke-width="7"/>`;
      break;
    case 'stone':
      body = `
        <path d="M240 245 L560 245 L520 455 C505 475, 295 475, 280 455 Z" fill="${c2}"/>
        <ellipse cx="400" cy="245" rx="160" ry="26" fill="${c3}"/>
        <rect x="445" y="135" width="42" height="130" rx="18" transform="rotate(18 460 190)" fill="${c1}"/>`;
      break;
    case 'leather':
      body = `
        <path d="M325 185 C325 130, 475 130, 475 185" fill="none" stroke="${c2}" stroke-width="16"/>
        <rect x="200" y="185" width="400" height="270" rx="22" fill="${c1}"/>
        <path d="M200 225 L400 325 L600 225" fill="${c2}" opacity="0.9"/>
        <rect x="378" y="308" width="44" height="52" rx="8" fill="${c3}"/>`;
      break;
    case 'paper':
      body = `
        <rect x="230" y="105" width="340" height="390" rx="10" fill="${c1}"/>
        <rect x="255" y="105" width="315" height="390" rx="6" fill="#FBF8F2" stroke="${c2}" stroke-width="4"/>
        <rect x="230" y="105" width="34" height="390" rx="4" fill="${c2}"/>
        <circle cx="412" cy="255" r="46" fill="${c3}"/>
        <line x1="320" y1="345" x2="505" y2="345" stroke="${c2}" stroke-width="5"/>`;
      break;
    case 'toy':
      body = `
        <circle cx="400" cy="185" r="56" fill="${c1}"/>
        <path d="M325 460 L355 245 L445 245 L475 460 Z" fill="${c2}"/>
        <rect x="310" y="455" width="180" height="26" rx="10" fill="${c3}"/>
        <circle cx="382" cy="178" r="6" fill="#282824"/>
        <circle cx="418" cy="178" r="6" fill="#282824"/>`;
      break;
    case 'gift':
    default:
      body = `
        <rect x="220" y="215" width="360" height="245" rx="12" fill="${c1}"/>
        <rect x="205" y="175" width="390" height="55" rx="8" fill="${c2}"/>
        <rect x="378" y="175" width="44" height="285" fill="${c3}"/>
        <path d="M400 175 C355 120, 315 155, 365 175 M400 175 C445 120, 485 155, 435 175" fill="none" stroke="${c3}" stroke-width="10" stroke-linecap="round"/>`;
      break;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" role="img" aria-label="${title.replace(/"/g, '&quot;')}">
  <rect width="800" height="600" fill="${bg}"/>
  <path d="M0 445 Q240 420 460 450 T800 435 L800 600 L0 600 Z" fill="${c3}" opacity="0.35"/>
  <g>${body}</g>
</svg>`;
}

function renderArtisanSvg(studioName, palette, idx) {
  const [c1, c2, c3] = palette;
  const ring = idx % 2 === 0 ? c1 : c2;
  const initials = studioName
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" role="img" aria-label="${studioName.replace(/"/g, '&quot;')} studio mark">
  <rect width="600" height="600" fill="#EAE0CE"/>
  <circle cx="300" cy="285" r="185" fill="#F7F3EB" stroke="${ring}" stroke-width="6"/>
  <circle cx="300" cy="285" r="145" fill="${c3}" opacity="0.35"/>
  <path d="M190 420 Q300 350 410 420" fill="none" stroke="${c1}" stroke-width="8" stroke-linecap="round"/>
  <text x="300" y="305" text-anchor="middle" font-family="Georgia, serif" font-size="96" font-weight="600" fill="${c2}">${initials}</text>
  <circle cx="300" cy="145" r="12" fill="${c1}"/>
</svg>`;
}

// ============================================================================
// 6. GENERATE FULL DATASET, SVG FILES, AND SQL SEED
// ============================================================================
const catalogImgDir = path.join(ROOT, 'public', 'images', 'catalog');
fs.mkdirSync(catalogImgDir, { recursive: true });

const categoriesOut = CATEGORIES.map((c, idx) => ({
  id: c.id,
  name: c.name,
  slug: c.slug,
  description: c.description,
  active: true,
  displayOrder: idx + 1,
  imageUrl: c.imageUrl,
  createdAt: NOW,
}));

const artisansOut = [];
const productsOut = [];

const EXISTING_JPG_MAP = {
  'prod-1': '/images/product-ceramic-vase.jpg',
  'prod-2': '/images/product-handwoven-textile.jpg',
  'prod-3': '/images/product-wooden-bowl.jpg',
  'prod-4': '/images/product-metalwork.jpg',
};

let productSeq = 1;

STUDIO_NAMES.forEach((entry, artIdx) => {
  const [publicDisplayName, craftSpecialty, primaryCatId, linkedUserId] = entry;
  const region = REGIONS[artIdx % REGIONS.length];
  const palette = PALETTES[artIdx % PALETTES.length];
  const artisanId = artIdx < 4 ? `artisan-${artIdx + 1}` : `artisan-${String(artIdx + 1).padStart(3, '0')}`;
  const artisanSlug = slugify(publicDisplayName);
  const artImgFilename = `art-${String(artIdx + 1).padStart(3, '0')}.svg`;

  // Use original 4 SVGs for artisans 1..4 so existing look stays crisp, and unique SVGs for 5..54
  const defaultOriginalImages = [
    '/images/artisan-potter.svg',
    '/images/artisan-weaver.svg',
    '/images/artisan-woodcarver.svg',
    '/images/artisan-metalcraft.svg',
  ];

  fs.writeFileSync(
    path.join(catalogImgDir, artImgFilename),
    renderArtisanSvg(publicDisplayName, palette, artIdx),
    'utf8'
  );

  const profileImageUrl =
    artIdx < 4 ? defaultOriginalImages[artIdx] : `/images/catalog/${artImgFilename}`;

  const artisanRecord = {
    id: artisanId,
    userId: linkedUserId ?? null,
    slug: artisanSlug,
    publicDisplayName,
    biography: `Sample studio based in ${region.city} focusing on ${craftSpecialty.toLowerCase()}. Each batch is made by hand in small quantities with attention to material integrity and repairable construction.`,
    craftSpecialty,
    materialsAndTechniques: `Regional raw materials paired with ${craftSpecialty.toLowerCase()} hand tools and slow small-batch finishing.`,
    craftBackground: `Illustrative sample workshop profile demonstrating how independent makers present their heritage and techniques on MadeRoot.`,
    craftTraditions: region.tradition,
    experienceYears: 6 + ((artIdx * 3) % 19),
    publicLocation: region.city,
    showLocation: true,
    profileImageUrl,
    contactPreference: 'platform_only',
    approvalStatus: 'approved',
    sourceReference: 'Sample Demo Studio — Craft tradition context documented in docs/CRAFT_SOURCES.md',
    isDemo: true,
    createdAt: NOW,
    updatedAt: NOW,
  };
  artisansOut.push(artisanRecord);

  // 4 distinct products per artisan = 54 * 4 = 216 products!
  const templates = CATEGORY_ITEMS[primaryCatId] || CATEGORY_ITEMS['cat-gifts'];
  for (let slot = 0; slot < 4; slot++) {
    const tpl = templates[slot % templates.length];
    const pNum = productSeq++;
    const prodId = pNum <= 4 ? `prod-${pNum}` : `prod-${String(pNum).padStart(3, '0')}`;
    const studioShort = publicDisplayName.split('—')[0].split(' ')[0];
    const editionLabel = ['Studio Edition', 'Natural Finish', 'Heritage Weave', 'Small Batch'][slot];
    const name = `${studioShort} ${tpl.noun} — ${editionLabel}`;
    const slug = slugify(`${name}-${pNum}`);
    const prodPalette = PALETTES[(artIdx + slot) % PALETTES.length];
    const svgFile = `prod-${String(pNum).padStart(3, '0')}.svg`;

    fs.writeFileSync(
      path.join(catalogImgDir, svgFile),
      renderProductSvg(tpl.shape, prodPalette, name, pNum),
      'utf8'
    );

    const priceDelta = ((artIdx * 37 + slot * 83) % 7) * 50;
    const priceInr = tpl.basePrice <= 500 ? Math.max(280, tpl.basePrice - (slot * 20)) : tpl.basePrice + priceDelta;

    const availabilityStatus =
      pNum === 213 || pNum === 214
        ? 'unavailable'
        : slot === 3
          ? 'made_to_order'
          : 'available';

    const publicationStatus = pNum >= 214 ? 'draft' : 'published';

    const variantSets = [
      ['Natural Earth', 'Warm Ivory'],
      ['Deep Forest', 'Raw Terracotta'],
      ['Indigo Vat', 'Unbleached Cotton'],
      ['Sandstone', 'Antique Brass'],
    ];

    const primaryImage =
      EXISTING_JPG_MAP[prodId] ?? `/images/catalog/${svgFile}`;

    const dayStr = String(1 + (pNum % 15)).padStart(2, '0');
    const createdAt = `2026-12-${dayStr}T10:00:00.000Z`;
    const updatedAt = `2026-12-${String(Math.min(18, 1 + (pNum % 17))).padStart(2, '0')}T12:00:00.000Z`;

    productsOut.push({
      id: prodId,
      artisanId,
      categoryId: primaryCatId,
      name,
      slug,
      shortDescription: `${tpl.noun} crafted in small batches by ${publicDisplayName} using ${tpl.materials[0].toLowerCase()}.`,
      description: `Shaped by hand at ${publicDisplayName} (${region.city}), this ${tpl.noun.toLowerCase()} brings together ${tpl.materials.join(', ').toLowerCase()}. Crafted via ${tpl.tech.toLowerCase()} for everyday durability and quiet visual warmth.`,
      priceInr,
      materials: tpl.materials,
      tags: Array.from(new Set([...tpl.tags, slugify(tpl.noun).split('-')[0]])),
      variants: variantSets[(artIdx + slot) % variantSets.length],
      stockCount: availabilityStatus === 'unavailable' ? 0 : availabilityStatus === 'made_to_order' ? null : 2 + (pNum % 9),
      prepTimeNote: availabilityStatus === 'made_to_order' ? '7–12 working days to craft to order' : 'Ready to pack within 2–3 working days',
      dimensions: tpl.dims,
      weight: tpl.weight,
      technique: tpl.tech,
      origin: `${region.city} (Sample Demo Region)`,
      careInstructions: tpl.care,
      craftStory: `Prepared in small workshop runs using ${tpl.materials[0].toLowerCase()} and ${tpl.tech.toLowerCase()}. Each piece shows subtle hand-finished variations.`,
      traditionContext: region.tradition,
      inspiration: `Everyday utility objects and regional forms around ${region.city}.`,
      customisationAvailable: slot % 2 === 0 || availabilityStatus === 'made_to_order',
      availabilityStatus,
      publicationStatus,
      isDemo: true,
      images: [
        {
          id: `img-${prodId}-1`,
          productId: prodId,
          storagePath: primaryImage,
          altText: `${name} handmade by ${publicDisplayName}`,
          displayOrder: 0,
        },
        ...(EXISTING_JPG_MAP[prodId]
          ? [
              {
                id: `img-${prodId}-2`,
                productId: prodId,
                storagePath: `/images/catalog/${svgFile}`,
                altText: `${name} craft silhouette illustration`,
                displayOrder: 1,
              },
            ]
          : []),
      ],
      createdAt,
      updatedAt,
    });
  }
});

// Write TypeScript generated catalog module
const tsHeader = `// AUTO-GENERATED BY scripts/generate-catalog.mjs — DO NOT EDIT BY HAND
import type { ArtisanProfile, Category, Product } from '../types/domain';

export const GENERATED_CATEGORIES: Category[] = ${JSON.stringify(categoriesOut, null, 2)};

export const GENERATED_ARTISANS: ArtisanProfile[] = ${JSON.stringify(artisansOut, null, 2)};

export const GENERATED_PRODUCTS: Product[] = ${JSON.stringify(productsOut, null, 2)};
`;

fs.writeFileSync(path.join(ROOT, 'src', 'data', 'generatedCatalog.ts'), tsHeader, 'utf8');

// Update supabase/seed.sql with all 15 categories
const seedCatSql = `-- ============================================================================
-- MadeRoot Idempotent Seed Script (15 Craft Categories)
-- ============================================================================
INSERT INTO public.categories (id, name, slug, description, active, display_order)
VALUES
${categoriesOut
  .map(
    (c) =>
      `  ('${stableUuid(c.id)}', '${sqlEsc(c.name)}', '${sqlEsc(c.slug)}', '${sqlEsc(c.description)}', true, ${c.displayOrder})`
  )
  .join(',\n')}
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  display_order = EXCLUDED.display_order;
`;
fs.writeFileSync(path.join(ROOT, 'supabase', 'seed.sql'), seedCatSql, 'utf8');

// Generate repeatable supabase/seed_catalog.sql for all 54 artisans and 216 products
const artisanSql = artisansOut
  .map((a) => {
    const uuid = stableUuid(a.id);
    return `  ('${uuid}', NULL, '${sqlEsc(a.slug)}', '${sqlEsc(a.publicDisplayName)}', '${sqlEsc(a.biography)}', '${sqlEsc(a.craftSpecialty)}', '${sqlEsc(a.materialsAndTechniques)}', '${sqlEsc(a.craftBackground)}', '${sqlEsc(a.craftTraditions)}', ${a.experienceYears}, '${sqlEsc(a.publicLocation)}', true, '${sqlEsc(a.profileImageUrl)}', 'platform_only', 'approved', '${sqlEsc(a.sourceReference)}', true)`;
  })
  .join(',\n');

const productSql = productsOut
  .map((p) => {
    const pid = stableUuid(p.id);
    const aid = stableUuid(p.artisanId);
    const cid = stableUuid(p.categoryId);
    return `  ('${pid}', '${aid}', '${cid}', '${sqlEsc(p.name)}', '${sqlEsc(p.slug)}', '${sqlEsc(p.shortDescription)}', '${sqlEsc(p.description)}', ${p.priceInr}, ${sqlArr(p.materials)}, ${sqlArr(p.tags)}, ${sqlArr(p.variants)}, ${p.stockCount === null ? 'NULL' : p.stockCount}, '${sqlEsc(p.prepTimeNote)}', '${sqlEsc(p.dimensions)}', '${sqlEsc(p.weight)}', '${sqlEsc(p.technique)}', '${sqlEsc(p.origin)}', '${sqlEsc(p.careInstructions)}', '${sqlEsc(p.craftStory)}', '${sqlEsc(p.traditionContext)}', '${sqlEsc(p.inspiration)}', ${p.customisationAvailable}, '${p.availabilityStatus}', '${p.publicationStatus}', true)`;
  })
  .join(',\n');

const imageSql = productsOut
  .flatMap((p) =>
    p.images.map((img) => {
      const iid = stableUuid(img.id);
      const pid = stableUuid(p.id);
      return `  ('${iid}', '${pid}', '${sqlEsc(img.storagePath)}', '${sqlEsc(img.altText)}', ${img.displayOrder})`;
    })
  )
  .join(',\n');

const fullCatalogSql = `-- ============================================================================
-- MadeRoot Repeatable Starter Catalogue Seed (${artisansOut.length} Sample Artisans, ${productsOut.length} Products)
-- ============================================================================
-- Prerequisite: Run migrations 001, 002, 003 and supabase/seed.sql first.
-- Safe to run repeatedly: uses deterministic UUIDs and ON CONFLICT DO NOTHING
-- so user-created records and edits are preserved.
-- All seeded records are marked is_demo = true.

INSERT INTO public.artisan_profiles (
  id, user_id, slug, public_display_name, biography, craft_specialty,
  materials_and_techniques, craft_background, craft_traditions, experience_years,
  public_location, show_location, profile_image_url, contact_preference,
  approval_status, source_reference, is_demo
)
VALUES
${artisanSql}
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.products (
  id, artisan_id, category_id, name, slug, short_description, description,
  price_inr, materials, tags, variants, stock_count, prep_time_note,
  dimensions, weight, technique, origin, care_instructions, craft_story,
  tradition_context, inspiration, customisation_available, availability_status,
  publication_status, is_demo
)
VALUES
${productSql}
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.product_images (id, product_id, storage_path, alt_text, display_order)
VALUES
${imageSql}
ON CONFLICT (id) DO NOTHING;
`;
fs.writeFileSync(path.join(ROOT, 'supabase', 'seed_catalog.sql'), fullCatalogSql, 'utf8');

console.log(`Generated ${categoriesOut.length} categories, ${artisansOut.length} artisans, ${productsOut.length} products.`);
