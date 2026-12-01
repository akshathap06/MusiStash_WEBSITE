const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://dwbetxanfumneukrqodd.supabase.co';
// Never commit this key. Run with: SUPABASE_SERVICE_ROLE_KEY=... node dedupe-users.js
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!SERVICE_ROLE_KEY) {
  console.error('Missing SUPABASE_SERVICE_ROLE_KEY environment variable.');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

const TABLES_WITH_USER_ID = [
  { table: 'artist_profiles', column: 'user_id' },
  { table: 'service_providers', column: 'user_id' },
  { table: 'service_provider_services', column: 'user_id' },
  { table: 'service_provider_media', column: 'user_id' },
  { table: 'work_submissions', column: 'user_id' },
  { table: 'posts', column: 'user_id' },
];

async function fetchAllUsers() {
  const pageSize = 1000;
  let from = 0;
  let all = [];
  while (true) {
    const { data, error, count } = await supabase
      .from('users')
      .select('*', { count: 'exact' })
      .range(from, from + pageSize - 1);
    if (error) throw error;
    all = all.concat(data);
    from += data.length;
    if (data.length < pageSize) break;
    if (count && all.length >= count) break;
  }
  return all;
}

function normalizeEmail(email) {
  return email ? email.trim().toLowerCase() : null;
}

function scoreUser(user, relatedCounts) {
  let score = 0;
  if (user.name) score += 5;
  if (user.avatar) score += 2;
  if (user.phone) score += 1;
  if (user.role) score += 1;
  const related = relatedCounts[user.id] || {};
  for (const key of Object.keys(related)) {
    score += related[key] * 10;
  }
  if (user.updated_at) {
    score += new Date(user.updated_at).getTime() / 1e11;
  }
  return score;
}

async function fetchRelatedCounts(userIds) {
  const counts = {};
  for (const id of userIds) counts[id] = {};
  for (const entry of TABLES_WITH_USER_ID) {
    const { data, error } = await supabase
      .from(entry.table)
      .select(entry.column)
      .in(entry.column, userIds);
    if (error) {
      console.warn(`⚠️  Skipping ${entry.table}: ${error.message}`);
      continue;
    }
    data.forEach(row => {
      const key = row[entry.column];
      if (!counts[key][entry.table]) counts[key][entry.table] = 0;
      counts[key][entry.table] += 1;
    });
  }
  return counts;
}

async function updateReferences(oldId, newId) {
  for (const entry of TABLES_WITH_USER_ID) {
    const payload = { [entry.column]: newId };
    const { error } = await supabase
      .from(entry.table)
      .update(payload)
      .eq(entry.column, oldId);
    if (error) {
      console.warn(`⚠️  Failed to update ${entry.table}: ${error.message}`);
    }
  }
}

async function mergeUserData(canonical, duplicates) {
  const merged = { ...canonical };
  for (const dup of duplicates) {
    if (!merged.name && dup.name) merged.name = dup.name;
    if (!merged.avatar && dup.avatar) merged.avatar = dup.avatar;
    if (!merged.phone && dup.phone) merged.phone = dup.phone;
    if (!merged.role && dup.role) merged.role = dup.role;
  }
  const normalizedEmail = normalizeEmail(merged.email);
  if (normalizedEmail && merged.email !== normalizedEmail) {
    merged.email = normalizedEmail;
  }
  const changed =
    merged.name !== canonical.name ||
    merged.avatar !== canonical.avatar ||
    merged.phone !== canonical.phone ||
    merged.role !== canonical.role ||
    merged.email !== canonical.email;
  if (changed) {
    const { error } = await supabase
      .from('users')
      .update({
        name: merged.name,
        avatar: merged.avatar,
        phone: merged.phone,
        role: merged.role,
        email: merged.email,
      })
      .eq('id', canonical.id);
    if (error) {
      console.warn(`⚠️  Failed to update canonical user ${canonical.id}: ${error.message}`);
    }
  }
}

async function dedupe() {
  console.log('🔍 Fetching users…');
  const users = await fetchAllUsers();
  console.log(`Found ${users.length} users.`);

  const groups = users.reduce((map, user) => {
    const norm = normalizeEmail(user.email);
    if (!norm) return map;
    if (!map.has(norm)) map.set(norm, []);
    map.get(norm).push(user);
    return map;
  }, new Map());

  let duplicatesFound = 0;

  for (const [email, group] of groups.entries()) {
    if (group.length <= 1) continue;
    duplicatesFound += group.length - 1;
    console.log(`\n⚠️  Duplicate group for ${email} (${group.length} records)`);    
    const ids = group.map(u => u.id);
    const relatedCounts = await fetchRelatedCounts(ids);
    group.forEach(u => {
      const score = scoreUser(u, relatedCounts);
      console.log(` - ${u.id} score=${score.toFixed(2)} name=${u.name || 'n/a'}`);
      u.__score = score;
    });
    group.sort((a, b) => b.__score - a.__score);
    const canonical = group[0];
    const duplicates = group.slice(1);
    console.log(`✅ Keeping ${canonical.id} (${canonical.email})`);
    await mergeUserData(canonical, duplicates);

    for (const dup of duplicates) {
      console.log(`→ Reassigning data from ${dup.id} to ${canonical.id}`);
      await updateReferences(dup.id, canonical.id);
      const { error } = await supabase.from('users').delete().eq('id', dup.id);
      if (error) {
        console.warn(`⚠️  Failed to delete duplicate ${dup.id}: ${error.message}`);
      } else {
        console.log(`🗑️  Removed duplicate ${dup.id}`);
      }
    }
  }

  console.log(`\n🎉 Deduplication complete. Removed ${duplicatesFound} duplicate records.`);
}

dedupe().catch(err => {
  console.error('💥 Fatal error:', err);
  process.exit(1);
});



