# PROJECT_SPEC.md — Workout Volume, Muscle Recovery & Exercise Dictionary Web App (MVP v1.0)

## 1. Ringkasan Proyek & Target Pengguna
- **Nama Kerja Proyek:** MusclePulse (Pelacak Volume Latihan, Pemulihan Otot & Kamus Gerakan)
- **Tujuan Inti:** Membantu pengguna mencatat sesi latihan kekuatan (*gym* maupun *home workout*) serta kardio, memetakan beban kerja per grup otot dalam rentang waktu tertentu, mendeteksi otot yang tertinggal atau berisiko *overtraining*, serta memberikan saran gerakan latihan yang relevan.
- **Target Pengguna:** Publik umum — khususnya pemula hingga menengah yang berlatih di *gym* maupun melakukan *home workout* dan ingin mengevaluasi keseimbangan latihan otot secara objektif.
- **Model Deployment:** Aplikasi web statis (*client-side only*) yang dapat diakses publik secara gratis melalui **GitHub Pages** tanpa memerlukan server atau registrasi akun.

---

## 2. Arsitektur Penyimpanan Data (*Local-First*)
Seluruh data disimpan secara lokal di peramban pengguna menggunakan `localStorage` dengan fitur portabilitas penuh:
1. **`userProfile`:** Menyimpan `bodyWeightKg` (wajib diisi saat pertama kali membuka aplikasi, dapat diubah kapan saja) untuk menghitung beban efektif pada gerakan *bodyweight*.
2. **`workoutLogs`:** Array riwayat sesi latihan kekuatan dan isometrik.
3. **`cardioLogs`:** Array riwayat aktivitas kardio (lari, bersepeda, dll.).
4. **Cadangan & Migrasi Data:** Tombol **Ekspor JSON** (mengunduh seluruh data ke file `.json`) dan **Impor JSON** (memulihkan data dari file cadangan dengan validasi skema).

---

## 3. Kamus Latihan & Pemetaan Otot (`data/exercises.js`)
Aplikasi menyediakan kamus latihan bawaan yang dapat dicari berdasarkan nama gerakan maupun difilter berdasarkan grup otot dan kategori.

### A. Daftar 10 Grup Otot Baku
1. `Chest` (Dada)
2. `Upper Back & Lats` (Punggung Atas & Sayap)
3. `Shoulders` (Bahu)
4. `Biceps` (Bisep)
5. `Triceps` (Trisep)
6. `Forearms` (Lengan Bawah & Genggaman)
7. `Core & Abs` (Perut & Inti Tubuh)
8. `Quadriceps` (Paha Depan)
9. `Hamstrings & Glutes` (Paha Belakang & Bokong)
10. `Calves` (Betis)

### B. Skema Data per Gerakan
Setiap entri di dalam variabel global `const EXERCISES_DATA = [...]` pada file `data/exercises.js` memiliki struktur berikut:
```json
{
  "id": "pull-up",
  "name": "Pull-Up",
  "category": "bodyweight",
  "primaryMuscle": "Upper Back & Lats",
  "secondaryMuscles": ["Biceps", "Forearms"],
  "bodyweightFactor": 1.0,
  "description": "Gantung pada palang dengan genggaman selebar bahu, tarik tubuh hingga dagu melewati palang, lalu turunkan secara terkontrol."
}
```
- **`category`:** `weighted` (beban eksternal), `bodyweight` (beban tubuh), `isometric` (tahanan statis), atau `cardio` (kardio berbasis jarak/waktu).
- **Bobot Pemetaan Otot:**
  - `primaryMuscle` mendapat bobot **1.0 (100%)**.
  - Setiap otot di `secondaryMuscles` mendapat bobot **0.5 (50%)**.
- **`bodyweightFactor` (Rasio Biomekanik Standar):** Digunakan khusus untuk kategori `bodyweight` (contoh: *Pull-Up* = `1.0`, *Dip* = `0.95`, *Push-Up* = `0.64`, *Bodyweight Squat* = `0.67`).

---

## 4. Mesin Perhitungan Metrik (*Dual-Metric & Dual-Tracker*)

### Jalur 1: Latihan Kekuatan (`weighted` & `bodyweight`)
Setiap set yang dicatat menghasilkan dua metrik komplementer per grup otot:

1. **Volume Tonase ($\text{kg}$) — Mengukur Total Beban Kerja:**
   $$\text{Beban Efektif} = \begin{cases} \text{Beban Eksternal (kg)} & \text{jika } \texttt{weighted} \\ (\text{Berat Badan Pengguna} \times \texttt{bodyweightFactor}) + \text{Beban Tambahan (kg)} & \text{jika } \texttt{bodyweight} \end{cases}$$

   $$\text{Volume Otot (kg)} = \text{Jumlah Set} \times \text{Repetisi} \times \text{Beban Efektif} \times \text{Bobot Otot}$$

2. **Set Efektif Terbobot — Mengukur Stimulus & Kelelahan Pemulihan:**
   $$\text{Set Efektif} = \text{Jumlah Set} \times \text{Bobot Otot}$$

