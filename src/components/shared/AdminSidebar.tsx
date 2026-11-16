'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, LogOut, Compass } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function AdminSidebar() {
  const pathname = usePathname();
  const supabase = createClient();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = '/login';
  };

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Eksplorasi', href: '/explorer', icon: Compass },
    { name: 'Users', href: '/users', icon: Users },
  ];

  return (
    <div className="w-64 h-screen bg-white border-r border-[#EAEAE6] p-6 flex flex-col justify-between fixed">
      <div>
        <Link href="/dashboard" className="font-nanum-myeongjo text-xl font-bold text-[#2C2C2D] mb-8 block">
          BantenPedia Admin
        </Link>
        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg font-outfit text-sm transition ${
                  isActive ? 'bg-[#FAFAF8] text-[#2C2C2D] font-medium' : 'text-[#535353] hover:bg-[#FAFAF8]'
                }`}
              >
                <Icon size={18} />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>
      
      <button
        onClick={handleLogout}
        className="flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg font-outfit text-sm transition"
      >
        <LogOut size={18} />
        Logout
      </button>
    </div>
  );
}