import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import AdminSidebar from '@/components/shared/AdminSidebar';
import Link from 'next/link';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase
    .from('admin_profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (!profile || profile.status === 'pending' || profile.status === 'rejected') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8] px-4">
        <div className="max-w-md w-full bg-white border border-[#EAEAE6] rounded-2xl shadow-sm p-8 text-center">
          <h2 className="text-2xl font-nanum-myeongjo font-bold text-[#2C2C2D]">
            {profile?.status === 'pending' ? 'Akun Menunggu Persetujuan' : 'Pendaftaran Ditolak'}
          </h2>
          <p className="mt-4 font-outfit text-[#535353]">
            {profile?.status === 'pending'
              ? 'Akun Anda sedang menunggu persetujuan admin. Silakan tunggu atau hubungi administrator.'
              : 'Pendaftaran Anda telah ditolak oleh administrator.'}
          </p>
          <form action="/auth/signout" method="POST" className="mt-6">
            <button
              type="submit"
              className="w-full py-3 px-4 border border-[#EAEAE6] text-sm font-medium rounded-lg text-[#2C2C2D] bg-white hover:bg-[#FAFAF8] transition font-outfit"
            >
              Logout
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAF8] flex">
      <AdminSidebar />
      <main className="flex-1 ml-64 p-8">
        {children}
      </main>
    </div>
  );
}