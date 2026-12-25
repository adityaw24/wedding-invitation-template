# Template undangan pernikahan digital

Undangan satu halaman bergaya sinematik, dengan link personal untuk setiap tamu, RSVP, ucapan, tanda kasih, dan check-in QR di lokasi. Satu situs untuk satu pernikahan.

Nama, tanggal, lokasi, rekening, dan foto di repo ini hanya contoh. Klik **Use this template** di GitHub untuk membuat undangan baru, lalu ikuti [Mengganti konten](#mengganti-konten). Simpan repo undangan yang sudah berisi data asli sebagai repo private.

**Stack:** Next.js 16, React 19, Tailwind 4, Drizzle, Neon Postgres (Docker untuk mencoba di lokal), Bun, Vercel.

## Daftar isi

- [Menjalankan di lokal](#menjalankan-di-lokal)
- [Halaman](#halaman)
- [Mengganti konten](#mengganti-konten)
- [Deploy](#deploy)
- [Menyebar undangan](#menyebar-undangan)
- [Hari H](#hari-h)
- [Keamanan dan privasi](#keamanan-dan-privasi)
- [Perintah](#perintah)
- [Struktur kode](#struktur-kode)
- [Masalah umum](#masalah-umum)

## Menjalankan di lokal

Butuh [Bun](https://bun.sh) dan Docker.

```sh
cp .env.example .env.local
make install
make db-up
make db-migrate
make db-seed    # tamu contoh
make dev
```

Sebelum `make dev`, isi `SESSION_SECRET`, `ADMIN_PASSWORD`, dan `USHER_PASSWORD` di `.env.local`, masing-masing dengan hasil `openssl rand -base64 24`.

Nilai `DATABASE_URL` bawaan memakai Postgres di Docker. Jika nanti diganti ke URL Neon, `make dev` memakai database Neon itu, jadi tamu yang ditambah atau dihapus adalah data sungguhan.

### Mencoba tanpa menyentuh data asli

Pakai Postgres di Docker. Buat `.env.docker` berisi dua baris `DATABASE_URL` dari `.env.example`, lalu:

```sh
make db-up
make db-migrate ENV_FILE=.env.docker
make db-seed ENV_FILE=.env.docker    # tamu contoh
make dev ENV_FILE=.env.docker
```

Hentikan database lokal dengan `make db-down`; datanya tetap tersimpan.

## Halaman

| Alamat | Untuk | Isi |
|---|---|---|
| `/` | Siapa saja | Undangan umum, tanpa RSVP, ucapan, dan rekening |
| `/u/<kode>` | Satu tamu | Undangan lengkap dengan nama tamu |
| `/admin` | Pengantin | Rekap, daftar tamu, tombol WhatsApp, sakelar tiket QR, moderasi ucapan |
| `/admin/checkin` | Petugas | Pindai QR atau cari nama tamu |

Contoh undangan lengkap di lokal: http://localhost:3000/u/contoh000001

Bagian yang hanya ada di link personal, berurutan setelah galeri:

1. **Kehadiran:** hadir atau berhalangan, lalu jumlah orang (1 sampai 20). Boleh melebihi kuota; di `/admin` jawaban seperti itu diberi tanda.
2. **QR check-in:** muncul di kartu yang sama setelah tamu menyimpan jawaban hadir. Tombol "Unduh QR" menyimpannya sebagai gambar tiket PNG. Tiket ini bisa dimatikan lewat sakelar "Tiket QR di undangan" di `/admin`, dan langsung berlaku.
3. **Ucapan dan doa:** satu ucapan per tamu, bisa diperbarui, dan terlihat oleh tamu lain.
4. **Tanda kasih:** nomor rekening, QRIS (opsional), dan alamat kirim kado.

## Mengganti konten

Semua teks ada di `lib/wedding.ts`.

| Bagian | Isi |
|---|---|
| `couple` | Nama panggilan, nama lengkap, orang tua |
| `events` | Akad dan resepsi: waktu, gedung, alamat, titik Google Maps |
| `opening`, `closing` | Kalimat pembuka dan penutup |
| `scenes` | Foto layar penuh di setiap adegan |
| `gallery` | Foto galeri |
| `music` | Lagu latar, misalnya `"/lagu.mp3"` untuk file `public/lagu.mp3` |
| `gifts` | Rekening, QRIS, alamat kirim kado |
| `whatsappMessage` | Isi pesan. `{nama}`, `{link}`, `{pasangan}`, `{panggilan}`, dan `{acara}` diganti otomatis |

Waktu acara harus memakai offset, misalnya `+07:00` untuk WIB. Untuk WITA atau WIT, ubah juga `lib/time-zone.ts`.

Setelah semua data asli masuk, ubah `isPlaceholder` menjadi `false` supaya peringatan di halaman admin hilang.

### Foto

Ganti file di `public/photos` dengan nama yang sama.

| File | Dipakai di |
|---|---|
| `utama.jpg` | Sampul, judul, dan preview link di WhatsApp |
| `acara.jpg` | Waktu dan tempat |
| `pembuka.jpg` | Kalimat pembuka |
| `mempelai-1.jpg`, `mempelai-2.jpg` | Adegan masing-masing mempelai |
| `galeri-1.jpg` sampai `galeri-6.jpg` | Galeri. `galeri-5.jpg` juga menjadi latar galeri |
| `bunga.jpg` | Latar kartu RSVP, ucapan, dan tanda kasih |
| `penutup.jpg` | Penutup |

- Foto adegan mengisi layar penuh, jadi pakai minimal 2000 px dan sisakan ruang kosong untuk teks.
- Di HP foto dipotong tegak. Atur bagian yang tetap terlihat dengan `position` di `scenes`.
- Jika teks sulit dibaca, naikkan `shade` (0 sampai 1) untuk menggelapkan foto.
- Foto bawaan hanya contoh dan bebas lisensi. Sumbernya ada di `CREDITS.md`.

## Deploy

1. **Buat database** di [Neon](https://neon.com), region Singapura, lalu isi `DATABASE_URL` (host `-pooler`) dan `DATABASE_URL_UNPOOLED` di `.env.local`. Batasi compute ke 0,25 CU supaya hemat kuota gratis.
2. **Jalankan migrasi** setiap kali ada file baru di `drizzle/`:
   ```sh
   make db-migrate
   ```
3. **Isi environment variables di Vercel:**

   | Nama | Isi |
   |---|---|
   | `DATABASE_URL` | URL Neon dengan host `-pooler` |
   | `SITE_URL` | Alamat final, misalnya `https://contoh.com`, tanpa garis miring di akhir |
   | `SESSION_SECRET` | Nilai acak baru |
   | `ADMIN_PASSWORD` | Password baru untuk pengantin |
   | `USHER_PASSWORD` | Password baru untuk petugas, berbeda dari admin |

   Untuk password dan `SESSION_SECRET`, jangan memakai nilai dari `.env.local`.
4. **Deploy**, lalu buka `/admin` dan pastikan bisa masuk.

`SITE_URL` dipakai di link tamu dan QR. Tetapkan alamat final sebelum menyebar undangan, dan deploy ulang jika berubah.

## Menyebar undangan

Pastikan data asli sudah masuk dan situs sudah online. Link dari `localhost` tidak bisa dibuka tamu.

1. Masuk ke `/admin` dengan `ADMIN_PASSWORD`, atau password baru jika sudah diganti lewat ikon kunci.
2. Klik "Tambah tamu". Untuk satu tamu, isi form-nya; "Simpan, tambah lagi" langsung menyiapkan form berikutnya. Untuk banyak tamu, buka "Banyak sekaligus" dan tempel daftarnya, satu tamu per baris: **nama; grup; kuota; WhatsApp**.
   ```
   Bapak Budi; Keluarga; 4; 081200000000
   Ibu Sari; Kantor; 2; 081300000000
   Teman Kuliah
   ```
   Hanya nama yang wajib. Kuota bisa 1 sampai 20, dan menjadi 2 jika dikosongkan. Baris dari spreadsheet bisa langsung ditempel beserta judul kolomnya, dan hasil yang terbaca tampil sebelum disimpan. Maksimal 1000 tamu sekali impor. Jika ada satu baris yang salah, tidak ada yang disimpan.
3. Kirim ke diri sendiri dulu dan coba sampai selesai.
4. Klik "WhatsApp" di samping nama tamu. Pesan dan link sudah terisi, kamu tinggal menekan kirim. Pengirimannya satu per satu. Untuk aplikasi lain, pakai ikon rantai (salin link).

Untuk grup atau media sosial, bagikan alamat utama tanpa `/u/...`. Jangan membagikan link personal di grup.

Kuota, nama, grup, dan nomor tamu bisa diubah kapan saja lewat ikon pensil. Menghapus tamu juga menghapus RSVP dan ucapannya.

## Hari H

**Beberapa hari sebelumnya**

- Backup data tamu. Hasilnya di folder `backups/` dan berisi data pribadi, jadi jangan dibagikan.
  ```sh
  make db-backup
  ```
- Buat snapshot manual di Neon. Restore paket gratis hanya menjangkau 6 jam terakhir.
- Cek sisa CU-hours di dashboard Neon. Jika kuota habis, database berhenti sampai periode berikutnya.
- Coba scan dengan HP petugas, sebaiknya di lokasi supaya sinyalnya ikut teruji.

**Di lokasi**

1. Petugas membuka `/admin/checkin` dan masuk dengan `USHER_PASSWORD`. Izinkan akses kamera.
2. Pindai QR tamu. Tamu tanpa QR dicari lewat nama.
3. Sesuaikan jumlah yang datang, lalu tekan "Check-in". Jumlahnya boleh melebihi kuota, dan akan muncul peringatan.

QR yang sudah dipakai akan menampilkan "Sudah check-in" beserta jamnya. Jika salah catat, admin bisa membatalkannya di `/admin`. Check-in membutuhkan koneksi internet.

## Keamanan dan privasi

- **Nama tamu tidak ada di URL.** URL berisi kode acak 12 karakter, dan namanya diambil dari database. Kode yang salah menampilkan "Undangan tidak ditemukan".
- **Link personal bersifat rahasia.** Siapa pun yang memegangnya bisa mengubah RSVP tamu itu, melihat nomor rekening, dan memakai QR-nya.
- **Jumlah hadir dibatasi server** sampai 20 orang per undangan, jadi tidak bisa diakali dari browser. Kuota tamu hanya acuan: jawaban yang melebihinya diterima dan diberi tanda di `/admin`.
- **Petugas hanya bisa check-in.** Mereka tidak melihat nomor WhatsApp dan tidak bisa membuka `/admin`.
- **Login dibatasi** 10 percobaan per 15 menit untuk setiap alamat IP.
- **Mengganti password** langsung mengeluarkan semua sesi dengan peran tersebut.
- **Situs meminta mesin pencari untuk tidak mengindeksnya**, dan preview link tidak memuat nama tamu.
- **File di `public` bisa dibuka siapa saja** yang tahu alamatnya, termasuk gambar QRIS.
- File `.env*` dan `backups/` tidak ikut ke Git.

### Mengganti password admin

Klik ikon kunci di kanan atas `/admin`. Password baru minimal 10 karakter dan disimpan sebagai hash di database. Sejak itu `ADMIN_PASSWORD` tidak berlaku lagi, dan perangkat lain yang masuk sebagai admin otomatis keluar. Database Docker dan Neon terpisah, begitu juga password-nya.

Lupa password? Jalankan `make admin-reset`. `ADMIN_PASSWORD` berlaku lagi. Password petugas tetap diganti lewat `USHER_PASSWORD`.

## Perintah

| Perintah | Fungsi |
|---|---|
| `make dev` | Server pengembangan. Ganti port dengan `PORT=3005` |
| `make check` | Typecheck, lint, dan build. Jalankan sebelum deploy |
| `make start` | Build, lalu jalankan versi produksi di lokal |
| `make stop` | Hentikan proses di port yang dipakai |
| `make db-up`, `make db-down` | Nyalakan atau matikan Postgres lokal |
| `make db-generate` | Buat migrasi setelah mengubah `lib/db/schema.ts` |
| `make db-migrate` | Terapkan migrasi |
| `make db-seed ENV_FILE=.env.docker` | Tambah tamu contoh. Menolak database selain lokal |
| `make admin-reset` | Lupa password admin: kembali ke `ADMIN_PASSWORD` |
| `make db-backup` | Simpan tamu dan ucapan ke `backups/` |

Perintah `db-migrate`, `db-backup`, dan `admin-reset` memakai `.env.local`, yaitu Neon. Tambahkan `ENV_FILE=.env.docker` untuk database lokal. `make help` menampilkan daftar lengkap.

## Struktur kode

```
app/
  page.tsx               undangan umum
  u/[token]/page.tsx     undangan personal
  admin/                 login, daftar tamu, check-in
  actions/               semua perubahan data: RSVP, ucapan, login, admin
  opengraph-image.tsx    gambar preview link
components/
  film.tsx               sampul, foto latar, gulir otomatis, musik
  petals.tsx             kelopak mawar
  ornament.tsx           ornamen bunga
  sections/              satu file per bagian undangan
  admin/                 tampilan admin dan check-in
lib/
  wedding.ts             semua konten
  db/schema.ts           tabel database
  session.ts             login dan peran
  guests.ts              kode dan link tamu
  import.ts              pembacaan daftar tamu
scripts/                 seed dan backup
drizzle/                 migrasi SQL
```

- Lama judul tampil dan kecepatan gulir otomatis diatur lewat `TITLE_MS` dan `GLIDE_MS` di `components/film.tsx`.
- Setiap action admin memanggil `requireRole` sendiri. Lakukan hal yang sama jika menambah action baru.
- Animasi dikurangi otomatis untuk pengguna yang mengaktifkan mode "reduce motion".

## Masalah umum

| Gejala | Solusi |
|---|---|
| RSVP, ucapan, atau rekening tidak muncul | Buka link personal `/u/<kode>`, bukan alamat utama |
| QR tidak muncul | Tamu harus memilih hadir dan menyimpannya dulu. Pastikan juga sakelar "Tiket QR di undangan" di `/admin` menyala |
| "Halaman belum bisa dibuka" di lokal | Jalankan `make db-up`, lalu `make db-migrate` |
| `make db-up` diam saja | Docker Desktop macet. Buka ulang aplikasinya |
| Link tamu masih `localhost` | Isi `SITE_URL` di Vercel, lalu deploy ulang |
| Kamera tidak terbuka | Kamera hanya jalan lewat HTTPS atau `localhost`. Periksa juga izin kamera |
| "Terlalu banyak percobaan" saat login | Tunggu 15 menit |
| Port 3000 sudah dipakai | `make dev PORT=3005` |
