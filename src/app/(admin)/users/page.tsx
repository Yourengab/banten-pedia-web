'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

type Profile = {
  id: string;
  full_name: string;
  email: string;
  status: 'pending' | 'approved' | 'rejected';
};

export default function UserManagementPage() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const supabase = createClient();

  useEffect(() => {
    fetchProfiles();
  }, []);

  const fetchProfiles = async () => {
    const { data } = await supabase.from('admin_profiles').select('*');
    if (data) setProfiles(data);
  };

  const updateStatus = async (id: string, status: 'approved' | 'rejected') => {
    await supabase.from('admin_profiles').update({ status }).eq('id', id);
    fetchProfiles();
  };

  const statusColors: Record<string, string> = {
    approved: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800',
    rejected: 'bg-red-100 text-red-800',
  };

  const statusLabels: Record<string, string> = {
    approved: 'Disetujui',
    pending: 'Menunggu',
    rejected: 'Ditolak',
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-nanum-myeongjo font-bold text-[#2C2C2D] mb-8">Manajemen User Admin</h1>
        <div className="bg-white border border-[#EAEAE6] rounded-2xl shadow-sm overflow-hidden">
          <table className="min-w-full">
            <thead className="bg-[#FAFAF8] border-b border-[#EAEAE6]">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-outfit font-medium text-[#535353] uppercase">Nama</th>
                <th className="px-6 py-3 text-left text-xs font-outfit font-medium text-[#535353] uppercase">Email</th>
                <th className="px-6 py-3 text-left text-xs font-outfit font-medium text-[#535353] uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-outfit font-medium text-[#535353] uppercase">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAEAE6]">
              {profiles.map(p => (
                <tr key={p.id}>
                  <td className="px-6 py-4 whitespace-nowrap font-outfit text-[#2C2C2D]">{p.full_name}</td>
                  <td className="px-6 py-4 whitespace-nowrap font-outfit text-[#535353]">{p.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded-full text-xs font-outfit font-medium ${statusColors[p.status]}`}>
                      {statusLabels[p.status]}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {p.status !== 'approved' && (
                      <button onClick={() => updateStatus(p.id, 'approved')} className="text-green-600 hover:text-green-900 mr-4 font-outfit font-medium text-sm">
                        Approve
                      </button>
                    )}
                    {p.status !== 'rejected' && (
                      <button onClick={() => updateStatus(p.id, 'rejected')} className="text-red-600 hover:text-red-900 font-outfit font-medium text-sm">
                        Reject
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}