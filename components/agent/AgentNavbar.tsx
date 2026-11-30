'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, UserPlus, Users, DollarSign, UserCog, LogOut, Shield } from 'lucide-react';

export default function AgentNavbar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch('/api/agent/logout', { method: 'POST' });
    router.push('/agent/login');
  };

  const navs = [
    { href: '/agent/register', label: 'Pendaftaran Instan', icon: UserPlus },
    { href: '/agent/dashboard', label: 'Dashboard Saya', icon: LayoutDashboard },
    { href: '/agent/jamaah', label: 'Jamaah Saya', icon: Users },
    { href: '/agent/komisi', label: 'Komisi & Tarik Saldo', icon: DollarSign },
    { href: '/agent/profile', label: 'Profil & Rekening', icon: UserCog },
  ];

  return (
    <nav className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-900 flex items-center justify-center font-black shadow-inner">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <span className="font-black text-sm tracking-wide text-white block">Portal Mitra Agen</span>
              <span className="text-[10px] text-amber-400 font-mono">BPU Al-Barakah Travel</span>
            </div>
          </div>

          <div className="hidden md:flex items-center space-x-1">
            {navs.map((n) => {
              const Icon = n.icon;
              const isActive = pathname === n.href;
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
                    isActive ? 'bg-amber-500 text-slate-900 shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{n.label}</span>
                </Link>
              );
            })}
          </div>

          <div>
            <button
              onClick={handleLogout}
              className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar</span>
            </button>
          </div>
        </div>

        {/* Mobile Submenu Bar */}
        <div className="flex md:hidden overflow-x-auto py-2.5 gap-2 border-t border-slate-800 text-xs">
          {navs.map((n) => {
            const Icon = n.icon;
            const isActive = pathname === n.href;
            return (
              <Link
                key={n.href}
                href={n.href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap font-bold transition ${
                  isActive ? 'bg-amber-500 text-slate-900' : 'bg-slate-800 text-slate-300'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{n.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
