# Capcinku

Aplikasi full-stack untuk UMKM **Capcin Asweger** dengan:
- **Frontend:** React + Vite + Tailwind CSS (`client/`)
- **Backend:** Express + Joi + Prisma + PostgreSQL (`server/`)
- **Service Model & GenAI:** Express + ONNX Runtime + BMKG API + Groq API (`model/`)
- **Dasbor Analitik:** Streamlit ([capcin-asweger-dashboard-model.streamlit.app](https://capcin-asweger-dashboard-model.streamlit.app/))

## Menjalankan Secara Lokal

### Prasyarat

- Node.js dan npm
- PostgreSQL 15 atau lebih baru
- Database PostgreSQL yang dapat diakses melalui connection string

### 1. Siapkan dan jalankan backend

Salin berkas konfigurasi contoh, lalu isi `DATABASE_URL` di `server/.env` dengan connection string database PostgreSQL:

```bash
cd server
cp .env.example .env
```

Setelah mengisi konfigurasi database dan secret autentikasi di `.env`, jalankan:

```bash
npm install
npx prisma db init
npm run dev
```

Perintah `npx prisma db init` menerapkan kontrak pada `src/prisma/contract.prisma` ke database dan membuat tabel beserta struktur database yang diperlukan.

Backend berjalan di `http://localhost:3000`.

### 2. Siapkan dan jalankan frontend

```bash
cd client
npm install
npm run dev
```

Frontend berjalan di `http://localhost:5173` dan meneruskan permintaan `/api/*` ke backend.

## Referensi Contract API

Pergi ke URL `http://localhost:3000/reference/` — di sana terdapat dokumentasi OpenAPI dan tempat testing API.

## Autentikasi

- `POST /api/auth/register`: menerima `email`, `password`, dan opsional `name`; membuat akun pegawai.
- `POST /api/auth/login`: menerima `email` dan `password`; hanya menerima akun pegawai.
- `POST /api/auth/login-admin`: menerima `email` dan `password`; hanya menerima akun admin.
- `POST /api/auth/refresh`: menukar refresh token dari cookie HttpOnly dengan access token baru; refresh token diputar dan token lama dicabut. Pemakaian ulang token lama mencabut seluruh sesi aktif akun.
- `POST /api/auth/logout`: mencabut refresh token dan menghapus cookie.
- `POST /api/auth/forgot-password`: menerima `email` dan selalu memberi respons generik `202`. Pengiriman email dan penerbitan token reset belum dikonfigurasi.
- `GET /api/auth/me`: memerlukan header `Authorization: Bearer <accessToken>`.

Login dan register mengembalikan `accessToken`; refresh token disimpan sebagai hash di model Prisma `RefreshToken` dan dikirim lewat cookie `capcinku_refresh` beratribut HttpOnly. Cookie memakai `Secure` di production. Access token berlaku 15 menit, refresh token 7 hari. Logout mencabut refresh token; access token yang sudah diterbitkan tetap berlaku sampai kedaluwarsa. Password di-hash dan diverifikasi memakai Argon2id.

Kontrak database menyimpan pegawai sebagai `USER` dan admin sebagai `ADMIN`; API menampilkannya sebagai `employee` dan `admin`. Register publik hanya membuat pegawai. Siapkan `JWT_SECRET` dan `JWT_REFRESH_SECRET` di `server/.env` dengan nilai acak minimal 64 byte (contoh: `openssl rand -base64 64`). Atur `CLIENT_ORIGIN` sesuai origin frontend; default lokalnya `http://localhost:5173`. Dokumentasi OpenAPI dapat dilihat di `/openapi.json` atau `/reference`.

---

## Sumber Data

Data yang digunakan dalam proyek **Capcinku** bersumber dari transkripsi manual **5 buku catatan penjualan fisik** UMKM **Capcin Asweger** yang mencakup rentang waktu **27 Januari 2024 – 28 Oktober 2026**.

- **Total Hari Tercatat (Data Asli):** 166 hari penjualan unik (2.222 baris detail menu, 12.648 gelas terjual, total omzet Rp75.164.000).
- **Rincian per Buku:**
  - Buku 1 (2024): 32 hari (27 Jan – 30 Mar 2024) | 315 baris detail
  - Buku 2 (2025): 32 hari (19 Jul – 26 Okt 2025) | 498 baris detail
  - Buku 3 (2026): 35 hari (09 Mar – 20 Apr 2026) | 477 baris detail
  - Buku 4 (2026): 32 hari (08 Jul – 14 Agu 2026) | 447 baris detail
  - Buku 5 (2026): 35 hari (21 Sep – 28 Okt 2026) | 485 baris detail
- **Variabel Eksternal / Konteks:**
  - `musim` / cuaca: Pada dataset historis diisi berdasarkan bulan transaksi (`Okt–Mar = Hujan`, `Apr–Sep = Kemarau`), sedangkan saat inference produksi prakiraan cuaca harian ditarik otomatis dari **API BMKG** (wilayah Kel. Mojo, Gubeng).
  - `status_kuliah` / `is_academic_holiday`: Status `Kuliah` / `Libur` (pada versi dataset awal dipetakan dari hari kerja vs akhir pekan Sabtu–Minggu; untuk akurasi optimal dapat diselaraskan dengan kalender akademik kampus Unair & ITS).
- **Penanganan Kualitas Data:**
  - Awalan `+` pada nama menu diubah menjadi `Plus ` untuk menghindari error `#NAME?` pada Excel/CSV.
  - Duplikat catatan menu pada 19 Juli 2025 telah digabung.
  - Pada Buku 2–5, nominal **QRIS** dipisahkan dari kolom `pengeluaran` agar perhitungan `laba_bersih` akurat.
  - Tanggal kosong antar-buku atau hari libur **tidak** dianggap omzet `0`.

### Struktur File Dataset

| Nama File | Deskripsi | Cakupan |
| :--- | :--- | :--- |
| `Dataset_penjualan_capcin_asweger_lengkap_2024_2026 buku 1-5.xlsx` | Data raw hasil transkripsi buku 1–5 beserta catatan kualitas & kamus data | 166 hari (asli) |
| `Dataset_Capcin_Asweger_Clean_Minggu2.xlsx` | Data bersih (`penjualan_harian_clean`), 4 sheet kondisi, `data_train` (132 hari), dan `data_test` (34 hari) | 166 hari (asli) |
| `harian_lengkap_sintetis.csv` | Gabungan data harian asli + sintetis pengisi celah tanggal | 1.006 hari (166 asli, 840 sintetis) |
| `detail_lengkap_sintetis.csv` | Gabungan detail menu/varian asli + sintetis | 15.898 baris (2.222 asli, 13.676 sintetis) |

---

## Label Data Dummy / Sintetis

Untuk melengkapi celah tanggal antar-buku catatan serta menyediakan deret waktu harian yang utuh bagi analisis dan pengujian sistem, dibuat data sintetis (*dummy*). Transparansi sumber data dijaga melalui dua kolom penanda di dalam file CSV lengkap:

- **`sumber`**
  - `asli` → Data transkripsi langsung dari buku catatan fisik (166 hari / 2.222 baris detail).
  - `sintetis` → Data buatan tim (*mock/synthetic*) untuk mengisi tanggal yang kosong (840 hari / 13.676 baris detail).
- **`jenis_celah`**
  - `-` → Data asli (tidak termasuk celah).
  - `pendek` → Celah tanggal singkat di dalam rentang buku (33 hari).
  - `panjang` → Celah tanggal panjang antar-volume buku (807 hari).

> **Catatan Penggunaan:** Saat melakukan evaluasi akhir performa model terhadap kondisi riil UMKM, pastikan memfilter `sumber == 'asli'` (atau gunakan `Dataset_Capcin_Asweger_Clean_Minggu2.xlsx`) agar metrik error tidak bias oleh pola data sintetis.

---

## Penjelasan Model

Aplikasi **Capcinku** mengombinasikan model *Machine Learning* untuk prediksi numerik dan *Generative AI* untuk ringkasan bisnis:

1. **Model Peramalan Stok & Penjualan (Ridge Regression & Random Forest)**
   - **Tujuan:** Memprediksi kebutuhan stok cincau harian (dari target `total_gelas` dan dikonversi ke **gram cincau** dengan asumsi kerja `1 gelas ≈ 50 gram cincau`) untuk beberapa hari ke depan, mengingat daya tahan bahan baku cincau hanya sekitar **2 hari**.
   - **Model yang Dilatih & Dibandingkan:**
     - **Ridge Regression** — Model regresi linear dengan regularisasi L2 yang efektif menangkap tren pertumbuhan linear (rata-rata omzet naik +112% dari Buku 1 ~Rp270 rb menjadi Buku 5 ~Rp572 rb/hari; volume `data_test` rata-rata 93,74 gelas/hari vs `data_train` 71,67 gelas/hari) dan mencegah *overfitting* pada data berukuran kecil–menengah.
     - **Random Forest Regressor** — Model *ensemble* berbasis pohon keputusan yang mampu menangkap pola non-linear dan interaksi antar fitur (seperti kombinasi musim hujan/kemarau, hari akhir pekan, dan status libur kampus).
   - **Fitur Input:** Data historis penjualan/transaksi terbaru (`rata2_7hari`), tren waktu (`tahun`, `bulan`, `hari`/`dow`, `akhir_pekan`/`weekend`, fitur kalender siklikal `sin`/`cos`, serta `daysSince2024`), prakiraan musim/cuaca (`Hujan` / `Kemarau` dan data otomatis dari **API BMKG** dengan imputer bila tidak tersedia), serta status kalender kampus (`Kuliah` / `Libur` atau `is_academic_holiday`).
   - **Skema Pelatihan & Evaluasi:** Pembagian berbasis waktu (*time-based split*) menggunakan `data_train` (Buku 1–4) dan `data_test` (Buku 5) secara kronologis agar bebas *data leakage*. Setelah baris awal tanpa fitur riwayat `rata2_7hari` dihapus, diperoleh **107 baris data latih** dan **32 baris data uji**.
   - **Hasil Validasi Silang (TimeSeriesSplit 4 fold pada data latih):**
     - **Ridge Regression:** MAE per fold `[12.0, 17.1, 9.4, 11.9]` | rata-rata **12,61 gelas**
     - **Random Forest:** MAE per fold `[12.6, 18.0, 13.6, 9.3]` | rata-rata **13,37 gelas**
   - **Hasil Evaluasi pada Data Uji (32 hari valid):**

     | Model | MAE (gelas) | RMSE (gelas) | MAPE (%) |
     | :--- | :---: | :---: | :---: |
     | **Ridge Regression** | **13,75** | **17,80** | **14,51%** |
     | Naif (`rata2_7hari`) | 14,09 | 18,20 | 15,15% |
     | Random Forest | 14,47 | 19,06 | 14,84% |
     | Baseline (rata-rata per hari) | 23,14 | 27,78 | 22,81% |

   - **Deployment & Inference:** Model inferensi pada layanan `model/` disajikan dalam format **ONNX** (`model/models/final_cincau_demand_model.onnx`) bersama fitur AI lewat **REST API (Express)** menggunakan `onnxruntime-node`. Sementara itu, pada eksperimen notebook Data Science, **Ridge Regression** disimpan sebagai `capcin_app/model/model_final.joblib` karena mencatat error terendah pada seluruh metrik pengujian (menurunkan MAE sekitar **40,6%** dibanding *baseline*). Visualisasi eksplorasi data dan evaluasi model disajikan melalui dasbor interaktif **Streamlit** di [capcin-asweger-dashboard-model.streamlit.app](https://capcin-asweger-dashboard-model.streamlit.app/).

2. **Ringkasan & Saran Stok Instan (Groq API)**
   - Service `model/` (`model/src/services/genaiService.js`) mengolah hasil angka prediksi bersama konteks cuaca BMKG, status libur akademik, dan catatan kualitas data melalui **Groq API** menjadi **Ringkasan AI Groq** berbahasa natural yang singkat, logis, dan mudah dipahami pemilik usaha.

---

## Cara Penggunaan Dasbor (Khusus Admin / Owner)

Fitur **Peramalan AI** dan akses ke **Dasbor Penjualan & Prediksi Stok** ditujukan bagi akun dengan peran **Admin / Owner** melalui antarmuka **Web Admin**.

1. **Login sebagai Admin / Owner**
   - Masuk ke aplikasi **Capcinku** menggunakan kredensial akun Admin/Owner.
   - Sistem (Express.js + JWT) akan mengarahkan Anda ke halaman **Web Admin** (akun Pegawai berfokus pada pencatatan transaksi kasir harian, dan pada **Mode Mahir** dapat melihat ramalan stok serta mengirim feedback lapangan).
2. **Buka Menu `Peramalan AI`**
   - Pada navigasi utama Web Admin, pilih tab **Peramalan AI**.
   - Atur parameter **Tanggal Prediksi** dan status **Libur Akademik** (Unair & ITS), lalu klik **Prediksi** (prakiraan cuaca diambil otomatis dari API BMKG).
3. **Tinjau Hasil Prediksi, Ringkasan AI, dan Feedback Pegawai**
   - Lihat angka **Perkiraan Kebutuhan Cincau** dibandingkan dengan **Sisa stok aktif saat ini**, baca **Ringkasan AI Groq**, serta pantau **Feedback Pegawai (3 Terbaru)** untuk melihat evaluasi lapangan.
4. **Buka Dasbor Penjualan & Prediksi Stok (di Atas Rekap Hasil Prediksi)**
   - Klik tombol **Dashboard Penjualan & Prediksi Stok** yang terletak **tepat di atas bagian Rekap Hasil Prediksi**.
   - Pada jendela pop-up yang muncul, klik **Buka Dashboard** untuk membuka web dasbor interaktif Streamlit ([capcin-asweger-dashboard-model.streamlit.app](https://capcin-asweger-dashboard-model.streamlit.app/)) di tab baru.
   - Di dalam dasbor, pantau tren omzet/penjualan historis, perbandingan kondisi (periode, musim, dan status kuliah/libur), serta detail evaluasi prediksi stok.
5. **Pantau Rekap Hasil Prediksi**
   - Di bawah tombol dasbor, periksa tabel **Rekap Hasil Prediksi** yang membandingkan **Hasil Prediksi** dengan **Hasil Asli** harian sebagai bahan pertimbangan keputusan restock (mengingat masa simpan cincau ~2 hari).
   - *Catatan:* Informasi peramalan hanya sebagai bahan pertimbangan; keputusan restock dan pembelian bahan baku ke pemasok tetap dilakukan oleh pemilik UMKM di luar aplikasi. Saat ini dasbor Streamlit menampilkan dataset historis/evaluasi yang telah dimuat dan belum membaca transaksi baru yang diinput karyawan secara *real-time*.
