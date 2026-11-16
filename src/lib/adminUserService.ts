import { createClient } from '@/lib/supabase/client';

const supabase = createClient();

export async function getAllAdminProfiles() {
  return await supabase.from('admin_profiles').select('*');
}

export async function updateAdminStatus(targetUserId: string, status: 'approved' | 'rejected') {
  const { data: { user } } = await supabase.auth.getUser();
  return await supabase.from('admin_profiles').update({ status, approved_by: user?.id }).eq('id', targetUserId);
}
