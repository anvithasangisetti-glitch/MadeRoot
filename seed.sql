-- ============================================================================
-- MadeRoot Idempotent Seed Script (15 Craft Categories)
-- ============================================================================
INSERT INTO public.categories (id, name, slug, description, active, display_order)
VALUES
  ('76019cde-01fd-4c72-8ca0-f79a5ce9b6ee', 'Pottery and Ceramics', 'pottery-and-ceramics', 'Wheel-thrown stoneware, hand-coiled terracotta, and mineral-glazed clay vessels.', true, 1),
  ('902c09f6-fe89-4c36-89be-319c2d9ebf6a', 'Handloom Textiles and Woven Fabrics', 'handloom-textiles-and-woven-fabrics', 'Pit-loom cotton, natural indigo dyeing, ikat weaves, and unbleached yardage.', true, 2),
  ('6ea22084-2b4e-4e54-887d-8252aa183d48', 'Clothing and Wearable Crafts', 'clothing-and-wearable-crafts', 'Hand-spun stoles, natural-dyed wraps, block-printed kurtas, and woven shawls.', true, 3),
  ('327419ca-3059-4f3a-8e51-bf5cc2742636', 'Jewellery and Accessories', 'jewellery-and-accessories', 'Hammered brass, terracotta beads, and small-batch handmade adornments.', true, 4),
  ('6e25f218-1266-4bcc-8995-e62472639770', 'Woodwork and Wood Carving', 'woodwork-and-wood-carving', 'Carved reclaimed teak bowls, turned timber trays, and hand-joinery boxes.', true, 5),
  ('163ee6f8-dca0-45c4-829a-151c2e89f718', 'Paintings and Folk Art', 'paintings-and-folk-art', 'Natural mineral pigment studies, scroll paintings, and hand-painted rag-paper art.', true, 6),
  ('dc766922-7835-4882-8b78-32786d8e75ee', 'Home Decor and Furnishings', 'home-decor-and-furnishings', 'Block-printed cushion covers, woven runners, wall hangings, and ambient pieces.', true, 7),
  ('e0d17f46-d04b-46be-8046-9a3c0cfd4572', 'Baskets and Natural-Fibre Crafts', 'baskets-and-natural-fibre-crafts', 'Handwoven river-cane baskets, bamboo organisers, and sabai grass storage.', true, 8),
  ('25c55549-39c6-4cc9-8116-c49fcda08e05', 'Metalwork and Traditional Metal Crafts', 'metalwork-and-traditional-metal-crafts', 'Lost-wax bell-metal casting, hammered brass lamps, and forged copper utilityware.', true, 9),
  ('dac2373b-2ef9-4d8b-8b29-b3d1539f2c67', 'Stonework and Sculpture', 'stonework-and-sculpture', 'Hand-chiselled soapstone mortars, sandstone relief tiles, and carved garden lamps.', true, 10),
  ('6549069c-09cf-4254-825e-7ed2b61f7018', 'Leather and Traditional Utility Crafts', 'leather-and-traditional-utility-crafts', 'Vegetable-tanned leather satchels, stitched folios, and hand-tooled utility pouches.', true, 11),
  ('d5750fdb-6cad-4857-87d4-3f23a86ac42b', 'Paper, Stationery and Handmade Books', 'paper-stationery-and-handmade-books', 'Cotton-rag deckle-edge journals, botanical greeting cards, and stitched sketchbooks.', true, 12),
  ('d1afd48d-6a30-472d-81a6-42cb7610b8f1', 'Toys, Dolls and Figurines', 'toys-dolls-and-figurines', 'Turned wooden lacquerware toys, softwood folk figurines, and cloth storytelling dolls.', true, 13),
  ('0f770cce-6df8-498e-831a-6600fde13592', 'Embroidery, Needlework and Surface Decoration', 'embroidery-needlework-and-surface-decoration', 'Hand-stitched kantha throws, mirror-work pouches, and sujani table textiles.', true, 14),
  ('c6373c62-8fa0-497e-8d88-68ae9d263982', 'Sustainable Handmade Gifts', 'sustainable-handmade-gifts', 'Curated small-batch craft keepsakes, natural desk sets, and thoughtful gift bundles.', true, 15)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  display_order = EXCLUDED.display_order;
