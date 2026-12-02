# MusclePulse

Aplikasi web statis untuk mencatat latihan kekuatan, beban tubuh, isometrik, dan kardio. Aplikasi ini menghitung volume tonase, set efektif per grup otot, status kesiapan, dan memberi rekomendasi gerakan. Semua data disimpan di peramban pengguna, tanpa server dan tanpa akun.

## Fitur Utama

- **Profil berat badan**: dipakai untuk menghitung beban efektif gerakan beban tubuh. Badge di header menampilkan nilai saat ini dan bisa diubah kapan saja.
- **Catat Latihan**: pilih gerakan lewat pemilih modal di tengah layar (dengan pencarian dan filter kategori), lalu isi input sesuai kategorinya (lihat bagian Pencatatan di bawah). Ringkasan hari ini menampilkan total volume (kg), menit kardio, dan waktu isometrik secara terpisah. Setiap baris di daftar sesi bisa diedit atau dihapus.
- **Pemulihan Otot**: target kardio mingguan dengan progress bar, filter papan 7 / 14 / 30 hari, panel rekomendasi gerakan, dan papan status 10 grup otot dalam tampilan dua kolom.
- **Kamus Latihan**: 31 gerakan dengan pencarian, filter grup otot dan kategori, serta detail otot utama dan sekunder. Tombol "Catat Gerakan" langsung memilih gerakan di form pencatatan.
- **Cadangan JSON**: ekspor seluruh data ke berkas `.json`, dan impor kembali dengan validasi skema. Berkas versi 1 dari versi sebelumnya tetap bisa diimpor.

## Pemilih Gerakan (Modal)

Di tab Catat Latihan, gerakan dipilih lewat tombol pemicu yang menampilkan nama gerakan dan badge kategorinya (atau placeholder "Pilih gerakan latihan..."). Tombol ini membuka modal di tengah layar, sehingga daftar gerakan tetap bisa di-scroll sampai opsi terbawah di layar mana pun, termasuk 360px.

- **Pencarian** berjalan real-time, mencocokkan nama gerakan, otot utama, dan otot sekunder.
- **Chip filter** berisi Semua, Beban Eksternal, Beban Tubuh, Isometrik, dan Kardio. Saat Semua aktif, gerakan dikelompokkan per kategori.
- **Penanda** pada setiap item: `Beban per tangan ×2` untuk dumbbell, `Durasi detik` untuk isometrik, dan `Menit & jarak` untuk kardio.
- **Menutup** dengan tombol ×, klik area gelap di luar kartu, atau tombol Escape. Ketiganya membatalkan tanpa mengubah pilihan.
- Memilih gerakan langsung menutup modal dan mengubah mode form.
- Saat modal terbuka, scroll halaman di belakangnya dikunci. Fokus dikurung di dalam modal dan dikembalikan ke tombol pemicu saat ditutup.
- Tombol **Catat Gerakan** di Kamus dan di Rekomendasi tetap memilih gerakan secara langsung, lalu berpindah ke tab Catat Latihan.

Setelah catatan disimpan, gerakan yang sedang dipilih tetap terpilih, dan hanya kolom Set yang dikosongkan. Ini memudahkan pencatatan set berikutnya tanpa membuka modal lagi.

## Pencatatan Berdasarkan Kategori

| Kategori | Input | Keterangan |
| :--- | :--- | :--- |
| Beban eksternal | Set, Repetisi, Beban (kg) | Untuk dumbbell, isi beban per tangan. |
| Beban tubuh | Set, Repetisi, Beban tambahan (kg, opsional) | Beban efektif dihitung dari berat badan. |
| Isometrik | Set, Durasi per set (detik) | Dihitung ke dalam set efektif. |
| Kardio | Durasi (menit), Jarak (km, opsional), Intensitas | Tidak masuk set efektif dan tidak mengubah status otot. |

**Intensitas kardio** dipilih dari `Ringan`, `Sedang`, atau `Berat`. Nilai default adalah `Sedang`.

**Pace dan kecepatan kardio** dihitung otomatis jika jarak diisi:
- Lari menggunakan **pace** dalam format `menit:detik /km`. Contoh: 30 menit dan 5 km menghasilkan `Pace 6:00 /km`.
- Bersepeda dan rowing menggunakan **kecepatan** dalam `km/jam`.

Contoh baris riwayat: `30 mnt • 5 km • Pace 6:00 /km • Intensitas Sedang`.

## Rumus Perhitungan

**Beban eksternal (barbell, kabel, mesin):**
`Volume = Set × Repetisi × Beban`

**Dumbbell (`perHand: true`):**
Beban yang dimasukkan adalah beban per tangan, lalu dikalikan 2.
`Volume = Set × Repetisi × (Beban per tangan × 2)`
Nilai per tangan tetap disimpan apa adanya, sehingga mudah dibaca ulang saat diedit.

**Beban tubuh:**
`Beban Efektif = Berat Badan × Rasio Gerakan + Beban Tambahan`
`Volume = Set × Repetisi × Beban Efektif`

Rasio gerakan: Pull-Up 1.0, Dip 0.9, Push-Up 0.65, Bodyweight Squat 0.67, dan 0.7 untuk gerakan beban tubuh lainnya.

**Isometrik:**
`Total Waktu = Set × Durasi per set (detik)`
Waktu ini tidak dihitung sebagai tonase kilogram.

