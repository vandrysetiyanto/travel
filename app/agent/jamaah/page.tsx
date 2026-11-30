'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AgentNavbar from '@/components/agent/AgentNavbar';
import Footer from '@/components/Footer';
import { formatRupiah } from '@/lib/utils';
import { Users } from 'lucide-react';

export default function AgentJamaahPage() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/agent/me')
      .then((res) => res.json())
      .then((json) => {
        if (json.success) setData(json);
        else router.push('/agent/login');
      })
      .catch(() => router.push('/agent/login'))
      .finally(() => setLoading(false));
  }, [router]);

  if (loading) return <div className="min-h-screen flex items-center justify-center text-xs">Memuat data jamaah...</div>;
  if (!data) return null;

  const { registrations } = data;

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 pb-16">
      <AgentNavbar />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex-1 w-full space-y-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <h1 className="text-xl font-black text-slate-900">Riwayat Pendaftaran Jamaah Mitra</h1>
            <p className="text-xs text-slate-500">Daftar seluruh jemaah yang berhasil didaftarkan melalui kode mitra Anda.</p>
          </div>
          <button
            onClick={() => router.push('/agent/register')}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs"
          >
            + Daftarkan Jamaah Baru
          </button>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          {registrations.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-400">Belum ada jemaah terdaftar.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="text-left px-6 py-3 font-bold">Kode Booking</th>
                    <th className="text-left px-6 py-3 font-bold">Nama Jemaah</th>
                    <th className="text-left px-6 py-3 font-bold">NIK</th>
                    <th className="text-left px-6 py-3 font-bold">Total Biaya</th>
                    <th className="text-left px-6 py-3 font-bold">Status Pembayaran</th>
                    <th className="text-left px-6 py-3 font-bold">Komisi Agen</th>
                    <th className="text-left px-6 py-3 font-bold">Tanggal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {registrations.map((reg: any, i: number) => (
                    <tr key={i} className="hover:bg-slate-50/60">
                      <td className="px-6 py-4 font-mono font-bold text-slate-900">{reg.booking_code}</td>
                      <td className="px-6 py-4 font-bold text-slate-900">{reg.pilgrim_name}</td>
                      <td className="px-6 py-4 font-mono text-slate-600">{reg.nik}</td>
                      <td className="px-6 py-4 font-mono font-bold text-slate-900">{formatRupiah(reg.total_amount)}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          reg.payment_status === 'LUNAS' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {reg.payment_status || 'BELUM_BAYAR'}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-mono font-bold text-emerald-700">
                        {formatRupiah(reg.commission_amount || 0)}
                        <span className="block text-[10px] font-normal text-slate-400 uppercase">{reg.commission_status || 'PENDING'}</span>
                      </td>
                      <td className="px-6 py-4 text-slate-500">{reg.created_at}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
