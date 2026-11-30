'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AgentNavbar from '@/components/agent/AgentNavbar';
import Footer from '@/components/Footer';
import { formatRupiah } from '@/lib/utils';
import { DollarSign, Clock, CheckCircle2, ArrowRight } from 'lucide-react';

export default function AgentKomisiPage() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);

  const fetchMe = () => {
    fetch('/api/agent/me')
      .then((res) => res.json())
      .then((json) => {
        if (json.success) setData(json);
        else router.push('/agent/login');
      })
      .catch(() => router.push('/agent/login'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchMe();
  }, [router]);

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/agent/withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: withdrawAmount }),
      });
      const d = await res.json();
      if (d.success) {
        setMsg({ text: d.message, ok: true });
        setWithdrawAmount('');
        fetchMe();
      } else {
        setMsg({ text: d.message || 'Gagal mengajukan penarikan', ok: false });
      }
    } catch (err: any) {
      setMsg({ text: err.message, ok: false });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-xs">Memuat data komisi...</div>;
  if (!data) return null;

  const { stats, registrations, agent } = data;
  const availableBalance = Number(stats?.available_commission || 0);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 pb-16">
      <AgentNavbar />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex-1 w-full space-y-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-xl font-black text-slate-900">Komisi & Pencairan Saldo</h1>
            <p className="text-xs text-slate-500">Pantau perolehan komisi dan ajukan pencairan ke rekening bank Anda.</p>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 px-5 py-3 rounded-2xl text-right">
            <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">Saldo Siap Cair (Eligible)</span>
            <span className="text-xl font-black font-mono text-emerald-900">{formatRupiah(availableBalance)}</span>
          </div>
        </div>

        {msg && (
          <div className={`p-4 rounded-xl text-xs font-bold ${msg.ok ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
            {msg.text}
          </div>
        )}

        {/* Withdrawal Form Card */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-sm font-black text-slate-900 border-b pb-3">Ajukan Pencairan Komisi (Withdrawal)</h3>
          <p className="text-xs text-slate-500">
            Pencairan akan ditransfer ke rekening terdaftar: <strong>{agent.bank_name || '-'} ({agent.bank_account_no || 'Belum diisi'}) a.n {agent.bank_holder_name || '-'}</strong>.
            {!agent.bank_account_no && <span className="text-red-500 block mt-1">⚠️ Harap lengkapi data rekening di menu Profil & Rekening sebelum menarik komisi.</span>}
          </p>

          <form onSubmit={handleWithdraw} className="flex flex-col sm:flex-row gap-3 pt-2">
            <input
              type="number"
              value={withdrawAmount}
              onChange={(e) => setWithdrawAmount(e.target.value)}
              placeholder="Masukkan jumlah penarikan (Rp)"
              max={availableBalance}
              className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-xs font-mono font-bold"
              required
            />
            <button
              type="submit"
              disabled={submitting || availableBalance <= 0 || !agent.bank_account_no}
              className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-6 py-3 rounded-xl text-xs transition cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Memproses...' : 'Tarik Komisi Sekarang'}
            </button>
          </form>
        </div>

        {/* Commissions Breakdown Table */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden space-y-4">
          <div className="p-6 border-b border-slate-100">
            <h3 className="text-base font-black text-slate-900">Rincian Komisi per Jemaah</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="text-left px-6 py-3 font-bold">Kode Booking</th>
                  <th className="text-left px-6 py-3 font-bold">Nama Jemaah</th>
                  <th className="text-left px-6 py-3 font-bold">Nominal Komisi</th>
                  <th className="text-left px-6 py-3 font-bold">Status Komisi</th>
                  <th className="text-left px-6 py-3 font-bold">Tanggal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {registrations.map((reg: any, i: number) => (
                  <tr key={i} className="hover:bg-slate-50/60">
                    <td className="px-6 py-4 font-mono font-bold text-slate-900">{reg.booking_code}</td>
                    <td className="px-6 py-4 font-bold text-slate-900">{reg.pilgrim_name}</td>
                    <td className="px-6 py-4 font-mono font-bold text-emerald-700">{formatRupiah(reg.commission_amount || 0)}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        reg.commission_status === 'ELIGIBLE' ? 'bg-emerald-100 text-emerald-800' :
                        reg.commission_status === 'PAID' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {reg.commission_status || 'PENDING'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500">{reg.created_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
