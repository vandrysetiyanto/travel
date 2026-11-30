'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AgentNavbar from '@/components/agent/AgentNavbar';
import Footer from '@/components/Footer';
import PilgrimCard, { PilgrimData } from '@/components/PilgrimCard';
import type { OCRResult } from '@/components/OCRUploader';
import { formatRupiah } from '@/lib/utils';
import { ArrowLeft, ArrowRight, CheckCircle, Plus, Sparkles } from 'lucide-react';

export default function AgentRegisterPage() {
  const router = useRouter();
  const [batches, setBatches] = useState<any[]>([]);
  const [selectedBatchId, setSelectedBatchId] = useState<number | ''>('');
  const [selectedBatch, setSelectedBatch] = useState<any | null>(null);

  const [applicant, setApplicant] = useState({ name: '', phone: '', notes: '' });
  const [pilgrims, setPilgrims] = useState<PilgrimData[]>([
    { nik: '', no_kk: '', full_name: '', gender: 'L', birth_place: '', birth_date: '', phone: '', address: '', passport_number: '', passport_expiry: '' }
  ]);
  const [activePilgrimTab, setActivePilgrimTab] = useState<number>(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successResult, setSuccessResult] = useState<any | null>(null);

  useEffect(() => {
    fetch('/api/master/packages')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.batches) {
          setBatches(data.batches);
          if (data.batches.length > 0) {
            setSelectedBatchId(data.batches[0].id);
            setSelectedBatch(data.batches[0]);
          }
        }
      });
  }, []);

  const handleBatchChange = (batchId: number) => {
    setSelectedBatchId(batchId);
    setSelectedBatch(batches.find((item) => item.id === batchId) || null);
  };

  const handleAddPilgrim = () => {
    const newPilgrims = [...pilgrims, { nik: '', no_kk: '', full_name: '', gender: 'L', birth_place: '', birth_date: '', phone: '', address: '', passport_number: '', passport_expiry: '' }];
    setPilgrims(newPilgrims);
    setActivePilgrimTab(newPilgrims.length - 1);
  };

  const updatePilgrim = (index: number, field: keyof PilgrimData, value: string) => {
    const updated = [...pilgrims];
    updated[index][field] = value;
    setPilgrims(updated);
    if (index === 0) {
      if (field === 'full_name' && !applicant.name) setApplicant((p) => ({ ...p, name: value }));
      if (field === 'phone' && !applicant.phone) setApplicant((p) => ({ ...p, phone: value }));
    }
  };

  const handleOCR = (index: number, data: OCRResult) => {
    const updated = [...pilgrims];
    if (data.nik) updated[index].nik = data.nik;
    if (data.noKK) updated[index].no_kk = data.noKK;
    if (data.fullName) updated[index].full_name = data.fullName;
    if (data.birthPlace) updated[index].birth_place = data.birthPlace;
    if (data.birthDate) updated[index].birth_date = data.birthDate;
    if (data.gender) updated[index].gender = data.gender;
    if (data.address) updated[index].address = data.address;
    setPilgrims(updated);
    if (index === 0 && data.fullName) {
      setApplicant((p) => ({ ...p, name: data.fullName! }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!selectedBatchId) return setError('Pilih jadwal batch terlebih dahulu.');
    if (!applicant.name || !applicant.phone) return setError('Lengkapi nama dan WhatsApp kontak penanggung jawab.');

    for (let i = 0; i < pilgrims.length; i++) {
      if (!pilgrims[i].full_name || !pilgrims[i].nik) {
        setActivePilgrimTab(i);
        return setError(`Nama Lengkap dan NIK Jemaah #${i + 1} wajib diisi.`);
      }
    }

    setLoading(true);
    try {
      const res = await fetch('/api/agent/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          batch_id: selectedBatchId,
          applicant_name: applicant.name,
          applicant_phone: applicant.phone,
          notes: applicant.notes,
          pilgrims,
        }),
      });
      const resData = await res.json();
      if (resData.success) {
        setSuccessResult(resData);
      } else {
        setError(resData.message || 'Gagal mendaftarkan jemaah.');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const totalPrice = selectedBatch ? selectedBatch.price * pilgrims.length : 0;
  const estimatedCommission = pilgrims.length * 500000;

  if (successResult) {
    return (
      <div className="flex flex-col min-h-screen bg-slate-50">
        <AgentNavbar />
        <main className="max-w-xl mx-auto px-4 py-16 flex-1 w-full flex items-center justify-center">
          <div className="bg-white p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-xl text-center space-y-6 w-full">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-10 h-10" />
            </div>
            <div>
              <span className="bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full">BERHASIL DIBUAT OLEH AGEN</span>
              <h1 className="text-2xl font-black text-slate-900 mt-2">Pendaftaran Jemaah Disimpan</h1>
              <p className="text-xs text-slate-500 mt-1">Kode Booking: <strong className="font-mono text-slate-900">{successResult.booking_code}</strong></p>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl text-left text-xs space-y-1.5">
              <p className="text-emerald-900 font-bold">Informasi Komisi Mitra:</p>
              <p className="text-emerald-800">Komisi sebesar <strong>{formatRupiah(estimatedCommission)}</strong> telah dicatat dengan status <span className="underline font-bold">PENDING</span> dan akan aktif otomatis setelah jemaah melunasi pembayaran.</p>
            </div>
            <button
              onClick={() => router.push('/agent/dashboard')}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 rounded-xl text-xs transition cursor-pointer shadow-md"
            >
              Kembali ke Dasbor Mitra
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 pb-16">
      <AgentNavbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 flex-1 w-full space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-black text-slate-900">Pendaftaran Jamaah (Mitra Agen)</h1>
            <p className="text-xs text-slate-500">Daftarkan jemaah baru melalui portal mitra Anda dengan OCR Scan KTP.</p>
          </div>
          <button
            onClick={() => router.push('/agent/dashboard')}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-4 py-2 rounded-xl text-xs transition flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Dasbor</span>
          </button>
        </div>

        {error && <div className="bg-red-50 text-red-700 border border-red-200 p-4 rounded-xl text-xs font-medium">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* STEP 1: Select Batch */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-black text-slate-900 border-b pb-3">1. Pilih Jadwal Keberangkatan</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {batches.map((b) => {
                const isSelected = selectedBatchId === b.id;
                return (
                  <div
                    key={b.id}
                    onClick={() => handleBatchChange(b.id)}
                    className={`cursor-pointer rounded-2xl border-2 p-4 transition text-xs space-y-2 relative ${
                      isSelected ? 'border-emerald-600 bg-emerald-50/40 shadow-sm' : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="font-extrabold text-slate-900 text-sm">{b.package_name} ({b.batch_name})</div>
                    <div className="text-slate-500 font-mono">Keberangkatan: {b.departure_date}</div>
                    <div className="text-emerald-700 font-mono font-black">{formatRupiah(b.price)} / pax</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* STEP 2: Applicant Contact */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-black text-slate-900 border-b pb-3">2. Kontak Penanggung Jawab / Pemesan</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nama Pemesan *</label>
                <input
                  type="text"
                  value={applicant.name}
                  onChange={(e) => setApplicant({ ...applicant, name: e.target.value })}
                  className="w-full bg-slate-50 border rounded-xl px-3.5 py-2.5 font-bold"
                  placeholder="Nama Lengkap"
                  required
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">No. WhatsApp *</label>
                <input
                  type="tel"
                  value={applicant.phone}
                  onChange={(e) => setApplicant({ ...applicant, phone: e.target.value })}
                  className="w-full bg-slate-50 border rounded-xl px-3.5 py-2.5 font-mono font-bold"
                  placeholder="08xxxxxxxxxx"
                  required
                />
              </div>
            </div>
          </div>

          {/* STEP 3: Pilgrims Tabbed & OCR */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <div>
                <h3 className="text-sm font-black text-slate-900">3. Data Jemaah ({pilgrims.length} Orang)</h3>
                <p className="text-xs text-slate-500">Gunakan fitur Scan KTP di bawah untuk pengisian otomatis.</p>
              </div>
              <button
                type="button"
                onClick={handleAddPilgrim}
                className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-300 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Jemaah</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {pilgrims.map((p, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActivePilgrimTab(i)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold transition ${
                    activePilgrimTab === i ? 'bg-slate-900 text-white shadow-md' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Jemaah #{i + 1} {p.full_name ? `: ${p.full_name.split(' ')[0]}` : ''}
                </button>
              ))}
            </div>

            <div className="pt-2">
              <PilgrimCard
                index={activePilgrimTab}
                pilgrim={pilgrims[activePilgrimTab]}
                canRemove={pilgrims.length > 1}
                onUpdate={updatePilgrim}
                onRemove={(idx) => setPilgrims(pilgrims.filter((_, i) => i !== idx))}
                onOCR={handleOCR}
              />
            </div>
          </div>

          {/* Live Commission Preview & Submit */}
          <div className="bg-gradient-to-r from-amber-50 to-emerald-50 border border-amber-200 p-6 rounded-3xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-amber-800 text-xs font-black uppercase tracking-wider">
                <Sparkles className="w-4 h-4" />
                <span>Estimasi Komisi Mitra Anda</span>
              </div>
              <p className="text-2xl font-black font-mono text-emerald-800">{formatRupiah(estimatedCommission)}</p>
              <p className="text-[11px] text-slate-600">Total Tagihan Jemaah: <strong className="font-mono">{formatRupiah(totalPrice)}</strong> ({pilgrims.length} Orang)</p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 text-white font-bold px-8 py-4 rounded-2xl text-xs transition cursor-pointer shadow-lg disabled:opacity-50"
            >
              {loading ? 'Menyimpan Pendaftaran...' : 'Ajukan Pendaftaran Jemaah'}
            </button>
          </div>
        </form>
      </main>
      <Footer />
    </div>
  );
}
