# SADEWA

**Sistem Aksi Digital Praja Wibawa**  
Aplikasi pelaporan lapangan berbasis web untuk Satpol PP Kabupaten Ponorogo.

> Dokumentasi ini disusun berdasarkan kondisi source code terkini di repository ini.

---

## Daftar Isi

1. [Ringkasan Proyek](#ringkasan-proyek)
2. [Tujuan Produk](#tujuan-produk)
3. [Fitur Utama](#fitur-utama)
4. [Arsitektur Aplikasi](#arsitektur-aplikasi)
5. [Stack Teknologi](#stack-teknologi)
6. [Struktur Folder](#struktur-folder)
7. [Alur Aplikasi (End-to-End)](#alur-aplikasi-end-to-end)
8. [Routing Halaman](#routing-halaman)
9. [API Backend](#api-backend)
10. [Integrasi Layanan Eksternal](#integrasi-layanan-eksternal)
11. [Environment Variable](#environment-variable)
12. [Instalasi & Menjalankan Lokal](#instalasi--menjalankan-lokal)
13. [Build & Production](#build--production)
14. [Deploy Vercel](#deploy-vercel)
15. [PWA (Progressive Web App)](#pwa-progressive-web-app)
16. [Mode Tema (Light/Dark)](#mode-tema-lightdark)
17. [Form Laporan & Komponen Input](#form-laporan--komponen-input)
18. [Picker (Tanggal, Jam, Lokasi)](#picker-tanggal-jam-lokasi)
19. [Foto, Watermark, dan Draft](#foto-watermark-dan-draft)
20. [Panduan & Pengaturan](#panduan--pengaturan)
21. [Konfigurasi Kategori/Subkategori](#konfigurasi-kategorisubkategori)
22. [Keamanan & Catatan Operasional](#keamanan--catatan-operasional)
23. [Troubleshooting](#troubleshooting)
24. [Panduan Maintenance](#panduan-maintenance)
25. [Panduan Pengembangan Lanjutan](#panduan-pengembangan-lanjutan)
26. [Checklist QA Manual](#checklist-qa-manual)
27. [Catatan Migrasi Struktur Terbaru](#catatan-migrasi-struktur-terbaru)
28. [Referensi File Penting](#referensi-file-penting)

---

## Ringkasan Proyek

SADEWA adalah aplikasi web untuk membantu petugas membuat laporan kegiatan/laporan lapangan secara cepat, rapi, dan konsisten.

Aplikasi ini menyediakan:

- pemilihan kategori/subkategori laporan;
- form dinamis sesuai konfigurasi admin;
- input tanggal, jam, dan lokasi dengan picker;
- pengambilan/pemilihan foto (kamera/galeri), kompresi, watermark;
- pratinjau teks WhatsApp;
- pengiriman laporan ke backend;
- penyimpanan draft (Cloudinary + Firestore);
- pengiriman final ke Google Drive/Sheets (melalui service backend).

Nama paket: `sadewa-vite`  
Versi: `1.0.0`  
Tipe module: ESM (`"type": "module"`)

---

## Tujuan Produk

Aplikasi ini dirancang untuk:

1. **Mempercepat pelaporan lapangan**  
   Petugas tidak perlu menulis format manual dari nol.

2. **Menyeragamkan format laporan**  
   Struktur pesan mengikuti konfigurasi/template admin.

3. **Memudahkan dokumentasi foto**  
   Foto bisa diambil dari kamera/galeri, diproses, diberi watermark, dan diurutkan.

4. **Mendukung kerja mobile-first**  
   UI dioptimalkan untuk HP, tapi tetap nyaman di desktop.

5. **Menjaga keberlanjutan data**  
   Draft bisa disimpan, laporan final bisa dikirim ke layanan penyimpanan.

---

## Fitur Utama

### 1. Halaman Depan (Kategori/Subkategori)
- Menampilkan daftar kategori laporan.
- Drill-down ke subkategori.
- Menyimpan memori kategori/subkategori terakhir (local memory) untuk navigasi cepat.
- Tombol panduan dan toggle tema.
- Tampilan loading skeleton, error state, dan empty state.

### 2. Form Laporan Dinamis
- Kolom form dibangun dari konfigurasi format subkategori.
- Mendukung berbagai tipe field (teks, multiline/paragraf, angka, tanggal, jam, datetime, lokasi, select, radio, checklist, tabel).
- Validasi required/format.
- Aksi cepat: Pratinjau WA, Periksa, Bersihkan.

### 3. Picker Input
- **Date picker**: kalender compact (mobile-friendly), pilih hari ini/besok, hapus.
- **Time picker**: analog clock + input jam/menit, tombol sekarang/hapus.
- **Location picker**: input alamat + tombol pilih di peta + lokasi saya (GPS), modal peta, search lokasi, recenter, basemap.

### 4. Dokumentasi Foto
- Ambil foto dari kamera.
- Pilih foto dari galeri (multiple).
- Kompresi/resize.
- Watermark.
- Reorder (drag-drop dan tombol geser kiri/kanan).
- Hapus foto.
- Preview/view foto.
- Batas jumlah foto (`MAX_PHOTOS`).

### 5. Draft
- Simpan draft.
- Muat draft.
- Hapus draft.
- Draft foto disimpan via Cloudinary + metadata di Firestore.

### 6. Kirim Laporan
- Submit laporan final.
- Status kirim (loading/progress).
- Integrasi backend ke Google Drive/Sheets (sesuai konfigurasi server).

### 7. Pratinjau WhatsApp
- Preview teks laporan dalam gaya bubble WhatsApp.
- Mode tampilan WA dan teks mentah.
- Copy teks.
- Buka/share ke WhatsApp.

### 8. Pengaturan
- Tema (light/dark).
- Pengaturan tampilan.
- Pengaturan foto/watermark.
- Lokasi manual.
- Panduan penggunaan.
- Info sistem.

### 9. PWA
- Manifest (`public/manifest.webmanifest`).
- Service worker (`public/sw.js`).
- Ikon aset SADEWA.

---

## Arsitektur Aplikasi

Aplikasi ini menggunakan arsitektur **frontend + backend dalam satu repo**.

### Frontend
- Vite + React + TypeScript
- Tailwind CSS (utility) + styling komponen TSX
- React Router untuk routing
- State aplikasi via context/hooks

### Backend
- Express (ESM)
- Endpoint API untuk config, drafts, sadewa submit
- Integrasi Firebase/Firestore, Cloudinary, Google APIs

### Struktur Runtime
- **Development**: 2 proses
  - server API (`tsx watch src/server/index.ts`) di port `3003`
  - client Vite di port `3000` (proxy `/api` ke `3003`)
- **Production build**: 1 folder output `dist/`
  - frontend build (Vite)
  - backend bundle (`dist/server.js` via esbuild)

---

## Stack Teknologi

### Bahasa & Runtime
- TypeScript
- JavaScript (ESM)
- Node.js

### Frontend
- React 19
- React DOM 19
- React Router DOM 7
- Vite 6
- Tailwind CSS 4
- Lucide React (ikon)
- Leaflet (peta)

### Backend
- Express 5
- CORS
- dotenv
- Firebase Admin / Firestore
- Cloudinary
- Google APIs (`googleapis`)
- Sharp (image processing)
- QRCode
- bcryptjs

### Tooling
- concurrently (jalankan dev server+client)
- tsx (dev server TS)
- esbuild (bundle server)
- ESLint
- TypeScript compiler

---

## Struktur Folder

Struktur utama (ringkas, berdasarkan kondisi saat ini):

```text
laporsadewa/
├─ api/
│  └─ index.ts                  # Entry serverless (Vercel) -> import ../dist/server.js
├─ docs/
│  └─ ...                       # Dokumen pendukung
├─ public/
│  ├─ assets/                   # Logo/gambar/aset statis
│  ├─ manifest.webmanifest      # PWA manifest
│  └─ sw.js                     # Service worker
├─ src/
│  ├─ App.tsx                   # Root app React
│  ├─ main.tsx                  # Entry frontend
│  ├─ index.css                 # Global CSS (base/tailwind/animasi/utilitas global)
│  ├─ components/               # Komponen UI/layout umum
│  │  ├─ layout/                # BrandHeader, backdrop, dll
│  │  ├─ modals/                # Modal umum
│  │  ├─ pwa/                   # PWA install helper
│  │  └─ ui/                    # UI primitives (sheet/modal/picker/location)
│  ├─ engine/                   # engine laporan bersama, identik dengan SADEWA Admin
│  │  ├─ server/                # Firestore, Drive, Sheet, draft, submit
│  │  └─ tests/                 # tes engine dan layanan tiruan di memori
│  ├─ features/                 # Fitur domain
│  │  ├─ core/                  # context, storage, api client, util core
│  │  ├─ landing/               # landing/guide
│  │  ├─ sadewa/                # form laporan, draft, submit, photo flow
│  │  └─ settings/              # panel pengaturan
│  ├─ lib/                      # utilitas umum (config, format, theme, constants)
│  ├─ pages/                    # halaman route (Home, Category, NotFound, redirect)
│  └─ server/                   # backend Express (dipindah ke dalam src)
│     ├─ index.ts               # entry server
│     └─ routes/                # route API (config, drafts, sadewa)
├─ .env.example                 # contoh env
├─ index.html                   # HTML entry Vite
├─ package.json                 # scripts & dependencies
├─ tsconfig.json                # TS config frontend
├─ tsconfig.server.json         # TS config backend
├─ vercel.json                  # konfigurasi deploy Vercel
└─ vite.config.ts               # konfigurasi Vite
```

### Catatan Struktur Penting

- `src/engine/` harus sama persis di SADEWA dan SADEWA Admin. Setelah mengubahnya, jalankan `npm run engine:push`; `npm run engine:check` gagal bila keduanya berbeda. Deploy kedua aplikasi bersamaan.
- `npm test` menjalankan server asli di atas Firestore, Drive, Sheet, dan Apps Script tiruan. Layanan produksi tidak disentuh.
- Kode tidak mengenal nama kolom apa pun. Data umum (daftar Rekap, peta, folder Drive) diambil dari peran kolom yang dipilih admin: Lokasi, Tanggal, atau Pelapor. Tanpa pilihan, kolom berjenis lokasi dan tanggal pertama dipakai.
- Isian form yang belum dikirim disimpan per kolom di `localStorage` (`sadewa:v6:form:<slug>`), tidak pernah ditebak dari teks laporan.
- Setiap laporan menyimpan `formatVersion`. Format lama diarsipkan di koleksi `report_formats`, sehingga laporan lama tetap dibaca dan diedit dengan kolomnya sendiri.
- `src/server/` adalah backend (bukan bagian bundle frontend Vite).
- Frontend dibangun oleh Vite ke `dist/`.
- Backend dibundle oleh esbuild ke `dist/server.js`.
- Folder `dist-server/` tidak digunakan lagi sebagai output utama.

---

## Alur Aplikasi (End-to-End)

### A. Alur Pengguna (Pelapor)

1. Pengguna membuka halaman utama.
2. Aplikasi memuat konfigurasi kategori/subkategori.
3. Pengguna memilih kategori lalu subkategori.
4. Aplikasi membuka halaman form laporan sesuai subkategori.
5. Pengguna mengisi field form.
6. Pengguna menambah foto (kamera/galeri).
7. Foto diproses (kompresi/watermark sesuai pengaturan).
8. Pengguna mengecek pratinjau WA.
9. Pengguna menyimpan draft (opsional) atau langsung kirim laporan.
10. Backend memproses submit (dan integrasi penyimpanan sesuai konfigurasi).

### B. Alur Data (Ringkas)

- **Config**: frontend fetch ke `/api/config`.
- **Draft**: frontend simpan/muat/hapus via `/api/drafts`.
- **Submit**: frontend kirim payload ke `/api/sadewa/submit`.
- **Geocode/search lokasi**: melalui endpoint/proxy backend (sesuai implementasi server).

### C. Alur Draft

1. Pengguna isi form + foto.
2. Klik simpan draft.
3. Foto draft diunggah/dikelola via Cloudinary.
4. Metadata draft disimpan di Firestore.
5. Draft dapat dimuat kembali untuk dilanjutkan.

### D. Alur Final Submit

1. Pengguna klik kirim.
2. Frontend validasi data/foto.
3. Server menerbitkan ID laporan, lalu foto diunggah paralel ke satu folder Drive.
4. Laporan disimpan ke Firestore, lalu ditulis ke Sheet. Bila Sheet gagal, laporan tetap tersimpan dan ditandai untuk Sinkron Sheet di SADEWA Admin.
5. Pengiriman ulang memakai ID yang sama, sehingga laporan dan foto tidak ganda.

---

## Routing Halaman

Routing frontend didefinisikan di `src/App.tsx`.

### Route Utama

| Path | Komponen | Fungsi |
|---|---|---|
| `/` | `HomePage` | Halaman depan (kategori/subkategori) |
| `/kategori` | redirect ke `/` | Alias |
| `/kegiatan` | redirect ke `/` | Alias |
| `/kegiatan/:slug` | redirect ke `/:slug` | Alias slug |
| `/:category` | `CategoryPage` | Halaman form laporan per subkategori |
| `*` | `NotFoundPage` | 404 |

### Catatan
- `CategoryPage` memuat konfigurasi dan mencari subkategori berdasarkan slug.
- Jika slug tidak ditemukan, user diarahkan ke tampilan not found.

---

## API Backend

Backend Express berada di `src/server/`.

### Base
- Server default port: `3003` (dev)
- Health check: `GET /api/health`

Contoh response health:
```json
{ "ok": true, "service": "sadewa-vite" }
```

### Route Groups

#### 1. Config (`/api/config`)
Digunakan untuk mengambil konfigurasi kategori/subkategori/form.

Fungsi umum:
- mengambil config aktif;
- mendukung mode force refresh (query `force=1` dari sisi client);
- normalisasi config agar aman dipakai frontend.

#### 2. Drafts (`/api/drafts`)
Digunakan untuk manajemen draft laporan.

Fungsi umum:
- list draft
- simpan draft
- ambil detail draft
- hapus draft

Penyimpanan:
- metadata: Firestore
- file foto: Cloudinary

#### 3. Sadewa (`/api/sadewa`)
Digunakan untuk proses laporan/fungsi pendukung.

Fungsi umum:
- submit laporan final
- proxy/helper terkait data (mis. geocoding/reverse geocode sesuai implementasi route)
- utilitas endpoint untuk kebutuhan form

> Untuk detail payload/response terbaru, lihat langsung:
> - `src/server/routes/config.ts`
> - `src/server/routes/drafts.ts`
> - `src/server/routes/sadewa.ts`

---

## Integrasi Layanan Eksternal

### 1. Firebase / Firestore
Dipakai untuk:
- penyimpanan metadata draft
- kebutuhan server-side data

Butuh service account (env).

### 2. Cloudinary
Dipakai untuk:
- upload/simpan foto draft
- penghapusan aset draft (sesuai flow)

Butuh:
- cloud name
- API key
- API secret

### 3. Google APIs (Drive/Sheets)
Dipakai untuk:
- penyimpanan output final (Drive)
- pencatatan data (Sheets)

Butuh kredensial OAuth/service account sesuai konfigurasi server.

### 4. OpenStreetMap / Nominatim / Leaflet
Dipakai untuk:
- tampilan peta (Leaflet)
- pencarian lokasi / reverse geocode (sesuai endpoint server)

### 5. WhatsApp
Dipakai untuk:
- pratinjau teks
- share/open WhatsApp link (bukan API kirim otomatis ke grup)

---

## Environment Variable

Gunakan `.env.example` sebagai acuan.

### Contoh `.env`

```env
# SADEWA 1.0.0 — konfigurasi draft Firebase + Cloudinary
# Isi salah satu (atau keduanya sama): JSON service account Firebase untuk server (Firestore/admin).
FIREBASE_SERVICE_ACCOUNT=""
FIREBASE_SERVICE_ACCOUNT_JSON=""
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""

# Laporan final saja dikirim ke Drive/Sheets
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
GOOGLE_REFRESH_TOKEN=""
GOOGLE_SERVICE_ACCOUNT_JSON=""
# Isi satu ID spreadsheet dan satu ID folder utama yang sama di SADEWA dan SADEWA Admin.
GOOGLE_SHEET_ID=""
GOOGLE_DRIVE_FOLDER_ID=""
DEVELOPER_EMAIL=""
APPS_SCRIPT_URL=""
APPS_SCRIPT_TOKEN=""
SADEWA_ADMIN_URL="https://sadewaadmin.vercel.app/"
# Link grup WhatsApp Satpol PP Ponorogo. Pengiriman laporan ke grup tetap dilakukan manual/gratis.
SADEWA_WHATSAPP_GROUP_URL=""
```

### Penjelasan Variabel

| Variabel | Wajib | Fungsi | Catatan |
|---|---:|---|---|
| `FIREBASE_SERVICE_ACCOUNT` | opsional* | Kredensial service account Firebase (JSON string) | Salah satu var Firebase account harus tersedia |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | opsional* | Alternatif nama env untuk service account JSON | Isi salah satu |
| `CLOUDINARY_CLOUD_NAME` | ya (untuk draft foto) | Cloud name Cloudinary | Diperlukan upload draft |
| `CLOUDINARY_API_KEY` | ya (untuk draft foto) | API key Cloudinary | Diperlukan upload draft |
| `CLOUDINARY_API_SECRET` | ya (untuk draft foto) | API secret Cloudinary | Rahasia, jangan commit |
| `GOOGLE_CLIENT_ID` | tergantung mode | OAuth client ID Google | Untuk akses Drive/Sheets (mode OAuth) |
| `GOOGLE_CLIENT_SECRET` | tergantung mode | OAuth client secret Google | Untuk akses Drive/Sheets (mode OAuth) |
| `GOOGLE_REFRESH_TOKEN` | tergantung mode | Refresh token OAuth Google | Untuk akses Drive/Sheets (mode OAuth) |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | tergantung mode | Service account Google JSON | Alternatif mode service account |
| `GOOGLE_SHEET_ID` | ya (final report) | Target spreadsheet | Samakan dengan SADEWA Admin |
| `GOOGLE_DRIVE_FOLDER_ID` | ya (final report) | Target folder Drive | Samakan dengan SADEWA Admin |
| `DEVELOPER_EMAIL` | opsional | Email developer/kontak operasional | Bergantung pemakaian di server |
| `APPS_SCRIPT_URL` | opsional | URL Apps Script (jika dipakai) | Integrasi tambahan |
| `APPS_SCRIPT_TOKEN` | opsional | Token Apps Script | Rahasia |
| `SADEWA_ADMIN_URL` | opsional | URL admin/panel | Referensi konfigurasi |
| `SADEWA_WHATSAPP_GROUP_URL` | opsional | Link grup WA | Share manual |

### Catatan Keamanan Env
- Jangan commit `.env` asli.
- Jangan menaruh credential di README.
- Pastikan `.env` hanya ada di lokal/server environment yang aman.
- Untuk Vercel, isi env melalui Project Settings.

---

## Instalasi & Menjalankan Lokal

### Prasyarat

- Node.js (disarankan versi LTS terbaru)
- npm
- Akses internet (untuk install dependency, peta/leaflet CDN, dan integrasi API)

### 1. Install Dependency

```bash
npm install
```

### 2. Siapkan File `.env`

Buat file `.env` di root project berdasarkan `.env.example`, lalu isi nilai yang diperlukan.

Minimal untuk development UI saja:
- server tetap bisa jalan, tapi fitur draft/final submit yang butuh service eksternal bisa gagal jika env kosong.

### 3. Jalankan Mode Development

```bash
npm run dev
```

Perintah ini menjalankan:
- backend: `npm run dev:server`
- frontend: `npm run dev:client`

### 4. Akses Aplikasi

- Frontend (Vite): `http://localhost:3000`
- Backend API: `http://localhost:3003`
- Health check: `http://localhost:3003/api/health`

### Catatan Dev Penting
- Vite mem-proxy request `/api` ke `http://localhost:3003`.
- Script `dev:client` menunggu endpoint health server siap dulu sebelum menjalankan Vite (mengurangi error proxy saat startup).
- Jika port 3000 sudah dipakai, Vite bisa pindah port (karena `strictPort: false`).

---

## Build & Production

### Build Lengkap

```bash
npm run build
```

Perintah ini menjalankan:
1. `npm run build:client` (Vite -> `dist/`)
2. `npm run build:server` (esbuild -> `dist/server.js`)

### Hasil Build

Output utama ada di folder `dist/`:
- aset frontend (`index.html`, `assets/*`)
- bundle server (`server.js`)

### Jalankan Production (Local/Server Node)

```bash
npm run start
```

Script start:
```bash
NODE_ENV=production node dist/server.js
```

Server akan:
- serve API `/api/*`
- serve static frontend dari `dist/`
- fallback SPA route ke `dist/index.html`

---

## Deploy Vercel

Project ini sudah memiliki `vercel.json`.

### Ringkasan Konfigurasi Vercel

- `buildCommand`: `npm run build`
- `outputDirectory`: `dist`
- function API: `api/index.ts` (maxDuration 60, memory 1024)
- rewrite:
  - `/api/(.*)` -> `/api`
  - SPA fallback -> `/index.html`

### File Penting Deploy
- `vercel.json`
- `api/index.ts`
- `src/server/index.ts`
- `package.json`

### Catatan
- API di Vercel memakai entry `api/index.ts`.
- `api/index.ts` mengimpor bundle server dari `../dist/server.js`.
- Pastikan env di Vercel Project Settings sudah lengkap.

---

## PWA (Progressive Web App)

Aplikasi mendukung PWA dasar.

### Komponen PWA
- `public/manifest.webmanifest`
- `public/sw.js`
- ikon di `public/assets/`

### Perilaku
- Aplikasi dapat di-install (Add to Home Screen / install prompt, tergantung browser).
- Manifest menentukan nama, ikon, warna tema, dan mode tampilan.
- Service worker membantu caching/pengalaman ulang buka (sesuai implementasi `sw.js`).

### Rekomendasi Uji PWA
1. Build dan serve production.
2. Buka di Chrome/Android.
3. Cek Application tab (Manifest, Service Worker).
4. Uji install prompt.
5. Uji buka ulang setelah install.

---

## Mode Tema (Light/Dark)

### Status Saat Ini
Mode tema sudah didukung (light/dark) dan disinkronkan melalui class di `<html>`.

### Mekanisme
- Bootstrap tema awal ada di `index.html` (sebelum app mount) untuk mengurangi flicker.
- Logic tema ada di `src/lib/theme.ts`.
- `ThemeFrameSync` (`src/components/layout/ThemeFrameSync.tsx`) menangani sinkronisasi tema saat aplikasi di-embed/iframe.
- Toggle tema tersedia di UI (mis. header halaman depan / header form).

### Prioritas Tema (ringkas)
1. Override dari frame/parent (jika ada)
2. Preferensi manual user
3. Query param `?theme=`
4. localStorage
5. Preferensi sistem
6. Default `dark`

### Catatan UI
- Aplikasi awalnya dark-first.
- Dukungan light mode menggunakan class `light-mode` pada `<html>` dan override global di `src/index.css` untuk kompatibilitas dengan class utilitas yang sudah ada.

---

## Form Laporan & Komponen Input

### Lokasi Komponen Form
- `src/features/sadewa/SadewaForm.tsx`
- `src/features/sadewa/form/FieldCard.tsx`
- `src/features/sadewa/form/FieldControl.tsx`
- `src/features/sadewa/form/FormActions.tsx`
- `src/features/sadewa/form/FormPreviewSheet.tsx`
- `src/features/sadewa/form/FormReviewSheet.tsx`

### Prinsip UI Form
- Mobile-first
- Label jelas, helper text, error state
- Ukuran field konsisten
- Aksi form ringkas (Pratinjau WA / Periksa / Bersihkan)

### Tipe Field yang Didukung (umum)
- `text`
- `multiline` (paragraf)
- `number`
- `date`
- `time`
- `datetime`
- `location`
- `select`
- `radio`
- `checklist`

### Perilaku Penting
- Field wajib menampilkan indikator `*`.
- Error validasi tampil di bawah field.
- Field multiline lebih tinggi (khusus paragraf).
- Field selain paragraf dibuat konsisten tinggi/min-height.

---

## Picker (Tanggal, Jam, Lokasi)

### 1. Date Picker
File: `src/components/ui/DatePickerField.tsx`

Fitur:
- kalender compact
- pilih tanggal
- navigasi bulan/tahun
- tombol `Hari ini` dan `Besok`
- tombol `Hapus`
- support min/max (sesuai implementasi)

### 2. Time Picker
File: `src/components/ui/TimePickerField.tsx`

Fitur:
- analog clock (jam/menit)
- tombol `Sekarang`
- tombol `Hapus`
- tampilan compact

### 3. Location Picker
File:
- `src/components/ui/LocationPickerField.tsx`
- `src/components/ui/location/LocationPickerModal.tsx`
- `src/components/ui/location/LocationMapCanvas.tsx`
- `src/components/ui/location/leafletLoader.ts`

Fitur:
- input alamat/lokasi
- tombol `Pilih di Peta`
- tombol `Lokasi Saya` (GPS)
- modal peta
- search lokasi
- pilih hasil pencarian
- reverse geocode
- koordinat tersimpan
- recenter map
- basemap satelit (Google hybrid, sesuai konfigurasi saat ini)

### Catatan Peta
- Leaflet dimuat dari CDN (butuh koneksi internet saat load peta).
- Kontainer peta perlu height yang jelas (sudah di-handle di komponen).

---

## Foto, Watermark, dan Draft

### Komponen Terkait
- `src/components/PhotoManager.tsx`
- `src/features/sadewa/report/PhotoGrid.tsx`
- `src/features/sadewa/report/PhotoTile.tsx`
- `src/features/core/usePhotoProcessor.ts`
- `src/features/core/watermark.ts`
- `src/features/sadewa/useDraftManager.ts`

### Fitur Foto
- tambah foto dari kamera
- tambah foto dari galeri
- drag-drop upload area
- urutkan foto (drag-drop + tombol geser)
- hapus foto
- lihat foto
- download foto
- peta lokasi foto (jika GPS tersedia)

### UX Foto (Saat Ini)
- Tombol kamera/galeri netral (tidak glow berlebihan)
- Kontrol tile foto selalu terlihat (mobile-friendly)
- Grid responsif
- Empty state jelas

### Draft
- Simpan draft dari halaman laporan
- Buka daftar draft
- Muat draft
- Hapus draft

### Catatan
- Fitur draft/foto cloud membutuhkan env Cloudinary + Firebase yang valid.

---

## Panduan & Pengaturan

### Panduan
- Panduan halaman depan: `src/features/landing/LandingGuideSheet.tsx`
- Panduan di pengaturan: `src/features/settings/GuideSettingsGroup.tsx`

### Pengaturan
Komponen:
- `src/components/SettingsSheet.tsx`
- `src/features/settings/DisplaySettingsGroup.tsx`
- `src/features/settings/PhotoSettingsGroup.tsx`
- `src/features/settings/LocationSettingsGroup.tsx`
- `src/features/settings/GuideSettingsGroup.tsx`
- `src/features/settings/InstallSettingsGroup.tsx`
- `src/features/settings/SystemInfoGroup.tsx`

Fungsi umum:
- toggle tema
- pengaturan tampilan/foto
- lokasi manual
- panduan
- instalasi PWA
- info sistem

---

## Konfigurasi Kategori/Subkategori

Konfigurasi kategori/subkategori/form diambil dari API config.

### Sumber Data
- Frontend: `src/lib/configCache.ts` dan `src/features/core/apiClient.ts`
- Backend: `src/server/routes/config.ts` dan `src/server/lib-shared/server/*`

### Dampak ke UI
- daftar kategori di halaman depan
- daftar subkategori
- form dinamis
- template/format laporan
- identitas/logo kategori

### Jika Config Gagal Dimuat
- UI menampilkan error state
- user bisa retry
- cek endpoint `/api/config`

---

## Keamanan & Catatan Operasional

### Jangan Commit Rahasia
Jangan commit file/env/data sensitif seperti:
- `.env`
- service account JSON
- token OAuth/API secret
- credential produksi

### Validasi & Sanitasi
- Validasi tetap harus ada di server (jangan hanya di frontend).
- Payload dari client harus dianggap tidak tepercaya.

### CORS
- Server mengaktifkan CORS.
- Saat produksi, sesuaikan origin policy sesuai kebutuhan deployment.

### Upload/File
- Batasi ukuran payload (server sudah memakai limit JSON/body tertentu).
- Tetap validasi tipe file di server jika ada endpoint upload.

### Logging
- Hindari log credential/token.
- Log error seperlunya untuk debugging.

### Backup & Recovery
- Backup konfigurasi Google Sheet/Drive.
- Pastikan kepemilikan folder Drive benar.
- Simpan env di secret manager / Vercel env, bukan di repo.

---

## Troubleshooting

### 1. `npm run dev` error proxy `/api/config` / `ECONNREFUSED`

**Gejala:**
- Vite jalan di `localhost:3000`
- muncul error proxy ke `/api`

**Penyebab umum:**
- server backend belum siap saat client start

**Solusi:**
- gunakan `npm run dev` (sudah menunggu health check server)
- cek server di `http://localhost:3003/api/health`
- pastikan port `3003` tidak bentrok

### 2. Port 3003 sudah dipakai

**Solusi:**
- matikan proses lama yang memakai port 3003
- atau ubah `PORT/SERVER_PORT` dan sesuaikan proxy Vite

### 3. Port 3000 sudah dipakai

**Gejala:**
- Vite pindah ke port lain

**Solusi:**
- tutup proses lain di 3000, atau gunakan port yang dipilih Vite

### 4. Peta lokasi tidak muncul

**Penyebab umum:**
- koneksi internet bermasalah (Leaflet tile/CDN)
- container map tidak punya tinggi
- script Leaflet gagal dimuat

**Cek:**
- buka console browser
- cek network request ke CDN Leaflet/tile map
- pastikan modal lokasi terbuka normal

### 5. Lokasi GPS tidak akurat / gagal

**Penyebab umum:**
- izin lokasi browser ditolak
- device tidak punya GPS bagus
- sinyal lemah

**Solusi:**
- izinkan akses lokasi
- gunakan tombol pilih di peta
- isi alamat manual

### 6. Draft gagal disimpan

**Penyebab umum:**
- env Firebase/Cloudinary belum lengkap
- credential salah
- jaringan bermasalah

**Cek:**
- `.env`
- log server
- response endpoint `/api/drafts`

### 7. Submit laporan gagal

**Penyebab umum:**
- env Google/Drive/Sheet belum benar
- token OAuth expired/invalid
- payload tidak valid

**Cek:**
- server logs
- response endpoint `/api/sadewa/submit`
- konfigurasi Spreadsheet/Drive

### 8. Gambar/foto gagal diproses

**Penyebab umum:**
- file rusak
- memori device terbatas
- format tidak didukung

**Solusi:**
- coba foto lain
- kurangi ukuran/jumlah foto
- cek console error

### 9. Mode terang/gelap tidak berubah

**Cek:**
- class `light-mode` pada `<html>`
- localStorage tema
- `ThemeFrameSync` jika dalam iframe

### 10. Build gagal

**Langkah cek:**
```bash
npm run build
```

Lalu periksa:
- error TypeScript/import path
- dependency belum terinstall
- file yang dipindah tetapi path belum diperbarui

### 11. API 404 saat produksi

**Cek:**
- `vercel.json` rewrite
- `api/index.ts`
- `dist/server.js` terbentuk saat build

### 12. Perubahan server tidak terbaca saat dev

**Cek:**
- proses `tsx watch src/server/index.ts` masih aktif
- tidak ada error crash di terminal server

---

## Panduan Maintenance

### Prinsip Umum
- Pertahankan struktur `src/` sebagai source of truth.
- Jangan mengembalikan output server ke `dist-server/` terpisah kecuali ada alasan kuat.
- Ubah UI dengan pendekatan mobile-first.
- Cek light mode dan dark mode setelah ubah komponen.

### Saat Mengubah Frontend
1. Cek komponen terkait di `src/components` / `src/features` / `src/pages`.
2. Pertahankan konsistensi ukuran field/input.
3. Uji di layar kecil (HP) dan desktop.
4. Jalankan build.

### Saat Mengubah Backend
1. Ubah source di `src/server/`.
2. Pastikan import relatif tetap benar.
3. Jalankan `npm run dev` dan tes endpoint.
4. Jalankan `npm run build`.

### Saat Mengubah Env/Integrasi
1. Update `.env.example`.
2. Update README (bagian env).
3. Uji endpoint terkait.
4. Jangan commit secret.

### Saat Mengubah Route API
- update frontend `src/features/core/apiClient.ts` (jika perlu)
- update server route
- update dokumentasi README

### Saat Mengubah Deploy
- cek `vercel.json`
- cek `api/index.ts`
- cek script build di `package.json`

---

## Panduan Pengembangan Lanjutan

### Menambah Field Form Baru
Kolom laporan tidak pernah ditulis di kode. Tambah, ubah, dan hapus kolom lewat SADEWA Admin, menu Format & Parser. Langkah berikut hanya untuk menambah **jenis** kolom baru:
1. Tambahkan jenisnya di `src/engine/fieldCodec.ts` dan `src/engine/fields.ts`.
2. Jalankan `npm run engine:push`.
3. Update `FieldControl.tsx` untuk render field.
4. Update validasi.
5. Update preview WA jika format output berubah.
6. Uji create/edit/draft/submit.

### Menambah Picker Baru
1. Buat komponen picker di `src/components/ui/`.
2. Gunakan pola `PickerShell` jika cocok.
3. Pastikan mobile-friendly.
4. Pastikan nilai bisa dihapus/reset.
5. Pastikan kompatibel light/dark.

### Menambah Kategori/Subkategori
Biasanya dilakukan lewat konfigurasi admin/data config, bukan hardcode UI.

Cek:
- config source
- logo mapping (`src/lib/categoryLogo.ts`)
- slug routing

### Menambah Endpoint Backend
1. Tambah route di `src/server/routes/`.
2. Daftarkan di `src/server/index.ts`.
3. Tambah client call di frontend.
4. Tambah validasi input.
5. Tambah error handling.

### Mengubah Struktur Build
Jika mengubah struktur build lagi:
- update `package.json`
- update `tsconfig*.json`
- update `vercel.json`
- update `api/index.ts`
- update README

---

## Checklist QA Manual

Gunakan checklist ini sebelum release.

### A. Smoke Test
- [ ] `npm install` berhasil
- [ ] `npm run dev` berhasil
- [ ] frontend terbuka di localhost
- [ ] backend health OK

### B. Halaman Depan
- [ ] kategori tampil
- [ ] subkategori tampil
- [ ] loading state tampil
- [ ] error state tampil (simulasikan gagal fetch)
- [ ] toggle tema bekerja
- [ ] panduan depan terbuka

### C. Form
- [ ] field wajib tervalidasi
- [ ] field teks normal
- [ ] multiline/paragraf normal
- [ ] select/radio/checklist normal
- [ ] date picker normal
- [ ] time picker normal
- [ ] location picker normal
- [ ] tombol Pratinjau WA/Periksa/Bersihkan rapi di mobile

### D. Foto
- [ ] tambah foto kamera
- [ ] tambah foto galeri
- [ ] multiple foto
- [ ] reorder drag-drop
- [ ] reorder tombol kiri/kanan
- [ ] hapus foto
- [ ] preview foto
- [ ] watermark sesuai pengaturan

### E. Draft
- [ ] simpan draft
- [ ] muat draft
- [ ] hapus draft

### F. Submit
- [ ] submit sukses
- [ ] submit gagal ditangani
- [ ] payload masuk ke tujuan (Drive/Sheet) sesuai env

### G. UI/UX
- [ ] mobile layout rapi
- [ ] desktop layout rapi
- [ ] light mode rapi
- [ ] dark mode rapi
- [ ] modal/sheet scroll normal
- [ ] topbar sticky di halaman form

### H. Build/Deploy
- [ ] `npm run build` sukses
- [ ] `dist/server.js` ada
- [ ] vercel config sesuai

---

## Catatan Migrasi Struktur Terbaru

Perubahan struktur yang sudah dilakukan (penting untuk developer):

1. **Server dipindah ke `src/server/`**
   - sebelumnya: `server/`
   - sekarang: `src/server/`

2. **Output build disatukan ke `dist/`**
   - sebelumnya: `dist/` (client) + `dist-server/` (server)
   - sekarang: `dist/` saja, dengan `dist/server.js`

3. **Script diperbarui**
   - `dev:server` menunjuk `src/server/index.ts`
   - `build:server` output ke `dist/server.js`
   - `start` menjalankan `dist/server.js`

4. **Konfigurasi terkait disesuaikan**
   - `package.json`
   - `tsconfig.server.json`
   - `tsconfig.json` (exclude `src/server`)
   - `api/index.ts`
   - `README.md`

### Dampak ke Developer
- Jangan cari backend di `server/` root lagi.
- Jangan cari hasil bundle server di `dist-server/`.
- Gunakan `src/server/` untuk semua perubahan backend.

---

## Referensi File Penting

### Root
- `package.json` — scripts, dependencies
- `vite.config.ts` — config Vite + proxy API
- `vercel.json` — config deploy Vercel
- `tsconfig.json` — TS config frontend
- `tsconfig.server.json` — TS config backend
- `.env.example` — template env
- `index.html` — HTML entry + bootstrap tema

### Frontend Entry
- `src/main.tsx`
- `src/App.tsx`
- `src/index.css`

### Halaman
- `src/pages/HomePage.tsx`
- `src/pages/CategoryPage.tsx`
- `src/pages/NotFoundPage.tsx`

### Komponen Layout/UI
- `src/components/layout/BrandHeader.tsx`
- `src/components/CategoryLanding.tsx`
- `src/components/SettingsSheet.tsx`
- `src/components/PhotoManager.tsx`
- `src/components/SubmitBar.tsx`
- `src/components/ui/Sheet.tsx`
- `src/components/ui/PickerShell.tsx`
- `src/components/ui/DatePickerField.tsx`
- `src/components/ui/TimePickerField.tsx`
- `src/components/ui/LocationPickerField.tsx`
- `src/components/ui/location/LocationPickerModal.tsx`
- `src/components/ui/location/LocationMapCanvas.tsx`

### Fitur Form/Foto/Draft
- `src/features/sadewa/SadewaReportPage.tsx`
- `src/features/sadewa/SadewaForm.tsx`
- `src/features/sadewa/form/FieldControl.tsx`
- `src/features/sadewa/form/FieldCard.tsx`
- `src/features/sadewa/form/FormActions.tsx`
- `src/features/sadewa/form/FormPreviewSheet.tsx`
- `src/features/sadewa/form/FormReviewSheet.tsx`
- `src/features/sadewa/report/PhotoGrid.tsx`
- `src/features/sadewa/report/PhotoTile.tsx`
- `src/features/sadewa/useDraftManager.ts`
- `src/features/sadewa/useSadewaSubmit.ts`

### Core/Lib
- `src/features/core/AppContext.tsx`
- `src/features/core/apiClient.ts`
- `src/features/core/storage.ts`
- `src/features/core/watermark.ts`
- `src/lib/configCache.ts`
- `src/lib/constants.ts`
- `src/lib/theme.ts`

### Backend
- `src/server/index.ts`
- `src/server/routes/config.ts`
- `src/server/routes/drafts.ts`
- `src/server/routes/sadewa.ts`
- `src/server/lib-shared/server/*`

---

## Lampiran A — Perintah Cepat

```bash
# Install dependency
npm install

# Jalankan development (server + client)
npm run dev

# Jalankan server saja
npm run dev:server

# Jalankan client saja (biasanya tetap butuh server API)
npm run dev:client

# Build production (frontend + server bundle)
npm run build

# Build frontend saja
npm run build:client

# Build server saja
npm run build:server

# Start production bundle
npm run start

# Typecheck
npm run typecheck

# Lint
npm run lint
```

---

## Lampiran B — Contoh Alur Kerja Developer

### Skenario 1: Ubah UI Form
1. Edit komponen di `src/features/sadewa/form/`.
2. Cek mobile + desktop.
3. Cek light/dark mode.
4. Jalankan `npm run build`.

### Skenario 2: Ubah API Submit
1. Edit `src/server/routes/sadewa.ts`.
2. Sesuaikan client di `src/features/core/apiClient.ts` bila perlu.
3. Tes via `npm run dev`.
4. Build.

### Skenario 3: Ubah Konfigurasi Deploy
1. Edit `vercel.json` / `api/index.ts` / scripts.
2. Pastikan build menghasilkan `dist/server.js`.
3. Tes build lokal.

---

## Lampiran C — Konvensi UI (Ringkas)

- Mobile-first.
- Ukuran input konsisten (kecuali textarea/paragraf).
- Hindari warna berlebihan/glow.
- Prioritaskan keterbacaan.
- Pastikan kontrol bisa dipakai di layar sentuh.
- Modal/sheet harus bisa discroll.
- Jangan pakai hover-only untuk aksi penting di mobile.

---

## Lampiran D — Catatan untuk Kontributor

- Jangan commit `.env` atau credential.
- Jangan hapus `.git` (riwayat repo penting).
- Jika memindahkan file/folder, update semua path terkait.
- Setelah refactor struktur, selalu jalankan build.
- Dokumentasikan perubahan besar di README.

---

## Lampiran E — Status Dokumen

- Dokumen ini diperbarui mengikuti kondisi source code terbaru di repository.
- Jika ada perubahan endpoint/payload/env baru, README harus ikut diperbarui.
- Source of truth implementasi tetap kode di `src/`.

---
## Lampiran F — Glosarium Singkat

- **SADEWA**: Sistem Aksi Digital Praja Wibawa.
- **Draft**: Laporan yang disimpan sementara untuk dilanjutkan.
- **Final Submit**: Pengiriman laporan final ke backend.
- **Watermark**: Teks/info yang ditempel ke foto dokumentasi.
- **Picker**: Komponen pemilih nilai (tanggal/jam/lokasi).
- **Sheet**: Panel UI dari bawah/samping untuk konteks mobile.
- **PWA**: Progressive Web App, aplikasi web yang bisa di-install.
- **Proxy API**: Mekanisme Vite meneruskan /api ke backend lokal saat dev.
- **Leaflet**: Library peta untuk menampilkan map interaktif.
- **Reverse Geocode**: Proses mengubah koordinat menjadi alamat.

## Lampiran G — Catatan Implementasi UI Terkini

1. Header form memakai topbar sticky agar kontrol tetap terlihat saat scroll.
2. Tombol Kamera/Galeri dibuat netral (tanpa hover glow).
3. Tombol aksi form dibuat sebaris dan proporsional di mobile.
4. Field form utama dibuat konsisten tinggi (kecuali textarea/paragraf).
5. Picker tanggal/jam dibuat compact.
6. Location picker memakai modal peta dan kontrol lokasi.
7. Pratinjau WA menampilkan gaya bubble chat.
8. Grid foto mendukung reorder drag-drop dan tombol geser.
9. Mode light/dark didukung.
10. Build output disatukan ke folder dist/.

## Lampiran H — Riwayat Perubahan Struktur (Singkat)

- Server dipindah dari `server/` ke `src/server/`.
- Output server dipindah dari `dist-server/server.js` ke `dist/server.js`.
- Konfigurasi build/dev/deploy disesuaikan.
- README diperbarui agar sesuai struktur terbaru.

## Lampiran I — Checklist Debug Cepat per Fitur

### Config
- [ ] Cek UI tampil normal
- [ ] Cek aksi utama berhasil
- [ ] Cek error state tertangani
- [ ] Cek mobile
- [ ] Cek dark/light mode

### Kategori
- [ ] Cek UI tampil normal
- [ ] Cek aksi utama berhasil
- [ ] Cek error state tertangani
- [ ] Cek mobile
- [ ] Cek dark/light mode

### Form
- [ ] Cek UI tampil normal
- [ ] Cek aksi utama berhasil
- [ ] Cek error state tertangani
- [ ] Cek mobile
- [ ] Cek dark/light mode

### Date Picker
- [ ] Cek UI tampil normal
- [ ] Cek aksi utama berhasil
- [ ] Cek error state tertangani
- [ ] Cek mobile
- [ ] Cek dark/light mode

### Time Picker
- [ ] Cek UI tampil normal
- [ ] Cek aksi utama berhasil
- [ ] Cek error state tertangani
- [ ] Cek mobile
- [ ] Cek dark/light mode

### Location Picker
- [ ] Cek UI tampil normal
- [ ] Cek aksi utama berhasil
- [ ] Cek error state tertangani
- [ ] Cek mobile
- [ ] Cek dark/light mode

### Foto Kamera
- [ ] Cek UI tampil normal
- [ ] Cek aksi utama berhasil
- [ ] Cek error state tertangani
- [ ] Cek mobile
- [ ] Cek dark/light mode

### Foto Galeri
- [ ] Cek UI tampil normal
- [ ] Cek aksi utama berhasil
- [ ] Cek error state tertangani
- [ ] Cek mobile
- [ ] Cek dark/light mode

### Reorder Foto
- [ ] Cek UI tampil normal
- [ ] Cek aksi utama berhasil
- [ ] Cek error state tertangani
- [ ] Cek mobile
- [ ] Cek dark/light mode

### Draft
- [ ] Cek UI tampil normal
- [ ] Cek aksi utama berhasil
- [ ] Cek error state tertangani
- [ ] Cek mobile
- [ ] Cek dark/light mode

### Submit
- [ ] Cek UI tampil normal
- [ ] Cek aksi utama berhasil
- [ ] Cek error state tertangani
- [ ] Cek mobile
- [ ] Cek dark/light mode

### Preview WA
- [ ] Cek UI tampil normal
- [ ] Cek aksi utama berhasil
- [ ] Cek error state tertangani
- [ ] Cek mobile
- [ ] Cek dark/light mode

### Tema
- [ ] Cek UI tampil normal
- [ ] Cek aksi utama berhasil
- [ ] Cek error state tertangani
- [ ] Cek mobile
- [ ] Cek dark/light mode

### PWA
- [ ] Cek UI tampil normal
- [ ] Cek aksi utama berhasil
- [ ] Cek error state tertangani
- [ ] Cek mobile
- [ ] Cek dark/light mode

### Deploy
- [ ] Cek UI tampil normal
- [ ] Cek aksi utama berhasil
- [ ] Cek error state tertangani
- [ ] Cek mobile
- [ ] Cek dark/light mode

