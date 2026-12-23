import Link from 'next/link';
import {
  ArrowUpRight,
  Award,
  Calendar,
  Check,
  Clock,
  Instagram,
  MapPin,
  ShieldCheck,
  Watch,
} from 'lucide-react';
import { UserRole } from '@prisma/client';
import { getSessionUser } from '@/lib/auth';
import { CLUB_ROUTINE_SCHEDULE } from '@/lib/club-info';

export const dynamic = 'force-dynamic';

const LEDGER_RECORDS = [
  {
    num: '01',
    category: 'Sport Science',
    title: 'Subjek Riset Keolahragaan FIK Universitas Negeri Padang',
    summary:
      'Atlet dan anggota klub menjadi subjek kajian ilmiah pencegahan cedera berbasis Functional Movement Screening (FMS) serta efektivitas extensive interval training pada nomor 5K dan 10K.',
    source: 'Publikasi: Atlantis Press & ResearchGate',
  },
  {
    num: '02',
    category: 'Kompetisi Regional',
    title: 'Lari Jalan Raya 5K dan 10K Sumatera Barat',
    summary:
      'Partisipasi aktif anggota Fair Running Club pada berbagai ajang road running kategori 5K dan 10K di Kota Padang, Bukittinggi, serta wilayah Sumatera Barat.',
    source: 'Publikasi: gaperta.id & arsip media daerah',
  },
  {
    num: '03',
    category: 'Lintas Provinsi',
    title: 'Jungle Run: Taman Nasional Bukit Tigapuluh',
    summary:
      'Keterlibatan komunitas pada ajang lari alam dan konservasi hutan tropis bersama komunitas lari regional lintas provinsi.',
    source: 'Publikasi: kehutanan.go.id',
  },
  {
    num: '04',
    category: 'Event Komunitas',
    title: 'Apoteker Charity FunFit, GOR H. Agus Salim Padang',
    summary:
      'Dukungan anggota klub dalam kegiatan lari amal serta kolaborasi olahraga masyarakat di jantung aktivitas lari Kota Padang.',
    source: 'Publikasi: klikpositif.com',
  },
];

const PRIVATE_RUNNER_TIERS = [
  {
    code: 'PR_ONLINE',
    name: 'Paket Online',
    price: 'Rp 500.000',
    suffix: '/bulan',
    detail: 'Program dan pemantauan latihan secara online jarak jauh.',
  },
  {
    code: 'PR_DASAR',
    name: 'Paket Dasar',
    price: 'Rp 800.000',
    suffix: '/bulan',
    detail: 'Latihan offline bersama klub, tanpa strength training.',
  },
  {
    code: 'PR_LENGKAP',
    name: 'Paket Lengkap',
    price: 'Rp 1.200.000',
    suffix: '/bulan',
    detail: 'Latihan offline bersama klub, dengan strength training.',
  },
];

const CASIS_TIERS = [
  {
    code: 'CASIS_BULANAN',
    name: 'Biaya Bulanan',
    price: 'Rp 850.000',
    suffix: '/bulan',
    detail: 'Pembayaran fleksibel per bulan selama masa persiapan tes.',
  },
  {
    code: 'CASIS_SAMPAI_TEST',
    name: 'Biaya Sampai Test',
    price: 'Rp 3.000.000',
    suffix: ' / sekali bayar',
    detail: 'Pendampingan penuh hingga pelaksanaan tes seleksi.',
  },
];

const RELAY_STEPS = [
  {
    step: '01',
    title: 'Pilih Jalur & Daftar',
    desc: 'Pilih jalur Private Runners, Casis (beserta paket latihan), atau jalur Atlet tanpa paket berbayar.',
  },
  {
    step: '02',
    title: 'Bayar Midtrans / Seleksi',
    desc: 'Private Runners & Casis membayar via Midtrans hingga akun aktif otomatis; Atlet menunggu seleksi Coach.',
  },
  {
    step: '03',
    title: 'Catat Latihan',
    desc: 'Ikuti jadwal GOR/UNP, kirim laporan manual berbukti JPG/PNG privat, atau sinkronisasi Sportwatch.',
  },
  {
    step: '04',
    title: 'Pantau & Evaluasi',
    desc: 'Lacak progres jarak, durasi, pace, kepatuhan jadwal, serta terima catatan evaluasi langsung dari Coach.',
  },
];

