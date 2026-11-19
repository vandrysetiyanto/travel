'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Plane, Menu, X, ShieldCheck, ArrowRight } from 'lucide-react';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-[#0D1512]/95 backdrop-blur-md border-b border-white/10 text-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo & PPIU Badge */}
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="w-11 h-11 rounded-2xl bg-[#C6F135] text-[#111916] flex items-center justify-center font-black shadow-md transition group-hover:scale-105">
              <Plane className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight text-white">
                Al-Barakah <span className="text-[#C6F135]">Travel</span>
              </span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#C6F135]" />
                <span className="text-[11px] font-semibold text-emerald-400 tracking-wider uppercase">PPIU Kemenag Resmi</span>
              </div>
            </div>
          </Link>

          {/* Center Navigation Links */}
          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-300">
            <Link href="/" className="hover:text-[#C6F135] transition">Beranda</Link>
            <Link href="/packages" className="hover:text-[#C6F135] transition">Paket Umroh</Link>
            <Link href="/track" className="hover:text-[#C6F135] transition">Cek Status</Link>
            <Link href="/track" className="hover:text-[#C6F135] transition">Tagihan</Link>
          </nav>

          {/* Right Action Button & Mobile Toggle */}
          <div className="flex items-center space-x-3">
            <Link
              href="/register"
              className="hidden sm:inline-flex bg-white hover:bg-[#C6F135] text-[#111916] font-extrabold text-sm px-6 py-3 rounded-full transition shadow-md items-center gap-2 group"
            >
              <span>Daftar Sekarang</span>
              <ArrowRight className="w-4 h-4 transition group-hover:translate-x-0.5" />
            </Link>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20 transition focus:outline-none"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-20 left-0 right-0 border-b border-white/10 bg-[#0D1512] px-6 py-6 space-y-4 shadow-2xl animate-fade-in text-white">
          <Link href="/" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-base font-bold hover:text-[#C6F135] transition">Beranda</Link>
          <Link href="/packages" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-base font-bold hover:text-[#C6F135] transition">Paket Umroh</Link>
          <Link href="/track" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-base font-bold hover:text-[#C6F135] transition">Cek Status Tagihan</Link>
          <div className="pt-4 border-t border-white/10">
            <Link href="/register" onClick={() => setMobileMenuOpen(false)} className="block w-full py-3.5 bg-[#C6F135] text-[#111916] font-extrabold rounded-full text-center shadow-lg">
              Daftar Sekarang
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
