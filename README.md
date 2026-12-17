# Sempoa SIP (React + Tailwind + Supabase)

## Cara menjalankan
1. Supabase > SQL Editor: jalankan `supabase/01_schema.sql` (untuk project yang belum punya tabel ini).
2. Authentication > Users > Add user: `owner@sempoa.local` dan `coach@sempoa.local`, password pilihan Anda, centang Auto Confirm.
3. SQL Editor: jalankan `supabase/02_akun.sql`.
4. Salin `.env.example` menjadi `.env`, isi key dari Project Settings > API Keys (JANGAN pakai secret/service_role).
5. `npm install` lalu `npm run dev`. Login dengan username `owner` atau `coach`.

## Tahapan
1. [x] Setup, database, login, menu per peran, dashboard ringkas
2. [x] Data Siswa dan Data Coach
3. [x] Kelompok, Jadwal, Absensi
4. [x] Level, Ujian, Notifikasi Sertifikat
5. [x] Pembayaran, Laporan, Pengaturan
6. [x] Dashboard lengkap, koreksi pembayaran dan absensi (Owner)