function BrandMark() {
  return (
    <span
      className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#111315] overflow-hidden"
      aria-hidden="true"
    >
      <span className="absolute -left-1 top-0 h-full w-1.5 bg-[#C83812] -skew-x-12" />
      <span className="font-display text-sm font-extrabold tracking-wide text-white pl-0.5">
        FRC
      </span>
    </span>
  );
}

export default async function LandingPage() {
  const user = await getSessionUser();
  const dashboardHref =
    user?.role === UserRole.Coach ? '/coach/dashboard' : '/member/dashboard';

  return (
    <div className="min-h-screen bg-[#F6F5F1] text-[#111315] flex flex-col">
      {/* Sticky Solid Header */}
      <header className="sticky top-0 z-40 bg-[#FFFFFF] border-b border-[#E4E1D8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <BrandMark />
            <div className="leading-tight">
              <p className="font-display text-lg font-extrabold tracking-wide uppercase text-[#111315]">
                Fair Running Club
              </p>
              <p className="text-[11px] font-medium text-[#525860]">
                Padang / @fairrunning
              </p>
            </div>
          </Link>

          <nav
            aria-label="Navigasi halaman utama"
            className="hidden md:flex items-center gap-6 text-sm font-semibold text-[#525860]"
          >
            <a href="#tentang" className="hover:text-[#111315] transition-colors">
              Tentang Klub
            </a>
            <a href="#prestasi" className="hover:text-[#111315] transition-colors">
              Prestasi
            </a>
            <a href="#paket" className="hover:text-[#111315] transition-colors">
              Paket &amp; Jalur
            </a>
            <a href="#jadwal" className="hover:text-[#111315] transition-colors">
              Jadwal Latihan
            </a>
            <a href="#cara-kerja" className="hover:text-[#111315] transition-colors">
              Alur Gabung
            </a>
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <Link
                href={dashboardHref}
                className="frc-btn-primary inline-flex min-h-[44px] items-center px-4 text-sm whitespace-nowrap"
              >
                Buka Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex min-h-[44px] items-center rounded-md border border-[#CFCBC0] bg-white px-4 text-sm font-semibold text-[#111315] hover:bg-[#F6F5F1] transition-colors"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  className="frc-btn-primary inline-flex min-h-[44px] items-center px-4 text-sm whitespace-nowrap"
                >
                  Daftar
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Compact Mobile Section Rail */}
        <nav
          aria-label="Pintasan bagian halaman"
          className="md:hidden border-t border-[#E4E1D8] bg-[#F6F5F1] px-4 py-1.5 flex items-center gap-5 overflow-x-auto text-xs font-semibold text-[#525860]"
        >
          <a href="#tentang" className="shrink-0 py-1.5 hover:text-[#111315]">
            Tentang
          </a>
          <a href="#prestasi" className="shrink-0 py-1.5 hover:text-[#111315]">
            Prestasi
          </a>
          <a href="#paket" className="shrink-0 py-1.5 hover:text-[#111315]">
            Paket
          </a>
          <a href="#jadwal" className="shrink-0 py-1.5 hover:text-[#111315]">
            Jadwal
          </a>
          <a href="#cara-kerja" className="shrink-0 py-1.5 hover:text-[#111315]">
            Alur
          </a>
        </nav>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative bg-[#111315] text-white overflow-hidden">
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 560"
            preserveAspectRatio="xMidYMid slice"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
          >
            <g fill="none" stroke="#FFFFFF" strokeWidth="1.5">
              <path d="M-80,520 C240,480 420,120 1280,60" />
              <path d="M-80,555 C260,515 450,155 1280,95" />
              <path d="M-80,590 C280,550 480,190 1280,130" />
              <path d="M-80,625 C300,585 510,225 1280,165" stroke="#C83812" strokeWidth="2.5" />
            </g>
          </svg>

          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
            <div className="lg:col-span-7 space-y-6 animate-rise">
              <div className="flex items-center gap-3 text-xs font-semibold tracking-wider uppercase text-neutral-300">
                <span className="track-rule" aria-hidden="true" />
                <span>Kota Padang, Sumatera Barat</span>
              </div>

              <h1 className="font-display text-5xl sm:text-6xl lg:text-[4.5rem] font-extrabold uppercase leading-[0.94] tracking-tight text-white">
                Berlari Terukur, Bertumbuh Bersama Fair Running Club
              </h1>

              <p className="text-base sm:text-lg text-neutral-300 leading-relaxed max-w-2xl">
                Klub pembinaan lari di Kota Padang dengan tiga jalur resmi:{' '}
                <strong className="text-white">Private Runners</strong>,{' '}
                <strong className="text-white">Casis (Calon Siswa TNI/Polri/Kedinasan)</strong>, dan{' '}
                <strong className="text-white">Atlet</strong> hasil seleksi Coach.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                {user ? (
                  <Link
                    href={dashboardHref}
                    className="frc-btn-primary inline-flex min-h-[48px] items-center px-6 text-sm"
                  >
                    Buka Dashboard Saya
                  </Link>
                ) : (
                  <Link
                    href="/register"
                    className="frc-btn-primary inline-flex min-h-[48px] items-center px-6 text-sm"
                  >
                    Daftar Sekarang
                  </Link>
                )}
                <a
                  href="#paket"
                  className="inline-flex min-h-[48px] items-center rounded-md border border-[#3B424D] bg-[#1B1E23] px-6 text-sm font-semibold text-white hover:bg-[#252A31] transition-colors"
                >
                  Lihat Paket &amp; Biaya
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 animate-rise-delay">
              <div className="border-t-2 border-[#C83812] bg-[#1B1E23] rounded-b-xl px-6 py-5 divide-y divide-[#2B3038]">
                <div className="py-4 first:pt-1 flex items-start gap-4">
                  <span className="font-display text-3xl font-extrabold text-[#FF7A59] tabular-nums leading-none">
                    03
                  </span>
                  <div>
                    <p className="text-sm font-bold text-white">Jalur Keanggotaan Resmi</p>
                    <p className="text-xs text-neutral-300 mt-1 leading-relaxed">
                      Private Runners &amp; Casis aktif otomatis via Midtrans; Atlet melalui seleksi Coach.
                    </p>
                  </div>
                </div>

                <div className="py-4 flex items-start gap-4">
                  <Award className="h-6 w-6 text-[#FF7A59] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-bold text-white">Berbasis Sport Science</p>
                    <p className="text-xs text-neutral-300 mt-1 leading-relaxed">
                      Subjek kajian Functional Movement Screening dan interval 5K/10K bersama FIK UNP.
                    </p>
                  </div>
                </div>

                <div className="py-4 last:pb-1 flex items-start gap-4">
                  <Watch className="h-6 w-6 text-[#FF7A59] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-bold text-white">Monitoring Latihan Digital</p>
                    <p className="text-xs text-neutral-300 mt-1 leading-relaxed">
                      Jadwal otomatis, validasi bukti privat, serta adapter Garmin/COROS (mode simulasi).
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Tentang Klub */}
        <section id="tentang" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-[#9A280A]">
                <span className="track-rule" aria-hidden="true" />
                <span>Profil Komunitas</span>
              </div>

              <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase leading-[0.98] text-[#111315]">
                Fair Running Club Padang
              </h2>

              <p className="text-base text-[#2D3238] leading-relaxed">
                <strong>Fair Running Club</strong> (dikenal juga sebagai <em>Fairrunning</em>)
                adalah komunitas sekaligus klub pembinaan lari yang berbasis di{' '}
                <strong>Kota Padang, Sumatera Barat</strong>. Klub ini mendampingi pelari
                rekreasional (<strong>Private Runners</strong>), peserta seleksi kedinasan/TNI/Polri
                (<strong>Casis</strong>), serta pembinaan prestasi (<strong>Atlet</strong>) pada
                nomor <strong>5K</strong> dan <strong>10K</strong>.
              </p>

              <p className="text-base text-[#2D3238] leading-relaxed">
                Selain rutin turun pada ajang <em>road running</em>, <em>fun run</em>, dan{' '}
                <em>trail run</em> regional, Fair Running Club menerapkan pendekatan latihan
                berbasis ilmu keolahragaan (<em>sport science</em>). Anggota klub beberapa kali
                menjadi mitra penelitian akademis Fakultas Ilmu Keolahragaan Universitas Negeri
                Padang (FIK UNP), mencakup pemetaan risiko cedera menggunakan{' '}
                <em>Functional Movement Screening</em> (FMS) dan pengembangan metode latihan
                interval.
              </p>

              <blockquote className="border-l-4 border-[#C83812] pl-4 py-1 text-sm text-[#525860] leading-relaxed">
                Fokus pembinaan mencakup disiplin pencatatan jarak, durasi, pace, serta pemantauan
                kepatuhan jadwal sehingga progres latihan dapat dievaluasi secara objektif dari
                waktu ke waktu.
              </blockquote>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-xl bg-[#111315] text-white p-6 sm:p-7 space-y-5">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-[#C83812] text-white shrink-0">
                    <Instagram className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-display text-2xl font-bold uppercase leading-none">
                      @fairrunning
                    </p>
                    <p className="text-xs text-neutral-300 mt-1">Instagram Resmi Klub</p>
                  </div>
                </div>

                <p className="text-sm text-neutral-300 leading-relaxed">
                  Pantau dokumentasi latihan bersama, partisipasi event lari daerah, dan pengumuman
                  kegiatan komunitas langsung melalui akun Instagram resmi Fair Running Club.
                </p>

                <dl className="grid grid-cols-2 gap-4 border-y border-[#2B3038] py-4 text-xs">
                  <div>
                    <dt className="text-neutral-400 flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      Basis Klub
                    </dt>
                    <dd className="font-semibold text-white mt-1">GOR &amp; UNP Padang</dd>
                  </div>
                  <div>
                    <dt className="text-neutral-400 flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      Fokus Nomor
                    </dt>
                    <dd className="font-semibold text-white mt-1">5K/10K, Samapta, Trail</dd>
                  </div>
                </dl>

                <a
                  href="https://www.instagram.com/fairrunning/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-white px-4 text-sm font-semibold text-[#111315] hover:bg-[#F6F5F1] transition-colors"
                >
                  <span>Kunjungi @fairrunning</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Prestasi & Kiprah */}
        <section id="prestasi" className="bg-white border-y border-[#E4E1D8] py-16 sm:py-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="max-w-2xl space-y-3">
                <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-[#9A280A]">
                  <span className="track-rule" aria-hidden="true" />
                  <span>Rekam Jejak Publik</span>
                </div>
                <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase leading-[0.98] text-[#111315]">
                  Prestasi, Event, dan Riset Anggota
                </h2>
              </div>
              <p className="text-sm text-[#525860] max-w-md">
                Rangkuman kiprah Fair Running Club yang terverifikasi dari publikasi media daerah,
                instansi resmi, dan literatur keolahragaan.
              </p>
            </div>

            <div className="divide-y divide-[#E4E1D8] border-y border-[#E4E1D8]">
              {LEDGER_RECORDS.map((item, idx) => (
                <article
                  key={item.num}
                  className={`grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 py-6 sm:py-8 items-start ${
                    idx === 0 ? 'bg-[#F6F5F1] -mx-4 px-4 sm:-mx-6 sm:px-6' : ''
                  }`}
                >
                  <div className="md:col-span-2 flex md:flex-col items-baseline gap-3 md:gap-1">
                    <span
                      className={`font-display text-4xl sm:text-5xl font-extrabold tabular-nums leading-none ${
                        idx === 0 ? 'text-[#C83812]' : 'text-[#111315]'
                      }`}
                    >
                      {item.num}
                    </span>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#525860]">
                      {item.category}
                    </span>
                  </div>
                  <div className="md:col-span-7 space-y-2">
                    <h3 className="font-display text-2xl sm:text-[1.75rem] font-bold uppercase leading-tight text-[#111315]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#3F454D] leading-relaxed">{item.summary}</p>
                  </div>
                  <div className="md:col-span-3 md:text-right">
                    <p className="text-xs font-medium text-[#525860]">{item.source}</p>
                  </div>
                </article>
              ))}
            </div>

            <p className="text-xs text-[#525860] leading-relaxed max-w-4xl">
              <strong className="text-[#111315]">Catatan Transparansi Data:</strong> Arsip rinci
              podium perorangan (nama atlet, nomor lomba, posisi juara, dan catatan waktu resmi)
              tidak ditampilkan otomatis karena akses publik Instagram dibatasi tanpa login. Coach
              dapat menambahkan daftar podium resmi dari arsip internal klub dan akun{' '}
              <strong className="text-[#111315]">@fairrunning</strong>.
            </p>
          </div>
        </section>

        {/* Paket & Jalur Keanggotaan (Data Resmi Fair Running Club) */}
        <section id="paket" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24 space-y-10">
          <div className="max-w-2xl space-y-3">
            <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-[#9A280A]">
              <span className="track-rule" aria-hidden="true" />
              <span>Paket &amp; Biaya Resmi</span>
            </div>
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase leading-[0.98] text-[#111315]">
              Pilih Jalur Pendaftaran Fair Running Club
            </h2>
            <p className="text-sm sm:text-base text-[#525860]">
              Pembayaran paket <strong>Private Runners</strong> dan <strong>Casis</strong> diproses
              melalui payment gateway <strong>Midtrans</strong>; akun otomatis aktif setelah
              pembayaran berhasil.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Private Runners */}
            <div className="rounded-xl bg-white text-[#111315] border border-[#E4E1D8] p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#9A280A]">
                    Aktivasi Otomatis via Midtrans
                  </p>
                  <h3 className="font-display text-4xl font-extrabold uppercase mt-1 leading-none">
                    Private Runners
                  </h3>
                  <p className="text-sm text-[#525860] mt-2">
                    <strong className="text-[#111315]">Keterangan:</strong> Latihan 4-6 kali per
                    minggu. Pilih paket sesuai kebutuhan latihan Anda.
                  </p>
                </div>

                <div className="divide-y divide-[#E4E1D8] border-y border-[#E4E1D8]">
                  {PRIVATE_RUNNER_TIERS.map((tier) => (
                    <div
                      key={tier.code}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-0.5">
                        <p className="text-sm font-bold text-[#111315]">{tier.name}</p>
                        <p className="text-xs text-[#525860]">{tier.detail}</p>
                        <p className="font-display text-2xl font-extrabold text-[#111315] tabular-nums pt-1">
                          {tier.price}
                          <span className="font-sans text-xs font-medium text-[#525860]">
                            {tier.suffix}
                          </span>
                        </p>
                      </div>
                      <Link
                        href={`/register?category=PrivateRunners&package=${tier.code}`}
                        className="frc-btn-dark inline-flex min-h-[42px] shrink-0 items-center justify-center px-4 text-xs"
                      >
                        Pilih Paket
                      </Link>
                    </div>
                  ))}
                </div>
              </div>

              <ul className="space-y-2 text-xs text-[#3F454D]">
                <li className="flex items-start gap-2">
                  <Check className="h-4 w-4 text-[#C83812] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Akses portal Member, jadwal otomatis, &amp; laporan latihan berbukti.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="h-4 w-4 text-[#C83812] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Tanpa menunggu seleksi Coach: langsung aktif saat pembayaran lunas.</span>
                </li>
              </ul>
            </div>

            {/* Casis (Calon Siswa) */}
            <div className="rounded-xl bg-[#111315] text-white border-t-4 border-[#C83812] p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#FF7A59]">
                    Aktivasi Otomatis via Midtrans
                  </p>
                  <h3 className="font-display text-4xl font-extrabold uppercase mt-1 leading-none">
                    Casis (Calon Siswa)
                  </h3>
                  <p className="text-sm text-neutral-300 mt-2 leading-relaxed">
                    <strong className="text-white">Keterangan:</strong> Paket latihan untuk
                    persiapan tes kedinasan, TNI, Polri, dll. dengan fokus pada{' '}
                    <strong className="text-white">Samapta A dan B (tidak termasuk renang)</strong>.
                  </p>
                </div>

                <div className="divide-y divide-[#2B3038] border-y border-[#2B3038]">
                  {CASIS_TIERS.map((tier) => (
                    <div
                      key={tier.code}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-0.5">
                        <p className="text-sm font-bold text-white">{tier.name}</p>
                        <p className="text-xs text-neutral-300">{tier.detail}</p>
                        <p className="font-display text-2xl font-extrabold text-white tabular-nums pt-1">
                          {tier.price}
                          <span className="font-sans text-xs font-medium text-neutral-300">
                            {tier.suffix}
                          </span>
                        </p>
                      </div>
                      <Link
                        href={`/register?category=Casis&package=${tier.code}`}
                        className="frc-btn-primary inline-flex min-h-[42px] shrink-0 items-center justify-center px-4 text-xs"
                      >
                        Pilih Paket
                      </Link>
                    </div>
                  ))}
                </div>
              </div>

              <ul className="space-y-2 text-xs text-neutral-300">
                <li className="flex items-start gap-2">
                  <Check className="h-4 w-4 text-[#FF7A59] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Pemantauan kepatuhan jadwal, jarak, durasi, &amp; evaluasi berkala Coach.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="h-4 w-4 text-[#FF7A59] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Tanpa menunggu seleksi Coach: langsung aktif saat pembayaran lunas.</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Jalur Atlet (Seleksi Coach) */}
          <div className="rounded-xl border border-[#CFCBC0] bg-[#FDF1ED] p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-[#9A280A]">
                Seleksi Langsung oleh Coach (Tanpa Pembayaran Paket)
              </p>
              <h3 className="font-display text-3xl font-extrabold uppercase text-[#111315] leading-none">
                Jalur Pembinaan Atlet
              </h3>
              <p className="text-sm text-[#2D3238] leading-relaxed">
                Khusus calon <strong>Atlet</strong> klub. Pendaftar mengajukan formulir mandiri dan
                masuk antrean <strong>Pending</strong>; Coach meninjau dan menentukan keputusan{' '}
                <strong>diterima</strong> atau <strong>ditolak</strong>.
              </p>
            </div>
            <Link
              href="/register?category=Atlet"
              className="frc-btn-dark inline-flex min-h-[46px] shrink-0 items-center justify-center px-6 text-sm whitespace-nowrap"
            >
              Ajukan Seleksi Atlet
            </Link>
          </div>
        </section>

        {/* Jadwal Latihan Resmi */}
        <section id="jadwal" className="bg-white border-y border-[#E4E1D8] py-16 sm:py-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="max-w-2xl space-y-3">
                <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-[#9A280A]">
                  <span className="track-rule" aria-hidden="true" />
                  <span>Agenda Mingguan</span>
                </div>
                <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase leading-[0.98] text-[#111315]">
                  Jadwal Latihan Rutin
                </h2>
              </div>
              <p className="text-sm text-[#525860] max-w-md">
                Lokasi dan waktu latihan tatap muka Fair Running Club di Kota Padang.
              </p>
            </div>

            <div className="divide-y divide-[#E4E1D8] border-y border-[#E4E1D8]">
              {CLUB_ROUTINE_SCHEDULE.map((item, idx) => (
                <div
                  key={item.id}
                  className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 py-6 items-center"
                >
                  <div className="md:col-span-3 flex items-center gap-3">
                    <Calendar
                      className={`h-5 w-5 shrink-0 ${idx === 0 ? 'text-[#C83812]' : 'text-[#111315]'}`}
                      aria-hidden="true"
                    />
                    <span className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-[#111315]">
                      {item.day}
                    </span>
                  </div>
                  <div className="md:col-span-5 flex items-center gap-2 text-sm font-semibold text-[#111315]">
                    <MapPin className="h-4 w-4 text-[#525860] shrink-0" aria-hidden="true" />
                    <span>{item.location}</span>
                  </div>
                  <div className="md:col-span-4 flex items-center gap-2 text-sm text-[#525860] tabular-nums md:justify-end">
                    <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Alur Bergabung */}
        <section id="cara-kerja" className="bg-[#F6F5F1] py-16 sm:py-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="max-w-2xl space-y-3">
              <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-[#9A280A]">
                <span className="track-rule" aria-hidden="true" />
                <span>Alur Bergabung</span>
              </div>
              <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase leading-[0.98] text-[#111315]">
                Empat Langkah Memulai Pembinaan
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 relative">
              <div
                aria-hidden="true"
                className="hidden lg:block absolute top-5 left-0 right-0 h-[2px] bg-[#E4E1D8]"
              />
              {RELAY_STEPS.map((s, idx) => (
                <div key={s.step} className="relative space-y-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`relative z-10 inline-flex h-10 w-10 items-center justify-center rounded-md font-display text-xl font-extrabold tabular-nums ${
                        idx === 0 ? 'bg-[#C83812] text-white' : 'bg-[#111315] text-white'
                      }`}
                    >
                      {s.step}
                    </span>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#525860]">
                      Tahap {s.step}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl font-bold uppercase text-[#111315] pt-1">
                    {s.title}
                  </h3>
                  <p className="text-sm text-[#525860] leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#111315] text-neutral-300 border-t border-[#2B3038]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="font-display text-xl font-extrabold uppercase tracking-wide text-white">
              Fair Running Club Management System
            </p>
            <p className="text-xs text-neutral-300">
              Kota Padang, Sumatera Barat / Instagram:{' '}
              <a
                href="https://www.instagram.com/fairrunning/"
                target="_blank"
                rel="noreferrer"
                className="underline text-white hover:text-[#FF7A59]"
              >
                @fairrunning
              </a>
            </p>
            <p className="text-[11px] text-neutral-400">
              Proyek MK RPL3501, D-4 Teknologi Rekayasa Perangkat Lunak, Politeknik Negeri Padang (2026)
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 text-sm">
            <Link
              href="/login"
              className="inline-flex min-h-[44px] items-center rounded-md border border-[#353B45] px-4 font-semibold text-white hover:bg-[#1B1E23] transition-colors"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="frc-btn-primary inline-flex min-h-[44px] items-center px-5 font-semibold"
            >
              Daftar Member
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
