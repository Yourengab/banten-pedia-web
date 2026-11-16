'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, LogOut, Compass, X } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AdminSidebar({ isOpen, onClose }: SidebarProps) {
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
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside className={`
        fixed top-0 left-0 bottom-0 w-64 bg-white border-r border-[#EAEAE6] z-50 
        transform transition-transform duration-300 ease-in-out lg:translate-x-0
        flex flex-col justify-between p-6
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div>
          <div className="flex items-center justify-between mb-8">
            <Link href="/dashboard" className="font-nanum-myeongjo text-xl font-bold text-[#2C2C2D]">
              BantenPedia
            </Link>
            <button onClick={onClose} className="lg:hidden p-1 text-[#535353] hover:bg-[#FAFAF8] rounded-lg">
              <X size={20} />
            </button>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => {
                    if (window.innerWidth < 1024) onClose();
                  }}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl font-outfit text-sm transition ${
                    isActive 
                      ? 'bg-[#2C2C2D] text-white shadow-md' 
                      : 'text-[#535353] hover:bg-[#FAFAF8] hover:text-[#2C2C2D]'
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
          className="flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl font-outfit text-sm font-medium transition"
        >
          <LogOut size={18} />
          Logout
        </button>
      </aside>
    </>
  );
}