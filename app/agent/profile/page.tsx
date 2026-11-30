'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AgentNavbar from '@/components/agent/AgentNavbar';
import Footer from '@/components/Footer';
import { UserCog, Lock, Building, CheckCircle2 } from 'lucide-react';

export default function AgentProfilePage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    bank_name: '',
    bank_account_no: '',
    bank_holder_name: '',
    current_pin: '',
    new_pin: '',
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);

  useEffect(() => {
    fetch('/api/agent/profile')
      .then((res) => res.json())
      .then((json) => {
        if (json.success && json.agent) {
          setForm((prev) => ({
            ...prev,
            name: json.agent.name || '',
            phone: json.agent.phone || '',
            email: json.agent.email || '',
            bank_name: json.agent.bank_name || '',
            bank_account_no: json.agent.bank_account_no || '',
            bank_holder_name: json.agent.bank_holder_name || '',
          }));
        } else {
          router.push('/agent/login');
        }
      })
      .catch(() => router.push('/agent/login'))
      .finally(() => setLoading(false));
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/agent/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const d = await res.json();
      if (d.success) {
        setMsg({ text: d.message, ok: true });
        setForm((prev) => ({ ...prev, current_pin: '', new_pin: '' }));
      } else {
        setMsg({ text: d.message || 'Gagal memperbarui profil', ok: false });
      }
    } catch (err: any) {
      setMsg({ text: err.message, ok: false });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-xs">Memuat profil...</div>;

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 pb-16">
      <AgentNavbar />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 flex-1 w-full space-y-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <h1 className="text-xl font-black text-slate-900">Profil & Rekening Bank Mitra</h1>
          <p className="text-xs text-slate-500">Perbarui informasi kontak, rekening tujuan pencairan komisi, serta PIN login Anda.</p>
        </div>

        {msg && (
          <div className={`p-4 rounded-xl text-xs font-bold ${msg.ok ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
            {msg.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <div className="space-y-4">
            <h3 className="text-sm font-black text-slate-900 border-b pb-3 flex items-center gap-2">
              <UserCog className="w-4 h-4 text-slate-400" />
              <span>Informasi Kontak Agen</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nama Lengkap / Agensi *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-slate-50 border rounded-xl px-3.5 py-2.5 font-bold"
                  required
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">No. WhatsApp / HP *</label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full bg-slate-50 border rounded-xl px-3.5 py-2.5 font-mono"
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full bg-slate-50 border rounded-xl px-3.5 py-2.5 font-mono"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-2">
            <h3 className="text-sm font-black text-slate-900 border-b pb-3 flex items-center gap-2">
              <Building className="w-4 h-4 text-slate-400" />
              <span>Informasi Rekening Bank (Untuk Pencairan Komisi)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nama Bank</label>
                <input
                  type="text"
                  value={form.bank_name}
                  onChange={(e) => setForm({ ...form, bank_name: e.target.value })}
                  className="w-full bg-slate-50 border rounded-xl px-3.5 py-2.5 font-bold"
                  placeholder="BCA / Mandiri / BSI"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nomor Rekening</label>
                <input
                  type="text"
                  value={form.bank_account_no}
                  onChange={(e) => setForm({ ...form, bank_account_no: e.target.value })}
                  className="w-full bg-slate-50 border rounded-xl px-3.5 py-2.5 font-mono font-bold"
                  placeholder="1234567890"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Atas Nama Rekening</label>
                <input
                  type="text"
                  value={form.bank_holder_name}
                  onChange={(e) => setForm({ ...form, bank_holder_name: e.target.value })}
                  className="w-full bg-slate-50 border rounded-xl px-3.5 py-2.5"
                  placeholder="Sesuai buku tabungan"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-2">
            <h3 className="text-sm font-black text-slate-900 border-b pb-3 flex items-center gap-2">
              <Lock className="w-4 h-4 text-slate-400" />
              <span>Ganti PIN Login (Opsional)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">PIN Lama</label>
                <input
                  type="password"
                  value={form.current_pin}
                  onChange={(e) => setForm({ ...form, current_pin: e.target.value })}
                  className="w-full bg-slate-50 border rounded-xl px-3.5 py-2.5 font-mono"
                  placeholder="••••"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">PIN Baru (4-6 Digit)</label>
                <input
                  type="password"
                  value={form.new_pin}
                  onChange={(e) => setForm({ ...form, new_pin: e.target.value })}
                  className="w-full bg-slate-50 border rounded-xl px-3.5 py-2.5 font-mono"
                  placeholder="••••"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-8 py-3.5 rounded-2xl text-xs transition cursor-pointer shadow-md disabled:opacity-50"
            >
              {submitting ? 'Menyimpan...' : 'Simpan Perubahan Profil'}
            </button>
          </div>
        </form>
      </main>
      <Footer />
    </div>
  );
}
