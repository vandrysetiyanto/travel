'use client';

import { useState } from 'react';

export function SettingsResetSection() {
  const [resetPassword, setResetPassword] = useState('');
  const [resetConfirmed, setResetConfirmed] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  const handleResetTransactions = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetConfirmed) {
      const showToast = (window as any).__showAdminToast;
      if (showToast) showToast('Harap centang konfirmasi penghapusan data.', 'error');
      return;
    }
    if (!resetPassword) {
      const showToast = (window as any).__showAdminToast;
      if (showToast) showToast('Masukkan password akun Owner untuk verifikasi.', 'error');
      return;
    }
    if (!confirm('PERINGATAN KERAS: Seluruh riwayat transaksi, pembayaran, dan buku besar akan dihapus permanen! Lanjutkan?')) return;

    setResetLoading(true);
    try {
      const res = await fetch('/api/admin/settings/reset-transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: resetPassword }),
      });
      const d = await res.json();
      const showToast = (window as any).__showAdminToast;
      if (showToast) {
        showToast(d.message, d.success ? 'success' : 'error');
      }
      if (d.success) {
        setResetPassword('');
        setResetConfirmed(false);
        setTimeout(() => window.location.reload(), 1500);
      }
    } catch {
      const showToast = (window as any).__showAdminToast;
      if (showToast) showToast('Gagal menghubungi server.', 'error');
    }
    setResetLoading(false);
  };

  return (
    <div className="bg-rose-50/60 rounded-2xl border border-rose-200 p-6 space-y-4 mt-8">
      <div className="border-b border-rose-200 pb-3">
        <h3 className="text-base font-black text-rose-900 flex items-center gap-2">
          ⚠️ Zona Berbahaya: Reset Data Transaksi
        </h3>
        <p className="text-xs text-rose-700 mt-0.5">
          Tindakan ini akan menghapus seluruh data transaksional (transaksi booking, riwayat pembayaran, buku besar/ledger, komisi, dan handover) secara permanen. Data master seperti jamaah dan paket tidak akan terhapus.
        </p>
      </div>

      <form onSubmit={handleResetTransactions} className="space-y-4 max-w-xl">
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-xs font-bold text-rose-900 cursor-pointer">
            <input
              type="checkbox"
              checked={resetConfirmed}
              onChange={e => setResetConfirmed(e.target.checked)}
              className="rounded border-rose-300 text-rose-600 focus:ring-rose-500"
            />
            <span>Saya mengerti konsekuensi penghapusan permanen data transaksi ini</span>
          </label>
        </div>

        <div>
          <label className="block text-xs font-bold text-rose-900 mb-1">Password Verifikasi (Akun Owner) *</label>
          <input
            type="password"
            placeholder="Masukkan password akun Anda"
            value={resetPassword}
            onChange={e => setResetPassword(e.target.value)}
            className="w-full border border-rose-300 rounded-xl px-3.5 py-2.5 text-xs bg-white focus:ring-2 focus:ring-rose-600 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={resetLoading || !resetConfirmed}
          className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs transition disabled:opacity-40 shadow-sm"
        >
          {resetLoading ? 'Memproses Reset...' : '⚠️ Reset Seluruh Data Transaksi'}
        </button>
      </form>
    </div>
  );
}
