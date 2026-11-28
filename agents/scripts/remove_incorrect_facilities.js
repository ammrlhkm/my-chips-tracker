// agents/scripts/remove_incorrect_facilities.js
const fs = require('fs');
const path = require('path');

// Load .env.local
const envPath = path.join(__dirname, '..', '..', '.env.local');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split('\n');
  lines.forEach((line) => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
      const [k, ...v] = trimmed.split('=');
      process.env[k.trim()] = v.join('=').trim();
    }
  });
}

global.WebSocket = require('ws');
const { createClient } = require('@supabase/supabase-js');

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.error('❌ Missing Supabase credentials in .env.local');
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { persistSession: false },
});

async function removeIncorrectFacilities() {
  console.log('🧹 Removing incorrect Cyberjaya entries: Weeroc Space & SkyeChip Cyberjaya R&D Center...');

  // Slugs to remove: weeroc-space, skyechip-cyberjaya
  const slugsToRemove = ['weeroc-space', 'skyechip-cyberjaya'];

  for (const slug of slugsToRemove) {
    const { data, error } = await supabase
      .from('semiconductor_facilities')
      .delete()
      .eq('slug', slug)
      .select();

    if (error) {
      console.error(`❌ Failed to remove ${slug}:`, error.message);
    } else {
      console.log(`  ✅ Removed ${data ? data.length : 0} record for slug: ${slug}`);
    }
  }

  // Also query any remaining facilities with Cyberjaya in industrial_zone or address matching Weeroc or SkyeChip
  const { data: searchResults } = await supabase
    .from('semiconductor_facilities')
    .select('id, name, slug, industrial_zone, address')
    .or('slug.ilike.%cyberjaya%,address.ilike.%cyberjaya%');

  if (searchResults && searchResults.length > 0) {
    for (const item of searchResults) {
      if (item.name.toLowerCase().includes('weeroc') || item.name.toLowerCase().includes('skyechip')) {
        console.log(`🧹 Cleaning additional Cyberjaya entry: ${item.name} (${item.slug})`);
        await supabase.from('semiconductor_facilities').delete().eq('id', item.id);
      }
    }
  }

  // Check count of facilities in database
  const { count } = await supabase
    .from('semiconductor_facilities')
    .select('id', { count: 'exact' });

  console.log(`\n🎉 Removal complete! Total active facilities remaining in database: ${count}`);
}

removeIncorrectFacilities();
