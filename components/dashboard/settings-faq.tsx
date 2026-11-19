'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, HelpCircle } from 'lucide-react';

export function SettingsFaqSection() {
  const [faqs, setFaqs] = useState<any[]>([]);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [sortOrder, setSortOrder] = useState(0);
  const [loading, setLoading] = useState(false);

  const loadFaqs = useCallback(() => {
    fetch('/api/admin/faqs')
      .then(r => r.json())
      .then(d => {
        if (d.success) setFaqs(d.faqs || []);
      });
  }, []);

  useEffect(() => { loadFaqs(); }, [loadFaqs]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question || !answer) return;
    setLoading(true);
    const res = await fetch('/api/admin/faqs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'ADD_FAQ', question, answer, sort_order: sortOrder }),
    });
    const d = await res.json();
    const showToast = (window as any).__showAdminToast;
    if (showToast) showToast(d.message, d.success ? 'success' : 'error');
    if (d.success) {
      setQuestion('');
      setAnswer('');
      setSortOrder(0);
      loadFaqs();
    }
    setLoading(false);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Hapus pertanyaan FAQ ini?')) return;
    const res = await fetch('/api/admin/faqs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'DELETE_FAQ', id }),
    });
    const d = await res.json();
    const showToast = (window as any).__showAdminToast;
    if (showToast) showToast(d.message, d.success ? 'success' : 'error');
    if (d.success) loadFaqs();
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-xs mt-6">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-emerald-600" /> Kelola Pertanyaan Umum (FAQ Publik)
        </h3>
        <p className="text-xs text-slate-500 mt-1">Tambah, ubah, atau hapus daftar pertanyaan dan jawaban yang tampil di bagian bawah halaman utama website.</p>
      </div>

      <form onSubmit={handleAdd} className="space-y-4 bg-slate-50/60 p-4 rounded-2xl border border-slate-200">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Pertanyaan (Question) *</label>
          <input
            type="text"
            placeholder="Cth: Apakah pembayaran DP bisa dicicil?"
            value={question}
            onChange={e => setQuestion(e.target.value)}
            className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs bg-white outline-none font-medium"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Jawaban (Answer) *</label>
          <textarea
            rows={3}
            placeholder="Tuliskan jawaban yang jelas dan informatif bagi calon jamaah..."
            value={answer}
            onChange={e => setAnswer(e.target.value)}
            className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs bg-white outline-none resize-none"
            required
          ></textarea>
        </div>
        <div className="flex items-center justify-between gap-4">
          <div className="w-32">
            <label className="block text-xs font-bold text-slate-700 mb-1">Urutan (Sort)</label>
            <input
              type="number"
              value={sortOrder}
              onChange={e => setSortOrder(Number(e.target.value))}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-xs bg-white outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-slate-900 hover:bg-black text-[#F5B81C] font-extrabold px-6 py-2.5 rounded-xl text-xs transition shadow-sm flex items-center gap-1.5 self-end"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah FAQ</span>
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {faqs.map(f => (
          <div key={f.id} className="border border-slate-200 rounded-2xl p-4 flex justify-between items-start bg-white shadow-2xs">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400">Urutan: {f.sort_order}</span>
              <h4 className="font-extrabold text-slate-900 text-sm">{f.question}</h4>
              <p className="text-xs text-slate-600 leading-relaxed">{f.answer}</p>
            </div>
            <button onClick={() => handleDelete(f.id)} className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition shrink-0 ml-4">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
        {faqs.length === 0 && (
          <p className="text-center py-6 text-xs text-slate-400">Belum ada FAQ terdaftar.</p>
        )}
      </div>
    </div>
  );
}
