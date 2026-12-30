# LeoHitung — Belajar Matematika Ceria untuk Anak (Usia 3–8 Tahun)

**LeoHitung** adalah aplikasi edukasi matematika interaktif berbahasa Indonesia untuk anak usia PAUD, TK, dan SD Awal (3–8 tahun) dengan desain penuh warna yang hangat, ramah sentuhan jari anak, efek suara marimba lembut, suara baca Bahasa Indonesia, dukungan **PWA Offline**, serta **Akun Orang Tua Cloud** berbasis Firebase.

## Fitur Utama

- **7 Dunia Permainan Matematika Adaptif (Usia 3–8 Tahun):**
  1. **Tambah & Kurang** — Penjumlahan & pengurangan visual menggunakan apel, jeruk, stroberi, balon, dan kue interaktif (ketuk untuk berhitung, gabungkan keranjang, dan animasi pengurangan).
  2. **Hitung Telur** — Rak ayam 3 tingkat interaktif dengan penghitungan suara otomatis.
  3. **Lebih Banyak** — Perbandingan jumlah Katak vs Monyet + simbol `=`.
  4. **Tulis Angka** — Lacak garis angka 1–9 interaktif dengan jari/mouse bersama kawanan domba.
  5. **Jam Singa** — Membaca jam analog wajah singa dan menyamakan panel digital.
  6. **Besar & Panjang** — Membandingkan panjang 4 ulat lucu bersegmen.
  7. **Kenali Bentuk** — Mengenal bangun datar bersama jerapah.
- **PWA Offline-First:** Bisa dipasang ke layar utama HP Android, iOS, dan Desktop serta dimainkan 100% tanpa internet (Service Worker + precache aset & font).
- **Area Orang Tua & Sinkronisasi Cloud (Firebase):**
  - Dilindungi Gerbang Orang Tua (soal berhitung dinamis).
  - Laporan akurasi per topik, streak harian, dan riwayat aktivitas terbaru.
  - Manajemen **Multi-Anak** (tambah dan ganti profil anak dengan mudah).
  - Sinkronisasi cloud otomatis via **Firebase Authentication** & **Cloud Firestore** dengan aturan keamanan ketat per pemilik akun (`firestore.rules`).

## Pengembangan Lokal

```bash
npm install
cp .env.example .env.local # isi konfigurasi Firebase Web App
npm run dev
```

## Build & Deploy

```bash
npm run build
firebase deploy --only hosting,firestore:rules
```
