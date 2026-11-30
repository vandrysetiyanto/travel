'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AgentNavbar from '@/components/agent/AgentNavbar';
import Footer from '@/components/Footer';
import { formatRupiah } from '@/lib/utils';
import { Users, DollarSign, Clock, CheckCircle2, Plus, LogOut, ArrowUpRight, ShieldCheck } from 'lucide-react';

export default function AgentDashboard() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchAgentData = async () => {
    try {
      const res = await fetch('/api/agent/me');
      const json = await res.json();
      if (json.success) {
        setData(json);
      } else {
        router.push('/agent/login');
      }
    } catch {
      router.push('/agent/login');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgentData();
  }, [router]);

  const handleLogout = async () => {
    await fetch('/api/agent/logout', { method: 'POST' });
    router.push('/agent/login');
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-slate-500 text-sm">Memuat dasbor mitra...</div>;
  }

  if (!data || !data.agent) return null;

  const { agent, stats, registrations } = data;

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 pb-16">
      <AgentNavbar />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex-1 w-full space-y-6">
        {/* Header Bar */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="bg-amber-100 text-amber-800 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full">MITRA AGEN RESMI</span>
              <span className="text-xs font-mono font-bold text-slate-500">Kode: {agent.code}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900">{agent.name}</h1>
            <p className="text-xs text-slate-500">Kelola jemaah referensi Anda dan pantau perolehan komisi secara real-time.</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push('/agent/register')}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-3 rounded-xl text-xs transition flex items-center gap-2 cursor-pointer shadow-md"
            >
              <Plus className="w-4 h-4" />
              <span>+ Daftarkan Jemaah</span>
            </button>
            <button
              onClick={handleLogout}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold p-3 rounded-xl transition cursor-pointer"
              title="Keluar"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-bold uppercase tracking-wider">Total Leads Jamaah</span>
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <div className="text-2xl font-black font-mono text-slate-900">{stats.total_leads || 0} Orang</div>
            <p className="text-[11px] text-slate-400">Total jemaah didaftarkan</p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-bold uppercase tracking-wider">Closing / Lunas</span>
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="text-2xl font-black font-mono text-emerald-700">{stats.total_closing || 0} Orang</div>
            <p className="text-[11px] text-slate-400">Komisi aktif / siap cair</p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-bold uppercase tracking-wider">Komisi Pending</span>
              <Clock className="w-5 h-5 text-amber-600" />
            </div>
            <div className="text-2xl font-black font-mono text-amber-700">{formatRupiah(stats.pending_commission || 0)}</div>
            <p className="text-[11px] text-slate-400">Menunggu pelunasan jemaah</p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-bold uppercase tracking-wider">Komisi Cair / Siap</span>
              <DollarSign className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="text-2xl font-black font-mono text-slate-900">{formatRupiah((stats.available_commission || 0) + (stats.paid_commission || 0))}</div>
            <p className="text-[11px] text-slate-400">Sudah cair / eligible</p>
          </div>
        </div>

        {/* Registrations List */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden space-y-4">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <div>
              <h3 className="text-base font-black text-slate-900">Daftar Jamaah Referensi Anda</h3>
              <p className="text-xs text-slate-500">Riwayat jemaah yang berhasil Anda daftarkan dan status pembayarannya.</p>
            </div>
          </div>

          {registrations.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <p className="text-xs text-slate-400">Belum ada jemaah yang terdaftar melalui kode mitra Anda.</p>
              <button
                onClick={() => router.push('/agent/register')}
                className="bg-slate-900 text-white font-bold px-4 py-2 rounded-xl text-xs"
              >
                + Daftarkan Jemaah Pertama
              </button>
            </div>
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
                    <tr key={i} className="hover:bg-slate-50/60 transition">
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
