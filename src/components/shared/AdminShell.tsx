'use client';

import { useState } from 'react';
import AdminSidebar from '@/components/shared/AdminSidebar';
import { Menu } from 'lucide-react';

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#FAFAF8] flex">
      {/* Sidebar Component */}
      <AdminSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* Main Content Area */}
      <div className="flex-1 w-full min-w-0 lg:ml-64">
        {/* Mobile Header */}
        <header className="lg:hidden sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-[#EAEAE6] px-4 py-3 flex items-center gap-4">
          <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-[#2C2C2D] hover:bg-[#FAFAF8] rounded-lg">
            <Menu size={24} />
          </button>
          <span className="font-nanum-myeongjo font-bold text-[#2C2C2D]">BantenPedia Admin</span>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
}