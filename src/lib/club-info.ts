import { MemberCategory, PackageBillingType } from '@prisma/client';

export function formatCategoryLabel(category?: MemberCategory | string | null): string {
  if (category === 'PrivateRunners') return 'Private Runners';
  if (category === 'Casis') return 'Casis (Calon Siswa)';
  if (category === 'Atlet') return 'Atlet';
  return 'Belum ditetapkan';
}

export function formatCategoryShort(category?: MemberCategory | string | null): string {
  if (category === 'PrivateRunners') return 'Private Runners';
  if (category === 'Casis') return 'Casis';
  if (category === 'Atlet') return 'Atlet';
  return '-';
}

export function formatIdr(amount: number): string {
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

export function formatBillingSuffix(billingType?: PackageBillingType | string | null): string {
  if (billingType === 'Monthly') return '/bulan';
  if (billingType === 'UntilTest') return ' (sampai test)';
  return '';
}

export interface RoutineScheduleItem {
  id: string;
  day: string;
  location: string;
  time: string;
  note: string;
}

export const CLUB_ROUTINE_SCHEDULE: RoutineScheduleItem[] = [
  {
    id: 'mon-fri',
    day: 'Senin - Jumat',
    location: 'GOR (H. Agus Salim, Padang)',
    time: 'Pagi, 06.00 WIB - selesai',
    note: 'Sesi latihan rutin pagi utama.',
  },
  {
    id: 'saturday',
    day: 'Sabtu',
    location: 'UNP (Universitas Negeri Padang)',
    time: 'Pagi, 06.00 WIB - selesai',
    note: 'Sesi latihan akhir pekan bersama.',
  },
  {
    id: 'afternoon',
    day: 'Sesi Sore (Fleksibel)',
    location: 'GOR atau UNP',
    time: 'Sore, 16.00 WIB - selesai',
    note: 'Penyesuaian lokasi sesuai agenda latihan.',
  },
];

export const TRACK_DESCRIPTIONS = {
  PrivateRunners: {
    title: 'Private Runners',
    subtitle: 'Latihan 4-6 kali per minggu',
    note: 'Pendaftaran memilih paket bulanan dan aktif otomatis setelah pembayaran Midtrans berhasil.',
  },
  Casis: {
    title: 'Casis (Calon Siswa)',
    subtitle: 'Persiapan tes kedinasan, TNI, Polri, dll.',
    note: 'Fokus pada Samapta A dan B (tidak termasuk renang). Aktif otomatis setelah pembayaran Midtrans berhasil.',
  },
  Atlet: {
    title: 'Atlet (Seleksi Coach)',
    subtitle: 'Jalur pembinaan prestasi klub',
    note: 'Tanpa pembayaran paket di sistem. Pendaftar berstatus Pending dan diseleksi (diterima atau ditolak) oleh Coach.',
  },
} as const;

