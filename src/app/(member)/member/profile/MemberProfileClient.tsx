'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChangePasswordCard } from '@/components/ChangePasswordCard';
import { formatBillingSuffix, formatCategoryLabel, formatIdr } from '@/lib/club-info';

interface ProfileData {
  id: number;
  name: string;
  email: string;
  role: string;
  accountStatus: string;
  category: string | null;
  package: {
    code: string;
    name: string;
    priceIdr: number;
    billingType: string;
    trainingMode: string;
    frequencyNote: string;
  } | null;
  phone: string | null;
  birthDate: string | null;
  gender: string | null;
  address: string | null;
}

export function MemberProfileClient() {
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [gender, setGender] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/v1/members/me', { cache: 'no-store' });
        const json = await res.json();
        if (!res.ok) {
          setFeedback({ type: 'err', text: json?.error?.message || 'Gagal memuat profil.' });
          return;
        }
        const d = json.data as ProfileData;
        setProfile(d);
        setName(d.name);
        setPhone(d.phone ?? '');
        setBirthDate(d.birthDate ?? '');
        setGender(d.gender ?? '');
        setAddress(d.address ?? '');
      } catch {
        setFeedback({ type: 'err', text: 'Tidak dapat terhubung ke server.' });
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/v1/members/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim() || null,
          birth_date: birthDate || null,
          gender: gender || null,
          address: address.trim() || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json?.error?.message || 'Gagal menyimpan profil.' });
        return;
      }
      setProfile(json.data.profile as ProfileData);
      setFeedback({ type: 'ok', text: 'Profil pribadi Anda berhasil diperbarui.' });
      router.refresh();
    } catch {
      setFeedback({ type: 'err', text: 'Terjadi gangguan koneksi.' });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-[#525860]">Memuat profil...</p>;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="border-b border-[#E4E1D8] pb-4">
        <p className="text-xs font-bold uppercase tracking-wider text-[#9A280A]">Perangkat &amp; Akun</p>
        <h1 className="font-display text-4xl font-extrabold uppercase text-[#111315] leading-none mt-1">
          Profil Saya
        </h1>
        <p className="text-sm text-[#525860] mt-2">
          Perbarui informasi pribadi Anda. Jalur keanggotaan, paket, dan status akun dilindungi sistem.
        </p>
      </div>

      {profile && (
        <div className="bg-[#111315] text-white rounded-xl p-5 sm:p-6 space-y-4 border-t-4 border-[#C83812]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-display text-3xl font-extrabold uppercase leading-none">{profile.name}</p>
              <p className="text-sm text-neutral-300 mt-1">{profile.email}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="text-xs font-semibold px-2.5 py-1 rounded border border-[#353B45] bg-[#1B1E23] text-neutral-100">
                Role: {profile.role}
              </span>
              <span className="text-xs font-semibold px-2.5 py-1 rounded bg-[#C83812] text-white">
                {formatCategoryLabel(profile.category)}
              </span>
              <span className="text-xs font-semibold px-2.5 py-1 rounded border border-[#353B45] bg-[#1B1E23] text-neutral-100">
                {profile.accountStatus}
              </span>
            </div>
          </div>

          {profile.package && (
            <div className="border-t border-[#2B3038] pt-3.5 text-xs text-neutral-300 flex flex-wrap justify-between gap-2">
              <span>
                Paket Aktif: <strong className="text-white">{profile.package.name}</strong> ({profile.package.trainingMode})
              </span>
              <span className="font-bold text-[#FF9E85] tabular-nums">
                {formatIdr(profile.package.priceIdr)}{formatBillingSuffix(profile.package.billingType)}
              </span>
            </div>
          )}
        </div>
      )}

      {feedback && (
        <div
          role={feedback.type === 'err' ? 'alert' : 'status'}
          className={`rounded-md border px-4 py-3 text-sm ${
            feedback.type === 'ok'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
              : 'border-red-300 bg-red-50 text-red-800'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="frc-card p-5 sm:p-6 space-y-4">
        <div>
          <label htmlFor="name" className="block text-sm font-semibold text-[#111315] mb-1">
            Nama Lengkap
          </label>
          <input
            id="name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3.5 py-2 text-sm text-[#111315]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="phone" className="block text-sm font-semibold text-[#111315] mb-1">
              Nomor Telepon
            </label>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="08xxxxxxxxxx"
              className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3.5 py-2 text-sm text-[#111315]"
            />
          </div>

          <div>
            <label htmlFor="birthDate" className="block text-sm font-semibold text-[#111315] mb-1">
              Tanggal Lahir
            </label>
            <input
              id="birthDate"
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3.5 py-2 text-sm text-[#111315] tabular-nums"
            />
          </div>
        </div>

        <div>
          <label htmlFor="gender" className="block text-sm font-semibold text-[#111315] mb-1">
            Jenis Kelamin
          </label>
          <select
            id="gender"
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3.5 py-2 text-sm text-[#111315] bg-white"
          >
            <option value="">Belum diisi</option>
            <option value="Laki-laki">Laki-laki</option>
            <option value="Perempuan">Perempuan</option>
          </select>
        </div>

        <div>
          <label htmlFor="address" className="block text-sm font-semibold text-[#111315] mb-1">
            Alamat
          </label>
          <textarea
            id="address"
            rows={3}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Alamat tempat tinggal"
            className="w-full rounded-md border border-[#CFCBC0] px-3.5 py-2 text-sm text-[#111315]"
          />
        </div>

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[#E4E1D8]">
          <p className="text-xs text-[#525860]">
            Atribut <em>role</em>, <em>jalur</em>, <em>paket</em>, dan <em>status akun</em> dilindungi di backend (RBAC).
          </p>
          <button
            type="submit"
            disabled={saving}
            className="frc-btn-primary min-h-[44px] px-5 text-sm disabled:opacity-60"
          >
            {saving ? 'Menyimpan...' : 'Simpan Profil'}
          </button>
        </div>
      </form>

      <ChangePasswordCard />
    </div>
  );
}
