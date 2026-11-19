import Link from 'next/link';
import { Plane, ShieldCheck, Phone, Mail, MapPin, Lock } from 'lucide-react';

export default function Footer({ profile = {} }: { profile?: any }) {
  const phone = profile.phone || '+62 812-3456-7890';
  const email = profile.email || 'cs@albarakahtravel.co.id';
  const address = profile.address || 'Jl. Raya Umroh No. 45, Jakarta Selatan';
  const ppiu = profile.ppiu_number || 'SK Kemenag RI No. 123/2025';
  const companyName = profile.company_name || 'Al-Barakah Tour & Travel';

  return (
    <footer className="bg-[#0D1512] text-white pt-16 pb-12 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          {/* Col 1: Brand */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-[#F5B81C] text-[#1A1D20] flex items-center justify-center font-black">
                <Plane className="w-5 h-5" />
              </div>
              <span className="text-xl font-extrabold tracking-tight text-white">
                {companyName.split(' ')[0]} <span className="text-[#F5B81C]">Travel</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Penyelenggara Perjalanan Ibadah Umroh (PPIU) berizin resmi Kementerian Agama RI. Mengutamakan kenyamanan, kekhusyukan, dan amanah perjalanan suci Anda.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>{ppiu}</span>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-extrabold text-[#F5B81C] uppercase tracking-wider">Navigasi Utama</h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li><Link href="/" className="hover:text-[#F5B81C] transition">Beranda Utama</Link></li>
              <li><Link href="/packages" className="hover:text-[#F5B81C] transition">Katalog Paket Umroh</Link></li>
              <li><Link href="/track" className="hover:text-[#F5B81C] transition">Cek Status & Tagihan</Link></li>
              <li><Link href="/register" className="hover:text-[#F5B81C] transition">Pendaftaran Jamaah</Link></li>
            </ul>
          </div>

          {/* Col 3: Contact */}
          <div className="space-y-3">
            <h4 className="text-sm font-extrabold text-[#F5B81C] uppercase tracking-wider">Kontak & Layanan</h4>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#F5B81C] shrink-0" />
                <span>{phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#F5B81C] shrink-0" />
                <span>{email}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#F5B81C] shrink-0 mt-0.5" />
                <span>{address}</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Staff / Admin Portal */}
          <div className="space-y-3">
            <h4 className="text-sm font-extrabold text-[#F5B81C] uppercase tracking-wider">Layanan Staf</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Akses khusus manajemen, tour leader, dan staf operasional biro perjalanan.
            </p>
            <div className="pt-1">
              <Link
                href="/admin/login"
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-[#F5B81C] hover:text-[#1A1D20] text-white font-bold px-4 py-2.5 rounded-full text-xs transition border border-white/10"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Portal Masuk Staf / Admin</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© 2026 {companyName}. Powered by iDigivice.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-slate-300 transition">Kebijakan Privasi</a>
            <a href="#" className="hover:text-slate-300 transition">Syarat & Ketentuan</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
