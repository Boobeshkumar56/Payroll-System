'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, 
  LayoutDashboard, 
  CreditCard, 
  Calendar, 
  FileText, 
  ChevronRight,
  LogOut,
  Menu,
  X,
  Bell,
  Search,
  Command
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const SidebarItem = ({ icon: Icon, label, href, active, collapsed }: any) => (
  <Link href={href}>
    <div
      className={`flex items-center gap-3 px-3 py-2 rounded-md cursor-pointer transition-all duration-200 group ${
        active 
          ? 'bg-slate-900 text-white shadow-sm' 
          : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
      }`}
    >
      <Icon size={16} strokeWidth={active ? 2.5 : 2} className={active ? 'text-white' : 'text-slate-400 group-hover:text-slate-900'} />
      {!collapsed && <span className="text-[13px] font-semibold tracking-tight">{label}</span>}
    </div>
  </Link>
);

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const menuItems = [
    { icon: LayoutDashboard, label: 'Overview', href: '/' },
    { icon: Users, label: 'Workforce', href: '/employees' },
    { icon: Calendar, label: 'Attendance', href: '/attendance' },
    { icon: CreditCard, label: 'Payroll', href: '/payroll' },
    { icon: FileText, label: 'Analytics', href: '/reports' },
  ];

  return (
    <div className="flex min-h-screen bg-[#FDFDFD] text-slate-900 font-sans selection:bg-slate-900 selection:text-white">
      {/* Sidebar - Desktop */}
      <aside
        className={`hidden md:flex flex-col bg-white border-r border-slate-200 sticky top-0 h-screen z-40 transition-all duration-300 ${collapsed ? 'w-20' : 'w-64'}`}
      >
        <div className="h-16 flex items-center px-6 border-b border-slate-100">
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-slate-900 rounded-sm flex items-center justify-center">
                <div className="w-2 h-2 bg-white rounded-full" />
              </div>
              <span className="text-[11px] font-black tracking-[0.2em] uppercase text-slate-900">Enterprise OS</span>
            </div>
          )}
          <button 
            onClick={() => setCollapsed(!collapsed)}
            className="ml-auto p-1.5 rounded-md hover:bg-slate-100 text-slate-400 transition-colors"
          >
            {collapsed ? <Menu size={16} /> : <X size={16} />}
          </button>
        </div>

        <nav className="flex-1 px-4 py-8 space-y-1.5">
          {menuItems.map((item) => (
            <SidebarItem 
              key={item.href}
              {...item}
              active={pathname === item.href}
              collapsed={collapsed}
            />
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className={`flex items-center gap-3 p-2 rounded-md hover:bg-slate-50 cursor-pointer transition-colors ${collapsed ? 'justify-center' : ''}`}>
            <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex-shrink-0 flex items-center justify-center text-[10px] font-bold text-slate-600">
              BK
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="text-[11px] font-bold truncate text-slate-900">Boobesh Kumar</p>
                <p className="text-[9px] text-slate-400 uppercase tracking-wider truncate">Administrator</p>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Nav */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-white border-b border-slate-200 h-16 flex items-center justify-between px-6 z-50">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 bg-slate-900 rounded-sm" />
          <span className="text-[10px] font-black tracking-[0.2em] uppercase">Enterprise OS</span>
        </div>
        <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2">
          <Menu size={20} className="text-slate-600" />
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="fixed inset-0 bg-white z-[60] p-6 md:hidden"
          >
            <div className="flex justify-between items-center mb-12">
              <span className="text-[10px] font-black tracking-[0.2em] uppercase">Navigation</span>
              <button onClick={() => setMobileOpen(false)} className="p-2"><X size={24} /></button>
            </div>
            <nav className="space-y-3">
              {menuItems.map((item) => (
                <Link 
                  key={item.href} 
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-4 p-4 rounded-lg transition-all ${pathname === item.href ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}
                >
                  <item.icon size={20} />
                  <span className="text-sm font-bold">{item.label}</span>
                </Link>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 hidden md:flex items-center justify-between px-10 sticky top-0 z-30">
          <div className="flex items-center gap-3 text-slate-400 group">
            <Search size={14} className="group-focus-within:text-slate-900 transition-colors" />
            <div className="flex items-center gap-2">
              <input 
                type="text" 
                placeholder="Search resources..." 
                className="bg-transparent border-none outline-none text-[13px] w-64 text-slate-900 placeholder:text-slate-400 font-medium"
              />
              <div className="flex items-center gap-1 px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded text-[9px] font-bold text-slate-400">
                <Command size={8} /> K
              </div>
            </div>
          </div>
          <div className="flex items-center gap-8">
            <button className="text-slate-400 hover:text-slate-900 transition-colors relative">
              <Bell size={16} />
              <div className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-slate-900 rounded-full border border-white" />
            </button>
            <div className="h-4 w-[1px] bg-slate-200" />
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-[11px] font-bold text-slate-900">Boobesh Kumar</p>
                <p className="text-[9px] text-slate-400 uppercase tracking-widest font-medium">Superuser</p>
              </div>
              <div className="w-9 h-9 rounded-full bg-slate-900 text-white flex items-center justify-center text-[10px] font-black tracking-tighter shadow-sm">
                BK
              </div>
            </div>
          </div>
        </header>
        <div className="p-8 md:p-12 mt-16 md:mt-0 max-w-7xl mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  );
}
