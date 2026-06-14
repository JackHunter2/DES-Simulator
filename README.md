# DES Encryption Simulator

Simulator web interaktif untuk mempelajari algoritma Data Encryption Standard (DES) secara langkah demi langkah.

## Ringkasan

Proyek ini adalah aplikasi web full frontend yang menampilkan proses DES dari pembangkitan subkunci, initial permutation, 16 putaran Feistel, hingga inverse permutation. Semua logika DES berjalan di browser tanpa backend.

## Fitur Utama

- Input plaintext atau ciphertext 64-bit dalam format hexadecimal atau binary.
- Mode enkripsi dan dekripsi.
- Visualisasi key schedule: PC-1, C0/D0, left shift, PC-2, dan subkunci K1-K16.
- Visualisasi 16 round DES: ekspansi E, XOR, S-Box, permutasi P, swap, dan IP-1.
- Ringkasan hasil agar user cepat melihat input, key, dan output.
- Penjelasan istilah DES agar lebih mudah dipahami pengguna awam.
- Round-trip test untuk memastikan hasil enkripsi dan dekripsi konsisten.

## Contoh Input

Gunakan data ini untuk pengujian standar DES:

- Plaintext: `0123456789ABCDEF`
- Key: `133457799BBCDFF1`
- Ciphertext hasil enkripsi: `85E813540F0AB405`

## Cara Menjalankan Lokal

1. Buka `index.html` langsung di browser, atau
2. Jalankan lewat server statis lokal jika ingin pengalaman yang lebih stabil.

Karena proyek ini full frontend, tidak perlu instalasi dependency tambahan.

## Cara Memakai Aplikasi

1. Pilih mode `Enkripsi` atau `Dekripsi`.
2. Pilih format input `Heksadesimal` atau `Biner`.
3. Masukkan data 64-bit dan key 64-bit.
4. Klik tombol proses.
5. Baca bagian ringkasan hasil untuk output cepat, lalu buka detail per stage jika perlu.

## Kenapa README Penting

README di GitHub berfungsi sebagai halaman pertama yang dibaca orang lain. Isinya menjelaskan:

- proyek ini apa,
- cara menjalankan,
- cara menguji,
- dan bagaimana men-deploy atau mengembangkan lagi.

Kalau README rapi, orang lain bisa memahami proyek tanpa harus membuka semua file satu per satu.

## Deploy ke Render

Proyek ini cocok dideploy sebagai **Static Site** karena semua logika berjalan di frontend.

Saat membuat layanan di Render:

- Tipe layanan: `Static Site`
- Build command: kosongkan
- Publish directory: `.` atau root repository

Langkah cepat:

1. Push repository ke GitHub.
2. Buat Static Site baru di Render.
3. Hubungkan repository GitHub.
4. Set publish directory ke root proyek.
5. Deploy.

## Struktur Proyek

```
DES-Simulator/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── app.js
│   ├── des.js
│   ├── desTables.js
│   ├── keySchedule.js
│   ├── sbox.js
│   └── utils.js
└── README.md
```

## Teknologi

- HTML5
- CSS3
- JavaScript vanilla
- GitHub
- Render

## Catatan

- DES dipakai untuk pembelajaran, bukan untuk keamanan data modern.
- Semua proses DES di aplikasi ini dikerjakan sendiri, tanpa library kriptografi pihak ketiga.

## Referensi Uji

- Block size: 64-bit
- Key size efektif: 56-bit
- Jumlah round: 16
- Jumlah S-Box: 8