### Jalur 2: Latihan Isometrik (`isometric` — misal *Plank*, *Dead Hang*)
- **Format Input:** Jumlah Set $\times$ Durasi Tahanan ($\text{detik}$).
- **Output Metrik:** Dicatat sebagai total *Time Under Tension* ($\text{detik}$), sekaligus menyumbangkan **Set Efektif** ($\text{Jumlah Set} \times \text{Bobot Otot}$) ke grup otot target (`Core & Abs` atau `Forearms`) tanpa mencampur angka tonase kilogram.

### Jalur 3: Aktivitas Kardio (`cardio` — misal Lari)
- **Format Input:** Jarak ($\text{km}$) dan Durasi ($\text{menit}$).
- **Output Metrik:** Ditampilkan terpisah pada **Kartu Ringkasan Kardio** (total jarak dan total durasi) agar tidak mendistorsi perhitungan tonase angkat beban.
- **Integrasi Pemulihan:** Setiap sesi lari tetap memperbarui stempel waktu aktivitas (`lastCardioTimestamp`) pada grup otot tungkai (`Quadriceps`, `Hamstrings & Glutes`, `Calves`) sebagai penanda **"Aktif Kardio"**.

---

## 5. Logika Status Otot & Rekomendasi Latihan
Pengguna dapat memfilter ringkasan statistik berdasarkan rentang **7 hari**, **14 hari**, atau **30 hari** terakhir. Evaluasi status pemulihan dan rekomendasi menggunakan jendela **7 hari terakhir** sebagai acuan utama:

| Status Otot | Aturan Logika (Jendela 7 Hari) | Tindakan & Umpan Balik Sistem |
| :--- | :--- | :--- |
| **Tertinggal (*Undertrained*)** | `< 6` set efektif dalam 7 hari terakhir | Badge peringatan kuning/merah + menampilkan **2–3 rekomendasi gerakan** dari kamus yang menjadikan otot tersebut sebagai `primaryMuscle`. |
| **Optimal** | `6 – 15` set efektif dalam 7 hari terakhir **dan** jeda istirahat $\ge 48$ jam | Badge hijau; menampilkan total volume tonase (kg) dan progres set efektif. |
| **Waspada *Overtraining*** | `> 15` set efektif dalam 7 hari terakhir **atau** otot yang sama dilatih kembali dalam waktu `< 48 jam` | Badge peringatan merah; menyarankan istirahat pada otot tersebut dan mengalihkan sesi berikutnya ke grup otot berstatus *Tertinggal*. |
| **Aktif Kardio (Khusus Kaki)** | Terdapat sesi lari dalam `< 24 jam` terakhir sebelum latihan kaki berat | Menampilkan catatan pengingat agar intensitas latihan beban tungkai disesuaikan untuk mencegah kelelahan berlebih. |

---

## 6. Antarmuka Utama (MVP v1.0)
1. **Bar Profil & Filter Waktu:** Input/edit berat badan (kg), pemilih rentang waktu (`7 Hari`, `14 Hari`, `30 Hari`), serta tombol `Ekspor JSON` / `Impor JSON`.
2. **Panel Rekomendasi Cerdas:** Kartu ringkas di bagian atas yang merangkum otot mana yang paling tertinggal hari ini, otot mana yang masih butuh pemulihan (`< 48 jam`), dan saran gerakan siap klik untuk dicatat.
3. **Papan Status 10 Grup Otot:** Daftar kartu/progres bar per grup otot yang menampilkan **Total Volume (kg)**, **Total Set Efektif**, **Sisa Waktu Pemulihan**, dan **Badge Status**.
4. **Kartu Ringkasan Kardio & Isometrik:** Menampilkan akumulasi jarak lari (km), durasi kardio (menit), dan durasi latihan statis (detik).
5. **Kamus Latihan & Pencatat Sesi (*Logger*):** Kolom pencarian instan dengan filter otot; mengklik gerakan akan menampilkan deskripsi otot primer/sekunder sekaligus membuka formulir input set/repetisi/beban (atau jarak/durasi).

---

## 7. Fitur yang Sengaja Dibuang (*Out of Scope* — MVP v1.0)
Agar proyek tetap ringkas, bebas bug kompleks, dan cepat dirilis di GitHub Pages, fitur berikut **tidak disertakan** pada versi 1.0:
- Sistem autentikasi pengguna (*login/register*) dan database *cloud*.
- Penghitung kalori harian maupun pelacak nutrisi/makro.
- *Timer* hitung mundur waktu istirahat antar-set secara *real-time*.
- Grafik histori perubahan berat badan pengguna.
- Kalender penjadwalan latihan otomatis multi-minggu.

---

## 8. Struktur Repositori & Standar Kualitas
```text
workout-muscle-tracker/
├── index.html          # Struktur antarmuka utama & modal kamus/logger
├── style.css           # Tata letak responsif (CSS Grid/Flexbox) & indikator warna status
├── app.js              # Logika kalkulasi tonase, set efektif, filter waktu & localStorage
├── data/
│   └── exercises.js    # Variabel global EXERCISES_DATA berisi kamus gerakan & bobot otot
└── README.md           # Dokumentasi fitur, rumus perhitungan & tautan demo GitHub Pages
```
- **Standar Desain & Kode:** Wajib mematuhi seluruh aturan kode dan desain UI di `../_skills/SKILL.md`.