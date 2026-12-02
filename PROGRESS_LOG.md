# Log Progres: MusclePulse (workout-muscle-tracker)

## Selesai
- Inisialisasi folder proyek dan penguncian spesifikasi di `PROJECT_SPEC.md`.
- **Sesi 1:** fondasi UI dan kamus (`index.html`, `style.css`, `data/exercises.js`).
- **Tahap 1:** profil dengan badge dan Ubah; navigasi 3 tab; form pencatatan per kategori; ringkasan dan daftar sesi; status kesiapan otot; kamus dengan detail inline dan Catat Gerakan.
- **Tahap 2:** dumbbell `perHand` dengan rumus ×2; badge Aktif Kardio; edit catatan untuk semua kategori; filter papan 7/14/30 hari; set efektif (utama 1,0, sekunder 0,5); rekomendasi gerakan; ekspor/impor JSON; README.
- **Tahap 3:** kardio dipisah dari isometrik (menit, jarak opsional, intensitas); pace untuk lari dan kecepatan km/jam untuk sepeda dan rowing; ringkasan terpisah (volume kg, menit kardio, waktu isometrik); target kardio 150 menit per 7 hari; papan status dengan progress bar tipis dan grid 2 kolom mulai 360px; Dumbbell Bicep Curl dan Dumbbell Row ditambahkan; Wrist Curl menjadi Dumbbell Wrist Curl dengan ID `wrist-curl`; impor berkas v1 dan v2 dengan normalisasi kardio lama.
- **Tahap 4 (sesi ini):** dropdown `<select>` diganti tombol pemicu kustom dan modal pemilih di tengah layar.
  1. **Pemicu kustom.** Menampilkan nama gerakan dan badge kategori, atau placeholder "Pilih gerakan latihan...".
  2. **Modal.** Backdrop penuh dengan `position: fixed` dan flex-center. Kartu modal `max-width: 440px`, `max-height: 80dvh` (fallback `80vh`), flex column. Header dan kontrol tetap di atas. Daftar gerakan scroll sendiri (`overflow-y: auto`). Scroll `<body>` dikunci saat modal terbuka dan dipulihkan saat tertutup.
  3. **Pencarian dan filter.** Pencarian real-time mencakup nama, otot utama, dan otot sekunder. Chip Semua, Beban Eksternal, Beban Tubuh, Isometrik, dan Kardio. Daftar dikelompokkan per kategori saat Semua aktif. Penanda per item: Beban per tangan ×2, Durasi detik, atau Menit & jarak. Pesan kosong ditampilkan jika tidak ada hasil.
  4. **Penutupan.** Pilih item langsung menetapkan gerakan dan menutup modal. Tiga cara membatalkan tanpa mengubah pilihan: tombol ×, klik backdrop, dan Escape.
  5. **Aksesibilitas.** `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, fokus dikurung di dalam modal (Tab dan Shift+Tab), dan fokus dikembalikan ke pemicu saat modal ditutup.
  6. **Sinkronisasi.** Tombol Catat Gerakan di Kamus dan Rekomendasi tetap memilih gerakan, pindah ke tab Catat, dan memperbarui mode form serta hint perHand.
  7. **Reset setelah submit.** Gerakan yang dipilih tetap terpilih. Hanya kolom Set yang dikosongkan.
  8. **Dokumentasi.** README memiliki bagian Pemilih Gerakan. Log ini diperbarui.

## Penyimpanan (localStorage)
- `userProfile`: `{ bodyWeightKg }`
- `workoutLogs`: entri kekuatan dan isometrik.
- `cardioLogs`: entri kardio dengan `durationMin`, `distanceKm` (null jika kosong), `intensity`, `totalSeconds` (kompatibilitas), dan `sets` (1 untuk entri baru).
- Waktu latihan terakhir per otot diturunkan dari `workoutLogs`.

## Keputusan Teknis Terkini
- Vanilla HTML, CSS, dan JS. Kode di root `project coba2/`. Nama grup otot tidak berubah.
- Rasio beban tubuh: Pull-Up 1.0, Bodyweight Squat 0.67, Push-Up 0.65, Dip 0.9, dan 0.7 untuk sisanya.
- Konfirmasi tinjauan Tahap 3 (disetujui user):
  - Rear Delts dipetakan ke **Shoulders** agar papan tetap 10 grup.
  - Kardio tetap di luar set efektif dan warna kesiapan otot kaki.
  - ID `wrist-curl` dipertahankan dengan label Dumbbell Wrist Curl.
  - Entri dumbbell lama tidak diubah otomatis, hanya dihitung ×2 saat diedit.
- Modal memakai `hidden` pada backdrop, sehingga `display` bawaan tidak bentrok.
- `populateExerciseSelect` dan `logExercise` dihapus. Pilihan gerakan disimpan di `state.selectedExerciseId`.
- Belum diuji di browser. Verifikasi sejauh ini hanya pemeriksaan statis.

## Langkah Berikutnya
1. Uji modal di Chrome pada 360px dan desktop, dari posisi scroll tengah halaman. Pastikan opsi terbawah bisa dijangkau dan halaman di belakang tidak ikut bergeser.
2. Uji tiga cara menutup tanpa mengubah pilihan (×, klik backdrop, Escape), serta fokus kembali ke pemicu.
3. Uji alur dari Kamus dan Rekomendasi: pindah tab, gerakan terpilih, dan mode form sesuai kategori.
4. Uji Tab dan Shift+Tab untuk memastikan fokus tetap di dalam modal.

---
