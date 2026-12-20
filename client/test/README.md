# Dokumentasi Pengujian Katalon – Capcinku

Dokumen ini menjelaskan cara menjalankan pengujian fungsional aplikasi **Capcinku** menggunakan **Katalon Studio**. Pengujian dilakukan melalui antarmuka aplikasi di browser untuk memeriksa alur transaksi, penambahan stok, validasi input, dan pembaruan informasi pada dashboard admin. Laporan pengujian terbaru terdapat pada [Laporan HTML Pengujian Terbaru](https://github.com/CapstoneAsahCapcin/capcinku/blob/main/client/test/capcinku/Reports/20261220_155632/Capcinku%20tes/20261220_155633/20261220_155633.html)

> **Cakupan saat ini:** project Katalon memiliki **5 skenario pengujian**. Skenario dapat bertambah atau berubah seiring pengembangan aplikasi.

## 1. Cakupan Skenario Pengujian

| No. | Skenario | Tujuan dan hasil yang diharapkan |
|---|---|---|
| 1 | **Transaksi berhasil** | Menguji proses kasir ketika pengguna memilih menu, memasukkan jumlah pesanan, memilih metode pembayaran tunai, dan memasukkan nominal pembayaran yang mencukupi. Transaksi diharapkan berhasil disimpan dan hasilnya dapat dilihat pada informasi transaksi/dashboard yang relevan. |
| 2 | **Transaksi gagal – nominal pembayaran kosong** | Menguji validasi ketika transaksi tunai dikirim tanpa mengisi nominal pembayaran. Sistem diharapkan mencegah transaksi yang tidak lengkap agar tidak tersimpan sebagai transaksi berhasil. |
| 3 | **Admin berhasil menambahkan stok** | Menguji proses admin menambahkan stok dengan mengisi jumlah stok masuk dan data pendukung yang diminta aplikasi, seperti tanggal kedaluwarsa dan catatan produksi. Stok diharapkan bertambah sesuai jumlah yang dimasukkan. |
| 4 | **Admin gagal menambahkan stok** | Menguji validasi ketika admin mencoba menyimpan penambahan stok tanpa mengisi jumlah stok atau dengan input yang tidak valid. Sistem diharapkan menolak penyimpanan dan tidak mengubah jumlah stok. |
| 5 | **Pembaruan dashboard admin secara real-time** | Menguji apakah informasi atau metrik dashboard admin ikut diperbarui setelah terjadi perubahan data yang relevan, seperti transaksi atau penambahan stok. Pengujian ini memeriksa pembaruan pada alur aplikasi; bukan pengujian beban (*load testing*) atau pengukuran jaminan latensi real-time. |

## 2. Prasyarat

Sebelum menjalankan pengujian, pastikan hal-hal berikut sudah tersedia:

1. **Katalon Studio** telah terpasang.
2. Project Capcinku dapat dijalankan secara lokal atau melalui environment pengujian yang sudah disiapkan.
3. Browser yang digunakan untuk eksekusi tersedia dan kompatibel dengan konfigurasi Katalon/WebDriver.
4. Frontend dan backend aplikasi sedang berjalan. Jalankan juga layanan tambahan yang dibutuhkan oleh skenario atau konfigurasi aplikasi.
5. Tersedia akun pengujian dengan hak akses yang sesuai, minimal akun kasir/karyawan dan akun admin.
6. Data awal mencukupi untuk pengujian, misalnya terdapat menu yang aktif dan stok yang dapat digunakan untuk transaksi.

### Peringatan keamanan data

Gunakan data uji yang dapat dibuat ulang atau dibersihkan setelah pengujian. Jangan menyimpan password, token, atau kredensial asli ke dalam repository.

## 3. Menyiapkan Project Katalon

1. Clone atau unduh repository Capcinku dari Git.
2. Buka Katalon Studio.
3. Pilih opsi untuk membuka project yang sudah ada, lalu arahkan ke file project Katalon Capcinku (file dengan ekstensi `.prj`).
4. Tunggu sampai project selesai dimuat dan folder project tampil pada panel **Tests Explorer**.
5. Periksa konfigurasi **Execution Profile** yang digunakan. Pastikan URL aplikasi, akun pengujian, dan konfigurasi environment mengarah ke server serta database TEST/staging.
6. Pastikan seluruh **Test Objects** pada Object Repository masih mengarah ke elemen aplikasi yang sesuai.

Nama variabel pada Execution Profile mengikuti konfigurasi project. Gunakan nama variabel yang sudah tersedia di project; jangan membuat nama variabel baru tanpa menyesuaikan referensinya pada Test Case atau Keyword.

## 4. Menjalankan Pengujian

### Menjalankan seluruh skenario melalui Test Suite

1. Pada panel **Tests Explorer**, buka folder **Test Suites**.
2. Pilih Test Suite yang berisi lima skenario Capcinku.
3. Buka Test Suite tersebut dan periksa daftar Test Case yang akan dijalankan.
4. Pilih browser pada pilihan eksekusi (**Run**). Pastikan browser yang dipilih tersedia pada komputer.
5. Klik **Run** untuk memulai pengujian.
6. Amati browser selama proses berlangsung. Katalon akan menjalankan langkah-langkah pada setiap Test Case sesuai urutan dan konfigurasi Test Suite.
7. Setelah selesai, periksa hasil pada tab **Result** dan pastikan status setiap skenario sesuai dengan hasil yang diharapkan.

### Menjalankan satu skenario saja

Apabila ingin memeriksa satu fungsi secara terpisah:

1. Buka folder **Test Cases** pada Tests Explorer.
2. Pilih Test Case yang ingin diuji.
3. Klik **Run**, lalu pilih browser.
4. Periksa hasil eksekusi pada tab **Log Viewer** atau tampilan hasil eksekusi yang tersedia pada versi Katalon yang digunakan.

Untuk pengujian yang membutuhkan urutan data tertentu, menjalankan Test Suite yang telah disiapkan biasanya lebih konsisten daripada menjalankan Test Case secara acak.

## 5. Melihat dan Menyimpan Laporan HTML

Setelah eksekusi selesai:

1. Buka hasil eksekusi pada tab **Result**.
2. Gunakan pilihan **Export Report** apabila tersedia, lalu pilih format **HTML**.
3. Simpan laporan ke lokasi yang mudah ditemukan.
4. Alternatifnya, buka folder `Reports/` pada direktori project Katalon. Katalon menyimpan hasil eksekusi pada subfolder berdasarkan waktu atau konfigurasi eksekusi.
5. Buka file HTML yang dihasilkan menggunakan browser untuk melihat ringkasan hasil, status Test Case, dan detail langkah pengujian.

**Catatan repository:** folder `Reports/` dan `Logs/` berisi hasil keluaran eksekusi. Umumnya folder tersebut tidak perlu di-commit setiap kali pengujian dijalankan. Untuk keperluan penilaian atau dokumentasi, simpan atau lampirkan laporan HTML yang relevan sebagai artefak pengujian secara terpisah.

## 6. Membaca Hasil Pengujian

- **Passed:** langkah pengujian selesai dan seluruh verifikasi yang ditetapkan pada Test Case terpenuhi.
- **Failed:** satu atau lebih langkah atau verifikasi tidak terpenuhi. Periksa pesan error dan langkah terakhir pada Log Viewer.
- **Error:** eksekusi mengalami masalah teknis, misalnya browser/WebDriver terputus, aplikasi tidak dapat diakses, atau Test Object tidak dapat ditemukan.
- **Skipped:** Test Case tidak dijalankan, misalnya karena prasyarat atau kondisi data tidak terpenuhi.

Status **Skipped** tidak sama dengan **Passed**. Catat alasan skenario dilewati dan penuhi prasyaratnya sebelum menyimpulkan bahwa seluruh skenario telah diuji.

## 7. Catatan dan Pemecahan Masalah

### Browser atau WebDriver tidak dapat dijalankan

- Pastikan browser terpasang dan dapat dibuka secara normal.
- Periksa konfigurasi browser pada pengaturan eksekusi Katalon.
- Pastikan driver browser kompatibel dengan versi browser yang digunakan. Jika Katalon menampilkan pesan versi driver tidak cocok, perbarui atau sesuaikan driver melalui mekanisme yang didukung versi Katalon.

### Login berhasil tetapi kembali ke halaman login

- Pastikan URL frontend dan backend yang digunakan sesuai dengan environment pengujian.
- Periksa kredensial serta hak akses akun pengujian.
- Periksa respons endpoint login dan refresh session melalui browser Developer Tools atau log backend.
- Pastikan cookie/session tidak diblokir oleh konfigurasi browser dan domain yang digunakan konsisten.

### Tanggal kedaluwarsa tampil dengan format berbeda

Input tanggal pada aplikasi menggunakan kontrol tanggal browser (`input type="date"`). Format tampilan dapat berbeda mengikuti locale browser atau sistem operasi. Untuk verifikasi otomatis, utamakan nilai internal input dalam format `YYYY-MM-DD`, bukan hanya format tanggal yang terlihat pada layar.

### Dashboard belum menunjukkan perubahan

- Pastikan aksi transaksi atau penambahan stok benar-benar berhasil disimpan.
- Pastikan dashboard menampilkan periode atau data yang sesuai dengan transaksi yang dilakukan.
- Periksa apakah halaman memperbarui data otomatis atau memerlukan mekanisme refresh sesuai implementasi aplikasi.
- Periksa respons API dan log backend jika data tidak berubah.

## 8. Batasan Cakupan Saat Ini

Lima skenario di atas merupakan cakupan pengujian Katalon **untuk saat ini**, bukan keseluruhan pengujian aplikasi. Cakupan ini berfokus pada alur utama transaksi kasir, validasi transaksi, penambahan stok oleh admin, validasi stok, dan pembaruan dashboard admin.

Pengujian ini belum otomatis membuktikan seluruh fitur aplikasi bebas dari bug. Pengujian tambahan seperti autentikasi dan otorisasi menyeluruh, pengujian API, kompatibilitas lintas browser, keamanan, performa, serta pengujian beban perlu direncanakan sebagai cakupan terpisah.

---

**Catatan:** Sesuaikan nama Test Suite, nama Test Case, Execution Profile, dan konfigurasi environment pada dokumen ini dengan nama yang benar-benar digunakan dalam project Katalon Capcinku.
