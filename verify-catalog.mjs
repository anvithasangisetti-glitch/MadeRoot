import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const ts = fs.readFileSync(path.join(ROOT, 'src', 'data', 'generatedCatalog.ts'), 'utf8');
const cats = JSON.parse(ts.match(/GENERATED_CATEGORIES.*?=\s*(\[[\s\S]*?\]);/)[1]);
const arts = JSON.parse(ts.match(/GENERATED_ARTISANS.*?=\s*(\[[\s\S]*?\]);/)[1]);
const prods = JSON.parse(ts.match(/GENERATED_PRODUCTS.*?=\s*(\[[\s\S]*?\]);/)[1]);

let missingFiles = 0;
for (const p of prods) {
  for (const img of p.images) {
    const full = path.join(ROOT, 'public', img.storagePath.replace(/^\//, ''));
    if (!fs.existsSync(full)) {
      console.error('Missing product image:', full);
      missingFiles++;
    }
  }
}
for (const a of arts) {
  const full = path.join(ROOT, 'public', a.profileImageUrl.replace(/^\//, ''));
  if (!fs.existsSync(full)) {
    console.error('Missing artisan image:', full);
    missingFiles++;
  }
}

const seedSql = fs.readFileSync(path.join(ROOT, 'supabase', 'seed_catalog.sql'), 'utf8');
const seedCatSql = fs.readFileSync(path.join(ROOT, 'supabase', 'seed.sql'), 'utf8');

console.log({
  categories: cats.length,
  artisans: arts.length,
  products: prods.length,
  publishedProducts: prods.filter((p) => p.publicationStatus === 'published').length,
  draftProducts: prods.filter((p) => p.publicationStatus === 'draft').length,
  unavailableProducts: prods.filter((p) => p.availabilityStatus === 'unavailable').length,
  missingImageFiles: missingFiles,
  seedSqlBytes: seedSql.length,
  seedCatSqlBytes: seedCatSql.length,
});

if (missingFiles > 0) process.exit(1);