**Kardio:**
`Pace (/km) = Durasi (detik) ÷ Jarak (km)`, hanya untuk lari.
`Kecepatan (km/jam) = Jarak (km) ÷ (Durasi (menit) ÷ 60)`, untuk bersepeda dan rowing.

## Dumbbell dalam Kamus

Gerakan dengan `perHand: true`:
- Incline Dumbbell Press
- Dumbbell Lateral Raise
- Dumbbell Bicep Curl
- Dumbbell Row
- Dumbbell Wrist Curl

Semua gerakan lain menggunakan `perHand: false`.

## Set Efektif dan Pemulihan

**Set efektif** dihitung dari entri kekuatan dan isometrik. Kardio tidak dihitung.
- Otot utama mendapat 1,0 set per set latihan.
- Otot sekunder mendapat 0,5 set per set latihan.

Ambang batas papan status, dalam set efektif per rentang waktu:

| Rentang | Kurang latih | Optimal | Overtraining |
| :--- | :--- | :--- | :--- |
| 7 hari | < 6 | 6–15 | > 15 |
| 14 hari | < 12 | 12–30 | > 30 |
| 30 hari | < 24 | 24–60 | > 60 |

Status volume ditampilkan sebagai progress bar tipis dengan label angka. Untuk kurang latih, progress bar mengukur progres menuju batas minimum.

**Kesiapan otot** dihitung dari waktu latihan terakhir, baik otot primer maupun sekunder:
- Merah: 0–24 jam setelah latihan.
- Kuning: 24–48 jam.
- Hijau: lebih dari 48 jam, atau belum pernah dilatih.

Kesiapan otot ditampilkan sebagai badge kapsul berwarna, dan hanya status ini yang memakai badge tersebut.

**Target kardio mingguan** dihitung dari total menit kardio dalam 7 hari terakhir, dengan patokan 150 menit. Target ini terpisah dari set efektif dan status kesiapan otot.

**Rekomendasi gerakan** dipilih dari gerakan non-kardio untuk otot yang hijau dan memenuhi salah satu syarat: kurang dari 6 set efektif dalam 7 hari, atau memiliki set efektif terendah. Maksimal tiga rekomendasi.

## Penyimpanan Data

Semua data disimpan di `localStorage` peramban dengan kunci berikut:

- `userProfile`: `{ "bodyWeightKg": number }`
- `workoutLogs`: array entri kekuatan dan isometrik.
- `cardioLogs`: array entri kardio. Field: `durationMin`, `distanceKm` (null jika kosong), `intensity`, serta `totalSeconds` untuk kompatibilitas ringkasan.

Waktu latihan terakhir per otot tidak disimpan terpisah. Nilainya diturunkan dari `workoutLogs`, sehingga selalu konsisten saat entri diedit atau dihapus.

**Kompatibilitas data lama:** entri kardio dari versi sebelumnya (berbasis set × detik) dikonversi otomatis menjadi menit dengan jarak kosong dan intensitas `Sedang`. Konversi ini terjadi saat aplikasi dibuka dan saat impor.

## Format Berkas Cadangan

Versi 2 (saat ini):

```json
{
  "schemaVersion": 2,
  "app": "MusclePulse",
  "exportedAt": "2026-12-02T00:00:00.000Z",
  "userProfile": { "bodyWeightKg": 65 },
  "workoutLogs": [],
  "cardioLogs": []
}
```

Versi 1 tetap diterima saat impor. Entri kardio versi 1 dinormalisasi sesuai bagian kompatibilitas di atas. Impor akan menolak berkas yang tidak sesuai skema dan menampilkan alasannya. Impor juga meminta konfirmasi sebelum menggantikan data yang ada.

## Menjalankan Secara Lokal

1. Unduh atau clone repositori ini.
2. Buka `index.html` di peramban modern (Chrome, Edge, atau Firefox). Tidak perlu server.
3. Font dimuat dari Google Fonts, jadi koneksi internet diperlukan agar tampilan font sesuai. Tanpa internet, aplikasi tetap berfungsi dengan font sistem.

## Menjalankan di GitHub Pages

1. Buat repositori baru di GitHub, lalu unggah seluruh berkas (`index.html`, `style.css`, `app.js`, `data/exercises.js`, dan `README.md`).
2. Buka **Settings → Pages**.
3. Pada bagian **Build and deployment**, pilih **Deploy from a branch**, lalu pilih branch `main` dan folder `/ (root)`.
4. Simpan. Setelah beberapa menit, aplikasi tersedia di `https://<username>.github.io/<nama-repositori>/`.

## Struktur Berkas

```
index.html        Struktur halaman, tab, dan form
style.css         Tampilan responsif (mulai 360px)
app.js            Logika profil, pencatatan, kalkulasi, pemulihan, dan cadangan
data/exercises.js Kamus gerakan (variabel global EXERCISES_DATA)
README.md         Dokumentasi
```

## Catatan Keterbatasan

- Data hanya ada di peramban tempat aplikasi dibuka. Membersihkan data peramban akan menghapus riwayat, jadi ekspor cadangan secara berkala.
- Entri dumbbell lama yang dibuat sebelum penanda `perHand` ada tidak diubah otomatis. Volumenya dihitung ulang dengan aturan ×2 hanya jika entri tersebut diedit.
- Entri Wrist Curl lama tetap memakai nama dan volume lamanya sampai diedit.
- Rasio beban tubuh adalah pendekatan kasar, bukan pengukuran biomekanik.
