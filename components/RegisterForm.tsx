'use client';

import React, { useState, useEffect } from 'react';
import PilgrimCard, { PilgrimData } from '@/components/PilgrimCard';
import type { OCRResult } from '@/components/OCRUploader';
import { formatRupiah } from '@/lib/utils';
import { useSearchParams, useRouter } from 'next/navigation';
import { Plus, CheckCircle, ArrowRight, ArrowLeft } from 'lucide-react';

export default function RegisterForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const preSelectedPkg = searchParams.get('package_id');

  const [step, setStep] = useState<number>(1);
  const [batches, setBatches] = useState<any[]>([]);
  const [selectedBatchId, setSelectedBatchId] = useState<number | ''>('');
  const [selectedBatch, setSelectedBatch] = useState<any | null>(null);

  const [applicant, setApplicant] = useState({ name: '', phone: '', email: '', notes: '' });
  const [pilgrims, setPilgrims] = useState<PilgrimData[]>([
    { nik: '', no_kk: '', full_name: '', gender: 'L', birth_place: '', birth_date: '', phone: '', address: '', passport_number: '', passport_expiry: '' }
  ]);
  const [activePilgrimTab, setActivePilgrimTab] = useState<number>(0);

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [recoveredCode, setRecoveredCode] = useState<string | null>(null);

  useEffect(() => {
    const lastCode = localStorage.getItem('last_booking_code');
    if (lastCode) {
      setRecoveredCode(lastCode);
    }

    fetch('/api/master/packages')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.batches) {
          setBatches(data.batches);
          if (preSelectedPkg) {
            const matched = data.batches.find((b: any) => b.package_id === parseInt(preSelectedPkg));
            if (matched) {
              setSelectedBatchId(matched.id);
              setSelectedBatch(matched);
            }
          } else if (data.batches.length > 0) {
            setSelectedBatchId(data.batches[0].id);
            setSelectedBatch(data.batches[0]);
          }
        }
      });
  }, [preSelectedPkg]);

  const handleBatchChange = (batchId: number) => {
    setSelectedBatchId(batchId);
    setSelectedBatch(batches.find((item) => item.id === batchId) || null);
  };

  const handleAddPilgrim = () => {
    const newPilgrims = [...pilgrims, { nik: '', no_kk: '', full_name: '', gender: 'L', birth_place: '', birth_date: '', phone: '', address: '', passport_number: '', passport_expiry: '' }];
    setPilgrims(newPilgrims);
    setActivePilgrimTab(newPilgrims.length - 1);
  };

  const handleRemovePilgrim = (index: number) => {
    if (pilgrims.length > 1) {
      setPilgrims(pilgrims.filter((_, i) => i !== index));
      setActivePilgrimTab((prev) => Math.max(0, prev - 1));
    }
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

  const handleCopyApplicantToFirstPilgrim = () => {
    if (!applicant.name && !applicant.phone) return;
    const updated = [...pilgrims];
    if (applicant.name) updated[0].full_name = applicant.name;
    if (applicant.phone) updated[0].phone = applicant.phone;
    setPilgrims(updated);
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
    if (data.passportNumber) updated[index].passport_number = data.passportNumber;
    if (data.passportExpiry) updated[index].passport_expiry = data.passportExpiry;
    setPilgrims(updated);
    if (index === 0 && data.fullName) {
      const ocrName = data.fullName;
      setApplicant((p) => ({ ...p, name: ocrName }));
    }
  };

  const validateStep = (targetStep: number) => {
    setError(null);
    if (targetStep > step) {
      if (step === 1) {
        if (!selectedBatchId) {
          setError('Silakan pilih jadwal keberangkatan batch terlebih dahulu.');
          return false;
        }
      } else if (step === 2) {
        if (!applicant.name || !applicant.phone) {
          setError('Lengkapi nama penanggung jawab dan nomor WhatsApp.');
          return false;
        }
        for (let i = 0; i < pilgrims.length; i++) {
          if (!pilgrims[i].full_name || !pilgrims[i].nik) {
            setError(`Nama Lengkap dan NIK Jemaah #${i + 1} wajib diisi.`);
            setActivePilgrimTab(i);
            return false;
          }
        }
      }
    }
    return true;
  };

  const nextStep = () => {
    if (validateStep(step + 1)) {
      setStep((s) => Math.min(3, s + 1));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const prevStep = () => {
    setError(null);
    setStep((s) => Math.max(1, s - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!selectedBatchId) return setError('Pilih jadwal keberangkatan batch terlebih dahulu.');
    if (!applicant.name || !applicant.phone) return setError('Lengkapi nama dan WhatsApp penanggung jawab.');

    for (let i = 0; i < pilgrims.length; i++) {
      if (!pilgrims[i].full_name || !pilgrims[i].nik) {
        setActivePilgrimTab(i);
        return setError(`Nama Lengkap dan NIK Jemaah #${i + 1} wajib diisi.`);
      }
    }

    setLoading(true);
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          batch_id: selectedBatchId,
          applicant_name: applicant.name,
          applicant_phone: applicant.phone,
          applicant_email: applicant.email,
          registration_type: 'ONLINE',
          notes: applicant.notes,
          pilgrims,
        }),
      });
      const resData = await res.json();
      if (resData.success) {
        localStorage.setItem('last_booking_code', resData.booking_code);
        setSubmitted(resData);
      } else {
        setError(resData.message || 'Gagal mengirim pendaftaran.');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const totalPrice = selectedBatch ? selectedBatch.price * pilgrims.length : 0;

  if (submitted) {
    const waText = encodeURIComponent(`Halo, berikut adalah rincian Pendaftaran Umroh saya:\n\nKode Booking: *${submitted.booking_code}*\nTotal Tagihan: *${formatRupiah(submitted.total_amount)}*\n\nSilakan cek status di https://travel.idigivice.com/track?code=${submitted.booking_code}`);
    return (
      <div className="bg-white p-8 sm:p-10 rounded-3xl border border-slate-300 text-center space-y-6 printable-card max-w-xl mx-auto shadow-xl">
        <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto print:hidden">
          <CheckCircle className="w-10 h-10" />
        </div>
        <div className="border-b pb-4">
          <span className="text-[10px] font-black tracking-widest text-emerald-600 uppercase bg-emerald-50 px-3 py-1 rounded-full">KARTU BUKTI PENDAFTARAN UMROH</span>
          <h1 className="text-2xl font-black text-slate-900 mt-2">BPU Al-Barakah Travel</h1>
          <p className="text-xs text-slate-500">Tiket / Kartu Booking Resmi (Format A5)</p>
        </div>

        <div className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl p-6 text-left space-y-4">
          <div className="flex justify-between items-center border-b pb-3">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">KODE BOOKING</span>
              <p className="text-2xl sm:text-3xl font-mono font-black text-slate-900 tracking-wider mt-0.5">{submitted.booking_code}</p>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">STATUS</span>
              <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-xs font-bold">BELUM LUNAS</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-slate-400 block">Pemesan / Penanggung Jawab:</span>
              <strong className="text-slate-900 text-sm">{applicant.name} ({applicant.phone})</strong>
            </div>
            <div>
              <span className="text-slate-400 block">Jumlah Jemaah:</span>
              <strong className="text-slate-900 text-sm font-mono">{pilgrims.length} Orang</strong>
            </div>
            <div className="col-span-2 pt-2 border-t">
              <span className="text-slate-400 block">Total Tagihan Pembayaran:</span>
              <strong className="text-emerald-700 font-mono text-lg">{formatRupiah(submitted.total_amount)}</strong>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-3 print:hidden pt-2">
          <button
            onClick={() => router.push(`/track?code=${submitted.booking_code}`)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3 rounded-xl transition inline-flex items-center justify-center gap-2 cursor-pointer text-xs shadow-md"
          >
            <span>Cek Status & Upload Bayar</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <a
            href={`https://wa.me/?text=${waText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold px-6 py-3 rounded-xl transition inline-flex items-center justify-center gap-2 cursor-pointer text-xs"
          >
            <span>💬 Kirim ke WhatsApp Saya</span>
          </a>
          <button
            onClick={() => window.print()}
            className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-6 py-3 rounded-xl transition inline-flex items-center justify-center gap-2 cursor-pointer text-xs shadow-md"
          >
            <span>🖨️ Cetak Kartu (PDF)</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Formulir Pendaftaran Umroh</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">Daftar online mandiri tanpa login. Ikuti 3 langkah mudah di bawah ini.</p>
      </div>

      {recoveredCode && (
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs font-bold text-amber-900 gap-3">
          <span>⚠️ Anda memiliki pemesanan sebelumnya (Kode: <strong className="font-mono">{recoveredCode}</strong>).</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(recoveredCode);
                alert("Kode booking berhasil disalin!");
              }}
              className="bg-amber-200 hover:bg-amber-300 text-amber-900 px-3.5 py-1.5 rounded-xl cursor-pointer flex items-center gap-1"
            >
              📋 Salin Kode
            </button>
            <button
              type="button"
              onClick={() => router.push(`/track?code=${recoveredCode}`)}
              className="bg-amber-600 hover:bg-amber-700 text-white px-3.5 py-1.5 rounded-xl cursor-pointer"
            >
              Buka Transaksi
            </button>
          </div>
        </div>
      )}

      {/* Progress Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between text-xs font-bold">
        <div className={`flex items-center gap-2 ${step >= 1 ? 'text-emerald-600' : 'text-slate-400'}`}>
          <span className={`w-7 h-7 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'}`}>1</span>
          <span className="hidden sm:inline">Pilih Paket</span>
        </div>
        <div className={`flex-1 h-1 mx-4 ${step >= 2 ? 'bg-emerald-600' : 'bg-slate-200'}`}></div>
        <div className={`flex items-center gap-2 ${step >= 2 ? 'text-emerald-600' : 'text-slate-400'}`}>
          <span className={`w-7 h-7 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'}`}>2</span>
          <span className="hidden sm:inline">Data Jemaah</span>
        </div>
        <div className={`flex-1 h-1 mx-4 ${step >= 3 ? 'bg-emerald-600' : 'bg-slate-200'}`}></div>
        <div className={`flex items-center gap-2 ${step >= 3 ? 'text-emerald-600' : 'text-slate-400'}`}>
          <span className={`w-7 h-7 rounded-full flex items-center justify-center ${step >= 3 ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'}`}>3</span>
          <span className="hidden sm:inline">Konfirmasi</span>
        </div>
      </div>

      {error && <div className="bg-red-50 text-red-700 border border-red-200 p-4 rounded-xl text-sm font-medium">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* STEP 1: Select Package & Batch (Visual Card Grid) */}
        {step === 1 && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 space-y-5 shadow-sm">
            <h3 className="text-base font-black text-slate-900 border-b pb-3">Langkah 1: Pilih Paket & Jadwal Keberangkatan</h3>
            
            {batches.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">Memuat jadwal keberangkatan...</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {batches.map((b) => {
                  const isSelected = selectedBatchId === b.id;
                  return (
                    <div
                      key={b.id}
                      onClick={() => handleBatchChange(b.id)}
                      className={`cursor-pointer rounded-2xl border-2 p-5 transition-all text-xs space-y-3 relative ${
                        isSelected 
                          ? 'border-emerald-600 bg-emerald-50/40 shadow-md ring-2 ring-emerald-500/20' 
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      {isSelected && (
                        <div className="absolute top-4 right-4 w-6 h-6 bg-emerald-600 text-white rounded-full flex items-center justify-center font-bold text-xs">
                          ✓
                        </div>
                      )}
                      <div>
                        <span className="bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase">{b.category || 'Umroh Reguler'}</span>
                        <h4 className="font-extrabold text-sm text-slate-900 mt-2">{b.package_name}</h4>
                        <p className="text-slate-500 text-[11px] mt-0.5">Batch: <strong>{b.batch_name}</strong></p>
                      </div>

                      <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-[11px]">
                        <div>
                          <span className="text-slate-400 block">Keberangkatan:</span>
                          <strong className="text-slate-800 font-mono">{b.departure_date}</strong>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Durasi:</span>
                          <strong className="text-slate-800">{b.duration_days || 9} Hari</strong>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex justify-between items-center">
                        <span className="text-slate-500 font-medium">Harga / Pax:</span>
                        <span className="font-mono font-black text-emerald-700 text-sm">{formatRupiah(b.price)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="pt-4 flex justify-end">
              <button
                type="button"
                onClick={nextStep}
                disabled={!selectedBatchId}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-8 py-3.5 rounded-2xl text-xs transition inline-flex items-center gap-2 cursor-pointer shadow-md disabled:opacity-50"
              >
                <span>Lanjut</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Applicant & Tabbed Pilgrim Details */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-4 shadow-sm">
              <h3 className="text-base font-black text-slate-900 border-b pb-3">Langkah 2A: Kontak Pemesan / Penanggung Jawab</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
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
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Email (Opsional)</label>
                  <input
                    type="email"
                    value={applicant.email}
                    onChange={(e) => setApplicant({ ...applicant, email: e.target.value })}
                    className="w-full bg-slate-50 border rounded-xl px-3.5 py-2.5 font-mono"
                    placeholder="email@domain.com"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-4 shadow-sm">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b pb-3 gap-3">
                <div>
                  <h3 className="text-base font-black text-slate-900">Langkah 2B: Data Jemaah ({pilgrims.length} Orang)</h3>
                  <p className="text-xs text-slate-500">Pilih tab jemaah di bawah untuk mengisi data.</p>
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

              {/* Pilgrim Tabs */}
              <div className="flex flex-wrap gap-2 pt-1">
                {pilgrims.map((p, i) => {
                  const isComplete = p.full_name && p.nik;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setActivePilgrimTab(i)}
                      className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                        activePilgrimTab === i
                          ? 'bg-slate-900 text-white shadow-md'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      <span>Jemaah #{i + 1} {p.full_name ? `: ${p.full_name.split(' ')[0]}` : ''}</span>
                      <span className={`w-2 h-2 rounded-full ${isComplete ? 'bg-emerald-400' : 'bg-amber-400'}`} title={isComplete ? 'Lengkap' : 'Belum lengkap'}></span>
                    </button>
                  );
                })}
              </div>

              {/* Copy Applicant Shortcut */}
              {activePilgrimTab === 0 && (
                <div className="bg-blue-50 border border-blue-200 p-3 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs">
                  <span className="text-blue-900 font-medium">Apakah Jemaah #1 adalah Pemesan sendiri?</span>
                  <button
                    type="button"
                    onClick={handleCopyApplicantToFirstPilgrim}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3 py-1.5 rounded-lg transition cursor-pointer text-[11px]"
                  >
                    Salin Data Pemesan ke Jemaah #1
                  </button>
                </div>
              )}

              {/* Active Pilgrim Card */}
              <div className="pt-2">
                <PilgrimCard
                  index={activePilgrimTab}
                  pilgrim={pilgrims[activePilgrimTab]}
                  canRemove={pilgrims.length > 1}
                  onUpdate={updatePilgrim}
                  onRemove={handleRemovePilgrim}
                  onOCR={handleOCR}
                />
              </div>
            </div>

            <div className="pt-2 flex justify-between gap-3">
              <button
                type="button"
                onClick={prevStep}
                className="px-6 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-xs transition cursor-pointer flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali</span>
              </button>
              <button
                type="button"
                onClick={nextStep}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-8 py-3.5 rounded-2xl text-xs transition inline-flex items-center gap-2 cursor-pointer shadow-md"
              >
                <span>Lanjut</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Review & Submit */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 space-y-6 shadow-sm">
              <h3 className="text-base font-black text-slate-900 border-b pb-3">Langkah 3: Ringkasan & Konfirmasi Pendaftaran</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
                <div className="bg-slate-50 p-4 rounded-2xl border space-y-2">
                  <p className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">Paket & Jadwal</p>
                  <p className="font-bold text-slate-900 text-sm">{selectedBatch?.package_name} ({selectedBatch?.batch_name})</p>
                  <p className="text-slate-600">Keberangkatan: <strong className="font-mono">{selectedBatch?.departure_date}</strong></p>
                  <p className="text-slate-600">Harga / Pax: <strong className="font-mono text-emerald-700">{formatRupiah(selectedBatch?.price || 0)}</strong></p>
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border space-y-2">
                  <p className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">Kontak Pemesan</p>
                  <p className="font-bold text-slate-900 text-sm">{applicant.name}</p>
                  <p className="text-slate-600">WhatsApp: <strong className="font-mono">{applicant.phone}</strong></p>
                  <p className="text-slate-600">Jumlah Jemaah: <strong className="font-mono text-emerald-700">{pilgrims.length} Orang</strong></p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">Daftar Jemaah ({pilgrims.length})</p>
                <div className="space-y-2">
                  {pilgrims.map((p, i) => (
                    <div key={i} className="bg-slate-50 p-3 rounded-xl border flex justify-between items-center text-xs">
                      <div>
                        <span className="font-bold text-slate-900">#{i + 1}. {p.full_name || '(Belum diisi)'}</span>
                        <span className="text-slate-500 ml-2 font-mono">NIK: {p.nik || '-'}</span>
                      </div>
                      <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded text-[10px] font-bold">{p.gender === 'L' ? 'Laki-laki' : 'Perempuan'}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-emerald-50 border border-emerald-200 p-5 rounded-2xl flex justify-between items-center">
                <div>
                  <span className="text-xs text-emerald-800 font-bold block uppercase">Total Tagihan Keseluruhan</span>
                  <span className="text-2xl sm:text-3xl font-black font-mono text-emerald-900">{formatRupiah(totalPrice)}</span>
                </div>
                <div className="text-right text-xs text-emerald-800 font-medium">
                  DP / Pelunasan menyusul<br/>setelah invoice terbit
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-between gap-3">
              <button
                type="button"
                onClick={prevStep}
                className="px-6 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-xs transition cursor-pointer flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali</span>
              </button>
              <button
                type="submit"
                disabled={loading}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-8 py-3.5 rounded-2xl text-xs sm:text-sm transition inline-flex items-center gap-2 cursor-pointer shadow-lg disabled:opacity-50"
              >
                {loading ? 'Memproses Pendaftaran...' : 'Simpan'}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
