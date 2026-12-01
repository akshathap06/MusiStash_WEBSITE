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
  { table: 'posts', column: 'user_id' },
  { table: 'user_profiles', column: 'user_id' },
  { table: 'comments', column: 'user_id' },
  { table: 'likes', column: 'user_id' },
  { table: 'messages', column: 'user_id' },
  { table: 'notifications', column: 'user_id' },
  { table: 'project_requests', column: 'user_id' },
];

const columnCheckCache = new Map();

async function tableHasColumn(table, column) {
  const cacheKey = `${table}:${column}`;
  if (columnCheckCache.has(cacheKey)) {
    return columnCheckCache.get(cacheKey);
  }
  try {
    const { error } = await supabase.from(table).select(column).limit(1);
    if (error) {
      if (
        (error.message && error.message.toLowerCase().includes('column')) ||
        (error.details && error.details.toLowerCase().includes('column'))
      ) {
        console.log(`⚠️  Skipping ${table}.${column}: ${error.message}`);
        columnCheckCache.set(cacheKey, false);
        return false;
      }
    }
    columnCheckCache.set(cacheKey, true);
    return true;
  } catch (err) {
    console.log(`⚠️  Skipping ${table}.${column}: ${err.message}`);
    columnCheckCache.set(cacheKey, false);
    return false;
  }
}

async function fetchAllUsers() {
  const pageSize = 1000;
  const users = [];
  let from = 0;
  while (true) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: true })
      .range(from, from + pageSize - 1);
    if (error) throw error;
    users.push(...data);
    if (data.length < pageSize) break;
    from += pageSize;
  }
  return users;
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
  userIds.forEach(id => (counts[id] = {}));
  for (const entry of TABLES_WITH_USER_ID) {
    const supported = await tableHasColumn(entry.table, entry.column);
    if (!supported) continue;
    const { data, error } = await supabase
      .from(entry.table)
      .select(entry.column)
      .in(entry.column, userIds);
    if (error) {
      console.warn(`⚠️ Skipping ${entry.table}: ${error.message}`);
      continue;
    }
    data.forEach(row => {
      const id = row[entry.column];
      if (!counts[id][entry.table]) counts[id][entry.table] = 0;
      counts[id][entry.table] += 1;
    });
  }
  return counts;
}

async function updateReferences(oldId, newId) {
  for (const entry of TABLES_WITH_USER_ID) {
    const supported = await tableHasColumn(entry.table, entry.column);
    if (!supported) continue;
    const payload = { [entry.column]: newId };
    const { error } = await supabase
      .from(entry.table)
      .update(payload)
      .eq(entry.column, oldId);
    if (error) {
      console.warn(`⚠️ Failed to update ${entry.table}: ${error.message}`);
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
      console.warn(`⚠️ Failed to update canonical user ${canonical.id}: ${error.message}`);
    }
  }
}

async function dedupe() {
  console.log('🔍 Fetching all users…');
  const users = await fetchAllUsers();
  console.log(`• Loaded ${users.length} users`);

  const grouped = users.reduce((map, user) => {
    const norm = normalizeEmail(user.email);
    if (!norm) return map;
    if (!map.has(norm)) map.set(norm, []);
    map.get(norm).push(user);
    return map;
  }, new Map());

  let duplicatesRemoved = 0;

  for (const [email, group] of grouped.entries()) {
    if (group.length <= 1) continue;
    console.log(`\n⚠️  Processing duplicates for ${email} (${group.length})`);
    const ids = group.map(u => u.id);
    const relatedCounts = await fetchRelatedCounts(ids);

    group.forEach(user => {
      user.__score = scoreUser(user, relatedCounts);
      console.log(` - ${user.id} score=${user.__score.toFixed(2)} name=${user.name || 'n/a'}`);
    });

    group.sort((a, b) => b.__score - a.__score);
    const canonical = group[0];
    const duplicates = group.slice(1);
    duplicatesRemoved += duplicates.length;

    console.log(`✅ Keeping ${canonical.id}`);
    await mergeUserData(canonical, duplicates);

    for (const dup of duplicates) {
      console.log(`→ Reassigning ${dup.id} → ${canonical.id}`);
      await updateReferences(dup.id, canonical.id);
      const { error } = await supabase.from('users').delete().eq('id', dup.id);
      if (error) {
        console.warn(`⚠️ Failed to delete duplicate ${dup.id}: ${error.message}`);
      } else {
        console.log(`🗑️ Removed duplicate ${dup.id}`);
      }
    }
  }

  console.log(`\n🎉 Done. Removed ${duplicatesRemoved} duplicate user records.`);
}

dedupe().catch(err => {
  console.error('💥 Fatal error:', err);
  process.exit(1);
});


