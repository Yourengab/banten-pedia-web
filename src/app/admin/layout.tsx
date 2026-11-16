import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/admin/login');
  }

  const { data: profile } = await supabase
    .from('admin_profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (!profile || profile.status === 'pending' || profile.status === 'rejected') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full bg-white p-8 rounded-lg shadow text-center">
          <h2 className="text-2xl font-bold text-gray-900">
            {profile?.status === 'pending' ? 'Akun Menunggu Persetujuan' : 'Pendaftaran Ditolak'}
          </h2>
          <p className="mt-4 text-gray-600">
            {profile?.status === 'pending'
              ? 'Akun Anda sedang menunggu persetujuan admin. Silakan tunggu atau hubungi administrator.'
              : 'Pendaftaran Anda telah ditolak oleh administrator.'}
          </p>
          <form action="/auth/signout" method="POST" className="mt-6">
            <button
              type="submit"
              className="w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700"
            >
              Logout
            </button>
          </form>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}