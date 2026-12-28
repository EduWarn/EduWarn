import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

const headers = { ...corsHeaders, 'Content-Type': 'application/json' };
const emailName = (email?: string) => email?.split('@')[0]?.replace(/[._-]+/g, ' ').trim() || 'EduWarn Instructor';

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers });
}

async function requireSuperAdmin(req: Request, admin: ReturnType<typeof createClient>) {
  const token = req.headers.get('Authorization')?.replace(/^Bearer\\s+/i, '');
  if (!token) throw new Response(JSON.stringify({ error: 'Sign in with a super administrator account.' }), { status: 401, headers });

  const { data: userData, error: userError } = await admin.auth.getUser(token);
  if (userError || !userData.user) {
    throw new Response(JSON.stringify({ error: 'Your session is invalid. Please sign in again.' }), { status: 401, headers });
  }

  const { data: role, error: roleError } = await admin
    .from('admins')
    .select('role')
    .eq('id', userData.user.id)
    .maybeSingle();

  if (roleError || role?.role !== 'super_admin') {
    throw new Response(JSON.stringify({ error: 'Only super administrators can assign instructor access.' }), { status: 403, headers });
  }

  return userData.user;
}

async function listAvailableAccounts(admin: ReturnType<typeof createClient>) {
  const { data: profiles, error: profileError } = await admin.from('instructors').select('user_id');
  if (profileError) throw profileError;
  const assigned = new Set((profiles ?? []).map((profile: { user_id: string }) => profile.user_id));

  const accounts: Array<{ id: string; email: string | null; full_name: string; created_at: string }> = [];
  for (let page = 1; page <= 100; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw error;

    for (const account of data.users) {
      if (assigned.has(account.id)) continue;
      accounts.push({
        id: account.id,
        email: account.email ?? null,
        full_name: account.user_metadata?.full_name || account.user_metadata?.name || emailName(account.email),
        created_at: account.created_at,
      });
    }

    if (data.users.length < 1000) break;
  }

  return accounts.sort((a, b) => a.full_name.localeCompare(b.full_name));
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);

  const url = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !serviceRoleKey) return json({ error: 'Supabase function environment is incomplete.' }, 500);

  const admin = createClient(url, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });

  try {
    const actor = await requireSuperAdmin(req, admin);
    const body = await req.json().catch(() => ({}));

    if (body?.action === 'list_available_accounts') {
      const accounts = await listAvailableAccounts(admin);
      return json({ accounts, total: accounts.length });
    }

    if (body?.action === 'assign_account') {
      const userId = typeof body.user_id === 'string' ? body.user_id.trim() : '';
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(userId)) {
        return json({ error: 'Select a valid EduWarn account.' }, 400);
      }

      const { data: accountData, error: accountError } = await admin.auth.admin.getUserById(userId);
      if (accountError || !accountData.user) return json({ error: 'That EduWarn account could not be found.' }, 404);

      const { data: existing, error: existingError } = await admin
        .from('instructors')
        .select('id')
        .eq('user_id', userId)
        .maybeSingle();
      if (existingError) throw existingError;
      if (existing) return json({ error: 'This account already has an instructor profile.' }, 409);

      const metadataName = accountData.user.user_metadata?.full_name || accountData.user.user_metadata?.name || emailName(accountData.user.email);
      const fullName = (typeof body.full_name === 'string' ? body.full_name : metadataName).trim();
      const professionalTitle = typeof body.professional_title === 'string' ? body.professional_title.trim() : '';

      if (fullName.length < 2 || fullName.length > 120) return json({ error: 'Instructor name must be between 2 and 120 characters.' }, 400);
      if (professionalTitle.length > 120) return json({ error: 'Professional title must be 120 characters or fewer.' }, 400);

      const { data: instructor, error: insertError } = await admin
        .from('instructors')
        .insert({
          user_id: userId,
          full_name: fullName,
          professional_title: professionalTitle || null,
          bio: '',
          status: 'approved',
          is_featured: false,
          approved_at: new Date().toISOString(),
          reviewed_by: actor.id,
          updated_at: new Date().toISOString(),
        })
        .select('id,user_id,full_name,professional_title,status,approved_at')
        .single();

      if (insertError) {
        if (insertError.code === '23505') return json({ error: 'This account already has an instructor profile.' }, 409);
        throw insertError;
      }

      return json({ instructor }, 201);
    }

    return json({ error: 'Unknown instructor administration action.' }, 400);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error('instructor-admin error:', error);
    return json({ error: error instanceof Error ? error.message : 'Instructor administration failed.' }, 500);
  }
});
