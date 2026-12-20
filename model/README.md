# Capcinku — Next-Gen AI: Cincau Demand Forecasting dan Forecast Insight

**Capstone Project Asah 2026 led by Dicoding | Tim A26-CS126**

**Mitra UMKM:** Capcin Asweger, Outlet Jojoran, Surabaya  
**Learning path:** Next-Gen AI Engineer  
**Pengembang:** Daniel Christopher Pamuji Utama dan Farel Hansel Suryadhinata

Repository ini mendokumentasikan pengembangan pipeline Machine Learning untuk memprediksi permintaan cincau harian dan Generative AI untuk menjelaskan hasil prediksi kepada pemilik UMKM. Repository bersifat **private** karena mengandung informasi internal mitra UMKM. Akses diberikan kepada anggota tim dan pihak evaluator yang berwenang.

## Daftar isi

1. [Problem statement dan tujuan](#problem-statement-dan-tujuan)
2. [Arsitektur sistem](#arsitektur-sistem)
3. [Data sources dan tech stack](#data-sources-dan-tech-stack)
4. [Data audit dan preprocessing](#data-audit-dan-preprocessing)
5. [Pengembangan model](#pengembangan-model)
6. [Model comparison](#model-comparison)
7. [Model optimization](#model-optimization)
8. [Model evaluation](#model-evaluation)
9. [Demand forecasting dan cuaca operasional](#demand-forecasting-dan-cuaca-operasional)
10. [Generative AI menggunakan Groq](#generative-ai-menggunakan-groq)
11. [REST API dan kontrak integrasi](#rest-api-dan-kontrak-integrasi)
12. [Cara menjalankan notebook](#cara-menjalankan-notebook)
13. [Lokasi bukti checklist teknis](#lokasi-bukti-checklist-teknis)
14. [Keterbatasan dan kerahasiaan](#keterbatasan-dan-kerahasiaan)

## Problem statement dan tujuan

Capcin Asweger adalah UMKM minuman berbahan utama cincau dengan mayoritas pelanggan mahasiswa. Berdasarkan informasi dari mitra, cincau memiliki masa simpan relatif singkat (sekitar dua hari). Penentuan stok yang hanya mengandalkan kebiasaan penjualan berisiko menimbulkan sisa bahan yang tidak dapat digunakan atau kekurangan bahan ketika permintaan meningkat.

Project Plan awal mencakup peramalan penjualan dan kebutuhan stok serta ringkasan atau saran stok dari AI. Setelah mempertimbangkan kebutuhan operasional UMKM, target prediksi difokuskan pada **jumlah cincau yang diperkirakan terjual per hari**, bukan prediksi setiap varian menu atau rekomendasi pembelian bahan. Menurut pemilik UMKM, jumlah cincau yang digunakan pada berbagai varian dan ukuran gelas relatif sama, dengan perkiraan berat satu porsi sebesar 50 gram.

Model menggunakan asumsi kerja satu gelas tercatat setara dengan satu porsi cincau. Satuan keluaran akhirnya adalah gram:

```text
Target gram cincau harian = total_gelas × 1 porsi/gelas × 50 gram/porsi
```

Berat per porsi merupakan perkiraan dari UMKM, bukan hasil penimbangan setiap gelas. Oleh karena itu, prediksi gram merupakan estimasi permintaan, bukan pengukuran berat aktual.

Tujuan pengembangan:

- Membangun model regresi yang memanfaatkan pola historis penjualan, kalender, status libur akademik, dan informasi cuaca.
- Memprediksi permintaan cincau untuk hari berikutnya; Notebook 09 secara default juga menghasilkan prediksi satu hari setelahnya.
- Menyajikan angka prediksi dalam gram dan penjelasan kualitatif yang dapat dipahami pemilik UMKM.
- Menyiapkan keluaran terstruktur agar dapat diintegrasikan oleh tim Full-stack pada dashboard Capcinku.

**Batas cakupan:** sistem tidak menghitung jumlah restock, safety stock, FEFO, jumlah persediaan yang harus dibeli, atau keputusan pembelian. Pemilik UMKM menentukan sendiri tindakan operasional dengan mempertimbangkan forecast dan pengetahuan bisnisnya. Fitur keuangan, pencatatan transaksi, stok, dan akun pengguna berada pada cakupan pengembangan Full-stack/Data Science, bukan notebook AI ini.

## Arsitektur sistem

```mermaid
flowchart TD
    A[Catatan penjualan UMKM] --> B[Audit data]
    B --> C[Enrichment historis dan kalender akademik]
    C --> D[Preprocessing dan feature engineering]
    D --> E[Eksperimen dan evaluasi walk-forward]
    E --> F[Random Forest final - refit]
    G[Prakiraan cuaca BMKG] --> H[Feature builder untuk tanggal target]
    I[Kalender dan status libur input pengguna] --> H
    H --> F
    F --> J[Demand forecast resmi dalam gram]
    J --> K[System prompt dan konteks JSON]
    K --> L[Groq API - narasi insight]
    J --> M[Forecast dan insight terstruktur]
    L --> M
    M -. Integrasi direncanakan .-> N[REST API Express.js]
    N -.-> O[Dashboard Capcinku]
```

### Status implementasi terbaru

| Komponen | Implementasi | Bukti atau status |
|---|---|---|
| Data audit, enrichment, preprocessing | Python, Pandas, feature engineering | Notebook 01–03 |
| Eksperimen model | Ridge, Random Forest, XGBoost, baseline dan evaluasi kronologis | Notebook 04–08 |
| Model final | Random Forest, full history, target gram | Notebook 09 revisi BMKG/gram dan output model |
| Cuaca operasional | API BMKG; median imputer bila prakiraan tidak tersedia | Notebook 09 revisi, contoh keluaran tersimpan |
| Generative AI | Groq Chat Completions, system prompt dan strict JSON Schema | Notebook 10 revisi; uji offline dengan data simulasi dan mock API berhasil; pemanggilan Groq live perlu dibuktikan |
| REST API | Express.js sebagai framework target integrasi dengan backend web | Notebook 11 FastAPI merupakan versi lama; migrasi Express dan serving online belum terverifikasi dalam dokumentasi ini |
| Kontrak API | Kontrak JSON output model/insight tersedia pada Notebook 10 | Kontrak HTTP final serta persetujuan tim Full-stack perlu didokumentasikan |

## Data sources dan tech stack

### Sumber data

| Sumber | Kegunaan | Lokasi dokumentasi / tautan |
|---|---|---|
| Catatan penjualan fisik Capcin Asweger | Data primer, lima buku penjualan outlet Jojoran; target historis total gelas | Notebook 01–03; dataset internal mitra (tidak dipublikasikan) |
| Informasi wawancara pemilik UMKM | Outlet buka pada tanggal tanpa record, perkiraan berat cincau per porsi, batas masa simpan | Dokumen wawancara/use case internal dan Project Plan A26-CS126 |
| Open-Meteo Historical Weather API (ERA5 reanalysis) | Pengayaan cuaca historis pada lokasi outlet Jojoran; fallback flag hujan/kering untuk pelatihan | [Dokumentasi Historical Weather API](https://open-meteo.com/en/docs/historical-weather-api), [Endpoint archive](https://archive-api.open-meteo.com/v1/archive), Notebook 02, 08 dan 09 |
| BMKG | Prakiraan cuaca per tanggal mendatang di Kelurahan Mojo, Kecamatan Gubeng, Surabaya, kode ADM4 35.78.08.1002 | [Endpoint prakiraan untuk lokasi model](https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=35.78.08.1002), Notebook 08–09 |
| Kalender akademik UNAIR dan ITS | Status akademik: libur atau kuliah/masuk | Periode UNAIR diberikan oleh pengguna; ITS disamakan dengan kalender UNAIR sebagai asumsi, tidak diverifikasi secara independen. Tercatat pada Notebook 02 dan 09 serta kalender hasil enrichment |
| Kalender operasional mendatang | Pengguna dapat mengganti status libur untuk tanggal target | Konfigurasi `ACADEMIC_HOLIDAY_OVERRIDES`, Notebook 09 |

Data penjualan dan hasil wawancara tidak memiliki link publik. Gunakan dokumen atau tautan private yang diizinkan mitra; jangan mengunggah salinan data mentah ke repository publik.

*Catatan cuaca:* ERA5 merupakan data reanalysis historis, bukan arsip prakiraan H-1 yang telah tersedia sebelum prediksi. BMKG digunakan saat inferensi untuk tanggal mendatang. Sumber historis dan operasional berbeda; evaluasi Notebook 08 tidak membuktikan performa prediksi H-1 dengan arsip prakiraan BMKG.

### Tech stack

| Komponen | Teknologi dan sumber |
|---|---|
| Bahasa dan runtime | [Python](https://docs.python.org/3/), [Google Colab](https://colab.research.google.com/), [IPython](https://ipython.readthedocs.io/) |
| Pengolahan data | [Pandas](https://pandas.pydata.org/docs/), [NumPy](https://numpy.org/doc/), [openpyxl](https://openpyxl.readthedocs.io/) untuk spreadsheet |
| HTTP request cuaca | [Requests](https://requests.readthedocs.io/), [Open-Meteo](https://open-meteo.com/en/docs/historical-weather-api), [BMKG](https://data.bmkg.go.id/) |
| Machine Learning dan preprocessing | [Scikit-learn](https://scikit-learn.org/stable/), [XGBoost](https://xgboost.readthedocs.io/) |
| Analisis statistik | [SciPy](https://docs.scipy.org/doc/scipy/) |
| Visualisasi | [Matplotlib](https://matplotlib.org/stable/) |
| Penyimpanan model | [Joblib](https://joblib.readthedocs.io/) |
| Generative AI | [Groq API – Chat Completions](https://console.groq.com/docs/text-chat), [Groq Python SDK](https://console.groq.com/docs/libraries), [Structured Outputs](https://console.groq.com/docs/structured-outputs) |
| Validasi JSON | [jsonschema](https://python-jsonschema.readthedocs.io/) |
| Target REST API | [Node.js](https://nodejs.org/), [Express.js](https://expressjs.com/); Python runtime diperlukan untuk model Joblib |
| Version control | [GitHub](https://docs.github.com/), private repository |
| Modul standar | [Python standard library](https://docs.python.org/3/library/): json, zipfile, pathlib, datetime, zoneinfo, shutil, os, re, getpass dan modul utilitas lainnya |

**Perubahan tech stack:** integrasi Generative AI awal menggunakan Gemini API, kemudian direvisi menjadi Groq API. REST API versi awal menggunakan FastAPI; Express.js dipilih sebagai target integrasi final agar selaras dengan backend tim web. Implementasi Express dan akses online harus dibuktikan dengan source code serta URL endpoint aktual sebelum statusnya dinyatakan selesai.

## Data audit dan preprocessing

### Karakteristik dan cakupan data

| Indikator | Nilai |
|---|---:|
| Periode histori | 27 Januari 2024 – 28 Oktober 2026 |
| Jumlah hari kalender dalam periode | 1.006 |
| Hari dengan record penjualan | 166 |
| Hari tanpa record | 840 |
| Cakupan pencatatan | 16,50% |
| Data latih (observasi tercatat) | 132 |
| Data holdout (observasi tercatat) | 34 |
| Outlet | Jojoran |

Sumber: `diagnostic_recency_summary.json` dari Notebook 05 serta tabel cakupan pada Notebook 08.

### Penanganan missing record dan distribusi target

Berdasarkan konfirmasi pemilik UMKM, tanggal tanpa catatan bukan berarti outlet tutup atau tidak ada penjualan. Penjualan pada tanggal tersebut tidak diketahui. Oleh karena itu:

- Tanggal yang tidak tercatat tidak diberi target nol dan tidak digunakan untuk fitting atau perhitungan error.
- Kalender lengkap digunakan untuk pemeriksaan cakupan pencatatan. Interval waktu dihitung berdasarkan tanggal kalender, bukan hanya nomor urut baris.
- Karena tugasnya regresi, tidak ada kelas kategoris untuk di-oversampling atau di-undersampling. Pemeriksaan dilakukan terhadap distribusi target kontinu, keterwakilan kondisi cuaca/akademik, cakupan periode, dan distribution shift.
- Pada hasil revisi Notebook 08, flag cuaca historis mencakup 79 hari hujan dan 87 hari kering. Keseimbangan tersebut bukan keseimbangan kelas target; tidak dilakukan SMOTE atau class weighting untuk target kontinu.
- Notebook 05 mencatat rata-rata target data latih 71,67 gelas dan holdout 93,74 gelas, atau perubahan sekitar 30,78%. Hal ini mengindikasikan pergeseran distribusi yang perlu diperhatikan saat mengevaluasi model.

Bukti: Notebook 05, `train_holdout_distribution_shift.csv`, `calendar_coverage_monthly.csv`, `calendar_coverage_yearly.csv`, dan Notebook 08.

### Tahapan preprocessing

1. **Audit data (Notebook 01):** membaca dan memeriksa catatan penjualan, rekonsiliasi detail dan agregat harian, validitas tanggal/target, serta identifikasi hari tanpa record.
2. **Data enrichment (Notebook 02):** mencocokkan penjualan harian dengan data cuaca historis dan kalender akademik berdasarkan tanggal; membuat manifest sumber data.
3. **Feature engineering (Notebook 03 V4):** validasi tabel fitur, pembentukan encoding siklik hari dan bulan, indikator akhir pekan, tren waktu, status akademik, serta pemisahan skenario operasional dan retrospektif.
4. **Chronological split:** 132 observasi untuk pengembangan dan 34 observasi terakhir untuk holdout (22 September–28 Oktober 2026).
5. **Preprocessing dalam pipeline:** median imputation; StandardScaler digunakan pada Ridge untuk eksperimen. Preprocessing dilakukan pada data training setiap fold guna menghindari penggunaan informasi masa depan.
6. **Pencegahan leakage:** omzet, pengeluaran, laba hari target, dan penjualan aktual hari target tidak dimasukkan sebagai fitur prediksi. Fitur recency pada eksperimen terdahulu hanya menggunakan observasi sebelumnya; model akhir tidak bergantung pada recency karena histori berjarak dan target mendatang belum diketahui.

## Pengembangan model

Model-model yang dieksperimenkan meliputi:

- **Dummy Median:** baseline prediksi konstan berdasarkan median training.
- **Last Observation (fixed-origin):** baseline prediksi tetap berdasarkan observasi terakhir sebelum awal blok validasi.
- **Ridge Regression:** model regresi linear dengan regularisasi.
- **Random Forest Regressor:** ensemble pohon keputusan untuk mempelajari hubungan nonlinear.
- **XGBoost Regressor:** ensemble gradient boosting.

Notebook 08 revisi BMKG memilih Random Forest dengan jendela `full_history` berdasarkan mean fold MAE terendah. Notebook 09 membaca keputusan dari `model_selection_summary.json`, memverifikasi nama model, jendela histori, dan fitur, kemudian melatih ulang pipeline pada seluruh 166 observasi menggunakan target gram. Holdout digunakan untuk evaluasi sebelum refit; setelah refit, 34 observasi tersebut tidak lagi merupakan data uji independen terhadap artefak final.

### Konfigurasi model final

| Parameter Random Forest | Nilai |
|---|---|
| n_estimators | 300 |
| max_depth | None |
| min_samples_leaf | 4 |
| max_features | 0,8 |
| random_state | 42 |
| n_jobs | -1 |
| Imputer | SimpleImputer, strategy=median |
| Jendela histori | full_history |
| Target pelatihan akhir | cincau_grams |

Parameter tersebut ditetapkan pada konfigurasi kandidat Notebook 08 dan dipertahankan pada Notebook 09. Ini bukan klaim bahwa semua parameter final diperoleh melalui GridSearchCV pada Notebook 08; pencarian hyperparameter dilakukan pada eksperimen Notebook 04–05.

### Fitur model akhir

| Fitur | Deskripsi |
|---|---|
| day_of_week_sin, day_of_week_cos | Encoding siklik hari dalam minggu |
| month_sin, month_cos | Encoding siklik bulan |
| is_weekend | Penanda akhir pekan |
| days_since_2024_01_01 | Tren waktu dalam hari kalender |
| is_academic_holiday | Status libur akademik; 1 libur, 0 kuliah/masuk |
| is_hujan, is_kering | Flag cuaca harian, berdasarkan fallback historis pada pelatihan atau prakiraan BMKG saat inferensi |

## Model comparison

### Metode validasi final

Notebook 08 menggunakan **Calendar-Based Walk-Forward Validation** dengan tiga blok tetap sepanjang 42 hari kalender. Semua kandidat dievaluasi pada tanggal penjualan tercatat yang sama di setiap fold. Training hanya menggunakan observasi sebelum awal blok; model tidak diperbarui menggunakan target di dalam blok validasi.

| Fold | Window validasi (kalender) | Observasi aktual dalam window |
|---|---|---:|
| 1 | 1 Juli – 11 Agustus 2025 | 19 |
| 2 | 1 Maret – 11 April 2026 | 27 |
| 3 | 1 Juli – 11 Agustus 2026 | 29 |
| Total | 3 blok × 42 hari kalender | 75 |

Dua jendela pelatihan dibandingkan: semua histori yang tersedia sebelum origin (`full_history`) dan 730 hari kalender terakhir sebelum origin (`last_730_calendar_days`). Metrik pemilihan adalah rata-rata MAE antar-fold; standar deviasi MAE menjadi tie-break. Holdout bukan dasar pemilihan kandidat.

### Perbandingan kandidat model dan konfigurasi

Hasil berikut bersumber dari tabel keluaran tersimpan pada **REV Notebook 08 BMKG** (`cv_model_comparison.csv`). Semua metrik error absolut menggunakan target asli gelas/hari, bukan gram.

| Model | Jendela training | Mean CV fold MAE (gelas) | Mean CV fold RMSE (gelas) | Pooled OOF MAE (gelas) |
|---|---|---:|---:|---:|
| **Random Forest** | **full_history** | **12,319** | **15,082** | **12,605** |
| Random Forest | last_730_calendar_days | 12,429 | 15,185 | 12,730 |
| XGBoost | full_history | 13,480 | 16,310 | 13,565 |
| XGBoost | last_730_calendar_days | 13,733 | 16,789 | 13,851 |
| Dummy Median | last_730_calendar_days | 15,273 | 18,073 | 14,240 |
| Dummy Median | full_history | 16,671 | 19,379 | 15,787 |
| Last Observation | full_history | 18,156 | 21,481 | 19,467 |
| Last Observation | last_730_calendar_days | 18,156 | 21,481 | 19,467 |
| Ridge | full_history | 73,066 | 75,548 | 58,335 |
| Ridge | last_730_calendar_days | 73,928 | 76,157 | 59,349 |

Random Forest full history dipilih karena memperoleh mean fold MAE terendah (12,319 gelas) dengan standar deviasi MAE 2,345 gelas dan pooled OOF MAE 12,605 gelas. Mean CV MAE-nya sekitar 26,1% lebih rendah daripada Dummy Median full history. Perbedaan RF full history dengan RF 730 hari relatif kecil (sekitar 0,111 gelas pada CV), sehingga bukan bukti bahwa histori penuh selalu lebih baik.

## Model optimization

Pengembangan dilakukan melalui beberapa eksperimen sebelum menetapkan model akhir. Hasil pada tiap protokol tidak boleh dianggap sebagai satu leaderboard tunggal karena pembagian fold, fitur dan mekanisme prediksi berbeda.

| Notebook | Teknik | Pengaruh hasil eksperimen |
|---|---|---|
| 04 — Model Training & Evaluation | GridSearchCV dengan TimeSeriesSplit; pencarian alpha Ridge, parameter Random Forest, dan parameter XGBoost. | Pada skenario calendar + academic, CV MAE terbaik Ridge 11,105; Random Forest 11,235; XGBoost 11,084 gelas. XGBoost menjadi kandidat operasional tahap ini. |
| 05 — Diagnostic Recency | Previous observation, rolling window, dan hari sejak observasi; tuning dalam pipeline waktu. | Penambahan previous observation pada Ridge menurunkan CV MAE dari 11,105 menjadi 10,978 gelas; holdout MAE dari 24,320 menjadi 18,813 gelas pada protokol one-observation-ahead. Fitur ini tetap bergantung pada ketersediaan data aktual sebelumnya. |
| 06 — Recent vs Full History | Membandingkan jendela seluruh observasi, 110, 88, dan 66 observasi terakhir dengan hyperparameter tetap. | Best CV MAE full expanding 8,167 gelas; last 88 observasi 8,081 gelas. XGBoost calendar + academic dipilih pada eksperimen 06. |
| 07 — Trend-Aware Forecasting | Membandingkan linear baseline, quadratic, piecewise trend, dan variasi recency dalam jendela kalender. | Best CV MAE linear baseline 8,060; quadratic 8,277; piecewise 8,133 gelas. Fitur tren lebih kompleks tidak memberikan perbaikan pada skenario terbaik eksperimen ini. |
| 08 — Calendar-Based Walk-Forward | Fixed-origin, 42 hari kalender per fold; full history vs 730 hari; baseline vs model ensemble. | Random Forest full history memberi CV MAE 12,319 dibanding RF 730 hari 12,429 gelas. Model dipilih menggunakan protokol ini karena sesuai dengan skenario prediksi blok kalender tanpa memasukkan target dalam window. |

Pada Notebook 04, GridSearchCV menguji 5 kombinasi parameter Ridge, 12 kombinasi Random Forest, dan 16 kombinasi XGBoost untuk skenario calendar + academic. Bukti: `cv_best_summary.csv` dari `modeling_capcin_v1.zip`. Hasil tersebut merupakan skor terbaik hasil pencarian, bukan pengukuran peningkatan murni akibat tuning terhadap model default (tidak ada ablation default-vs-tuned yang terisolasi).

Sumber hasil eksperimen: output Notebook 04 `cv_best_summary.csv`, Notebook 05 `recency_model_comparison.csv`, Notebook 06 `window_effect_summary.csv`, Notebook 07 `trend_scenario_summary.csv`, dan Notebook 08 `cv_model_comparison.csv`. Tidak ada augmentasi sintetis penjualan yang digunakan dalam model final, agar missing record tidak berubah menjadi penjualan rekaan.

## Model evaluation

### Evaluasi holdout model terpilih

Setelah model dipilih melalui cross-validation, kandidat Random Forest full history diuji pada **34 observasi holdout** (22 September – 28 Oktober 2026), dengan 132 observasi training. Berikut hasil yang tercatat pada Notebook 08 revisi BMKG:

| Metrik | Nilai asli (target gelas) | Ekuivalen gram (konversi 50 g/gelas) |
|---|---:|---:|
| Mean CV fold MAE | 12,319 | 615,928 g |
| Pooled CV OOF MAE | 12,605 | 630,235 g |
| Holdout MAE | 15,800 | 789,987 g |
| Holdout RMSE | 20,180 | 1.008,996 g |
| Holdout WAPE | 16,856% | 16,856% |
| Holdout R² | -0,741 | -0,741 |

MAE mengukur rata-rata kesalahan absolut; RMSE lebih sensitif terhadap kesalahan besar; WAPE membandingkan total kesalahan absolut dengan total penjualan aktual; R² mengukur kualitas prediksi relatif terhadap acuan rata-rata aktual. MAE/RMSE dalam gram pada tabel merupakan konversi metrik target gelas, bukan pengujian tersendiri dengan data berat cincau yang ditimbang. WAPE dan R² tidak berubah akibat perkalian satuan positif yang sama.

**R² negatif** menunjukkan bahwa model terpilih belum dapat menjelaskan variasi target secara memadai pada holdout dibanding acuan rata-rata aktual holdout. WAPE 16,856% tidak disamakan dengan klaim akurasi 83,144%. Dengan data yang jarang, distribution shift, ketidaksesuaian sumber cuaca historis-operasional, serta evaluasi berulang pada holdout yang sama sepanjang pengembangan, performa pada seluruh hari operasional atau forecasting BMKG live belum tervalidasi. Perlu pengujian prospektif dengan histori baru dan arsip prakiraan H-1.

Bukti: bagian *Holdout Evaluation* Notebook 08, `holdout_model_comparison.csv`, `selected_candidate_holdout_predictions.csv`, `model_selection_summary.json` dan bagian konfigurasi/evaluasi Notebook 09. Setelah evaluasi, Notebook 09 melatih model akhir pada seluruh observasi untuk membuat forecast baru.

## Demand forecasting dan cuaca operasional

Notebook 09 revisi menerima `preprocessed_capcin_v1.zip` dan `calendar_walkforward_capcin_v1.zip` yang sesuai dengan Notebook 08 revisi. Tanggal forecast default dimulai esok hari berdasarkan timezone Asia/Jakarta dengan horizon dua hari kalender.

### Cuaca dan status libur akademik

- Endpoint BMKG: `https://api.bmkg.go.id/publik/prakiraan-cuaca`.
- Lokasi target: kode ADM4 `35.78.08.1002`.
- Prakiraan dikelompokkan ke tanggal lokal. Flag hujan ditentukan oleh ambang konfigurasi 0,5 mm, kode/deskripsi hujan dan agregasi slot; kondisi tidak hujan dilabeli kering.
- Cuaca historis pelatihan menggunakan fallback dari Open-Meteo. Pada run tersimpan, seluruh 166 observasi historis menggunakan fallback `precipitation_sum >= 0.5`; tidak ada tanggal historis yang cocok dengan prakiraan BMKG saat request. Dengan demikian, evaluasi historis bukan pengujian menggunakan perkiraan cuaca BMKG masa lampau.
- Jika prakiraan tanggal target tidak tersedia, fitur cuaca dibiarkan NaN dan diteruskan ke median imputer dalam pipeline. Output mencantumkan `BMKG_UNAVAILABLE_IMPUTER`, bukan cuaca rekaan.
- Status akademik didasarkan pada rentang libur yang diberikan pengguna; untuk tanggal mendatang, isi/perbarui `ACADEMIC_HOLIDAY_OVERRIDES`. Di luar rentang yang tercatat, default 0 (diasumsikan kuliah/masuk), sehingga pengguna perlu meninjau status akademik sebelum menjalankan forecast.

### Output Notebook 09

```text
cincau_demand_forecast_v2.zip
├── forecast_cincau_portions.csv        # nama lama; isinya prediksi gram
├── forecast_calendar_used.csv
├── final_cincau_demand_model.joblib
├── model_metadata.json
└── README.txt
```

Kolom utama forecast mencakup `tanggal`, `is_academic_holiday`, `predicted_cincau_grams_raw`, `predicted_cincau_grams_rounded`, `unit`, `is_hujan`, `is_kering`, `bmkg_tp_sum_mm`, `cuaca_prediksi`, `sumber_cuaca`, dan `data_status`.

Prediksi mentah dibatasi minimum 0; nilai tampilan dibulatkan ke gram terdekat. Jika histori lebih dari tujuh hari sejak data penjualan terakhir, status `DEMO_ONLY_STALE_DATA` diberikan. Data yang tersimpan berakhir 28 Oktober 2026, sehingga forecast yang dijalankan pada Desember 2026 berstatus demonstrasi, bukan gambaran permintaan terkini yang telah tervalidasi.

## Generative AI menggunakan Groq

Notebook 10 revisi mengambil ZIP Notebook 09 sebagai input. Random Forest tetap menjadi satu-satunya sumber nilai prediksi; Generative AI berfungsi sebagai lapisan penjelasan.

| Konfigurasi | Nilai |
|---|---|
| Provider | Groq API |
| Model default | `openai/gpt-oss-20b` |
| Pemanggilan | Chat Completions API |
| Instruksi | System prompt terpisah dari user message yang berisi konteks JSON |
| Output | Structured Outputs dengan strict JSON Schema |
| API key | `GROQ_API_KEY` melalui Colab Secrets atau environment variable |
| Scope | Penjelasan demand forecast, tanpa keputusan restock |

Model dipilih karena mendukung structured output strict sesuai [dokumentasi Groq](https://console.groq.com/docs/structured-outputs). Model Groq dapat diganti apabila model alternatif mendukung schema yang sama.

### Alur validasi

1. Membuka CSV dan metadata Notebook 09 tanpa memuat dataset transaksi mentah atau file joblib.
2. Memvalidasi scope, satuan gram, horizon tanggal, status akademik, label cuaca, sumber cuaca dan pembulatan prediksi.
3. Membuat konteks deterministik, pola horizon serta peringatan kualitas data.
4. Mengirim system prompt dan konteks ringkas kepada Groq melalui Chat Completions dalam mode live.
5. Memeriksa JSON Schema, kesesuaian tanggal, field wajib, narasi kosong, serta melarang digit kuantitatif dalam narasi.
6. Memisahkan narasi dari nilai resmi prediksi dan menghasilkan JSON gabungan, CSV, laporan markdown, prompt dan metadata.

Schema narasi:

```json
{
  "overall_summary": "string",
  "daily_insights": [
    {
      "date": "YYYY-MM-DD",
      "insight": "string"
    }
  ],
  "horizon_interpretation": "string",
  "data_quality_note": "string",
  "owner_context": "string"
}
```

System prompt melarang LLM menghasilkan angka prediksi baru, menebak cuaca yang tidak tersedia, memberikan rekomendasi jumlah stok atau restock, dan menarik kesimpulan tren jangka panjang dari horizon yang singkat. Peringatan status demo, R² negatif, tanggal forecast lampau, serta cuaca tanpa prakiraan ditampilkan secara deterministik di luar narasi. Validasi struktur bukan jaminan bahwa seluruh isi narasi selalu benar; review tetap diperlukan.

### Artefak keluaran

| File | Keterangan |
|---|---|
| `groq_forecast_insight.json` | Narasi terstruktur |
| `forecast_with_insight.json` | Angka forecast resmi, narasi, status, peringatan, dan ringkasan evaluasi |
| `forecast_context.json` | Konteks yang digunakan; dikirim ke Groq hanya pada mode live |
| `system_prompt.txt` | Instruksi sistem |
| `insight_schema.json` | Schema narasi |
| `groq_api_metadata.json` | Provider, model, mode, status dan tanggal |
| `forecast_with_insight.csv` | Prediksi dan insight dalam bentuk tabel |
| `groq_forecast_insight.md` | Laporan hasil |
| `README.txt` | Panduan artefak |

Output live bernama `groq_forecast_insight_v1.zip`. Mode offline menghasilkan `groq_forecast_insight_v1_offline_test.zip` dengan sumber `OFFLINE_TEST_NOT_AI`; isinya bukan respons Groq.

**Status pengujian Notebook 10 revisi:** seluruh code cell berhasil dikompilasi; validasi input, uji dua kondisi cuaca, schema, tanggal, penolakan angka buatan, dan ekspor ZIP berhasil dengan data simulasi serta mock pemanggilan API. Pemanggilan Groq live menggunakan key pengguna belum memiliki bukti dalam repository ini yang terverifikasi. Untuk bukti live, jalankan notebook dengan `RUN_MODE = "live"` dan cantumkan metadata/hasil yang berlabel `GROQ_API`, `live_api_called: true`.

## REST API dan kontrak integrasi

### Arsitektur integrasi yang disepakati sebagai arah pengembangan

Express.js dipilih sebagai framework target REST API. Model Random Forest berbasis Scikit-learn/Joblib tetap memerlukan inferensi Python; salah satu opsi integrasi adalah Express sebagai endpoint HTTP yang memanggil Python worker, kemudian menyusun respons dengan insight Groq. Implementasi worker dan pola pemanggilannya harus mengikuti source code aktual tim Full-stack; jangan menganggap contoh berikut sudah menjadi endpoint produksi.

```mermaid
flowchart LR
    A[Dashboard Capcinku] --> B[Express.js REST API]
    B --> C[Python inference - Random Forest Joblib]
    B --> D[BMKG + status akademik input]
    D --> C
    C --> E[Forecast JSON]
    E --> F[Groq API]
    E --> G[Response gabungan]
    F --> G
    G --> A
```

### Draft kontrak API untuk verifikasi tim

Bagian ini adalah **usulan kontrak** berdasarkan format keluaran Notebook 09–10, bukan bukti bahwa kontrak tersebut disetujui sebelum pengembangan atau sudah tersedia secara online. Tim perlu menyesuaikan endpoint dan kode error dengan source code Express/OpenAPI aktual.

| Method | Endpoint usulan | Kegunaan |
|---|---|---|
| GET | /health | Memeriksa status layanan |
| POST | /api/forecast | Menghasilkan demand forecast untuk tanggal target |

Contoh request usulan (tanggal ilustratif; bukan transaksi aktual):

```json
{
  "date": "2026-12-21",
  "is_academic_holiday": 0
}
```

`is_academic_holiday` wajib diisi 0 atau 1, tanggal ditafsirkan pada timezone Asia/Jakarta. Backend mengambil informasi cuaca sesuai lokasi dan tanggal. Untuk horizon beberapa hari, kontrak perlu memuat status libur masing-masing tanggal.

Contoh respons struktural (nilai 3500 gram di bawah hanya ilustrasi kontrak, bukan hasil model yang diuji):

```json
{
  "project": "Capcin Asweger — Jojoran",
  "unit": "gram cincau",
  "status": "DEMO_ONLY_STALE_DATA",
  "insight_source": "GROQ_API",
  "forecast": [
    {
      "tanggal": "2026-12-21",
      "predicted_cincau_grams_raw": 3500.0,
      "predicted_cincau_grams_rounded": 3500,
      "unit": "gram cincau",
      "is_academic_holiday": 0,
      "status_akademik": "Kuliah/masuk (sesuai kalender input)",
      "is_hujan": 1,
      "is_kering": 0,
      "bmkg_tp_sum_mm": 2.0,
      "cuaca_prediksi": "Hujan",
      "sumber_cuaca": "BMKG_API",
      "data_status": "DEMO_ONLY_STALE_DATA"
    }
  ],
  "insight": {
    "overall_summary": "Hasil prediksi merupakan demonstrasi.",
    "daily_insights": [
      {
        "date": "2026-12-21",
        "insight": "Prakiraan menunjukkan kondisi hujan dan status akademik kuliah."
      }
    ],
    "horizon_interpretation": "Hanya tersedia satu tanggal prediksi.",
    "data_quality_note": "Data penjualan perlu diperbarui.",
    "owner_context": "Keputusan restock tetap berada pada pemilik UMKM."
  },
  "quality_warnings": [
    "DEMO ONLY: data penjualan terakhir sudah usang."
  ],
  "evaluation_notebook_08": {
    "holdout_r2_negative": true
  }
}
```

Respons inspirasi kontrak diambil dari struktur `forecast_with_insight.json`; objek evaluasi pada contoh disingkat. Nilai aktual harus berasal dari model/validasi, bukan contoh JSON.

| HTTP status usulan | Kondisi |
|---|---|
| 200 | Request berhasil dan output tervalidasi |
| 400 | Tanggal atau status akademik tidak valid |
| 500 | Kesalahan inferensi/model/internal |
| 503 | Layanan model atau provider AI tidak tersedia |

Alternatif ketika Groq gagal: pertahankan forecast deterministik sebagai hasil ML jika tim menyepakati kontrak degradasi layanan beserta status insight yang transparan. Notebook 10 sendiri tidak mengekspor hasil live baru jika validasi atau pemanggilan Groq gagal. Cuaca tidak tersedia ditangani oleh imputer, bukan otomatis mengembalikan error 503.

**Bukti integrasi yang perlu ditambahkan:** source code Express.js, konfigurasi Python inference, dokumentasi OpenAPI atau endpoint aktual, URL deployment online, bukti request/response berhasil dan gagal, serta catatan persetujuan kontrak antar-path beserta tanggalnya (mis. OpenAPI, commit, atau dokumen rapat). Notebook 11 versi FastAPI adalah dokumentasi lama dan tidak boleh dijadikan bukti bahwa Express telah di-deploy. Karena Main Quest secara eksplisit menyebut FastAPI/Flask, kesesuaian penggunaan Express.js dengan ketentuan program perlu dikonfirmasi kepada asesor/mentor.

## Cara menjalankan notebook

### Daftar notebook

Nama di bawah merujuk pada notebook yang digunakan dalam riwayat pengembangan. Simpan dengan nama yang sama atau sesuaikan dengan struktur repo aktual. Notebook 04–07 merupakan dokumentasi eksperimen dan tidak wajib dijalankan ulang untuk inferensi bila artefak preprocessing dan hasil Notebook 08 terbaru sudah ada.

| Notebook | File | Fungsi |
|---|---|---|
| 01 | `01_Data_Audit_Capcin_Asweger_v2.ipynb` | Audit data primer |
| 02 | `02_Data_Enrichment_Capcin_Asweger_v4_Jojoran.ipynb` | Pengayaan data historis dan kalender |
| 03 | `03_Preprocessing_Feature_Engineering_Capcin_Asweger_v4.ipynb` | Preprocessing dan train/holdout split |
| 04 | `04_Model_Training_Evaluation_Capcin_Asweger.ipynb` | Model training, tuning, evaluasi |
| 05 | `05_Diagnostic_Recency_WalkForward_Capcin_Asweger_v2_Missing_Records.ipynb` | Diagnostik missing record, recency, distribusi dan validasi |
| 06 | `06_Recent_History_vs_Full_History_Capcin_Asweger.ipynb` | Eksperimen panjang histori |
| 07 | `07_Trend_Aware_Forecasting_Capcin_Asweger.ipynb` | Eksperimen representasi tren |
| 08 | `REV_08_Calendar_Based_WalkForward_Capcin_Asweger_BMKG.ipynb` | Pemilihan model final dan holdout |
| 09 | `REV_09_Cincau_Demand_Forecasting_Capcin_Asweger_v2.ipynb` | Refit dan forecasting gram |
| 10 | `REV_10_Generative_AI_Groq_Forecast_Insight_Capcin_Asweger.ipynb` | Insight dengan Groq |
| 11 | Express.js API Deployment (revisi belum terverifikasi) | Integrasi backend dan serving; gunakan kode aktual setelah tersedia |

### Urutan reproduksi

```text
Dataset internal
  -> 01 -> audit_capcin_v2.zip
  -> 02 -> enrichment_capcin_v4_clean.zip
  -> 03 -> preprocessed_capcin_v1.zip
  -> 08 -> calendar_walkforward_capcin_v1.zip (versi revisi BMKG)
  -> 09 -> cincau_demand_forecast_v2.zip (versi gram + BMKG)
  -> 10 -> groq_forecast_insight_v1.zip (mode live setelah API sukses)
  -> 11 -> target integrasi Express.js (belum terverifikasi)

Notebook 04, 05, 06 dan 07 membaca output preprocessing untuk eksperimen.
Notebook 09 memerlukan ZIP dari Notebook 03 dan Notebook 08.
```

1. Buka notebook di Google Colab dan jalankan dari atas. Gunakan dataset dan output yang sesuai dengan versi revisi.
2. Pada Notebook 09, atur tanggal/horizon dan tinjau `ACADEMIC_HOLIDAY_OVERRIDES`; jalankan BMKG dan periksa metadata status data.
3. Pada Notebook 10, unggah ZIP Notebook 09 terbaru; file porsi versi lama tidak kompatibel dengan skema gram + BMKG.
4. Untuk uji offline, ubah `RUN_MODE = "offline"`. Untuk panggilan Groq sesungguhnya, gunakan `RUN_MODE = "live"`.
5. Tambahkan `GROQ_API_KEY` melalui Colab Secrets, aktifkan Notebook access, dan jalankan sel API. Key diperoleh melalui [Groq Console](https://console.groq.com/keys).
6. Download ZIP output dan periksa sumber narasi serta status data. Gunakan file `forecast_with_insight.json` sebagai referensi kontrak integrasi.
7. Untuk deployment, gunakan source code Express aktual serta reproduksi environment Python yang kompatibel dengan versi Scikit-learn/Joblib saat pengeksporan model. Jangan memuat file joblib yang tidak dipercaya.

## Lokasi bukti checklist teknis

Tabel ini mengarahkan evaluator ke bukti khusus berdasarkan nama notebook dan output. File output disimpan sesuai lokasi aktual pada repository private; apabila artefak berisi informasi rahasia, berikan akses langsung hanya kepada pihak yang berwenang. README ini tidak mengasumsikan path folder atau URL GitHub yang belum diberikan.

| Quest | Indikator | Lokasi bukti | Catatan status berdasarkan dokumentasi |
|---|---|---|---|
| Main | Menjelaskan permasalahan model di README | [Problem statement dan tujuan](#problem-statement-dan-tujuan) | Dijelaskan |
| Main | Membangun model sesuai keadaan data DS | [Pengembangan model](#pengembangan-model); Notebook 08 dan 09 | Model tersedia |
| Main | Preprocessing sebelum training | [Data audit dan preprocessing](#data-audit-dan-preprocessing); Notebook 01–03 dan pipeline Notebook 08–09 | Terdokumentasi |
| Main | Mencantumkan sumber API, data, dan library | [Data sources dan tech stack](#data-sources-dan-tech-stack); Notebook 02, 08, 09, 10 | Terdokumentasi |
| Main | Fitur tambahan Generative AI melalui API model | [Generative AI menggunakan Groq](#generative-ai-menggunakan-groq); Notebook 10 revisi dan artefak output | Implementasi tersedia, live perlu konfirmasi |
| Main | Membandingkan minimal dua model/konfigurasi, metrik sama dan alasan pemilihan | [Model comparison](#model-comparison); Notebook 08, `cv_model_comparison.csv`, `model_selection_summary.json` | Hasil tersimpan dan alasan tersedia |
| Main | REST API serving model online bersama Full-stack (ketentuan menyebut FastAPI/Flask) | [REST API dan kontrak integrasi](#rest-api-dan-kontrak-integrasi); source code/deployment Express aktual diperlukan | Framework berubah; integrasi online dan penerimaan perubahan belum terverifikasi |
| Side | Memeriksa keseimbangan dan menanganinya jika perlu | [Data audit dan preprocessing](#data-audit-dan-preprocessing); Notebook 05, `train_holdout_distribution_shift.csv`; Notebook 08, `calendar_fold_coverage.csv` | Pemeriksaan distribusi regresi tersedia; keseimbangan antarkelas tidak berlaku, perlu konfirmasi penilaian asesor |
| Side | Teknik peningkatan kinerja dan pengaruh hasil | [Model optimization](#model-optimization); Notebook 04–08, `cv_best_summary.csv`, `recency_model_comparison.csv`, `window_effect_summary.csv`, `trend_scenario_summary.csv` | Eksperimen dan pengaruh terdokumentasi |
| Side | Holdout dengan metrik sesuai tugas | [Model evaluation](#model-evaluation); Notebook 08, `holdout_model_comparison.csv`, `selected_candidate_holdout_predictions.csv` | Evaluasi regresi tersedia |
| Side | Kontrak request/response/error disepakati sebelum pengembangan | [REST API dan kontrak integrasi](#rest-api-dan-kontrak-integrasi); `forecast_with_insight.json`, dokumentasi OpenAPI aktual dan catatan kesepakatan tim | Draft tersedia; kesepakatan dan bukti waktunya belum terverifikasi |

## Keterbatasan dan kerahasiaan

- Data hanya mencakup satu outlet dan sekitar 16,50% tanggal pada rentang historis; generalisasi ke hari tanpa record atau outlet lain belum terbukti.
- R² holdout model terpilih negatif. Model merupakan prototipe pendukung keputusan, bukan sistem dengan akurasi produksi terjamin.
- Informasi cuaca historis diperoleh dari ERA5, sementara inferensi menggunakan BMKG. Diperlukan evaluasi prospektif menggunakan prakiraan H-1 dan realisasi penjualan agar kualitas forecast operasional terukur.
- Status ITS disamakan dengan UNAIR sebagai asumsi eksperimen, bukan kalender resmi ITS yang divalidasi. Status mendatang perlu direview pengguna.
- Estimasi gram berdasarkan porsi 50 gram; variasi porsi aktual dapat memengaruhi konversi. Keputusan restock tidak diotomatisasi.
- Notebook 10 telah direvisi untuk Groq, tetapi pembuktian API live dan review narasi masih perlu dilakukan. Migrasi REST API Express.js dan serving online perlu dibuktikan melalui implementasi aktual.
- Gunakan repository private dan akses minimum yang diperlukan. Minta izin mitra sebelum membawa informasi internal ke API eksternal. Jangan mengunggah dataset mentah, informasi pelanggan, atau API key tanpa izin. Jangan mengirim data pelanggan kepada Groq; model menerima hanya konteks forecast yang diperlukan dan tetap merupakan data internal.
- Simpan API key di Secrets/environment variables. Contoh aturan `.gitignore` yang disarankan:

```gitignore
.env
.env.*
!.env.example
__pycache__/
.ipynb_checkpoints/
node_modules/
data/raw/
secrets/
```

Periksa output cell sebelum commit; notebook bisa menyimpan tampilan data atau informasi sensitif. Folder output model dan forecast dapat mengandung informasi internal, sehingga penyimpanannya juga harus dikendalikan. Jangan mencantumkan key dalam README, source code, output ZIP atau screenshot.

### Pembaruan yang perlu dilakukan setelah integrasi selesai

1. Jalankan Notebook 10 mode live, simpan ZIP/metadata hasil Groq yang tervalidasi dan review narasinya.
2. Tambahkan dokumentasi Express.js aktual, endpoint dan URL deployment serta bukti request/response.
3. Cantumkan bukti persetujuan kontrak API lintas-path dan konfirmasi perubahan framework terhadap ketentuan Main Quest.
4. Update data penjualan terbaru dan lakukan evaluasi prospektif sebelum pemakaian operasional.
5. Konfirmasi ruang lingkup perubahan dari rekomendasi stok menjadi demand forecast kepada PIC UMKM, jika belum terdokumentasi.

---

**Tim A26-CS126 — Capcinku | Asah 2026 led by Dicoding**
