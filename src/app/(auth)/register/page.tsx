'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (password !== confirmPassword) {
      setError('Password dan konfirmasi password tidak cocok');
      setLoading(false);
      return;
    }

    const supabase = createClient();
    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    // Fallback: insert admin_profiles manually (if trigger didn't fire)
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await supabase.from('admin_profiles').upsert({
        id: user.id,
        full_name: fullName,
        email: user.email,
        status: 'pending',
      });
    }

    setSuccess(true);
    setLoading(false);
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8] py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full bg-white border border-[#EAEAE6] rounded-2xl shadow-sm p-8 text-center">
          <h2 className="text-2xl font-nanum-myeongjo font-bold text-[#2C2C2D]">Pendaftaran Berhasil!</h2>
          <p className="mt-4 font-outfit text-[#535353]">
            Akun Anda sedang menunggu persetujuan admin. Silakan hubungi administrator untuk aktivasi akun.
          </p>
          <div className="mt-6">
            <Link href="/login" className="font-outfit font-medium text-[#2C2C2D] hover:underline">
              Kembali ke halaman masuk
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <Link href="/" className="font-nanum-myeongjo text-3xl font-bold text-[#2C2C2D]">
            BantenPedia
          </Link>
          <h2 className="mt-6 text-3xl font-nanum-myeongjo font-bold text-[#2C2C2D]">Daftar Akun Admin</h2>
          <p className="mt-2 text-sm font-outfit text-[#535353]">
            Sudah punya akun?{' '}
            <Link href="/login" className="font-outfit font-medium text-[#2C2C2D] hover:underline">
              Masuk di sini
            </Link>
          </p>
        </div>
        <div className="bg-white border border-[#EAEAE6] rounded-2xl shadow-sm p-8">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="text-red-600 text-sm text-center" role="alert">{error}</div>
            )}
            <div className="space-y-4">
              <div>
                <label htmlFor="full-name" className="sr-only">Nama Lengkap</label>
                <input
                  id="full-name"
                  name="fullName"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-4 py-3 border border-[#EAEAE6] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2C2C2D] focus:border-[#2C2C2D] font-outfit text-sm"
                  placeholder="Nama Lengkap"
                />
              </div>
              <div>
                <label htmlFor="email" className="sr-only">Email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 border border-[#EAEAE6] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2C2C2D] focus:border-[#2C2C2D] font-outfit text-sm"
                  placeholder="Email"
                />
              </div>
              <div>
                <label htmlFor="password" className="sr-only">Password</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-[#EAEAE6] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2C2C2D] focus:border-[#2C2C2D] font-outfit text-sm"
                  placeholder="Password"
                />
              </div>
              <div>
                <label htmlFor="confirm-password" className="sr-only">Konfirmasi Password</label>
                <input
                  id="confirm-password"
                  name="confirmPassword"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-[#EAEAE6] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2C2C2D] focus:border-[#2C2C2D] font-outfit text-sm"
                  placeholder="Konfirmasi Password"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-[#2C2C2D] hover:bg-[#535353] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#2C2C2D] disabled:opacity-50 transition font-outfit"
              >
                {loading ? 'Memproses...' : 'Daftar'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}