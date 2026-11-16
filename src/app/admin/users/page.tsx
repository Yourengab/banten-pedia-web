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

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Manajemen User Admin</h1>
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nama</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {profiles.map(p => (
                <tr key={p.id}>
                  <td className="px-6 py-4 whitespace-nowrap">{p.full_name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{p.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                      p.status === 'approved' ? 'bg-green-100 text-green-800' :
                      p.status === 'rejected' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {p.status !== 'approved' && (
                      <button onClick={() => updateStatus(p.id, 'approved')} className="text-green-600 hover:text-green-900 mr-4">Approve</button>
                    )}
                    {p.status !== 'rejected' && (
                      <button onClick={() => updateStatus(p.id, 'rejected')} className="text-red-600 hover:text-red-900">Reject</button>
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