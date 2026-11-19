'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, ShieldCheck, Building2 } from 'lucide-react';

export function SettingsPartnersSection() {
  const [partners, setPartners] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [type, setType] = useState('AIRLINE');
  const [loading, setLoading] = useState(false);

  const loadPartners = useCallback(() => {
    fetch('/api/admin/partners')
      .then(r => r.json())
      .then(d => {
        if (d.success) setPartners(d.partners || []);
      });
  }, []);

  useEffect(() => { loadPartners(); }, [loadPartners]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    setLoading(true);
    const res = await fetch('/api/admin/partners', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'ADD_PARTNER', name, type }),
    });
    const d = await res.json();
    const showToast = (window as any).__showAdminToast;
    if (showToast) showToast(d.message, d.success ? 'success' : 'error');
    if (d.success) {
      setName('');
      loadPartners();
    }
    setLoading(false);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Hapus mitra ini?')) return;
    const res = await fetch('/api/admin/partners', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'DELETE_PARTNER', id }),
    });
    const d = await res.json();
    const showToast = (window as any).__showAdminToast;
    if (showToast) showToast(d.message, d.success ? 'success' : 'error');
    if (d.success) loadPartners();
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-xs mt-6">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
          <span>🤝</span> Kelola Mitra Maskapai & Perbankan (Running Ticker)
        </h3>
        <p className="text-xs text-slate-500 mt-1">Tambah atau hapus mitra maskapai dan bank yang tampil berjalan otomatis di halaman utama.</p>
      </div>

      <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-3 items-end">
        <div className="flex-1 w-full">
          <label className="block text-xs font-bold text-slate-700 mb-1">Nama Mitra *</label>
          <input
            type="text"
            placeholder="Cth: Emirates Airlines / Bank Mandiri"
            value={name}
            onChange={e => setName(e.target.value)}
            className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs bg-slate-50/50 focus:bg-white outline-none"
          />
        </div>
        <div className="w-full sm:w-48">
          <label className="block text-xs font-bold text-slate-700 mb-1">Kategori</label>
          <select
            value={type}
            onChange={e => setType(e.target.value)}
            className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs bg-slate-50/50 focus:bg-white outline-none font-medium"
          >
            <option value="AIRLINE">Maskapai (Airline)</option>
            <option value="BANK">Perbankan (Bank)</option>
          </select>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="bg-slate-900 hover:bg-black text-[#F5B81C] font-extrabold px-5 py-2.5 rounded-xl text-xs transition shadow-sm flex items-center gap-1.5 w-full sm:w-auto justify-center"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Mitra</span>
        </button>
      </form>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 font-bold text-slate-600">
            <tr>
              <th className="p-3">Nama Mitra</th>
              <th className="p-3">Kategori</th>
              <th className="p-3 text-center">Status</th>
              <th className="p-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {partners.map(p => (
              <tr key={p.id} className="hover:bg-slate-50/50">
                <td className="p-3 font-bold text-slate-900">{p.name}</td>
                <td className="p-3">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${p.type === 'AIRLINE' ? 'bg-indigo-50 text-indigo-700' : 'bg-emerald-50 text-emerald-700'}`}>
                    {p.type}
                  </span>
                </td>
                <td className="p-3 text-center">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700">Aktif</span>
                </td>
                <td className="p-3 text-right">
                  <button onClick={() => handleDelete(p.id)} className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {partners.length === 0 && (
              <tr><td colSpan={4} className="p-6 text-center text-slate-400">Belum ada mitra terdaftar.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
